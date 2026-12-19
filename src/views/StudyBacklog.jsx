import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock3,
  Folder,
  FolderOpen,
  GraduationCap,
  Pencil,
  RotateCcw,
  Search,
  Star,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  ACTIONS,
  getActionLabel,
  getCurriculumLessons,
} from "../utils/curriculumBacklog";

const actionConfig = {
  [ACTIONS.STUDY]: {
    icon: BookOpen,
    className: "study",
    description: "Build understanding",
  },

  [ACTIONS.PRACTICE]: {
    icon: Pencil,
    className: "practice",
    description: "Solve and apply",
  },

  [ACTIONS.REVIEW]: {
    icon: RotateCcw,
    className: "review",
    description: "Reinforce memory",
  },

  [ACTIONS.MASTER]: {
    icon: Star,
    className: "master",
    description: "Confirm mastery",
  },
};

const actionField = {
  [ACTIONS.STUDY]: "studied",
  [ACTIONS.PRACTICE]: "practiced",
  [ACTIONS.REVIEW]: "reviewed",
  [ACTIONS.MASTER]: "mastered",
};

const actionOrder = [
  ACTIONS.STUDY,
  ACTIONS.PRACTICE,
  ACTIONS.REVIEW,
  ACTIONS.MASTER,
];

const getState = (lesson) => {
  if (!lesson?.taught) {
    return "not-taught";
  }

  if (!lesson.studied) {
    return "severe";
  }

  if (!lesson.practiced) {
    return "medium";
  }

  if (!lesson.reviewed) {
    return "review";
  }

  if (!lesson.mastered) {
    return "mastery";
  }

  return "complete";
};

const getStateLabel = (state) => {
  switch (state) {
    case "severe":
      return "Not started";

    case "medium":
      return "Needs practice";

    case "review":
      return "Needs review";

    case "mastery":
      return "Needs mastery";

    case "complete":
      return "Mastered";

    default:
      return "Not taught";
  }
};

const getStateIcon = (state) => {
  switch (state) {
    case "severe":
      return Circle;

    case "medium":
      return Clock3;

    case "review":
      return RotateCcw;

    case "mastery":
      return Star;

    case "complete":
      return Check;

    default:
      return Circle;
  }
};

const getProgress = (lesson) => {
  if (!lesson?.taught) {
    return 0;
  }

  const completed = [
    lesson.studied,
    lesson.practiced,
    lesson.reviewed,
    lesson.mastered,
  ].filter(Boolean).length;

  return Math.round(
    (completed / 4) * 100,
  );
};

const getMissingActions = (lesson) =>
  actionOrder.filter(
    (action) =>
      !lesson?.[actionField[action]],
  );

const getLastHistoryDate = (lesson) => {
  if (!Array.isArray(lesson?.history)) {
    return null;
  }

  let latest = null;

  lesson.history.forEach((item) => {
    if (!item?.date) {
      return;
    }

    const date = new Date(item.date);

    if (Number.isNaN(date.getTime())) {
      return;
    }

    if (!latest || date > latest) {
      latest = date;
    }
  });

  return latest;
};

const getScore = (lesson) => {
  const state = getState(lesson);

  const stateScore = {
    severe: 100,
    medium: 75,
    review: 50,
    mastery: 30,
    complete: 0,
    "not-taught": 0,
  };

  const lastDate =
    getLastHistoryDate(lesson);

  if (!lastDate) {
    return stateScore[state] + 40;
  }

  const age = Math.max(
    0,
    Math.floor(
      (Date.now() -
        lastDate.getTime()) /
        86400000,
    ),
  );

  return (
    stateScore[state] +
    Math.min(age, 30)
  );
};

const normalizeLesson = ({
  lesson,
  subjectId,
  curriculumId,
  backlogItem,
  path,
}) => {
  const source =
    backlogItem || lesson;

  const state = getState(source);

  return {
    ...source,

    id: lesson.id,

    subjectId,

    curriculumId,

    title: lesson.title,

    type: "lesson",

    taught: Boolean(source.taught),

    studied: Boolean(source.studied),

    practiced: Boolean(
      source.practiced,
    ),

    reviewed: Boolean(
      source.reviewed,
    ),

    mastered: Boolean(
      source.mastered,
    ),

    state,

    stateLabel:
      getStateLabel(state),

    progress:
      getProgress(source),

    missingActions:
      getMissingActions(source),

    nextAction:
      getMissingActions(
        source,
      )[0] || null,

    lastHistoryDate:
      getLastHistoryDate(
        source,
      )?.toISOString() || null,

    path,

    score: getScore(source),
  };
};

const getNodeProgress = (
  lessons,
) => {
  if (!lessons.length) {
    return 0;
  }

  return Math.round(
    lessons.reduce(
      (sum, lesson) =>
        sum + lesson.progress,
      0,
    ) / lessons.length,
  );
};

const getNodeStats = (
  lessons,
) => {
  const active =
    lessons.filter(
      (lesson) =>
        lesson.state !==
        "complete",
    ).length;

  const mastered =
    lessons.filter(
      (lesson) =>
        lesson.state ===
        "complete",
    ).length;

  return {
    total: lessons.length,
    active,
    mastered,
    progress:
      getNodeProgress(
        lessons,
      ),
  };
};

function StageButton({
  lesson,
  action,
  onAction,
}) {
  const config =
    actionConfig[action];

  const Icon = config.icon;

  const field =
    actionField[action];

  const completed =
    Boolean(lesson[field]);

  return (
    <button
      type="button"
      className={`backlog-stage ${config.className}${
        completed
          ? " is-complete"
          : ""
      }`}
      onClick={() =>
        onAction(
          lesson,
          action,
        )
      }
      aria-pressed={completed}
    >
      <span className="backlog-stage-icon">
        {completed ? (
          <Check size={14} />
        ) : (
          <Icon size={14} />
        )}
      </span>

      <span className="backlog-stage-content">
        <strong>
          {getActionLabel(
            action,
          )}
        </strong>

        <small>
          {completed
            ? "Completed"
            : config.description}
        </small>
      </span>

      {completed && (
        <span className="backlog-stage-status">
          <Check size={12} />
        </span>
      )}
    </button>
  );
}

