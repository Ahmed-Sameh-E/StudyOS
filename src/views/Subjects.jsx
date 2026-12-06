import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  FolderTree,
  GraduationCap,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { EmptyState, SectionHeading } from "../components/ui";
import { formatMinutes } from "../utils/formatters";
import { studyNow } from "../data/studyData";

function getChildren(node) {
  return Array.isArray(node?.children) ? node.children : [];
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
      if (item?.type === "lesson" && item.taught) {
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

function getCompletedLessonCount(nodes) {
  let count = 0;

  const walk = (items) => {
    if (!Array.isArray(items)) return;

    items.forEach((item) => {
      if (
        item?.type === "lesson" &&
        item.taught &&
        item.studied &&
        item.practiced &&
        item.reviewed &&
        item.mastered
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

function getUnitCount(nodes) {
  let count = 0;

  const walk = (items) => {
    if (!Array.isArray(items)) return;

    items.forEach((item) => {
      if (item?.type === "unit") {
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

function getLessonProgress(lesson) {
  if (!lesson?.taught) {
    return 0;
  }

  const completed = [
    lesson.studied,
    lesson.practiced,
    lesson.reviewed,
    lesson.mastered,
  ].filter(Boolean).length;

  return Math.round((completed / 4) * 100);
}

function getLessonState(lesson) {
  if (!lesson?.taught) {
    return "not-taught";
  }

  if (
    lesson.studied &&
    lesson.practiced &&
    lesson.reviewed &&
    lesson.mastered
  ) {
    return "complete";
  }

  if (!lesson.studied) {
    return "study";
  }

  if (!lesson.practiced) {
    return "practice";
  }

  if (!lesson.reviewed) {
    return "review";
  }

  return "master";
}

function getStateLabel(lesson) {
  switch (getLessonState(lesson)) {
    case "study":
      return "Needs study";
    case "practice":
      return "Needs practice";
    case "review":
      return "Needs review";
    case "master":
      return "Needs mastery";
    case "complete":
      return "Mastered";
    default:
      return "Not taught";
  }
}

function getStateTone(lesson) {
  switch (getLessonState(lesson)) {
    case "complete":
      return "var(--success, #22c55e)";
    case "study":
      return "var(--danger, #ef4444)";
    case "practice":
      return "var(--warning, #f59e0b)";
    case "review":
      return "var(--info, #3b82f6)";
    case "master":
      return "var(--accent, #8b5cf6)";
    default:
      return "var(--muted)";
  }
}

function flattenLessons(nodes, path = [], result = []) {
  if (!Array.isArray(nodes)) {
    return result;
  }

  nodes.forEach((node) => {
    if (!node || typeof node !== "object") {
      return;
    }

    const nextPath = [...path, node.title];

    if (node.type === "lesson") {
      result.push({
        ...node,
        path: nextPath,
      });

      return;
    }

    flattenLessons(
      node.children,
      nextPath,
      result,
    );
  });

  return result;
}

const ACTIONS = [
  {
    key: "studied",
    label: "Study",
    description: "Understand the lesson",
  },
  {
    key: "practiced",
    label: "Practice",
    description: "Solve and apply",
  },
  {
    key: "reviewed",
    label: "Review",
    description: "Recall it again",
  },
  {
    key: "mastered",
    label: "Master",
    description: "Confident and ready",
  },
];

function LessonDetails({
  lesson,
  onClose,
  onTaughtChange,
  onActionChange,
}) {
  if (!lesson) {
    return null;
  }

  const progress = getLessonProgress(lesson);
  const stateLabel = getStateLabel(lesson);
  const stateTone = getStateTone(lesson);
  const path = Array.isArray(lesson.path)
    ? lesson.path
    : [];

  return (
    <div
      className="card"
      style={{
        marginTop: 14,
        overflow: "hidden",
        animation: "subjectsLessonDetailsIn .22s ease",
        border: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          padding: "16px 16px 14px",
          background:
            "linear-gradient(135deg, var(--surface), var(--surface-2, var(--surface)))",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            alignItems: "flex-start",
          }}
        >
          <div
            style={{
              minWidth: 0,
              flex: 1,
            }}
          >
            <div
              className="muted"
              style={{
                fontSize: 10,
                marginBottom: 6,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {path.join(" / ")}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                flexWrap: "wrap",
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: 18,
                  lineHeight: 1.2,
                }}
              >
                {lesson.title}
              </h3>

              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "4px 8px",
                  borderRadius: 999,
                  fontSize: 9,
                  fontWeight: 700,
                  color: stateTone,
                  background: `${stateTone}18`,
                }}
              >
                {lesson.mastered && (
                  <Check size={11} />
                )}
                {stateLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close lesson details"
            style={{
              width: 32,
              height: 32,
              flexShrink: 0,
            }}
          >
            <ChevronDown size={16} />
          </button>
        </div>

        <div style={{ marginTop: 16 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: 7,
              fontSize: 10,
            }}
          >
            <span className="muted">
              Lesson progress
            </span>

            <strong>{progress}%</strong>
          </div>

          <div
            className="progress-line"
            style={{
              margin: 0,
              height: 7,
            }}
          >
            <span
              style={{
                width: `${progress}%`,
                background: stateTone,
                transition: "width .35s ease",
              }}
            />
          </div>
        </div>
      </div>

      <div
        style={{
          padding: 14,
          display: "grid",
          gap: 8,
        }}
      >
        {!lesson.taught && (
          <button
            type="button"
            className="button secondary"
            onClick={() =>
              onTaughtChange(
                lesson.id,
                true,
              )
            }
            style={{
              width: "100%",
              justifyContent: "center",
              marginBottom: 4,
            }}
          >
            <Target size={14} />
            Mark as taught
          </button>
        )}

        {lesson.taught && (
          <div
            style={{
              display: "grid",
              gap: 8,
            }}
          >
            {ACTIONS.map((action) => {
              const completed = Boolean(
                lesson[action.key],
              );

              return (
                <button
                  key={action.key}
                  type="button"
                  onClick={() =>
                    onActionChange(
                      lesson.id,
                      action.key,
                    )
                  }
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 11,
                    textAlign: "left",
                    padding: "10px 11px",
                    borderRadius: 11,
                    border: `1px solid ${
                      completed
                        ? "var(--border)"
                        : "var(--border)"
                    }`,
                    background: completed
                      ? "var(--surface-2, var(--surface))"
                      : "transparent",
                    cursor: "pointer",
                    transition:
                      "transform .18s ease, background .18s ease, border-color .18s ease",
                  }}
                >
                  <span
                    style={{
                      width: 25,
                      height: 25,
                      borderRadius: 8,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                      border: completed
                        ? "none"
                        : "1px solid var(--border)",
                      background: completed
                        ? "var(--success, #22c55e)"
                        : "transparent",
                      color: completed
                        ? "#fff"
                        : "var(--muted)",
                      transition:
                        "all .2s ease",
                    }}
                  >
                    {completed ? (
                      <Check size={14} />
                    ) : (
                      <Circle size={12} />
                    )}
                  </span>

                  <span
                    style={{
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <span
                      style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {action.label}
                    </span>

                    <span
                      className="muted"
                      style={{
                        display: "block",
                        marginTop: 2,
                        fontSize: 9,
                      }}
                    >
                      {action.description}
                    </span>
                  </span>

                  {completed && (
                    <span
                      className="muted"
                      style={{
                        fontSize: 9,
                      }}
                    >
                      Done
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {lesson.taught && (
          <button
            type="button"
            className="text-link"
            onClick={() =>
              onTaughtChange(
                lesson.id,
                false,
              )
            }
            style={{
              marginTop: 4,
              padding: 4,
              justifyContent: "center",
            }}
          >
            <RotateCcw size={12} />
            Mark as not taught
          </button>
        )}
      </div>
    </div>
  );
}

function LessonRow({
  lesson,
  selected,
  onSelect,
}) {
  const progress = getLessonProgress(lesson);
  const state = getLessonState(lesson);
  const tone = getStateTone(lesson);

  return (
    <button
      type="button"
      onClick={() => onSelect(lesson)}
      style={{
        width: "100%",
        display: "grid",
        gridTemplateColumns: "auto minmax(0, 1fr) auto",
        alignItems: "center",
        gap: 10,
        padding: "10px 11px",
        borderRadius: 11,
        border: selected
          ? `1px solid ${tone}`
          : "1px solid var(--border)",
        background: selected
          ? `${tone}0d`
          : "var(--surface)",
        textAlign: "left",
        cursor: "pointer",
        transition:
          "transform .18s ease, border-color .18s ease, background .18s ease",
      }}
    >
      <span
        style={{
          width: 26,
          height: 26,
          borderRadius: 8,
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
          background:
            state === "complete"
              ? "var(--success, #22c55e)"
              : `${tone}15`,
          color:
            state === "complete"
              ? "#fff"
              : tone,
        }}
      >
        {state === "complete" ? (
          <Check size={14} />
        ) : (
          <BookOpen size={13} />
        )}
      </span>

      <span
        style={{
          minWidth: 0,
        }}
      >
        <span
          style={{
            display: "block",
            fontSize: 11,
            fontWeight: 700,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {lesson.title}
        </span>

        <span
          className="muted"
          style={{
            display: "block",
            fontSize: 9,
            marginTop: 3,
          }}
        >
          {lesson.taught
            ? `${getStateLabel(lesson)} · ${progress}%`
            : "Not taught yet"}
        </span>
      </span>

      <ChevronRight
        size={15}
        className="muted"
      />
    </button>
  );
}

function CurriculumBranch({
  node,
  level = 0,
  selectedLessonId,
  onSelectLesson,
  onRename,
  onDelete,
  onTaughtChange,
  onAddLessons,
  onAddUnit,
}) {
  const isLesson = node.type === "lesson";
  const isUnit = node.type === "unit";
  const isSection = node.type === "section";

  const [expanded, setExpanded] = useState(
    level < 1,
  );
  const [editing, setEditing] =
    useState(false);
  const [title, setTitle] = useState(
    node.title || "",
  );
  const [lessonCount, setLessonCount] =
    useState(1);

  const children = getChildren(node);

  const saveRename = () => {
    const nextTitle = title.trim();

    if (
      nextTitle &&
      nextTitle !== node.title
    ) {
      onRename(node.id, nextTitle);
    }

    setEditing(false);
  };

  const deleteNode = () => {
    const message = isSection
      ? `Delete "${node.title}" and everything inside it?`
      : isUnit
        ? `Delete "${node.title}" and its lessons?`
        : `Delete "${node.title}"?`;

    if (window.confirm(message)) {
      onDelete(node.id);
    }
  };

  if (isLesson) {
    return (
      <LessonRow
        lesson={node}
        selected={
          selectedLessonId === node.id
        }
        onSelect={onSelectLesson}
      />
    );
  }

  const childLessons = children.filter(
    (child) => child.type === "lesson",
  ).length;

  const childUnits = children.filter(
    (child) => child.type === "unit",
  ).length;

  return (
    <div
      style={{
        marginLeft: level > 0 ? 12 : 0,
        position: "relative",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "9px 2px",
        }}
      >
        <button
          type="button"
          onClick={() =>
            setExpanded((value) => !value)
          }
          aria-label={
            expanded
              ? `Collapse ${node.title}`
              : `Expand ${node.title}`
          }
          className="icon-button"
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

        <span
          style={{
            width: 30,
            height: 30,
            borderRadius: 9,
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
            background:
              isSection
                ? "var(--accent-soft, rgba(139,92,246,.12))"
                : "var(--surface-2, var(--surface))",
            color:
              isSection
                ? "var(--accent, #8b5cf6)"
                : "var(--muted)",
          }}
        >
          {isSection ? (
            <FolderTree size={15} />
          ) : (
            <BookOpen size={15} />
          )}
        </span>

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
                padding: "7px 9px",
                borderRadius: 8,
              }}
            />
          ) : (
            <>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {node.title}
              </div>

              <div
                className="muted"
                style={{
                  fontSize: 9,
                  marginTop: 2,
                }}
              >
                {isSection
                  ? `${childUnits} ${
                      childUnits === 1
                        ? "unit"
                        : "units"
                    }`
                  : `${childLessons} ${
                      childLessons === 1
                        ? "lesson"
                        : "lessons"
                    }`}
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
            width: 29,
            height: 29,
          }}
        >
          <Pencil size={13} />
        </button>

        <button
          type="button"
          className="icon-button"
          onClick={deleteNode}
          aria-label={`Delete ${node.title}`}
          style={{
            width: 29,
            height: 29,
          }}
        >
          <Trash2 size={13} />
        </button>
      </div>

      {isSection && (
        <button
          type="button"
          className="text-link"
          onClick={() => {
            onAddUnit(node.id);
            setExpanded(true);
          }}
          style={{
            margin: "0 0 8px 38px",
            padding: 0,
            fontSize: 10,
          }}
        >
          <Plus size={12} />
          Add unit
        </button>
      )}

      {isUnit && (
        <div
          style={{
            display: "flex",
            gap: 7,
            alignItems: "center",
            margin:
              "0 0 8px 38px",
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
                    Number(event.target.value) ||
                      1,
                  ),
                ),
              )
            }
            aria-label="Number of lessons"
            style={{
              width: 58,
              padding: "7px 8px",
              borderRadius: 8,
            }}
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
              flex: 1,
              justifyContent: "center",
              padding: "7px 9px",
              fontSize: 10,
            }}
          >
            <Plus size={13} />
            Add lessons
          </button>
        </div>
      )}

      <div
        style={{
          overflow: "hidden",
          maxHeight: expanded
            ? 5000
            : 0,
          opacity: expanded ? 1 : 0,
          transition:
            "max-height .28s ease, opacity .2s ease",
          paddingLeft: level > 0 ? 15 : 0,
          borderLeft:
            expanded && children.length
              ? "1px solid var(--border)"
              : "none",
          marginLeft: 14,
        }}
      >
        {children.length ? (
          <div
            style={{
              display: "grid",
              gap: 6,
              padding:
                "2px 0 8px 10px",
            }}
          >
            {children.map((child) => (
              <CurriculumBranch
                key={child.id}
                node={child}
                level={level + 1}
                selectedLessonId={
                  selectedLessonId
                }
                onSelectLesson={
                  onSelectLesson
                }
                onRename={onRename}
                onDelete={onDelete}
                onTaughtChange={
                  onTaughtChange
                }
                onAddLessons={onAddLessons}
                onAddUnit={onAddUnit}
              />
            ))}
          </div>
        ) : (
          <div
            className="muted"
            style={{
              padding:
                "4px 0 10px 10px",
              fontSize: 10,
            }}
          >
            Nothing here yet.
          </div>
        )}
      </div>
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
  updateCurriculumLesson,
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

  const [selectedLessonId, setSelectedLessonId] =
    useState(null);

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
  const completedLessons =
    getCompletedLessonCount(nodes);

  const allLessons = useMemo(
    () => flattenLessons(nodes),
    [nodes],
  );

  const selectedLesson = useMemo(
    () =>
      allLessons.find(
        (lesson) =>
          lesson.id === selectedLessonId,
      ) || null,
    [allLessons, selectedLessonId],
  );

  const handleSelectLesson = (lesson) => {
    setSelectedLessonId((current) =>
      current === lesson.id
        ? null
        : lesson.id,
    );
  };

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

    const unitId = addCurriculumNode(
      subject.id,
      sectionId,
      {
        type: "unit",
        title: `Unit ${currentUnits + 1}`,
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

  const handleActionChange = (
    lessonId,
    action,
  ) => {
    updateCurriculumLesson(
      subject.id,
      lessonId,
      action,
    );
  };

  return (
    <section
      className="card card-pad section-gap"
      style={{
        animation:
          "subjectsPanelIn .25s ease",
      }}
    >
      <div className="card-head">
        <div
          style={{
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <GraduationCap size={18} />

            <h2 className="card-title">
              {subject.name} Curriculum
            </h2>
          </div>

          <div className="card-caption">
            Open a lesson to see its progress and
            update each study stage.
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
              fontSize: 10,
            }}
          >
            <FolderTree size={13} />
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
              fontSize: 10,
            }}
          >
            <Plus size={13} />
            Add unit
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(105px, 1fr))",
          gap: 8,
          marginTop: 14,
          marginBottom: 14,
        }}
      >
        <div
          className="metric-card"
          style={{ padding: 9 }}
        >
          <strong>{sections.length}</strong>
          <span>Sections</span>
        </div>

        <div
          className="metric-card"
          style={{ padding: 9 }}
        >
          <strong>{getUnitCount(nodes)}</strong>
          <span>Units</span>
        </div>

        <div
          className="metric-card"
          style={{ padding: 9 }}
        >
          <strong>{lessons}</strong>
          <span>Lessons</span>
        </div>

        <div
          className="metric-card"
          style={{ padding: 9 }}
        >
          <strong>{taughtLessons}</strong>
          <span>Taught</span>
        </div>

        <div
          className="metric-card"
          style={{ padding: 9 }}
        >
          <strong>{completedLessons}</strong>
          <span>Mastered</span>
        </div>
      </div>

      {(showSectionForm || showUnitForm) && (
        <div
          className="card"
          style={{
            padding: 12,
            marginBottom: 14,
            animation:
              "subjectsFormIn .2s ease",
          }}
        >
          {showSectionForm && (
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
                  gap: 5,
                  fontSize: 10,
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
                    padding: "8px 9px",
                    borderRadius: 8,
                  }}
                />
              </label>

              <button
                type="button"
                className="button"
                onClick={handleAddSection}
                style={{
                  padding: "8px 10px",
                  fontSize: 10,
                }}
              >
                <Plus size={13} />
                Create section
              </button>
            </div>
          )}

          {showUnitForm && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "minmax(0, 1fr) 75px auto",
                gap: 8,
                alignItems: "end",
                marginTop:
                  showSectionForm ? 10 : 0,
              }}
            >
              <label
                style={{
                  display: "grid",
                  gap: 5,
                  fontSize: 10,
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
                    padding: "8px 9px",
                    borderRadius: 8,
                  }}
                />
              </label>

              <label
                style={{
                  display: "grid",
                  gap: 5,
                  fontSize: 10,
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
                    padding: "8px 9px",
                    borderRadius: 8,
                  }}
                />
              </label>

              <button
                type="button"
                className="button"
                onClick={handleAddRootUnit}
                style={{
                  padding: "8px 10px",
                  fontSize: 10,
                }}
              >
                <Plus size={13} />
                Create unit
              </button>
            </div>
          )}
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
        <>
          <div
            style={{
              display: "grid",
              gap: 2,
            }}
          >
            {nodes.map((node) => (
              <CurriculumBranch
                key={node.id}
                node={node}
                selectedLessonId={
                  selectedLessonId
                }
                onSelectLesson={
                  handleSelectLesson
                }
                onRename={(
                  nodeId,
                  title,
                ) =>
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

          {selectedLesson && (
            <LessonDetails
              lesson={selectedLesson}
              onClose={() =>
                setSelectedLessonId(null)
              }
              onTaughtChange={(
                lessonId,
                taught,
              ) =>
                setCurriculumTaught(
                  subject.id,
                  lessonId,
                  taught,
                )
              }
              onActionChange={
                handleActionChange
              }
            />
          )}
        </>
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
  updateCurriculumLesson,
}) {
  const [
    selectedSubjectId,
    setSelectedSubjectId,
  ] = useState(null);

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
          subject.id === selectedSubjectId,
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

  const selectSubject = (subjectId) => {
    setSelectedSubjectId((current) =>
      current === subjectId
        ? null
        : subjectId,
    );
  };

  return (
    <>
      <style>
        {`
          @keyframes subjectsPanelIn {
            from {
              opacity: 0;
              transform: translateY(8px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes subjectsFormIn {
            from {
              opacity: 0;
              transform: translateY(-5px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes subjectsLessonDetailsIn {
            from {
              opacity: 0;
              transform: translateY(8px) scale(.99);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }
        `}
      </style>

      <SectionHeading
        eyebrow="One place for every class"
        title="Subjects"
        copy="Choose a subject to explore its curriculum, track lessons, and build mastery."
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
              (task) => !task.completed,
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
              curriculum?.children || [],
            );

          const taughtLessons =
            getTaughtLessonCount(
              curriculum?.children || [],
            );

          const masteredLessons =
            getCompletedLessonCount(
              curriculum?.children || [],
            );

          const isSelected =
            selectedSubjectId ===
            subject.id;

          return (
            <article
              key={subject.id}
              className="card subject-card"
              style={{
                "--subject-color":
                  subject.color,
                border: isSelected
                  ? `1px solid ${subject.color}`
                  : undefined,
                boxShadow: isSelected
                  ? `0 0 0 3px ${subject.color}12`
                  : undefined,
                transition:
                  "transform .2s ease, border-color .2s ease, box-shadow .2s ease",
              }}
            >
              <div
                className="card-head"
                style={{
                  marginBottom: 3,
                }}
              >
                <div
                  style={{
                    minWidth: 0,
                  }}
                >
                  <div className="subject-name">
                    {subject.name}
                  </div>

                  <div className="card-caption">
                    Your last 30 days
                  </div>
                </div>

                <BookOpen
                  size={16}
                  color={subject.color}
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
                    "repeat(3, 1fr)",
                  gap: 6,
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
                    {curriculumLessons}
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

                <div
                  className="metric-card"
                  style={{
                    padding: 8,
                    textAlign: "center",
                  }}
                >
                  <strong>
                    {masteredLessons}
                  </strong>
                  <span>Mastered</span>
                </div>
              </div>

              <button
                type="button"
                className={
                  isSelected
                    ? "button"
                    : "button secondary"
                }
                style={{
                  width: "100%",
                  marginTop: 12,
                  justifyContent:
                    "center",
                  padding: "8px 10px",
                  fontSize: 10,
                  transition:
                    "transform .18s ease, background .18s ease",
                }}
                onClick={() =>
                  selectSubject(
                    subject.id,
                  )
                }
              >
                {isSelected ? (
                  <>
                    <ChevronDown
                      size={13}
                    />
                    Close curriculum
                  </>
                ) : (
                  <>
                    <ChevronRight
                      size={13}
                    />
                    Explore curriculum
                  </>
                )}
              </button>

              <button
                type="button"
                className="text-link"
                style={{
                  marginTop: 8,
                  padding: 0,
                }}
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
                Add a {subject.name} task{" "}
                <ArrowRight size={13} />
              </button>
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
          updateCurriculumLesson={
            updateCurriculumLesson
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
              Sessions recorded in the last 30
              days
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
          data.subjects.map((subject) => {
            const amount =
              totalSessions
                .filter(
                  (session) =>
                    session.subjectId ===
                    subject.id,
                )
                .reduce(
                  (sum, session) =>
                    sum +
                    session.durationMinutes,
                  0,
                );

            const total = Math.max(
              1,
              totalSessions.reduce(
                (sum, session) =>
                  sum +
                  session.durationMinutes,
                0,
              ),
            );

            return (
              <div
                key={subject.id}
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "90px 1fr 55px",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 0",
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
                  {subject.name}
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
                        (amount / total) *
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
                    textAlign: "right",
                    fontSize: 10,
                  }}
                >
                  {formatMinutes(amount)}
                </span>
              </div>
            );
          })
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
