import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock3,
  GraduationCap,
  Pencil,
  RotateCcw,
  Star,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  ACTIONS,
  getActionLabel,
  getCurriculumLessons,
} from "../utils/curriculumBacklog";

const actionConfig = {
  [ACTIONS.STUDY]: {
    icon: BookOpen,
    className: "study",
  },

  [ACTIONS.PRACTICE]: {
    icon: Pencil,
    className: "practice",
  },

  [ACTIONS.REVIEW]: {
    icon: RotateCcw,
    className: "review",
  },

  [ACTIONS.MASTER]: {
    icon: Star,
    className: "master",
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

const getPathLabel = (path = []) =>
  path
    .map((item) =>
      typeof item === "string"
        ? item
        : item?.title || "",
    )
    .filter(Boolean)
    .join(" / ");

const getLessonState = (lesson) => {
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

const getStateClass = (state) => {
  switch (state) {
    case "severe":
      return "backlog-severe";

    case "medium":
      return "backlog-medium";

    case "review":
      return "backlog-review";

    case "mastery":
      return "backlog-mastery";

    case "complete":
      return "backlog-complete";

    default:
      return "";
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

  return Math.round((completed / 4) * 100);
};

const getMissingActions = (lesson) =>
  actionOrder.filter(
    (action) => !lesson?.[actionField[action]],
  );

const getCompletedActions = (lesson) =>
  actionOrder.filter(
    (action) => Boolean(lesson?.[actionField[action]]),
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

const getLessonScore = (lesson) => {
  const state = getLessonState(lesson);

  const stateScore = {
    severe: 100,
    medium: 75,
    review: 50,
    mastery: 30,
    complete: 0,
    "not-taught": 0,
  };

  const lastDate = getLastHistoryDate(lesson);

  if (!lastDate) {
    return stateScore[state] + 40;
  }

  const age =
    Math.max(
      0,
      Math.floor(
        (Date.now() - lastDate.getTime()) /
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
}) => {
  const source = backlogItem || lesson;

  const state = getLessonState(source);

  return {
    ...source,

    id: lesson.id,

    subjectId,

    curriculumId,

    title: lesson.title,

    type: "lesson",

    taught: Boolean(source.taught),

    studied: Boolean(source.studied),

    practiced: Boolean(source.practiced),

    reviewed: Boolean(source.reviewed),

    mastered: Boolean(source.mastered),

    state,

    stateLabel: getStateLabel(state),

    progress: getProgress(source),

    missingActions: getMissingActions(source),

    missingActionLabels: getMissingActions(
      source,
    ).map(getActionLabel),

    completedActions: getCompletedActions(
      source,
    ),

    completedActionLabels:
      getCompletedActions(source).map(
        getActionLabel,
      ),

    nextAction:
      getMissingActions(source)[0] || null,

    nextActionLabel:
      getMissingActions(source).length
        ? getActionLabel(
            getMissingActions(source)[0],
          )
        : null,

    lastHistoryDate:
      getLastHistoryDate(source)?.toISOString() ||
      null,

    path: lesson.path || [],

    score: getLessonScore(source),
  };
};

function StageButton({
  lesson,
  action,
  onAction,
}) {
  const config = actionConfig[action];

  const Icon = config.icon;

  const field = actionField[action];

  const completed = Boolean(
    lesson[field],
  );

  return (
    <button
      type="button"
      className={`backlog-stage-button ${config.className}${
        completed ? " is-complete" : ""
      }`}
      onClick={() =>
        onAction(lesson, action)
      }
      aria-pressed={completed}
      title={
        completed
          ? `Undo ${getActionLabel(action)}`
          : getActionLabel(action)
      }
    >
      <span className="backlog-stage-icon">
        {completed ? (
          <Check size={15} />
        ) : (
          <Icon size={15} />
        )}
      </span>

      <span className="backlog-stage-copy">
        <strong>
          {getActionLabel(action)}
        </strong>

        <small>
          {completed
            ? "Completed"
            : action === ACTIONS.STUDY
              ? "Build understanding"
              : action === ACTIONS.PRACTICE
                ? "Solve and apply"
                : action === ACTIONS.REVIEW
                  ? "Reinforce memory"
                  : "Confirm mastery"}
        </small>
      </span>

      <span className="backlog-stage-check">
        {completed ? (
          <Check size={14} />
        ) : null}
      </span>
    </button>
  );
}

function LessonDetails({
  lesson,
  onAction,
}) {
  return (
    <div className="backlog-lesson-details">
      <div className="backlog-detail-top">
        <div>
          <span className="backlog-detail-eyebrow">
            Learning progress
          </span>

          <strong>
            {lesson.progress}% complete
          </strong>
        </div>

        <span className="backlog-detail-count">
          {lesson.completedActions.length}/4
        </span>
      </div>

      <div className="backlog-detail-progress">
        <span
          style={{
            width: `${lesson.progress}%`,
          }}
        />
      </div>

      <div className="backlog-stage-grid">
        {actionOrder.map((action) => (
          <StageButton
            key={action}
            lesson={lesson}
            action={action}
            onAction={onAction}
          />
        ))}
      </div>

      <div className="backlog-detail-footer">
        <div className="backlog-detail-info">
          <span>
            {lesson.missingActions.length > 0
              ? `${lesson.missingActions.length} step${
                  lesson.missingActions.length === 1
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
        </div>

        {lesson.state === "complete" && (
          <div className="backlog-mastered-note">
            <Check size={14} />
            <span>Mastered</span>
          </div>
        )}
      </div>
    </div>
  );
}

function LessonRow({
  lesson,
  onAction,
}) {
  const [expanded, setExpanded] =
    useState(false);

  const StateIcon = getStateIcon(
    lesson.state,
  );

  const isComplete =
    lesson.state === "complete";

  return (
    <article
      className={`backlog-lesson ${
        getStateClass(lesson.state)
      }${
        expanded
          ? " is-expanded"
          : ""
      }${
        isComplete
          ? " is-mastered"
          : ""
      }`}
    >
      <button
        type="button"
        className="backlog-lesson-main"
        onClick={() =>
          setExpanded(
            (value) => !value,
          )
        }
        aria-expanded={expanded}
      >
        <span
          className={`backlog-lesson-state ${
            isComplete
              ? "is-complete"
              : ""
          }`}
        >
          {isComplete ? (
            <Check size={16} />
          ) : (
            <StateIcon size={16} />
          )}
        </span>

        <span className="backlog-lesson-copy">
          <span className="backlog-lesson-title-row">
            <strong>
              {lesson.title}
            </strong>

            {isComplete && (
              <span className="backlog-complete-mark">
                <Check size={12} />
                Mastered
              </span>
            )}
          </span>

          {lesson.path?.length > 0 && (
            <span className="backlog-path">
              {getPathLabel(
                lesson.path,
              )}
            </span>
          )}

          <span className="backlog-lesson-state-label">
            {lesson.stateLabel}
          </span>
        </span>

        <span className="backlog-lesson-progress">
          <span className="backlog-progress-track">
            <span
              className="backlog-progress-fill"
              style={{
                width: `${lesson.progress}%`,
              }}
            />
          </span>

          <span>
            {lesson.progress}%
          </span>
        </span>

        <span className="backlog-lesson-chevron">
          {expanded ? (
            <ChevronDown size={17} />
          ) : (
            <ChevronRight size={17} />
          )}
        </span>
      </button>

      {expanded && (
        <div className="backlog-details-shell">
          <LessonDetails
            lesson={lesson}
            onAction={onAction}
          />
        </div>
      )}
    </article>
  );
}

function SubjectCard({
  subject,
  lessons,
  open,
  onToggle,
  onAction,
}) {
  const taughtCount =
    lessons.length;

  const masteredCount =
    lessons.filter(
      (lesson) =>
        lesson.state === "complete",
    ).length;

  const averageProgress =
    taughtCount > 0
      ? Math.round(
          lessons.reduce(
            (sum, lesson) =>
              sum + lesson.progress,
            0,
          ) / taughtCount,
        )
      : 0;

  const activeCount =
    lessons.filter(
      (lesson) =>
        lesson.state !==
        "complete",
    ).length;

  return (
    <section
      className={`backlog-subject-card card${
        open
          ? " is-open"
          : ""
      }`}
    >
      <button
        type="button"
        className="backlog-subject-trigger"
        onClick={onToggle}
        aria-expanded={open}
      >
        <span
          className="backlog-subject-accent"
          style={{
            background:
              subject.color ||
              "currentColor",
          }}
        />

        <span className="backlog-subject-icon">
          <BookOpen size={18} />
        </span>

        <span className="backlog-subject-main">
          <span className="backlog-subject-name">
            {subject.name}
          </span>

          <span className="backlog-subject-meta">
            {taughtCount}{" "}
            {taughtCount === 1
              ? "lesson"
              : "lessons"}
            <span>•</span>
            {activeCount} active
            {masteredCount > 0 && (
              <>
                <span>•</span>
                {masteredCount} mastered
              </>
            )}
          </span>
        </span>

        <span className="backlog-subject-progress">
          <span className="backlog-subject-progress-label">
            {averageProgress}%
          </span>

          <span className="backlog-subject-progress-track">
            <span
              style={{
                width: `${averageProgress}%`,
                background:
                  subject.color ||
                  "currentColor",
              }}
            />
          </span>
        </span>

        <span className="backlog-subject-chevron">
          {open ? (
            <ChevronDown size={18} />
          ) : (
            <ChevronRight size={18} />
          )}
        </span>
      </button>

      {open && (
        <div className="backlog-subject-content">
          <div className="backlog-subject-summary">
            <span>
              {activeCount > 0
                ? `${activeCount} lesson${
                    activeCount === 1
                      ? ""
                      : "s"
                  } still need attention`
                : "Everything is mastered"}
            </span>

            <span>
              {averageProgress}% average progress
            </span>
          </div>

          <div className="backlog-lessons">
            {lessons.map(
              (lesson) => (
                <LessonRow
                  key={lesson.id}
                  lesson={lesson}
                  onAction={onAction}
                />
              ),
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function EmptyBacklog({
  hasTaughtLessons,
  onResetFilters,
}) {
  return (
    <section className="card backlog-empty">
      <div className="backlog-empty-icon">
        <Check size={25} />
      </div>

      <div>
        <h2>
          {hasTaughtLessons
            ? "Everything is on track"
            : "No taught lessons yet"}
        </h2>

        <p>
          {hasTaughtLessons
            ? "There are no lessons matching the current filters."
            : "Mark lessons as taught from Subjects and they will appear here automatically."}
        </p>

        {hasTaughtLessons && (
          <button
            type="button"
            className="button button-secondary"
            onClick={
              onResetFilters
            }
          >
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}

export default function StudyBacklog({
  data,
  app,
  notify,
}) {
  const [selectedSubjectId, setSelectedSubjectId] =
    useState("all");

  const [stateFilter, setStateFilter] =
    useState("active");

  const [sort, setSort] =
    useState("priority");

  const subjects =
    Array.isArray(data?.subjects)
      ? data.subjects
      : [];

  const backlogById = useMemo(() => {
    const map = new Map();

    (app.backlog || []).forEach(
      (item) => {
        map.set(item.id, item);
      },
    );

    return map;
  }, [app.backlog]);

  const allTaughtLessons =
    useMemo(() => {
      const result = [];

      const curriculumList =
        Array.isArray(
          data?.curriculum,
        )
          ? data.curriculum
          : [];

      curriculumList.forEach(
        (subjectCurriculum) => {
          if (
            !subjectCurriculum ||
            typeof subjectCurriculum !==
              "object"
          ) {
            return;
          }

          const lessons =
            getCurriculumLessons(
              subjectCurriculum,
            );

          lessons.forEach(
            (lesson) => {
              if (!lesson?.taught) {
                return;
              }

              result.push(
                normalizeLesson({
                  lesson,
                  subjectId:
                    subjectCurriculum.subjectId,
                  curriculumId:
                    subjectCurriculum.id,
                  backlogItem:
                    backlogById.get(
                      lesson.id,
                    ),
                }),
              );
            },
          );
        },
      );

      return result;
    }, [
      data?.curriculum,
      backlogById,
    ]);

  const subjectStats =
    useMemo(() => {
      const map = new Map();

      allTaughtLessons.forEach(
        (lesson) => {
          const current =
            map.get(
              lesson.subjectId,
            ) || {
              total: 0,
              active: 0,
              mastered: 0,
              progress: 0,
            };

          current.total += 1;

          if (
            lesson.state ===
            "complete"
          ) {
            current.mastered += 1;
          } else {
            current.active += 1;
          }

          current.progress +=
            lesson.progress;

          map.set(
            lesson.subjectId,
            current,
          );
        },
      );

      map.forEach(
        (value) => {
          value.averageProgress =
            value.total
              ? Math.round(
                  value.progress /
                    value.total,
                )
              : 0;
        },
      );

      return map;
    }, [allTaughtLessons]);

  const filteredLessons =
    useMemo(() => {
      let items = [
        ...allTaughtLessons,
      ];

      if (
        selectedSubjectId !==
        "all"
      ) {
        items =
          items.filter(
            (lesson) =>
              lesson.subjectId ===
              selectedSubjectId,
          );
      }

      if (
        stateFilter ===
        "active"
      ) {
        items =
          items.filter(
            (lesson) =>
              lesson.state !==
              "complete",
          );
      }

      if (
        stateFilter ===
        "severe"
      ) {
        items =
          items.filter(
            (lesson) =>
              lesson.state ===
              "severe",
          );
      }

      if (
        stateFilter ===
        "medium"
      ) {
        items =
          items.filter(
            (lesson) =>
              lesson.state ===
              "medium",
          );
      }

      if (
        stateFilter ===
        "review"
      ) {
        items =
          items.filter(
            (lesson) =>
              lesson.state ===
              "review",
          );
      }

      if (
        stateFilter ===
        "mastery"
      ) {
        items =
          items.filter(
            (lesson) =>
              lesson.state ===
              "mastery",
          );
      }

      if (
        stateFilter ===
        "complete"
      ) {
        items =
          items.filter(
            (lesson) =>
              lesson.state ===
              "complete",
          );
      }

      if (
        sort ===
        "progress"
      ) {
        items.sort(
          (a, b) =>
            a.progress -
            b.progress,
        );
      }

      if (
        sort ===
        "title"
      ) {
        items.sort(
          (a, b) =>
            a.title.localeCompare(
              b.title,
              "en",
            ),
        );
      }

      if (
        sort ===
        "priority"
      ) {
        items.sort(
          (a, b) =>
            b.score -
            a.score,
        );
      }

      return items;
    }, [
      allTaughtLessons,
      selectedSubjectId,
      stateFilter,
      sort,
    ]);

  const groupedSubjects =
    useMemo(() => {
      const map = new Map();

      filteredLessons.forEach(
        (lesson) => {
          if (
            !map.has(
              lesson.subjectId,
            )
          ) {
            map.set(
              lesson.subjectId,
              [],
            );
          }

          map
            .get(
              lesson.subjectId,
            )
            .push(lesson);
        },
      );

      return subjects
        .map((subject) => ({
          subject,
          lessons:
            map.get(
              subject.id,
            ) || [],
        }))
        .filter(
          (group) =>
            group.lessons
              .length > 0,
        );
    }, [
      filteredLessons,
      subjects,
    ]);

  const summary = useMemo(
    () => {
      const active =
        allTaughtLessons.filter(
          (lesson) =>
            lesson.state !==
            "complete",
        );

      return {
        total:
          active.length,

        severe:
          active.filter(
            (lesson) =>
              lesson.state ===
              "severe",
          ).length,

        medium:
          active.filter(
            (lesson) =>
              lesson.state ===
              "medium",
          ).length,

        review:
          active.filter(
            (lesson) =>
              lesson.state ===
              "review",
          ).length,

        mastery:
          active.filter(
            (lesson) =>
              lesson.state ===
              "mastery",
          ).length,

        mastered:
          allTaughtLessons.filter(
            (lesson) =>
              lesson.state ===
              "complete",
          ).length,
      };
    },
    [allTaughtLessons],
  );

  const bestNextLesson =
    useMemo(() => {
      const active =
        allTaughtLessons.filter(
          (lesson) =>
            lesson.state !==
            "complete",
        );

      active.sort(
        (a, b) =>
          b.score - a.score,
      );

      return active[0] || null;
    }, [allTaughtLessons]);

  const handleAction = (
    lesson,
    action,
  ) => {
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

    notify(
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

  const handleStartNext =
    () => {
      if (!bestNextLesson) {
        return;
      }

      const nextAction =
        bestNextLesson.nextAction;

      if (!nextAction) {
        return;
      }

      handleAction(
        bestNextLesson,
        nextAction,
      );
    };

  const resetFilters = () => {
    setSelectedSubjectId(
      "all",
    );

    setStateFilter("active");

    setSort("priority");
  };

  const activeSubject =
    selectedSubjectId ===
    "all"
      ? null
      : subjects.find(
          (subject) =>
            subject.id ===
            selectedSubjectId,
        );

  const visibleSubjectCount =
    groupedSubjects.length;

  return (
    <div className="view-stack backlog-page">
      <style>{`
        .backlog-page {
          --backlog-transition: 220ms cubic-bezier(.2,.8,.2,1);
        }

        .backlog-page .page-heading {
          margin-bottom: 4px;
        }

        .backlog-page .page-heading-icon {
          transition:
            transform var(--backlog-transition),
            box-shadow var(--backlog-transition);
        }

        .backlog-page .page-heading-icon:hover {
          transform: translateY(-2px) rotate(-3deg);
        }

        .backlog-summary-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
        }

        .backlog-summary-card {
          position: relative;
          overflow: hidden;
          min-height: 112px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition:
            transform var(--backlog-transition),
            border-color var(--backlog-transition),
            box-shadow var(--backlog-transition);
        }

        .backlog-summary-card:hover {
          transform: translateY(-2px);
        }

        .backlog-summary-card::after {
          content: "";
          position: absolute;
          inset: auto -25px -35px auto;
          width: 90px;
          height: 90px;
          border-radius: 50%;
          background: currentColor;
          opacity: .035;
          pointer-events: none;
        }

        .backlog-summary-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .04em;
          text-transform: uppercase;
          opacity: .62;
        }

        .backlog-summary-card strong {
          font-size: 28px;
          line-height: 1;
          letter-spacing: -.04em;
        }

        .backlog-summary-card > span:last-child {
          font-size: 11px;
          opacity: .55;
        }

        .backlog-next {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: 13px;
          transition:
            transform var(--backlog-transition),
            box-shadow var(--backlog-transition);
        }

        .backlog-next:hover {
          transform: translateY(-1px);
        }

        .backlog-next-icon {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: color-mix(in srgb, currentColor 8%, transparent);
        }

        .backlog-next-copy {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }

        .backlog-next-copy strong {
          font-size: 14px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .backlog-next-copy > span:last-child {
          font-size: 11px;
          opacity: .58;
        }

        .backlog-toolbar {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }

        .backlog-filter {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .backlog-filter label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .05em;
          opacity: .55;
        }

        .backlog-filter select {
          width: 100%;
          min-height: 38px;
          border-radius: 10px;
          transition:
            border-color var(--backlog-transition),
            box-shadow var(--backlog-transition);
        }

        .backlog-filter select:focus {
          outline: none;
        }

        .backlog-subjects {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .backlog-subject-card {
          overflow: hidden;
          padding: 0 !important;
          transition:
            border-color var(--backlog-transition),
            box-shadow var(--backlog-transition),
            transform var(--backlog-transition);
        }

        .backlog-subject-card:hover {
          transform: translateY(-1px);
        }

        .backlog-subject-card.is-open {
          box-shadow: 0 12px 35px rgba(0,0,0,.045);
        }

        .backlog-subject-trigger {
          position: relative;
          width: 100%;
          display: grid;
          grid-template-columns: 4px 38px minmax(0, 1fr) 130px 24px;
          align-items: center;
          gap: 12px;
          min-height: 76px;
          padding: 12px 16px 12px 0;
          border: 0;
          background: transparent;
          color: inherit;
          text-align: left;
          cursor: pointer;
        }

        .backlog-subject-trigger:hover {
          background: color-mix(in srgb, currentColor 2.5%, transparent);
        }

        .backlog-subject-accent {
          align-self: stretch;
          min-height: 48px;
          border-radius: 0 5px 5px 0;
          opacity: .75;
        }

        .backlog-subject-icon {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: color-mix(in srgb, currentColor 7%, transparent);
          opacity: .82;
        }

        .backlog-subject-main {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .backlog-subject-name {
          font-size: 14px;
          font-weight: 750;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .backlog-subject-meta {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 10px;
          opacity: .53;
        }

        .backlog-subject-progress {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .backlog-subject-progress-label {
          width: 32px;
          font-size: 10px;
          font-weight: 700;
          text-align: right;
          opacity: .68;
        }

        .backlog-subject-progress-track {
          flex: 1;
          height: 5px;
          overflow: hidden;
          border-radius: 999px;
          background: color-mix(in srgb, currentColor 8%, transparent);
        }

        .backlog-subject-progress-track span {
          display: block;
          height: 100%;
          border-radius: inherit;
          transition: width 500ms cubic-bezier(.2,.8,.2,1);
        }

        .backlog-subject-chevron {
          display: grid;
          place-items: center;
          opacity: .5;
          transition:
            transform var(--backlog-transition),
            opacity var(--backlog-transition);
        }

        .backlog-subject-trigger:hover .backlog-subject-chevron {
          opacity: .9;
        }

        .backlog-subject-content {
          padding: 0 14px 14px;
          animation: backlogReveal 220ms ease both;
        }

        @keyframes backlogReveal {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .backlog-subject-summary {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 0 4px 9px;
          font-size: 10px;
          opacity: .52;
        }

        .backlog-lessons {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .backlog-lesson {
          overflow: hidden;
          border: 1px solid color-mix(in srgb, currentColor 8%, transparent);
          border-radius: 12px;
          background: color-mix(in srgb, currentColor 1.8%, transparent);
          transition:
            border-color var(--backlog-transition),
            background var(--backlog-transition),
            box-shadow var(--backlog-transition),
            transform var(--backlog-transition);
        }

        .backlog-lesson:hover {
          transform: translateY(-1px);
          border-color: color-mix(in srgb, currentColor 14%, transparent);
        }

        .backlog-lesson.is-expanded {
          border-color: color-mix(in srgb, currentColor 17%, transparent);
          box-shadow: 0 8px 24px rgba(0,0,0,.035);
        }

        .backlog-lesson.is-mastered {
          opacity: .72;
        }

        .backlog-lesson.is-mastered:hover {
          opacity: .92;
        }

        .backlog-lesson-main {
          width: 100%;
          display: grid;
          grid-template-columns: 32px minmax(0, 1fr) 110px 20px;
          align-items: center;
          gap: 10px;
          padding: 11px 12px;
          border: 0;
          background: transparent;
          color: inherit;
          text-align: left;
          cursor: pointer;
        }

        .backlog-lesson-state {
          width: 30px;
          height: 30px;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: color-mix(in srgb, currentColor 7%, transparent);
          opacity: .62;
          transition:
            transform var(--backlog-transition),
            opacity var(--backlog-transition);
        }

        .backlog-lesson-state.is-complete {
          opacity: .95;
          background: color-mix(in srgb, currentColor 10%, transparent);
        }

        .backlog-lesson:hover .backlog-lesson-state {
          transform: scale(1.04);
          opacity: .9;
        }

        .backlog-lesson-copy {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .backlog-lesson-title-row {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .backlog-lesson-title-row strong {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 12px;
        }

        .backlog-complete-mark {
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          gap: 3px;
          padding: 2px 6px;
          border-radius: 999px;
          font-size: 8px;
          font-weight: 700;
          opacity: .72;
          background: color-mix(in srgb, currentColor 7%, transparent);
        }

        .backlog-path {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 9px;
          opacity: .43;
        }

        .backlog-lesson-state-label {
          width: fit-content;
          font-size: 9px;
          opacity: .56;
        }

        .backlog-lesson-progress {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 9px;
          opacity: .63;
        }

        .backlog-progress-track {
          flex: 1;
          min-width: 38px;
          height: 5px;
          overflow: hidden;
          border-radius: 999px;
          background: color-mix(in srgb, currentColor 8%, transparent);
        }

        .backlog-progress-fill {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: currentColor;
          transition: width 450ms cubic-bezier(.2,.8,.2,1);
        }

        .backlog-lesson-chevron {
          display: grid;
          place-items: center;
          opacity: .42;
          transition:
            transform var(--backlog-transition),
            opacity var(--backlog-transition);
        }

        .backlog-lesson:hover .backlog-lesson-chevron {
          opacity: .9;
        }

        .backlog-details-shell {
          border-top: 1px solid color-mix(in srgb, currentColor 7%, transparent);
          animation: backlogDetails 220ms ease both;
        }

        @keyframes backlogDetails {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .backlog-lesson-details {
          padding: 13px;
        }

        .backlog-detail-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 8px;
        }

        .backlog-detail-top > div:first-child {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .backlog-detail-eyebrow {
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: .05em;
          opacity: .45;
        }

        .backlog-detail-top strong {
          font-size: 12px;
        }

        .backlog-detail-count {
          display: grid;
          place-items: center;
          min-width: 30px;
          height: 25px;
          padding: 0 7px;
          border-radius: 8px;
          font-size: 10px;
          font-weight: 700;
          background: color-mix(in srgb, currentColor 7%, transparent);
        }

        .backlog-detail-progress {
          width: 100%;
          height: 6px;
          overflow: hidden;
          margin-bottom: 12px;
          border-radius: 999px;
          background: color-mix(in srgb, currentColor 8%, transparent);
        }

        .backlog-detail-progress span {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: currentColor;
          transition: width 500ms cubic-bezier(.2,.8,.2,1);
        }

        .backlog-stage-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 7px;
        }

        .backlog-stage-button {
          min-width: 0;
          display: grid;
          grid-template-columns: auto minmax(0, 1fr) auto;
          align-items: center;
          gap: 7px;
          padding: 9px;
          border: 1px solid color-mix(in srgb, currentColor 8%, transparent);
          border-radius: 10px;
          background: transparent;
          color: inherit;
          text-align: left;
          cursor: pointer;
          transition:
            transform var(--backlog-transition),
            border-color var(--backlog-transition),
            background var(--backlog-transition),
            box-shadow var(--backlog-transition);
        }

        .backlog-stage-button:hover {
          transform: translateY(-1px);
          border-color: color-mix(in srgb, currentColor 17%, transparent);
          background: color-mix(in srgb, currentColor 3%, transparent);
        }

        .backlog-stage-button.is-complete {
          background: color-mix(in srgb, currentColor 5%, transparent);
        }

        .backlog-stage-icon {
          width: 25px;
          height: 25px;
          display: grid;
          place-items: center;
          border-radius: 7px;
          background: color-mix(in srgb, currentColor 7%, transparent);
          opacity: .72;
        }

        .backlog-stage-copy {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .backlog-stage-copy strong {
          font-size: 10px;
        }

        .backlog-stage-copy small {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 8px;
          opacity: .48;
        }

        .backlog-stage-check {
          width: 16px;
          height: 16px;
          display: grid;
          place-items: center;
          opacity: .72;
        }

        .backlog-detail-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-top: 11px;
        }

        .backlog-detail-info {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 14px;
          font-size: 9px;
          opacity: .48;
        }

        .backlog-mastered-note {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 9px;
          font-weight: 700;
          opacity: .65;
        }

        .backlog-empty {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px;
        }

        .backlog-empty-icon {
          flex: 0 0 auto;
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: color-mix(in srgb, currentColor 7%, transparent);
        }

        .backlog-empty h2 {
          margin: 0 0 4px;
          font-size: 15px;
        }

        .backlog-empty p {
          margin: 0 0 10px;
          max-width: 600px;
          font-size: 11px;
          line-height: 1.55;
          opacity: .56;
        }

        @media (max-width: 900px) {
          .backlog-summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .backlog-stage-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .backlog-toolbar {
            grid-template-columns: 1fr;
          }

          .backlog-subject-trigger {
            grid-template-columns: 4px 34px minmax(0, 1fr) 22px;
            gap: 9px;
            padding-right: 11px;
          }

          .backlog-subject-progress {
            display: none;
          }

          .backlog-lesson-main {
            grid-template-columns: 30px minmax(0, 1fr) 20px;
          }

          .backlog-lesson-progress {
            display: none;
          }

          .backlog-next {
            grid-template-columns: auto 1fr;
          }

          .backlog-next .button {
            grid-column: 1 / -1;
            width: 100%;
          }
        }

        @media (max-width: 480px) {
          .backlog-summary-grid {
            grid-template-columns: 1fr 1fr;
            gap: 7px;
          }

          .backlog-summary-card {
            min-height: 96px;
            padding: 11px !important;
          }

          .backlog-summary-card strong {
            font-size: 23px;
          }

          .backlog-stage-grid {
            grid-template-columns: 1fr;
          }

          .backlog-subject-meta {
            font-size: 9px;
          }

          .backlog-detail-footer {
            align-items: flex-start;
            flex-direction: column;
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
      `}</style>

      <section className="page-heading">
        <div>
          <div className="eyebrow">
            Curriculum progress
          </div>

          <h1>
            Study Backlog
          </h1>

          <p>
            Keep track of taught lessons that
            still need study, practice, review,
            or mastery.
          </p>
        </div>

        <div className="page-heading-icon">
          <GraduationCap
            size={22}
          />
        </div>
      </section>

      <section className="backlog-summary-grid">
        <div className="card backlog-summary-card">
          <span className="backlog-summary-label">
            Active backlog
          </span>

          <strong>
            {summary.total}
          </strong>

          <span>
            Lessons that still need attention
          </span>
        </div>

        <div className="card backlog-summary-card">
          <span className="backlog-summary-label">
            Not started
          </span>

          <strong>
            {summary.severe}
          </strong>

          <span>
            Taught but not studied
          </span>
        </div>

        <div className="card backlog-summary-card">
          <span className="backlog-summary-label">
            Needs practice
          </span>

          <strong>
            {summary.medium}
          </strong>

          <span>
            Studied but not practiced
          </span>
        </div>

        <div className="card backlog-summary-card">
          <span className="backlog-summary-label">
            Mastered
          </span>

          <strong>
            {summary.mastered}
          </strong>

          <span>
            Completed learning cycle
          </span>
        </div>
      </section>

      {bestNextLesson && (
        <section className="card backlog-next">
          <div className="backlog-next-icon">
            <Star size={18} />
          </div>

          <div className="backlog-next-copy">
            <span className="eyebrow">
              Best next step
            </span>

            <strong>
              {bestNextLesson.title}
            </strong>

            <span>
              {bestNextLesson.nextActionLabel}
              {bestNextLesson.path?.length
                ? ` · ${getPathLabel(
                    bestNextLesson.path,
                  )}`
                : ""}
            </span>
          </div>

          <button
            type="button"
            className="button button-primary"
            onClick={
              handleStartNext
            }
          >
            Start now
          </button>
        </section>
      )}

      <section className="card backlog-toolbar">
        <div className="backlog-filter">
          <label htmlFor="backlog-subject">
            Subject
          </label>

          <select
            id="backlog-subject"
            value={
              selectedSubjectId
            }
            onChange={(event) =>
              setSelectedSubjectId(
                event.target.value,
              )
            }
          >
            <option value="all">
              All subjects
            </option>

            {subjects.map(
              (subject) => {
                const stats =
                  subjectStats.get(
                    subject.id,
                  );

                return (
                  <option
                    key={
                      subject.id
                    }
                    value={
                      subject.id
                    }
                  >
                    {subject.name}
                    {stats
                      ? ` · ${stats.active} active`
                      : ""}
                  </option>
                );
              },
            )}
          </select>
        </div>

        <div className="backlog-filter">
          <label htmlFor="backlog-state">
            Show
          </label>

          <select
            id="backlog-state"
            value={
              stateFilter
            }
            onChange={(event) =>
              setStateFilter(
                event.target.value,
              )
            }
          >
            <option value="active">
              Active backlog
            </option>

            <option value="all">
              All taught lessons
            </option>

            <option value="severe">
              Not started
            </option>

            <option value="medium">
              Needs practice
            </option>

            <option value="review">
              Needs review
            </option>

            <option value="mastery">
              Needs mastery
            </option>

            <option value="complete">
              Mastered
            </option>
          </select>
        </div>

        <div className="backlog-filter">
          <label htmlFor="backlog-sort">
            Sort by
          </label>

          <select
            id="backlog-sort"
            value={sort}
            onChange={(event) =>
              setSort(
                event.target.value,
              )
            }
          >
            <option value="priority">
              Priority
            </option>

            <option value="progress">
              Lowest progress
            </option>

            <option value="title">
              Name
            </option>
          </select>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">
              Choose a subject
            </h2>

            <div className="card-caption">
              Open one subject at a time to
              keep the backlog focused.
            </div>
          </div>

          <span className="muted">
            {activeSubject
              ? activeSubject.name
              : `${visibleSubjectCount} ${
                  visibleSubjectCount ===
                  1
                    ? "subject"
                    : "subjects"
                }`}
          </span>
        </div>

        <div
          className="backlog-subjects"
          style={{
            marginTop: 10,
          }}
        >
          {groupedSubjects.length >
          0 ? (
            groupedSubjects.map(
              (group) => (
                <SubjectCard
                  key={
                    group.subject.id
                  }
                  subject={
                    group.subject
                  }
                  lessons={
                    group.lessons
                  }
                  open={
                    selectedSubjectId ===
                    group.subject.id
                  }
                  onToggle={() =>
                    setSelectedSubjectId(
                      (current) =>
                        current ===
                        group.subject
                          .id
                          ? "all"
                          : group
                              .subject
                              .id,
                    )
                  }
                  onAction={
                    handleAction
                  }
                />
              ),
            )
          ) : (
            <EmptyBacklog
              hasTaughtLessons={
                allTaughtLessons.length >
                0
              }
              onResetFilters={
                resetFilters
              }
            />
          )}
        </div>
      </section>
    </div>
  );
}