function LessonDetails({
  lesson,
  onAction,
}) {
  return (
    <div className="backlog-lesson-details">
      <div className="backlog-details-header">
        <div>
          <span className="backlog-details-label">
            Learning progress
          </span>

          <strong>
            {lesson.progress}% complete
          </strong>
        </div>

        <span className="backlog-details-count">
          {
            actionOrder.filter(
              (action) =>
                lesson[
                  actionField[
                    action
                  ]
                ],
            ).length
          }
          /4
        </span>
      </div>

      <div className="backlog-progress-large">
        <span
          style={{
            width: `${lesson.progress}%`,
          }}
        />
      </div>

      <div className="backlog-stage-grid">
        {actionOrder.map(
          (action) => (
            <StageButton
              key={action}
              lesson={lesson}
              action={action}
              onAction={onAction}
            />
          ),
        )}
      </div>

      <div className="backlog-details-footer">
        <span>
          {lesson.missingActions
            .length > 0
            ? `${
                lesson.missingActions
                  .length
              } step${
                lesson
                  .missingActions
                  .length ===
                1
                  ? ""
                  : "s"
              } remaining`
            : "All learning stages completed"}
        </span>

        {lesson.lastHistoryDate && (
          <span>
            Last activity{" "}
            {new Date(
              lesson.lastHistoryDate,
            ).toLocaleDateString(
              "en-GB",
            )}
          </span>
        )}

        {lesson.state ===
          "complete" && (
          <span className="backlog-mastered-label">
            <Check size={13} />
            Mastered
          </span>
        )}
      </div>
    </div>
  );
}

function LessonItem({
  lesson,
  selected,
  onSelect,
  onAction,
}) {
  const StateIcon =
    getStateIcon(
      lesson.state,
    );

  const isComplete =
    lesson.state ===
    "complete";

  return (
    <div
      className={`explorer-lesson state-${lesson.state}${
        selected
          ? " is-selected"
          : ""
      }${
        isComplete
          ? " is-complete"
          : ""
      }`}
    >
      <button
        type="button"
        className="explorer-lesson-row"
        onClick={onSelect}
      >
        <span
          className={`explorer-lesson-icon ${
            isComplete
              ? "is-mastered"
              : ""
          }`}
        >
          {isComplete ? (
            <Check size={14} />
          ) : (
            <StateIcon size={14} />
          )}
        </span>

        <span className="explorer-lesson-info">
          <span className="explorer-lesson-title">
            {lesson.title}
          </span>

          <span className="explorer-lesson-status">
            {lesson.stateLabel}
          </span>
        </span>

        <span className="explorer-lesson-progress">
          <span className="explorer-mini-track">
            <span
              style={{
                width: `${lesson.progress}%`,
              }}
            />
          </span>

          <span>
            {lesson.progress}%
          </span>
        </span>

        {isComplete && (
          <span className="explorer-check">
            <Check size={13} />
          </span>
        )}

        <span className="explorer-lesson-arrow">
          {selected ? (
            <ChevronDown
              size={15}
            />
          ) : (
            <ChevronRight
              size={15}
            />
          )}
        </span>
      </button>

      {selected && (
        <div className="explorer-lesson-expanded">
          <LessonDetails
            lesson={lesson}
            onAction={onAction}
          />
        </div>
      )}
    </div>
  );
}

