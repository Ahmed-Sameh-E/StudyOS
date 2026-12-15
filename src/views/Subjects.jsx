import { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  FolderTree,
  GraduationCap,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { EmptyState, SectionHeading } from "../components/ui";
import { formatMinutes } from "../utils/formatters";
import { studyNow } from "../data/studyData";

function getChildren(node) {
  return Array.isArray(node?.children)
    ? node.children
    : [];
}

function getLessonCount(nodes) {
  let count = 0;

  const walk = (items) => {
    if (!Array.isArray(items)) return;

    items.forEach((item) => {
      if (item?.type === "lesson") {
        count += 1;
      }

      if (item?.children?.length) {
        walk(item.children);
      }
    });
  };

  walk(nodes);

  return count;
}

function getTaughtLessonCount(nodes) {
  let count = 0;

  const walk = (items) => {
    if (!Array.isArray(items)) return;

    items.forEach((item) => {
      if (
        item?.type === "lesson" &&
        item.taught
      ) {
        count += 1;
      }

      if (item?.children?.length) {
        walk(item.children);
      }
    });
  };

  walk(nodes);

  return count;
}

function getDirectLessonCount(node) {
  return getChildren(node).filter(
    (child) => child?.type === "lesson",
  ).length;
}

function CurriculumNode({
  node,
  level = 0,
  onRename,
  onDelete,
  onTaughtChange,
  onAddLessons,
  onAddUnit,
}) {
  const [expanded, setExpanded] = useState(true);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(node.title || "");
  const [lessonCount, setLessonCount] = useState(1);

  const children = getChildren(node);

  const isLesson = node.type === "lesson";
  const isUnit = node.type === "unit";
  const isSection = node.type === "section";

  const saveRename = () => {
    const nextTitle = title.trim();

    if (nextTitle && nextTitle !== node.title) {
      onRename(node.id, nextTitle);
    }

    setEditing(false);
  };

  const deleteNode = () => {
    const message = isSection
      ? `Delete "${node.title}" and everything inside it?`
      : `Delete "${node.title}"?`;

    if (window.confirm(message)) {
      onDelete(node.id);
    }
  };

  return (
    <div
      style={{
        marginLeft: level * 18,
        borderLeft:
          level > 0
            ? "1px solid var(--border)"
            : "none",
        paddingLeft: level > 0 ? 12 : 0,
      }}
    >
      <div
        className="card subjects-tree-card"
        style={{
          padding: "8px 10px",
          marginBottom: 5,
          background: "var(--surface)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          {!isLesson ? (
            <button
              type="button"
              className="icon-button"
              onClick={() =>
                setExpanded((value) => !value)
              }
              aria-label={
                expanded ? "Collapse" : "Expand"
              }
              style={{
                width: 28,
                height: 28,
                flexShrink: 0,
              }}
            >
              {expanded ? (
                <ChevronDown size={15} />
              ) : (
                <ChevronRight size={15} />
              )}
            </button>
          ) : (
            <div
              style={{
                width: 28,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <BookOpen size={15} />
            </div>
          )}

          <div
            style={{
              flex: 1,
              minWidth: 0,
            }}
          >
            {editing ? (
              <input
                autoFocus
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    saveRename();
                  }

                  if (event.key === "Escape") {
                    setTitle(node.title || "");
                    setEditing(false);
                  }
                }}
                onBlur={saveRename}
                style={{
                  width: "100%",
                  padding: "6px 8px",
                  borderRadius: 8,
                }}
              />
            ) : (
              <>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 12,
                    lineHeight: 1.35,
                  }}
                >
                  {node.title}
                </div>

                <div
                  className="muted"
                  style={{
                    fontSize: 9,
                    lineHeight: 1.45,
                    marginTop: 3,
                  }}
                >
                  {isLesson
                    ? node.taught
                      ? "Taught"
                      : "Not taught yet"
                    : isUnit
                      ? `${getDirectLessonCount(
                          node,
                        )} lessons`
                      : `${children.length} units`}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={() => setEditing(true)}
            aria-label={`Rename ${node.title}`}
            style={{
              width: 30,
              height: 30,
            }}
          >
            <Pencil size={14} />
          </button>

          <button
            type="button"
            className="icon-button"
            onClick={deleteNode}
            aria-label={`Delete ${node.title}`}
            style={{
              width: 30,
              height: 30,
            }}
          >
            <Trash2 size={14} />
          </button>
        </div>

        {isLesson && (
          <div className="curriculum-node-footer">
            <button
              type="button"
              className={`curriculum-status ${
                node.taught ? "is-taught" : ""
              }`}
              onClick={() =>
                onTaughtChange(
                  node.id,
                  !node.taught,
                )
              }
              aria-pressed={node.taught}
            >
              {node.taught ? (
                <>
                  <Check size={12} />
                  Taught
                </>
              ) : (
                "Mark as taught"
              )}
            </button>
          </div>
        )}

        {isSection && (
          <button
            type="button"
            className="button secondary"
            onClick={() => {
              onAddUnit(node.id);
              setExpanded(true);
            }}
            style={{
              marginTop: 7,
              width: "100%",
              justifyContent: "center",
              padding: "6px 9px",
              fontSize: 10,
            }}
          >
            <Plus size={14} />
            Add unit
          </button>
        )}

        {isUnit && (
          <div
            style={{
              display: "flex",
              gap: 6,
              marginTop: 7,
              alignItems: "center",
            }}
          >
            <input
              type="number"
              min="1"
              max="50"
              value={lessonCount}
              onChange={(event) =>
                setLessonCount(
                  Math.max(
                    1,
                    Math.min(
                      50,
                      Number(event.target.value) || 1,
                    ),
                  ),
                )
              }
              style={{
                width: 70,
                padding: "6px 8px",
                borderRadius: 8,
              }}
              aria-label="Number of lessons"
            />

            <button
              type="button"
              className="button secondary"
              onClick={() => {
                onAddLessons(
                  node.id,
                  lessonCount,
                );
                setExpanded(true);
              }}
              style={{
                padding: "6px 9px",
                fontSize: 10,
                flex: 1,
                justifyContent: "center",
              }}
            >
              <Plus size={14} />
              Add lessons
            </button>
          </div>
        )}
      </div>

      {expanded && children.length > 0 && (
        <div>
          {children.map((child) => (
            <CurriculumNode
              key={child.id}
              node={child}
              level={level + 1}
              onRename={onRename}
              onDelete={onDelete}
              onTaughtChange={onTaughtChange}
              onAddLessons={onAddLessons}
              onAddUnit={onAddUnit}
            />
          ))}
        </div>
      )}

      {expanded &&
        !isLesson &&
        children.length === 0 && (
          <div
            className="muted"
            style={{
              marginLeft: 12,
              marginBottom: 10,
              fontSize: 11,
            }}
          >
            Nothing here yet.
          </div>
        )}
    </div>
  );
}

