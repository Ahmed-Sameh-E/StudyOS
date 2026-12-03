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

const stateIcon = {
  severe: Circle,
  medium: Clock3,
  review: RotateCcw,
  mastery: Star,
  complete: Check,
};

const stateClass = {
  severe: "backlog-severe",
  medium: "backlog-medium",
  review: "backlog-review",
  mastery: "backlog-mastery",
  complete: "backlog-complete",
};

const actionField = {
  [ACTIONS.STUDY]: "studied",
  [ACTIONS.PRACTICE]: "practiced",
  [ACTIONS.REVIEW]: "reviewed",
  [ACTIONS.MASTER]: "mastered",
};

function LessonActions({
  lesson,
  onAction,
}) {
  return (
    <div className="backlog-actions">
      {Object.values(ACTIONS).map(
        (action) => {
          const config =
            actionConfig[action];

          const Icon =
            config.icon;

          const completed =
            Boolean(
              lesson[
                actionField[action]
              ],
            );

          return (
            <button
              key={action}
              type="button"
              className={`backlog-action ${config.className}${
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
              title={
                completed
                  ? `Undo ${getActionLabel(
                      action,
                    )}`
                  : getActionLabel(
                      action,
                    )
              }
              aria-pressed={
                completed
              }
            >
              {completed ? (
                <Check size={14} />
              ) : (
                <Icon size={14} />
              )}

              <span>
                {getActionLabel(
                  action,
                )}
              </span>
            </button>
          );
        },
      )}
    </div>
  );
}

function LessonCard({
  lesson,
  onAction,
}) {
  const [expanded, setExpanded] =
    useState(false);

  const StateIcon =
    stateIcon[lesson.state] ||
    Circle;

  return (
    <article
      className={`backlog-lesson ${
        stateClass[
          lesson.state
        ] || ""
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
        aria-expanded={
          expanded
        }
      >
        <span className="backlog-state-icon">
          <StateIcon size={16} />
        </span>

        <span className="backlog-lesson-copy">
          <strong>
            {lesson.title}
          </strong>

          {lesson.path?.length >
            0 && (
            <span className="backlog-path">
              {lesson.path.join(
                " / ",
              )}
            </span>
          )}

          <span className="backlog-state-label">
            {lesson.stateLabel}
          </span>
        </span>

        <span className="backlog-progress">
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

        <span className="backlog-chevron">
          {expanded ? (
            <ChevronDown
              size={17}
            />
          ) : (
            <ChevronRight
              size={17}
            />
          )}
        </span>
      </button>

      {expanded && (
        <div className="backlog-lesson-details">
          <div className="backlog-missing">
            <span className="backlog-detail-label">
              Remaining:
            </span>

            <div className="backlog-missing-list">
              {lesson.missingActionLabels
                .map(
                  (label) => (
                    <span
                      key={
                        label
                      }
                      className="backlog-missing-item"
                    >
                      {label}
                    </span>
                  ),
                )}
            </div>
          </div>

          <div
            className="backlog-missing"
            style={{
              marginTop: 8,
            }}
          >
            <span className="backlog-detail-label">
              Completed:
            </span>

            <div className="backlog-missing-list">
              {[
                lesson.studied &&
                  "Study",
                lesson.practiced &&
                  "Practice",
                lesson.reviewed &&
                  "Review",
                lesson.mastered &&
                  "Master",
              ]
                .filter(Boolean)
                .map(
                  (label) => (
                    <span
                      key={
                        label
                      }
                      className="backlog-missing-item"
                    >
                      {label}
                    </span>
                  ),
                )}

              {!lesson.studied &&
                !lesson.practiced &&
                !lesson.reviewed &&
                !lesson.mastered && (
                  <span className="backlog-missing-item">
                    None
                  </span>
                )}
            </div>
          </div>

          {lesson.lastHistoryDate && (
            <div className="backlog-last-update">
              Last activity:{" "}
              {new Date(
                lesson.lastHistoryDate,
              ).toLocaleDateString(
                "en-GB",
              )}
            </div>
          )}

          <LessonActions
            lesson={lesson}
            onAction={onAction}
          />
        </div>
      )}
    </article>
  );
}

function SubjectSection({
  subject,
  lessons,
  onAction,
}) {
  const [open, setOpen] =
    useState(true);

  return (
    <section className="backlog-subject card">
      <button
        type="button"
        className="backlog-subject-header"
        onClick={() =>
          setOpen(
            (value) => !value,
          )
        }
        aria-expanded={
          open
        }
      >
        <span className="backlog-subject-title">
          <BookOpen size={17} />
          <strong>
            {subject.name}
          </strong>
        </span>

        <span className="backlog-subject-meta">
          {lessons.length}{" "}
          lessons
          {open ? (
            <ChevronDown
              size={16}
            />
          ) : (
            <ChevronRight
              size={16}
            />
          )}
        </span>
      </button>

      {open && (
        <div className="backlog-lessons">
          {lessons.map(
            (lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                onAction={
                  onAction
                }
              />
            ),
          )}
        </div>
      )}
    </section>
  );
}

export default function StudyBacklog({
  data,
  app,
  notify,
}) {
  const [
    subjectFilter,
    setSubjectFilter,
  ] = useState("all");

  const [
    stateFilter,
    setStateFilter,
  ] = useState("all");

  const [sort, setSort] =
    useState("priority");

  const subjects =
    data.subjects;

  const filteredLessons =
    useMemo(() => {
      let items = [
        ...app.backlog,
      ];

      if (
        subjectFilter !==
        "all"
      ) {
        items =
          items.filter(
            (lesson) =>
              lesson.subjectId ===
              subjectFilter,
          );
      }

      if (
        stateFilter !==
        "all"
      ) {
        items =
          items.filter(
            (lesson) =>
              lesson.state ===
              stateFilter,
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
        sort === "title"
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
      app.backlog,
      subjectFilter,
      stateFilter,
      sort,
    ]);

  const grouped =
    useMemo(() => {
      const map =
        new Map();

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

          map.get(
            lesson.subjectId,
          ).push(lesson);
        },
      );

      return Array.from(
        map.entries(),
      )
        .map(
          ([
            subjectId,
            lessons,
          ]) => ({
            subject:
              subjects.find(
                (subject) =>
                  subject.id ===
                  subjectId,
              ) || {
                id: subjectId,
                name: "Unknown subject",
              },
            lessons,
          }),
        )
        .filter(
          (group) =>
            group.lessons
              .length > 0,
        );
    }, [
      filteredLessons,
      subjects,
    ]);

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

    app.updateCurriculumLesson(
      lesson.subjectId,
      lesson.id,
      action,
    );

    const completed =
      lesson[
        actionField[action]
      ];

    notify(
      `${subject?.name || "Subject"} — ${
        lesson.title
      }: ${
        completed
          ? `${getActionLabel(
              action,
            )} undone`
          : `${getActionLabel(
              action,
            )} completed`
      }`,
    );
  };

  const summary =
    app.backlogSummary;

  return (
    <div className="view-stack">
      <section className="page-heading">
        <div>
          <div className="eyebrow">
            Curriculum progress
          </div>

          <h1>
            Study Backlog
          </h1>

          <p>
            Lessons that have been taught but still need study, practice, review, or mastery.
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
            Total backlog
          </span>

          <strong>
            {summary.total}
          </strong>

          <span>
            Lessons that need attention
          </span>
        </div>

        <div className="card backlog-summary-card">
          <span className="backlog-summary-label">
            High priority
          </span>

          <strong>
            {summary.severe}
          </strong>

          <span>
            Not started yet
          </span>
        </div>

        <div className="card backlog-summary-card">
          <span className="backlog-summary-label">
            Needs practice
          </span>

          <strong>
            {summary.practiceNeeded}
          </strong>

          <span>
            Studied but not practiced
          </span>
        </div>

        <div className="card backlog-summary-card">
          <span className="backlog-summary-label">
            Needs review
          </span>

          <strong>
            {summary.reviewNeeded}
          </strong>

          <span>
            Needs additional reinforcement
          </span>
        </div>
      </section>

      {app.bestBacklogItem && (
        <section className="card backlog-next">
          <div className="backlog-next-icon">
            <Star size={18} />
          </div>

          <div className="backlog-next-copy">
            <span className="eyebrow">
              Best next step
            </span>

            <strong>
              {
                app
                  .bestBacklogItem
                  .title
              }
            </strong>

            <span>
              {
                app
                  .bestBacklogItem
                  .nextActionLabel
              }
            </span>
          </div>

          <button
            type="button"
            className="button button-primary"
            onClick={() =>
              handleAction(
                app.bestBacklogItem,
                app
                  .bestBacklogItem
                  .nextAction,
              )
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
              subjectFilter
            }
            onChange={(event) =>
              setSubjectFilter(
                event.target
                  .value,
              )
            }
          >
            <option value="all">
              All subjects
            </option>

            {subjects.map(
              (subject) => (
                <option
                  key={
                    subject.id
                  }
                  value={
                    subject.id
                  }
                >
                  {
                    subject.name
                  }
                </option>
              ),
            )}
          </select>
        </div>

        <div className="backlog-filter">
          <label htmlFor="backlog-state">
            Status
          </label>

          <select
            id="backlog-state"
            value={
              stateFilter
            }
            onChange={(event) =>
              setStateFilter(
                event.target
                  .value,
              )
            }
          >
            <option value="all">
              All statuses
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

      {grouped.length > 0 ? (
        <div className="backlog-subjects">
          {grouped.map(
            (group) => (
              <SubjectSection
                key={
                  group.subject.id
                }
                subject={
                  group.subject
                }
                lessons={
                  group.lessons
                }
                onAction={
                  handleAction
                }
              />
            ),
          )}
        </div>
      ) : (
        <section className="card empty-state backlog-empty">
          <Check size={24} />

          <h2>
            No backlog right now
          </h2>

          <p>
            Lessons that have not been taught will not appear here, and completed lessons are automatically removed from the backlog.
          </p>
        </section>
      )}
    </div>
  );
}