function FolderNode({
  node,
  lessons,
  selectedLessonId,
  onSelectLesson,
  onAction,
  level = 0,
  allLessons = lessons,
}) {
  const nodeLessons =
    useMemo(() => {
      if (!node) {
        return [];
      }

      const prefix =
        Array.isArray(node.path)
          ? node.path
          : [];

      return lessons.filter((lesson) => {
        if (lesson.path.length < prefix.length) {
          return false;
        }

        return prefix.every(
          (item, index) =>
            item?.id === lesson.path[index]?.id,
        );
      });
    }, [lessons, node]);

  const containsSelectedLesson = nodeLessons.some(
    (lesson) => lesson.id === selectedLessonId,
  );

  const [open, setOpen] =
    useState(level === 0 || containsSelectedLesson);

  useEffect(() => {
    if (containsSelectedLesson) {
      setOpen(true);
    }
  }, [containsSelectedLesson]);

  const stats =
    getNodeStats(
      allLessons.filter((lesson) => {
        if (!lesson?.path?.length || !node?.path?.length) {
          return false;
        }

        return node.path.every(
          (item, index) =>
            item?.id === lesson.path[index]?.id,
        );
      }),
    );

  const isUnit =
    node.type ===
    "unit";

  return (
    <div
      className={`explorer-folder level-${Math.min(
        level,
        5,
      )}`}
    >
      <button
        type="button"
        className={`explorer-folder-row${
          open
            ? " is-open"
            : ""
        }`}
        onClick={() =>
          setOpen(
            (value) => !value,
          )
        }
      >
        <span className="explorer-folder-arrow">
          {open ? (
            <ChevronDown
              size={14}
            />
          ) : (
            <ChevronRight
              size={14}
            />
          )}
        </span>

        <span className="explorer-folder-icon">
          {open ? (
            <FolderOpen
              size={17}
            />
          ) : (
            <Folder size={17} />
          )}
        </span>

        <span className="explorer-folder-name">
          {node.title}
        </span>

        <span className="explorer-folder-count">
          {stats.total}
        </span>

        <span className="explorer-folder-progress">
          <span>
            {stats.progress}%
          </span>

          <span className="explorer-folder-track">
            <span
              style={{
                width: `${stats.progress}%`,
              }}
            />
          </span>
        </span>
      </button>

      {open && (
        <div className="explorer-folder-children">
          {Array.isArray(
            node.children,
          ) &&
            node.children.map(
              (child) => {
                if (
                  child.type ===
                  "lesson"
                ) {
                  const lesson =
                    lessons.find(
                      (item) =>
                        item.id ===
                        child.id,
                    );

                  if (!lesson) {
                    return null;
                  }

                  return (
                    <LessonItem
                      key={
                        child.id
                      }
                      lesson={
                        lesson
                      }
                      selected={
                        selectedLessonId ===
                        lesson.id
                      }
                      onSelect={() =>
                        onSelectLesson(
                          lesson.id,
                        )
                      }
                      onAction={
                        onAction
                      }
                    />
                  );
                }

                return (
                  <FolderNode
                    key={
                      child.id
                    }
                    node={{
                      ...child,
                      path: [
                        ...(node.path ||
                          []),
                        {
                          id: child.id,
                          type:
                            child.type,
                          title:
                            child.title,
                        },
                      ],
                    }}
                    lessons={
                      lessons
                    }
                    allLessons={
                      allLessons
                    }
                    selectedLessonId={
                      selectedLessonId
                    }
                    onSelectLesson={
                      onSelectLesson
                    }
                    onAction={
                      onAction
                    }
                    level={
                      level + 1
                    }
                  />
                );
              },
            )}

          {(!Array.isArray(
            node.children,
          ) ||
            node.children.length ===
              0) && (
            <div className="explorer-empty-folder">
              This folder is empty.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SubjectExplorer({
  subject,
  curriculum,
  lessons,
  selectedLessonId,
  onSelectLesson,
  onAction,
  allLessons = lessons,
}) {
  const [expandedRoot, setExpandedRoot] =
    useState(true);

  const visibleRootChildren =
    Array.isArray(
      curriculum?.children,
    )
      ? curriculum.children
      : [];

  const subjectStats =
    getNodeStats(allLessons);

  return (
    <div className="explorer-panel card">
      <div className="explorer-header">
        <div className="explorer-header-main">
          <div
            className="explorer-subject-icon"
            style={{
              "--subject-color":
                subject.color ||
                "currentColor",
            }}
          >
            <BookOpen
              size={19}
            />
          </div>

          <div className="explorer-title-area">
            <div className="explorer-breadcrumb">
              <span>
                Study Backlog
              </span>

              <ChevronRight
                size={12}
              />

              <strong>
                {subject.name}
              </strong>
            </div>

            <h2>
              {subject.name}
            </h2>

            <span>
              {subjectStats.total}{" "}
              taught{" "}
              {subjectStats.total ===
              1
                ? "lesson"
                : "lessons"}
              {" · "}
              {subjectStats.active}{" "}
              active
              {" · "}
              {subjectStats.mastered}{" "}
              mastered
            </span>
          </div>
        </div>

        <div className="explorer-header-progress">
          <strong>
            {subjectStats.progress}%
          </strong>

          <span>
            overall progress
          </span>

          <div className="explorer-header-track">
            <span
              style={{
                width: `${subjectStats.progress}%`,
                background:
                  subject.color ||
                  "currentColor",
              }}
            />
          </div>
        </div>
      </div>

      <div className="explorer-toolbar">
        <div className="explorer-location">
          <FolderOpen
            size={15}
          />

          <span>
            {subject.name}
          </span>
        </div>

        <button
          type="button"
          className="explorer-toolbar-button"
          onClick={() =>
            setExpandedRoot(
              (value) => !value,
            )
          }
        >
          {expandedRoot
            ? "Collapse all"
            : "Expand all"}
        </button>
      </div>

      {expandedRoot && (
        <div className="explorer-tree">
          {visibleRootChildren.map(
            (node) => {
              if (
                node.type ===
                "lesson"
              ) {
                const lesson =
                  lessons.find(
                    (item) =>
                      item.id ===
                      node.id,
                  );

                if (!lesson) {
                  return null;
                }

                return (
                  <LessonItem
                    key={
                      node.id
                    }
                    lesson={
                      lesson
                    }
                    selected={
                      selectedLessonId ===
                      lesson.id
                    }
                    onSelect={() =>
                      onSelectLesson(
                        lesson.id,
                      )
                    }
                    onAction={
                      onAction
                    }
                  />
                );
              }

              return (
                <FolderNode
                  key={
                    node.id
                  }
                  node={{
                    ...node,
                    path: [
                      {
                        id:
                          node.id,
                        type:
                          node.type,
                        title:
                          node.title,
                      },
                    ],
                  }}
                  lessons={
                    lessons
                  }
                  allLessons={
                    allLessons
                  }
                  selectedLessonId={
                    selectedLessonId
                  }
                  onSelectLesson={
                    onSelectLesson
                  }
                  onAction={
                    onAction
                  }
                  level={0}
                />
              );
            },
          )}

          {visibleRootChildren.length ===
            0 && (
            <div className="explorer-empty">
              <Folder
                size={24}
              />

              <strong>
                No curriculum structure yet
              </strong>

              <span>
                Add sections, units, or
                lessons from Subjects.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SubjectSidebar({
  subjects,
  selectedSubjectId,
  onSelect,
  subjectStats,
}) {
  return (
    <aside className="backlog-sidebar card">
      <div className="backlog-sidebar-header">
        <span className="eyebrow">
          Curriculum
        </span>

        <strong>
          Subjects
        </strong>
      </div>

      <div className="backlog-sidebar-list">
        {subjects.map(
          (subject) => {
            const stats =
              subjectStats.get(
                subject.id,
              ) || {
                total: 0,
                active: 0,
                mastered: 0,
                progress: 0,
              };

            const selected =
              selectedSubjectId ===
              subject.id;

            return (
              <button
                type="button"
                key={
                  subject.id
                }
                className={`backlog-subject-item${
                  selected
                    ? " is-selected"
                    : ""
                }`}
                onClick={() =>
                  onSelect(
                    subject.id,
                  )
                }
              >
                <span
                  className="backlog-subject-color"
                  style={{
                    background:
                      subject.color ||
                      "currentColor",
                  }}
                />

                <span className="backlog-subject-item-icon">
                  <BookOpen
                    size={16}
                  />
                </span>

                <span className="backlog-subject-item-copy">
                  <strong>
                    {subject.name}
                  </strong>

                  <small>
                    {stats.active}{" "}
                    active
                    {" · "}
                    {stats.total}{" "}
                    taught
                  </small>
                </span>

                {stats.mastered >
                  0 && (
                  <span className="backlog-subject-mastered">
                    <Check
                      size={12}
                    />
                    {
                      stats.mastered
                    }
                  </span>
                )}

                <ChevronRight
                  size={14}
                  className="backlog-subject-item-arrow"
                />
              </button>
            );
          },
        )}
      </div>
    </aside>
  );
}

export default function StudyBacklog({
  data,
  app,
  notify,
  backlogTarget,
  onBacklogTargetHandled,
}) {
  const subjects =
    Array.isArray(
      data?.subjects,
    )
      ? data.subjects
      : [];

  const curriculumList =
    Array.isArray(
      data?.curriculum,
    )
      ? data.curriculum
      : [];

  const [selectedSubjectId, setSelectedSubjectId] =
    useState(
      subjects[0]?.id ||
        null,
    );

  const [selectedLessonId, setSelectedLessonId] =
    useState(null);

  const [filter, setFilter] =
    useState("active");

  const [search, setSearch] =
    useState("");

  const [showSearch, setShowSearch] =
    useState(false);

  useEffect(() => {
    if (!backlogTarget?.lessonId) {
      return;
    }

    const subjectExists = subjects.some(
      (subject) => subject.id === backlogTarget.subjectId,
    );

    if (!subjectExists) {
      return;
    }

    setSelectedSubjectId(backlogTarget.subjectId);
    setSelectedLessonId(backlogTarget.lessonId);
    setFilter("all");
    setSearch("");
    setShowSearch(false);
    onBacklogTargetHandled?.();
  }, [
    backlogTarget,
    subjects,
    onBacklogTargetHandled,
  ]);

  const backlogMap =
    useMemo(() => {
      const map = new Map();

      (
        app?.backlog || []
      ).forEach((item) => {
        map.set(
          item.id,
          item,
        );
      });

      return map;
    }, [app?.backlog]);

  const curriculumBySubject =
    useMemo(() => {
      const map = new Map();

      curriculumList.forEach(
        (curriculum) => {
          if (
            curriculum?.subjectId
          ) {
            map.set(
              curriculum.subjectId,
              curriculum,
            );
          }
        },
      );

      return map;
    }, [curriculumList]);

  const subjectLessons =
    useMemo(() => {
      const map = new Map();

      curriculumList.forEach(
        (curriculum) => {
          if (
            !curriculum?.subjectId
          ) {
            return;
          }

          const rawLessons =
            getCurriculumLessons(
              curriculum,
            );

          const lessons =
            rawLessons
              .filter(
                (lesson) =>
                  lesson.taught,
              )
              .map(
                (lesson) =>
                  normalizeLesson({
                    lesson,
                    subjectId:
                      curriculum.subjectId,
                    curriculumId:
                      curriculum.id,
                    backlogItem:
                      backlogMap.get(
                        lesson.id,
                      ),
                    path:
                      lesson.path ||
                      [],
                  }),
              );

          map.set(
            curriculum.subjectId,
            lessons,
          );
        },
      );

      return map;
    }, [
      curriculumList,
      backlogMap,
    ]);

  const subjectStats =
    useMemo(() => {
      const map = new Map();

      subjects.forEach(
        (subject) => {
          const lessons =
            subjectLessons.get(
              subject.id,
            ) || [];

          const active =
            lessons.filter(
              (lesson) =>
                lesson.state !==
                "complete",
            ).length;

          const mastered =
            lessons.filter(
              (lesson) =>
                lesson.state ===
                "complete",
            ).length;

          map.set(
            subject.id,
            {
              total:
                lessons.length,
              active,
              mastered,
              progress:
                getNodeProgress(
                  lessons,
                ),
            },
          );
        },
      );

      return map;
    }, [
      subjects,
      subjectLessons,
    ]);

  const selectedSubject =
    subjects.find(
      (subject) =>
        subject.id ===
        selectedSubjectId,
    ) ||
    subjects[0] ||
    null;

  const currentLessons =
    selectedSubject
      ? subjectLessons.get(
          selectedSubject.id,
        ) || []
      : [];

  const filteredLessons =
    useMemo(() => {
      let result =
        [...currentLessons];

      if (
        filter === "active"
      ) {
        result =
          result.filter(
            (lesson) =>
              lesson.state !==
              "complete",
          );
      }

      if (
        filter === "mastered"
      ) {
        result =
          result.filter(
            (lesson) =>
              lesson.state ===
              "complete",
          );
      }

      if (
        filter ===
        "not-started"
      ) {
        result =
          result.filter(
            (lesson) =>
              lesson.state ===
              "severe",
          );
      }

      if (
        filter ===
        "practice"
      ) {
        result =
          result.filter(
            (lesson) =>
              lesson.state ===
              "medium",
          );
      }

      if (
        filter === "review"
      ) {
        result =
          result.filter(
            (lesson) =>
              lesson.state ===
              "review",
          );
      }

      if (
        filter === "mastery"
      ) {
        result =
          result.filter(
            (lesson) =>
              lesson.state ===
              "mastery",
          );
      }

      const query =
        search
          .trim()
          .toLowerCase();

      if (query) {
        result =
          result.filter(
            (lesson) => {
              const title =
                lesson.title
                  ?.toLowerCase() ||
                "";

              const path =
                lesson.path
                  ?.map(
                    (item) =>
                      item?.title ||
                      "",
                  )
                  .join(" ")
                  .toLowerCase() ||
                "";

              return (
                title.includes(
                  query,
                ) ||
                path.includes(
                  query,
                )
              );
            },
          );
      }

      result.sort(
        (a, b) =>
          b.score - a.score,
      );

      return result;
    }, [
      currentLessons,
      filter,
      search,
    ]);

  const displayLessons =
    useMemo(() => {
      if (filter === "mastered") {
        return filteredLessons;
      }

      const masteredLessons = currentLessons.filter(
        (lesson) => lesson.state === "complete",
      );

      const visibleIds = new Set(
        filteredLessons.map((lesson) => lesson.id),
      );

      return [
        ...filteredLessons,
        ...masteredLessons.filter(
          (lesson) => !visibleIds.has(lesson.id),
        ),
      ].sort((a, b) => b.score - a.score);
    }, [
      currentLessons,
      filteredLessons,
      filter,
    ]);

  const filteredLessonMap =
    useMemo(() => {
      const map = new Map();

      displayLessons.forEach(
        (lesson) =>
          map.set(
            lesson.id,
            lesson,
          ),
      );

      return map;
    }, [displayLessons]);

  const displayCurriculum =
    useMemo(() => {
      const cloneNode = (
        node,
      ) => {
        if (
          node.type ===
          "lesson"
        ) {
          return filteredLessonMap.has(
            node.id,
          )
            ? node
            : null;
        }

        const children =
          Array.isArray(
            node.children,
          )
            ? node.children
                .map(
                  cloneNode,
                )
                .filter(Boolean)
            : [];

        if (
          children.length ===
          0
        ) {
          return null;
        }

        return {
          ...node,
          children,
        };
      };

      const curriculum =
        selectedSubject
          ? curriculumBySubject.get(
              selectedSubject.id,
            )
          : null;

      if (!curriculum) {
        return null;
      }

      return {
        ...curriculum,
        children:
          Array.isArray(
            curriculum.children,
          )
            ? curriculum.children
                .map(
                  cloneNode,
                )
                .filter(
                  Boolean,
                )
            : [],
      };
    }, [
      selectedSubject,
      curriculumBySubject,
      filteredLessonMap,
    ]);

  const summary =
    useMemo(() => {
      const all =
        currentLessons;

      return {
        active:
          all.filter(
            (lesson) =>
              lesson.state !==
              "complete",
          ).length,

        mastered:
          all.filter(
            (lesson) =>
              lesson.state ===
              "complete",
          ).length,

        notStarted:
          all.filter(
            (lesson) =>
              lesson.state ===
              "severe",
          ).length,

        progress:
          getNodeProgress(all),
      };
    }, [currentLessons]);

  const handleAction = (
    lesson,
    action,
  ) => {
    if (
      !app?.updateCurriculumLesson
    ) {
      return;
    }

    const subject =
      subjects.find(
        (item) =>
          item.id ===
          lesson.subjectId,
      );

    const field =
      actionField[action];

    const wasCompleted =
      Boolean(
        lesson[field],
      );

    app.updateCurriculumLesson(
      lesson.subjectId,
      lesson.id,
      action,
    );

    notify?.(
      `${subject?.name || "Subject"} — ${
        lesson.title
      }: ${
        wasCompleted
          ? `${getActionLabel(
              action,
            )} undone`
          : `${getActionLabel(
              action,
            )} completed`
      }`,
    );
  };

  const handleSubjectChange =
    (id) => {
      setSelectedSubjectId(
        id,
      );

      setSelectedLessonId(
        null,
      );
    };

  const handleLessonSelect =
    (id) => {
      setSelectedLessonId(
        (current) =>
          current === id
            ? null
            : id,
      );
    };

  const clearSearch = () => {
    setSearch("");
    setShowSearch(false);
  };

  if (!selectedSubject) {
    return (
      <div className="view-stack backlog-page">
        <style>{backlogStyles}</style>

        <section className="page-heading">
          <div>
            <div className="eyebrow">
              Curriculum progress
            </div>

            <h1>
              Study Backlog
            </h1>

            <p>
              Build your curriculum from
              Subjects to start tracking
              your learning progress.
            </p>
          </div>

          <div className="page-heading-icon">
            <GraduationCap
              size={22}
            />
          </div>
        </section>

        <div className="card backlog-empty-state">
          <div className="backlog-empty-state-icon">
            <BookOpen size={26} />
          </div>

          <h2>
            No subjects available
          </h2>

          <p>
            Create a subject and add its
            curriculum from the Subjects page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="view-stack backlog-page">
      <style>{backlogStyles}</style>

      <section className="page-heading backlog-heading">
        <div>
          <div className="eyebrow">
            Curriculum explorer
          </div>

          <h1>
            Study Backlog
          </h1>

          <p>
            Browse your taught curriculum and
            work through each learning stage.
          </p>
        </div>

        <div className="page-heading-icon">
          <GraduationCap
            size={22}
          />
        </div>
      </section>

      <section className="backlog-workspace">
        <SubjectSidebar
          subjects={subjects}
          selectedSubjectId={
            selectedSubject.id
          }
          onSelect={
            handleSubjectChange
          }
          subjectStats={
            subjectStats
          }
        />

        <main className="backlog-main">
          <div className="backlog-topbar card">
            <div className="backlog-topbar-left">
              <div
                className="backlog-current-dot"
                style={{
                  background:
                    selectedSubject.color ||
                    "currentColor",
                }}
              />

              <div>
                <span className="backlog-current-label">
                  Current subject
                </span>

                <strong>
                  {selectedSubject.name}
                </strong>
              </div>
            </div>

            <div className="backlog-topbar-actions">
              <select
                value={filter}
                onChange={(event) =>
                  setFilter(
                    event.target.value,
                  )
                }
                className="backlog-filter-select"
              >
                <option value="active">
                  Active
                </option>

                <option value="all">
                  All taught
                </option>

                <option value="not-started">
                  Not started
                </option>

                <option value="practice">
                  Needs practice
                </option>

                <option value="review">
                  Needs review
                </option>

                <option value="mastery">
                  Needs mastery
                </option>

                <option value="mastered">
                  Mastered
                </option>
              </select>

              {showSearch ? (
                <div className="backlog-search">
                  <Search
                    size={15}
                  />

                  <input
                    autoFocus
                    value={search}
                    onChange={(
                      event,
                    ) =>
                      setSearch(
                        event.target
                          .value,
                      )
                    }
                    placeholder="Search lessons..."
                  />

                  <button
                    type="button"
                    onClick={
                      clearSearch
                    }
                    aria-label="Close search"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="backlog-icon-button"
                  onClick={() =>
                    setShowSearch(
                      true,
                    )
                  }
                  aria-label="Search"
                >
                  <Search
                    size={16}
                  />
                </button>
              )}
            </div>
          </div>

          <div className="backlog-quick-stats">
            <div>
              <span>
                Active
              </span>
              <strong>
                {summary.active}
              </strong>
            </div>

            <div>
              <span>
                Mastered
              </span>
              <strong>
                {summary.mastered}
              </strong>
            </div>

            <div>
              <span>
                Not started
              </span>
              <strong>
                {summary.notStarted}
              </strong>
            </div>

            <div>
              <span>
                Progress
              </span>
              <strong>
                {summary.progress}%
              </strong>
            </div>
          </div>

          <SubjectExplorer
            subject={
              selectedSubject
            }
            curriculum={
              displayCurriculum
            }
            lessons={
              displayLessons
            }
            allLessons={
              currentLessons
            }
            selectedLessonId={
              selectedLessonId
            }
            onSelectLesson={
              handleLessonSelect
            }
            onAction={
              handleAction
            }
          />

          {displayLessons.length ===
            0 && (
            <div className="card backlog-filter-empty">
              <div>
                <Check size={22} />
              </div>

              <strong>
                No lessons match this view
              </strong>

              <span>
                Try another filter or search
                term.
              </span>

              <button
                type="button"
                className="button button-secondary"
                onClick={() => {
                  setFilter(
                    "active",
                  );
                  setSearch("");
                  setSelectedLessonId(
                    null,
                  );
                }}
              >
                Show active lessons
              </button>
            </div>
          )}
        </main>
      </section>
    </div>
  );
}

const backlogStyles = `
.backlog-page {
  --backlog-ease: 220ms cubic-bezier(.2,.8,.2,1);
  --backlog-soft-ease: 300ms cubic-bezier(.16,1,.3,1);
}

.backlog-page .page-heading {
  margin-bottom: 2px;
}

.backlog-page .page-heading-icon {
  transition:
    transform var(--backlog-ease),
    box-shadow var(--backlog-ease);
}

.backlog-page .page-heading-icon:hover {
  transform: translateY(-2px) rotate(-3deg);
}

.backlog-workspace {
  display: grid;
  grid-template-columns: 235px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}

.backlog-sidebar {
  position: sticky;
  top: 12px;
  overflow: hidden;
  padding: 0 !important;
}

.backlog-sidebar-header {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 15px 14px 12px;
  border-bottom: 1px solid color-mix(in srgb, currentColor 8%, transparent);
}

.backlog-sidebar-header strong {
  font-size: 14px;
}

.backlog-sidebar-list {
  display: flex;
  flex-direction: column;
  padding: 7px;
  gap: 3px;
}

.backlog-subject-item {
  position: relative;
  width: 100%;
  display: grid;
  grid-template-columns: 3px 31px minmax(0,1fr) auto 14px;
  align-items: center;
  gap: 8px;
  min-height: 52px;
  padding: 7px 8px 7px 0;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--backlog-ease),
    transform var(--backlog-ease),
    box-shadow var(--backlog-ease);
}

.backlog-subject-item:hover {
  background: color-mix(in srgb, currentColor 5%, transparent);
  transform: translateX(2px);
}

.backlog-subject-item.is-selected {
  background: color-mix(in srgb, currentColor 7%, transparent);
  box-shadow: inset 2px 0 0 currentColor;
}

.backlog-subject-color {
  align-self: stretch;
  min-height: 28px;
  border-radius: 0 5px 5px 0;
  opacity: .8;
}

.backlog-subject-item-icon {
  width: 31px;
  height: 31px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  background: color-mix(in srgb, currentColor 7%, transparent);
  opacity: .78;
}

.backlog-subject-item-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.backlog-subject-item-copy strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11px;
  font-weight: 750;
}

.backlog-subject-item-copy small {
  font-size: 8px;
  opacity: .48;
}

.backlog-subject-mastered {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 8px;
  font-weight: 700;
  opacity: .62;
}

.backlog-subject-item-arrow {
  opacity: .28;
  transition:
    transform var(--backlog-ease),
    opacity var(--backlog-ease);
}

.backlog-subject-item:hover .backlog-subject-item-arrow,
.backlog-subject-item.is-selected .backlog-subject-item-arrow {
  opacity: .72;
  transform: translateX(2px);
}

.backlog-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.backlog-topbar {
  min-height: 66px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 13px !important;
}

.backlog-topbar-left {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.backlog-current-dot {
  flex: 0 0 auto;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  box-shadow: 0 0 0 4px color-mix(in srgb, currentColor 6%, transparent);
}

.backlog-topbar-left > div:last-child {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.backlog-current-label {
  font-size: 8px;
  font-weight: 700;
  letter-spacing: .05em;
  text-transform: uppercase;
  opacity: .43;
}

.backlog-topbar-left strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
}

.backlog-topbar-actions {
  display: flex;
  align-items: center;
  gap: 7px;
}

.backlog-filter-select {
  min-width: 125px;
  min-height: 34px;
  padding: 0 28px 0 10px;
  border-radius: 9px;
  font-size: 10px;
}

.backlog-icon-button {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border: 1px solid color-mix(in srgb, currentColor 9%, transparent);
  border-radius: 9px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition:
    transform var(--backlog-ease),
    background var(--backlog-ease),
    border-color var(--backlog-ease);
}

.backlog-icon-button:hover {
  transform: translateY(-1px);
  background: color-mix(in srgb, currentColor 5%, transparent);
  border-color: color-mix(in srgb, currentColor 15%, transparent);
}

.backlog-search {
  width: 210px;
  height: 34px;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 0 7px 0 10px;
  border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, currentColor 2%, transparent);
  animation: backlogSearchIn 180ms ease both;
}

@keyframes backlogSearchIn {
  from {
    opacity: 0;
    width: 150px;
  }
  to {
    opacity: 1;
    width: 210px;
  }
}

.backlog-search > svg {
  opacity: .45;
  flex: 0 0 auto;
}

.backlog-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font-size: 10px;
}

.backlog-search button {
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  opacity: .45;
}

.backlog-search button:hover {
  opacity: 1;
  background: color-mix(in srgb, currentColor 6%, transparent);
}

.backlog-quick-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0,1fr));
  gap: 8px;
}

.backlog-quick-stats > div {
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, currentColor 7%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, currentColor 2%, transparent);
}

.backlog-quick-stats span {
  font-size: 9px;
  opacity: .48;
}

.backlog-quick-stats strong {
  font-size: 12px;
}

.explorer-panel {
  overflow: hidden;
  padding: 0 !important;
}

.explorer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 17px 17px 14px;
  border-bottom: 1px solid color-mix(in srgb, currentColor 8%, transparent);
}

.explorer-header-main {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 11px;
}

.explorer-subject-icon {
  flex: 0 0 auto;
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  color: var(--subject-color);
  background: color-mix(in srgb, var(--subject-color) 10%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--subject-color) 13%, transparent);
}

.explorer-title-area {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.explorer-breadcrumb {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 8px;
  opacity: .42;
}

.explorer-breadcrumb strong {
  color: inherit;
  opacity: .85;
}

.explorer-title-area h2 {
  margin: 0;
  font-size: 17px;
  line-height: 1.1;
}

.explorer-title-area > span:last-child {
  font-size: 9px;
  opacity: .45;
}

.explorer-header-progress {
  width: 145px;
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.explorer-header-progress strong {
  font-size: 18px;
  letter-spacing: -.04em;
}

.explorer-header-progress > span {
  font-size: 8px;
  opacity: .45;
}

.explorer-header-track {
  width: 100%;
  height: 5px;
  margin-top: 3px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 8%, transparent);
}

.explorer-header-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  transition: width 500ms var(--backlog-soft-ease);
}

.explorer-toolbar {
  min-height: 41px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 14px;
  border-bottom: 1px solid color-mix(in srgb, currentColor 6%, transparent);
  background: color-mix(in srgb, currentColor 2%, transparent);
}

.explorer-location {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 9px;
  opacity: .5;
}

.explorer-toolbar-button {
  padding: 5px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font-size: 9px;
  cursor: pointer;
  opacity: .55;
  transition:
    opacity var(--backlog-ease),
    background var(--backlog-ease);
}

.explorer-toolbar-button:hover {
  opacity: 1;
  background: color-mix(in srgb, currentColor 6%, transparent);
}

.explorer-tree {
  padding: 9px;
}

.explorer-folder {
  position: relative;
}

.explorer-folder.level-1 {
  margin-left: 14px;
}

.explorer-folder.level-2 {
  margin-left: 14px;
}

.explorer-folder.level-3 {
  margin-left: 14px;
}

.explorer-folder-row {
  width: 100%;
  min-height: 38px;
  display: grid;
  grid-template-columns: 17px 25px minmax(0,1fr) 30px 100px;
  align-items: center;
  gap: 5px;
  padding: 5px 7px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--backlog-ease),
    transform var(--backlog-ease);
}

.explorer-folder-row:hover {
  background: color-mix(in srgb, currentColor 4%, transparent);
}

.explorer-folder-row.is-open {
  background: color-mix(in srgb, currentColor 2.5%, transparent);
}

.explorer-folder-arrow {
  display: grid;
  place-items: center;
  opacity: .38;
}

.explorer-folder-icon {
  width: 25px;
  height: 25px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  opacity: .65;
}

.explorer-folder-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10px;
  font-weight: 700;
}

.explorer-folder-count {
  justify-self: end;
  min-width: 20px;
  padding: 3px 5px;
  border-radius: 5px;
  font-size: 8px;
  text-align: center;
  background: color-mix(in srgb, currentColor 6%, transparent);
  opacity: .52;
}

.explorer-folder-progress {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 8px;
  opacity: .46;
}

.explorer-folder-track {
  flex: 1;
  height: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 8%, transparent);
}

.explorer-folder-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: currentColor;
  transition: width 450ms var(--backlog-soft-ease);
}

.explorer-folder-children {
  position: relative;
  margin-left: 12px;
  padding-left: 10px;
  border-left: 1px solid color-mix(in srgb, currentColor 7%, transparent);
  animation: explorerChildrenIn 180ms ease both;
}

@keyframes explorerChildrenIn {
  from {
    opacity: 0;
    transform: translateY(-3px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.explorer-lesson {
  position: relative;
  margin: 3px 0;
  border-radius: 8px;
  transition:
    background var(--backlog-ease),
    box-shadow var(--backlog-ease),
    transform var(--backlog-ease);
}

/* Lesson state colors */
.explorer-lesson {
  --lesson-state-color: currentColor;
}

.explorer-lesson.state-severe {
  --lesson-state-color: #ef4444;
}

.explorer-lesson.state-medium {
  --lesson-state-color: #3b82f6;
}

.explorer-lesson.state-review {
  --lesson-state-color: #f59e0b;
}

.explorer-lesson.state-mastery {
  --lesson-state-color: #8b5cf6;
}

.explorer-lesson.state-complete {
  --lesson-state-color: #22c55e;
}

.explorer-lesson .explorer-lesson-icon {
  color: var(--lesson-state-color);
  background: color-mix(in srgb, var(--lesson-state-color) 10%, transparent);
}

.explorer-lesson .explorer-lesson-status {
  color: var(--lesson-state-color);
  opacity: .72;
}

.explorer-lesson .explorer-mini-track span {
  background: var(--lesson-state-color);
}

.explorer-lesson .explorer-mini-track {
  background: color-mix(in srgb, var(--lesson-state-color) 13%, transparent);
}

.explorer-lesson.is-selected {
  box-shadow: inset 2px 0 0 var(--lesson-state-color);
}

.explorer-lesson:hover {
  background: color-mix(in srgb, currentColor 4%, transparent);
}

.explorer-lesson.is-selected {
  background: color-mix(in srgb, currentColor 5.5%, transparent);
  box-shadow: inset 2px 0 0 currentColor;
}

.explorer-lesson.is-complete {
  opacity: .72;
}

.explorer-lesson.is-complete:hover {
  opacity: .95;
}

.explorer-lesson-row {
  width: 100%;
  min-height: 42px;
  display: grid;
  grid-template-columns: 27px minmax(0,1fr) 95px 21px 17px;
  align-items: center;
  gap: 8px;
  padding: 6px 9px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.explorer-lesson-icon {
  width: 27px;
  height: 27px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  background: color-mix(in srgb, currentColor 6%, transparent);
  opacity: .55;
  transition:
    transform var(--backlog-ease),
    opacity var(--backlog-ease);
}

.explorer-lesson-icon.is-mastered {
  opacity: .9;
  background: color-mix(in srgb, currentColor 8%, transparent);
}

.explorer-lesson:hover .explorer-lesson-icon {
  transform: scale(1.05);
  opacity: .85;
}

.explorer-lesson-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.explorer-lesson-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10px;
  font-weight: 650;
}

.explorer-lesson-status {
  font-size: 8px;
  opacity: .45;
}

.explorer-lesson-progress {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 8px;
  opacity: .48;
}

.explorer-mini-track {
  flex: 1;
  height: 4px;
  min-width: 35px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 8%, transparent);
}

.explorer-mini-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: currentColor;
  transition: width 450ms var(--backlog-soft-ease);
}

.explorer-check {
  width: 17px;
  height: 17px;
  display: grid;
  place-items: center;
  border-radius: 5px;
  background: color-mix(in srgb, currentColor 7%, transparent);
  opacity: .68;
}

.explorer-lesson-arrow {
  display: grid;
  place-items: center;
  opacity: .28;
  transition:
    opacity var(--backlog-ease),
    transform var(--backlog-ease);
}

.explorer-lesson:hover .explorer-lesson-arrow,
.explorer-lesson.is-selected .explorer-lesson-arrow {
  opacity: .78;
}

.explorer-lesson.is-selected .explorer-lesson-arrow {
  transform: translateY(1px);
}

.explorer-lesson-expanded {
  margin: 0 7px 7px 34px;
  border-top: 1px solid color-mix(in srgb, currentColor 7%, transparent);
  animation: lessonExpand 220ms var(--backlog-soft-ease) both;
}

@keyframes lessonExpand {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.backlog-lesson-details {
  padding: 12px 3px 5px;
}

.backlog-details-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.backlog-details-header > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.backlog-details-label {
  font-size: 8px;
  text-transform: uppercase;
  letter-spacing: .05em;
  opacity: .42;
}

.backlog-details-header strong {
  font-size: 11px;
}

.backlog-details-count {
  min-width: 28px;
  height: 23px;
  display: grid;
  place-items: center;
  padding: 0 6px;
  border-radius: 7px;
  font-size: 9px;
  font-weight: 700;
  background: color-mix(in srgb, currentColor 6%, transparent);
}

.backlog-progress-large {
  width: 100%;
  height: 5px;
  overflow: hidden;
  margin: 7px 0 10px;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 8%, transparent);
}

.backlog-progress-large.state-severe { --progress-color: #ef4444; }
.backlog-progress-large.state-medium { --progress-color: #3b82f6; }
.backlog-progress-large.state-review { --progress-color: #f59e0b; }
.backlog-progress-large.state-mastery { --progress-color: #8b5cf6; }
.backlog-progress-large.state-complete { --progress-color: #22c55e; }

.backlog-progress-large span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--progress-color, currentColor);
  transition: width 500ms var(--backlog-soft-ease);
}

.backlog-stage-grid {
  display: grid;
  grid-template-columns: repeat(4,minmax(0,1fr));
  gap: 6px;
}

.backlog-stage {
  --stage-color: currentColor;
  --stage-bg: color-mix(in srgb, var(--stage-color) 5%, transparent);
  --stage-border: color-mix(in srgb, var(--stage-color) 18%, transparent);
  color: var(--stage-color);
  border-color: var(--stage-border);
  background: var(--stage-bg);
  min-width: 0;
  display: grid;
  grid-template-columns: 24px minmax(0,1fr) 15px;
  align-items: center;
  gap: 6px;
  padding: 7px;
  border: 1px solid color-mix(in srgb, currentColor 8%, transparent);
  border-color: var(--stage-border);
  border-radius: 8px;
  text-align: left;
  cursor: pointer;
  transition:
    transform var(--backlog-ease),
    background var(--backlog-ease),
    border-color var(--backlog-ease),
    box-shadow var(--backlog-ease);
}

.backlog-stage.study {
  --stage-color: #3b82f6;
}

.backlog-stage.practice {
  --stage-color: #8b5cf6;
}

.backlog-stage.review {
  --stage-color: #f59e0b;
}

.backlog-stage.master {
  --stage-color: #22c55e;
}

.backlog-stage:hover {
  transform: translateY(-1px);
  background: color-mix(in srgb, var(--stage-color) 10%, transparent);
  border-color: color-mix(in srgb, var(--stage-color) 30%, transparent);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--stage-color) 10%, transparent);
}

.backlog-stage.is-complete {
  background: color-mix(in srgb, var(--stage-color) 10%, transparent);
  border-color: color-mix(in srgb, var(--stage-color) 24%, transparent);
}

.backlog-stage-icon {
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 6px;
  background: color-mix(in srgb, var(--stage-color) 13%, transparent);
  color: var(--stage-color);
  opacity: .9;
}

.backlog-stage-content {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.backlog-stage-content strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 9px;
}

.backlog-stage-content small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 7px;
  opacity: .45;
}

.backlog-stage-status {
  display: grid;
  place-items: center;
  opacity: .72;
}

.backlog-details-footer {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 9px;
  font-size: 8px;
  opacity: .45;
}

.backlog-mastered-label {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-weight: 700;
  opacity: .85;
}

.explorer-empty,
.backlog-filter-empty,
.backlog-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 180px;
  padding: 25px;
  text-align: center;
}

.explorer-empty {
  min-height: 150px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 2.5%, transparent);
}

.explorer-empty svg,
.backlog-filter-empty > div,
.backlog-empty-state-icon {
  opacity: .45;
}

.explorer-empty strong,
.backlog-filter-empty strong,
.backlog-empty-state h2 {
  font-size: 12px;
}

.explorer-empty span,
.backlog-filter-empty span,
.backlog-empty-state p {
  max-width: 420px;
  margin: 0;
  font-size: 9px;
  line-height: 1.5;
  opacity: .45;
}

.backlog-filter-empty {
  min-height: 140px;
  border: 1px dashed color-mix(in srgb, currentColor 10%, transparent);
}

.backlog-filter-empty button {
  margin-top: 5px;
}

.backlog-empty-state-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: color-mix(in srgb, currentColor 7%, transparent);
}

.backlog-empty-state h2 {
  margin: 0;
  font-size: 15px;
}

@media (max-width: 950px) {
  .backlog-workspace {
    grid-template-columns: 190px minmax(0,1fr);
  }

  .backlog-stage-grid {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }

  .explorer-folder-row {
    grid-template-columns: 17px 25px minmax(0,1fr) 30px 80px;
  }
}

@media (max-width: 760px) {
  .backlog-workspace {
    grid-template-columns: 1fr;
  }

  .backlog-sidebar {
    position: static;
  }

  .backlog-sidebar-list {
    display: grid;
    grid-template-columns: repeat(2,minmax(0,1fr));
  }

  .backlog-subject-item {
    min-width: 0;
  }

  .backlog-topbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .backlog-topbar-actions {
    width: 100%;
  }

  .backlog-filter-select {
    flex: 1;
  }

  .backlog-search {
    flex: 1;
    width: auto;
  }

  @keyframes backlogSearchIn {
    from {
      opacity: 0;
      transform: translateX(5px);
    }

    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  .backlog-quick-stats {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }

  .explorer-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .explorer-header-progress {
    width: 100%;
    align-items: flex-start;
  }

  .explorer-header-track {
    width: 100%;
  }

  .explorer-folder-progress {
    display: none;
  }

  .explorer-folder-row {
    grid-template-columns: 17px 25px minmax(0,1fr) 30px;
  }
}

@media (max-width: 520px) {
  .backlog-sidebar-list {
    grid-template-columns: 1fr;
  }

  .backlog-quick-stats {
    gap: 6px;
  }

  .backlog-quick-stats > div {
    padding: 7px;
  }

  .explorer-tree {
    padding: 5px;
  }

  .explorer-lesson-row {
    grid-template-columns: 27px minmax(0,1fr) 17px;
  }

  .explorer-lesson-progress {
    display: none;
  }

  .explorer-check {
    display: none;
  }

  .explorer-folder-children {
    margin-left: 7px;
    padding-left: 7px;
  }

  .explorer-lesson-expanded {
    margin-left: 29px;
  }

  .backlog-stage-grid {
    grid-template-columns: 1fr 1fr;
  }

  .backlog-stage {
    grid-template-columns: 24px minmax(0,1fr);
  }

  .backlog-stage-status {
    display: none;
  }

  .explorer-folder-name {
    font-size: 9px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .backlog-page *,
  .backlog-page *::before,
  .backlog-page *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
`;