function CurriculumManager({
  subject,
  curriculum,
  addCurriculumNode,
  addCurriculumLessons,
  renameCurriculumNode,
  deleteCurriculumNode,
  setCurriculumTaught,
}) {
  const [sectionTitle, setSectionTitle] =
    useState("");

  const [unitTitle, setUnitTitle] =
    useState("");

  const [unitLessons, setUnitLessons] =
    useState(1);

  const [showSectionForm, setShowSectionForm] =
    useState(false);

  const [showUnitForm, setShowUnitForm] =
    useState(false);

  const nodes = curriculum?.children || [];

  const sections = nodes.filter(
    (node) => node.type === "section",
  );

  const rootUnits = nodes.filter(
    (node) => node.type === "unit",
  );

  const lessons = getLessonCount(nodes);
  const taughtLessons =
    getTaughtLessonCount(nodes);

  const handleAddSection = () => {
    const title =
      sectionTitle.trim() ||
      `Section ${sections.length + 1}`;

    addCurriculumNode(subject.id, null, {
      type: "section",
      title,
    });

    setSectionTitle("");
    setShowSectionForm(false);
  };

  const handleAddRootUnit = () => {
    const title =
      unitTitle.trim() ||
      `Unit ${rootUnits.length + 1}`;

    const unitId = addCurriculumNode(
      subject.id,
      null,
      {
        type: "unit",
        title,
      },
    );

    if (unitId && unitLessons > 0) {
      addCurriculumLessons(
        subject.id,
        unitId,
        unitLessons,
      );
    }

    setUnitTitle("");
    setUnitLessons(1);
    setShowUnitForm(false);
  };

  const handleAddUnitToSection = (
    sectionId,
  ) => {
    const existingSection = nodes.find(
      (node) => node.id === sectionId,
    );

    const currentUnits =
      existingSection?.children?.filter(
        (child) => child.type === "unit",
      ).length || 0;

    const title = `Unit ${currentUnits + 1}`;

    const unitId = addCurriculumNode(
      subject.id,
      sectionId,
      {
        type: "unit",
        title,
      },
    );

    if (unitId) {
      addCurriculumLessons(
        subject.id,
        unitId,
        1,
      );
    }
  };

  return (
    <section className="card card-pad section-gap subjects-curriculum-panel">
      <div className="card-head">
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <GraduationCap size={18} />

            <h2 className="card-title">
              Curriculum
            </h2>
          </div>

          <div className="card-caption">
            Build the curriculum structure and mark lessons as taught.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 7,
            flexWrap: "wrap",
            justifyContent: "flex-end",
          }}
        >
          <button
            type="button"
            className="button secondary"
            onClick={() =>
              setShowSectionForm(
                (value) => !value,
              )
            }
            style={{
              padding: "7px 10px",
              fontSize: 11,
            }}
          >
            <FolderTree size={14} />
            Add section
          </button>

          <button
            type="button"
            className="button"
            onClick={() =>
              setShowUnitForm(
                (value) => !value,
              )
            }
            style={{
              padding: "7px 10px",
              fontSize: 11,
            }}
          >
            <Plus size={14} />
            Add unit
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(120px, 1fr))",
          gap: 7,
          marginBottom: 10,
        }}
      >
        <div
          className="metric-card"
          style={{ padding: 8 }}
        >
          <strong>{sections.length}</strong>
          <span>Sections</span>
        </div>

        <div
          className="metric-card"
          style={{ padding: 8 }}
        >
          <strong>
            {sections.reduce(
              (sum, section) =>
                sum +
                getChildren(section).filter(
                  (child) =>
                    child.type === "unit",
                ).length,
              0,
            ) + rootUnits.length}
          </strong>
          <span>Units</span>
        </div>

        <div
          className="metric-card"
          style={{ padding: 8 }}
        >
          <strong>{lessons}</strong>
          <span>Lessons</span>
        </div>

        <div
          className="metric-card"
          style={{ padding: 8 }}
        >
          <strong>{taughtLessons}</strong>
          <span>Taught</span>
        </div>
      </div>

      {showSectionForm && (
        <div
          className="card"
          style={{
            padding: 10,
            marginBottom: 8,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "minmax(0, 1fr) auto",
              gap: 8,
              alignItems: "end",
            }}
          >
            <label
              style={{
                display: "grid",
                gap: 4,
                fontSize: 9,
              }}
            >
              Section name

              <input
                value={sectionTitle}
                onChange={(event) =>
                  setSectionTitle(
                    event.target.value,
                  )
                }
                placeholder="Texts"
                style={{
                  width: "100%",
                  padding: "7px 8px",
                  borderRadius: 8,
                }}
              />
            </label>

            <button
              type="button"
              className="button"
              onClick={handleAddSection}
              style={{
                padding: "7px 9px",
                fontSize: 10,
              }}
            >
              <Plus size={14} />
              Create section
            </button>
          </div>
        </div>
      )}

      {showUnitForm && (
        <div
          className="card"
          style={{
            padding: 10,
            marginBottom: 10,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "minmax(0, 1fr) 80px auto",
              gap: 7,
              alignItems: "end",
            }}
          >
            <label
              style={{
                display: "grid",
                gap: 4,
                fontSize: 9,
              }}
            >
              Unit name

              <input
                value={unitTitle}
                onChange={(event) =>
                  setUnitTitle(
                    event.target.value,
                  )
                }
                placeholder={`Unit ${
                  rootUnits.length + 1
                }`}
                style={{
                  width: "100%",
                  padding: "7px 8px",
                  borderRadius: 8,
                }}
              />
            </label>

            <label
              style={{
                display: "grid",
                gap: 4,
                fontSize: 9,
              }}
            >
              Lessons

              <input
                type="number"
                min="1"
                max="50"
                value={unitLessons}
                onChange={(event) =>
                  setUnitLessons(
                    Math.max(
                      1,
                      Math.min(
                        50,
                        Number(
                          event.target.value,
                        ) || 1,
                      ),
                    ),
                  )
                }
                style={{
                  width: "100%",
                  padding: "7px 8px",
                  borderRadius: 8,
                }}
              />
            </label>

            <button
              type="button"
              className="button"
              onClick={handleAddRootUnit}
              style={{
                padding: "7px 9px",
                fontSize: 10,
              }}
            >
              <Plus size={14} />
              Create unit
            </button>
          </div>
        </div>
      )}

      {!nodes.length ? (
        <div
          style={{
            padding: "18px 0 6px",
          }}
        >
          <EmptyState
            title="No curriculum yet"
            copy="Create a section or a unit to start building this subject."
          />
        </div>
      ) : (
        <div>
          {nodes.map((node) => (
            <CurriculumNode
              key={node.id}
              node={node}
              onRename={(nodeId, title) =>
                renameCurriculumNode(
                  subject.id,
                  nodeId,
                  title,
                )
              }
              onDelete={(nodeId) =>
                deleteCurriculumNode(
                  subject.id,
                  nodeId,
                )
              }
              onTaughtChange={(
                nodeId,
                taught,
              ) =>
                setCurriculumTaught(
                  subject.id,
                  nodeId,
                  taught,
                )
              }
              onAddLessons={(
                nodeId,
                count,
              ) =>
                addCurriculumLessons(
                  subject.id,
                  nodeId,
                  count,
                )
              }
              onAddUnit={
                handleAddUnitToSection
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default function SubjectsView({
  data,
  openModal,
  addCurriculumNode,
  addCurriculumLessons,
  renameCurriculumNode,
  deleteCurriculumNode,
  setCurriculumTaught,
}) {
  const [selectedSubjectId, setSelectedSubjectId] =
    useState(null);

  const recent = studyNow();
  recent.setDate(
    recent.getDate() - 30,
  );

  const totalSessions =
    data.sessions.filter(
      (session) =>
        new Date(session.completedAt) >=
        recent,
    );

  const selectedSubject = useMemo(
    () =>
      data.subjects.find(
        (subject) =>
          subject.id ===
          selectedSubjectId,
      ) || null,
    [
      data.subjects,
      selectedSubjectId,
    ],
  );

  const selectedCurriculum = useMemo(
    () =>
      data.curriculum?.find(
        (curriculum) =>
          curriculum.subjectId ===
          selectedSubjectId,
      ) || null,
    [
      data.curriculum,
      selectedSubjectId,
    ],
  );

  return (
    <>
      <style>{subjectsStyles}</style>
      <SectionHeading
        eyebrow="One place for every class"
        title="Subjects"
        copy="See where your study time is going and what still needs attention."
      />

      <div
        className="grid subject-list subject-card-grid"
        style={{
          gridTemplateColumns:
            "repeat(auto-fit, minmax(240px, 1fr))",
        }}
      >
        {data.subjects.map((subject) => {
          const sessions =
            totalSessions.filter(
              (session) =>
                session.subjectId ===
                subject.id,
            );

          const minutes =
            sessions.reduce(
              (sum, session) =>
                sum +
                session.durationMinutes,
              0,
            );

          const tasks =
            data.tasks.filter(
              (task) =>
                task.subjectId ===
                subject.id,
            );

          const openTasks =
            tasks.filter(
              (task) =>
                !task.completed,
            ).length;

          const completion =
            tasks.length
              ? Math.round(
                  ((tasks.length -
                    openTasks) /
                    tasks.length) *
                    100,
                )
              : 0;

          const curriculum =
            data.curriculum?.find(
              (item) =>
                item.subjectId ===
                subject.id,
            );

          const curriculumLessons =
            getLessonCount(
              curriculum?.children ||
                [],
            );

          const taughtLessons =
            getTaughtLessonCount(
              curriculum?.children ||
                [],
            );

          const isSelected =
            selectedSubjectId ===
            subject.id;

          return (
            <article
              key={subject.id}
              className="card subject-card subjects-card"
              style={{
                "--subject-color":
                  subject.color,
                border: isSelected
                  ? `1px solid ${subject.color}`
                  : undefined,
              }}
            >
              <div
                className="card-head"
                style={{
                  marginBottom: 3,
                }}
              >
                <div>
                  <div className="subject-name">
                    {subject.name}
                  </div>

                  <div className="card-caption">
                    Your last 30 days
                  </div>
                </div>

                <BookOpen
                  size={16}
                  color={
                    subject.color
                  }
                />
              </div>

              <div className="subject-stats">
                <div>
                  <strong>
                    {formatMinutes(
                      minutes,
                    )}
                  </strong>
                  study time
                </div>

                <div>
                  <strong>
                    {sessions.length}
                  </strong>
                  sessions
                </div>

                <div>
                  <strong>
                    {openTasks}
                  </strong>
                  open tasks
                </div>
              </div>

              <div
                className="progress-line"
                aria-label={`${completion}% of subject tasks completed`}
              >
                <span
                  style={{
                    width: `${completion}%`,
                    background:
                      subject.color,
                  }}
                />
              </div>

              <div className="metric-sub">
                {tasks.length
                  ? `${completion}% of tasks complete`
                  : "No tasks yet"}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "1fr 1fr",
                  gap: 7,
                  marginTop: 12,
                }}
              >
                <div
                  className="metric-card"
                  style={{
                    padding: 8,
                    textAlign: "center",
                  }}
                >
                  <strong>
                    {
                      curriculumLessons
                    }
                  </strong>
                  <span>Lessons</span>
                </div>

                <div
                  className="metric-card"
                  style={{
                    padding: 8,
                    textAlign: "center",
                  }}
                >
                  <strong>
                    {taughtLessons}
                  </strong>
                  <span>Taught</span>
                </div>
              </div>

              <div className="subject-card-actions">
                <button
                  type="button"
                  className={`subject-action-button primary-action ${
                    isSelected ? "is-active" : ""
                  }`}
                  onClick={() =>
                    setSelectedSubjectId(
                      isSelected
                        ? null
                        : subject.id,
                    )
                  }
                >
                  <BookOpen size={13} />
                  {isSelected
                    ? "Hide curriculum"
                    : "Curriculum"}
                  <ChevronRight
                    size={12}
                    className={
                      isSelected
                        ? "action-chevron is-open"
                        : "action-chevron"
                    }
                  />
                </button>

                <button
                  type="button"
                  className="subject-action-button"
                  onClick={() =>
                    openModal(
                      "task",
                      null,
                      {
                        subjectId:
                          subject.id,
                      },
                    )
                  }
                >
                  <Plus size={13} />
                  Add task
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {!data.subjects.length && (
        <div className="card">
          <EmptyState
            title="No subjects yet"
            copy="Subjects will appear here when they are available in your study space."
          />
        </div>
      )}

      {selectedSubject && (
        <CurriculumManager
          subject={selectedSubject}
          curriculum={
            selectedCurriculum
          }
          addCurriculumNode={
            addCurriculumNode
          }
          addCurriculumLessons={
            addCurriculumLessons
          }
          renameCurriculumNode={
            renameCurriculumNode
          }
          deleteCurriculumNode={
            deleteCurriculumNode
          }
          setCurriculumTaught={
            setCurriculumTaught
          }
        />
      )}

      <section className="card card-pad section-gap">
        <div className="card-head">
          <div>
            <h2 className="card-title">
              Study by subject
            </h2>

            <div className="card-caption">
              Sessions recorded in the last 30 days
            </div>
          </div>

          <span
            className="muted"
            style={{
              fontSize: 10,
            }}
          >
            {formatMinutes(
              totalSessions.reduce(
                (sum, session) =>
                  sum +
                  session.durationMinutes,
                0,
              ),
            )}{" "}
            total
          </span>
        </div>

        {data.subjects.length ? (
          data.subjects.map(
            (subject) => {
              const amount =
                totalSessions
                  .filter(
                    (session) =>
                      session.subjectId ===
                      subject.id,
                  )
                  .reduce(
                    (
                      sum,
                      session,
                    ) =>
                      sum +
                      session.durationMinutes,
                    0,
                  );

              const total =
                Math.max(
                  1,
                  totalSessions.reduce(
                    (
                      sum,
                      session,
                    ) =>
                      sum +
                      session.durationMinutes,
                    0,
                  ),
                );

              return (
                <div
                  key={
                    subject.id
                  }
                  style={{
                    display:
                      "grid",
                    gridTemplateColumns:
                      "90px 1fr 55px",
                    alignItems:
                      "center",
                    gap: 12,
                    padding:
                      "10px 0",
                  }}
                >
                  <span
                    className="subject-pill"
                    style={{
                      "--subject-color":
                        subject.color,
                    }}
                  >
                    <i className="subject-dot" />
                    {
                      subject.name
                    }
                  </span>

                  <div
                    className="progress-line"
                    style={{
                      margin: 0,
                    }}
                  >
                    <span
                      style={{
                        width: `${
                          (amount /
                            total) *
                          100
                        }%`,
                        background:
                          subject.color,
                      }}
                    />
                  </div>

                  <span
                    className="muted"
                    style={{
                      textAlign:
                        "right",
                      fontSize: 10,
                    }}
                  >
                    {formatMinutes(
                      amount,
                    )}
                  </span>
                </div>
              );
            },
          )
        ) : (
          <EmptyState
            title="Your study breakdown will appear here"
            copy="Complete a focus session to start building your subject history."
          />
        )}
      </section>
    </>
  );
}

const subjectsStyles = `
.subject-card-grid {
  gap: 12px;
}

.subjects-card {
  position: relative;
  overflow: hidden;
  padding: 15px;
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 14px;
  transition: transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease;
}

.subjects-card::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  background: var(--subject-color, #64748b);
  opacity: .8;
}

.subjects-card:hover {
  transform: translateY(-1px);
  border-color: color-mix(in srgb, var(--subject-color, #64748b) 22%, var(--border));
  box-shadow: 0 8px 24px color-mix(in srgb, var(--subject-color, #64748b) 6%, transparent);
}

.subjects-card .card-head {
  gap: 10px;
  margin-bottom: 0;
}

.subjects-card .subject-name {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.25;
}

.subjects-card .card-caption {
  margin-top: 3px;
  font-size: 9px;
}

.subjects-card .subject-stats {
  gap: 8px;
  margin-top: 12px;
}

.subjects-card .subject-stats > div {
  font-size: 9px;
  line-height: 1.4;
}

.subjects-card .subject-stats strong {
  display: block;
  margin-bottom: 2px;
  font-size: 14px;
  line-height: 1.15;
}

.subjects-card .progress-line {
  height: 5px;
  margin-top: 10px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--subject-color, #64748b) 9%, var(--border));
}

.subjects-card .metric-sub {
  margin-top: 6px;
  font-size: 9px;
}

.subjects-card .metric-card {
  min-height: 50px;
  padding: 8px;
  border: 1px solid color-mix(in srgb, var(--subject-color, #64748b) 10%, var(--border));
  border-radius: 9px;
  background: color-mix(in srgb, var(--subject-color, #64748b) 2.5%, var(--surface));
}

.subjects-card .metric-card strong {
  display: block;
  margin-bottom: 2px;
  font-size: 13px;
}

.subjects-card .metric-card span {
  font-size: 9px;
}

.subject-card-actions {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 6px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, currentColor 7%, transparent);
}

.subject-action-button {
  min-width: 0;
  min-height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 6px 8px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 9px;
  font-weight: 600;
  cursor: pointer;
  transition: background 150ms ease, border-color 150ms ease, transform 150ms ease;
}

.subject-action-button:hover {
  transform: translateY(-1px);
  border-color: color-mix(in srgb, var(--subject-color, #64748b) 24%, var(--border));
  background: color-mix(in srgb, var(--subject-color, #64748b) 5%, transparent);
}

.subject-action-button.primary-action {
  border-color: color-mix(in srgb, var(--subject-color, #64748b) 18%, var(--border));
  background: color-mix(in srgb, var(--subject-color, #64748b) 5%, transparent);
}

.subject-action-button.primary-action.is-active {
  background: color-mix(in srgb, var(--subject-color, #64748b) 10%, transparent);
  border-color: color-mix(in srgb, var(--subject-color, #64748b) 28%, var(--border));
}

.action-chevron {
  opacity: .5;
  transition: transform 150ms ease;
}

.action-chevron.is-open {
  transform: rotate(90deg);
}

.subjects-curriculum-panel {
  overflow: hidden;
  padding: 15px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
}

.subjects-curriculum-panel > .card-head {
  gap: 12px;
  margin-bottom: 13px;
  padding-bottom: 12px;
  border-bottom: 1px solid color-mix(in srgb, currentColor 7%, transparent);
}

.subjects-curriculum-panel .card-title {
  font-size: 15px;
  line-height: 1.3;
}

.subjects-curriculum-panel .card-caption {
  margin-top: 3px;
  font-size: 9px;
}

.subjects-curriculum-panel .metric-card {
  min-height: 48px;
  padding: 8px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--background);
}

.subjects-curriculum-panel .metric-card strong {
  display: block;
  margin-bottom: 2px;
  font-size: 13px;
}

.subjects-curriculum-panel .metric-card span {
  font-size: 9px;
}

.subjects-curriculum-panel > .card-head .button,
.subjects-curriculum-panel .button {
  min-height: 29px;
  padding: 6px 9px;
  border-radius: 8px;
  font-size: 9px;
  gap: 5px;
}

.subjects-curriculum-panel input {
  min-height: 30px;
  padding: 6px 8px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--background);
  font-size: 9px;
}

.subjects-curriculum-panel input:focus {
  outline: none;
  border-color: color-mix(in srgb, currentColor 20%, var(--border));
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 5%, transparent);
}

.subjects-tree-card {
  margin-bottom: 6px;
  padding: 9px 10px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--background);
  box-shadow: none;
  transition: background 150ms ease, border-color 150ms ease, transform 150ms ease;
}

.subjects-tree-card:hover {
  transform: translateY(-1px);
  border-color: color-mix(in srgb, currentColor 15%, var(--border));
  background: color-mix(in srgb, currentColor 2%, var(--background));
}

.subjects-tree-card button.icon-button {
  width: 27px;
  height: 27px;
  min-width: 27px;
  border-radius: 8px;
}

.subjects-tree-card button.icon-button svg {
  width: 13px;
  height: 13px;
}

.subjects-tree-card .button {
  min-height: 28px;
  padding: 6px 9px;
  border-radius: 8px;
  font-size: 9px;
  gap: 5px;
}

.curriculum-node-footer {
  display: flex;
  justify-content: flex-start;
  margin-top: 7px;
  padding-top: 7px;
  border-top: 1px solid color-mix(in srgb, currentColor 6%, transparent);
}

.curriculum-status {
  min-height: 26px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 8px;
  border: 1px solid var(--border);
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 9px;
  font-weight: 600;
  cursor: pointer;
  transition: background 150ms ease, border-color 150ms ease;
}

.curriculum-status:hover {
  border-color: color-mix(in srgb, currentColor 18%, var(--border));
  background: color-mix(in srgb, currentColor 5%, transparent);
}

.curriculum-status.is-taught {
  color: #22c55e;
  border-color: color-mix(in srgb, #22c55e 24%, var(--border));
  background: color-mix(in srgb, #22c55e 7%, transparent);
}

@media (max-width: 760px) {
  .subject-card-grid {
    grid-template-columns: 1fr !important;
  }

  .subject-card-actions {
    grid-template-columns: 1fr 1fr;
  }

  .subjects-curriculum-panel {
    padding: 13px;
  }

  .subjects-curriculum-panel > .card-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .subjects-curriculum-panel > .card-head > div:last-child {
    width: 100%;
    justify-content: flex-start;
  }
}
`;
