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

const getPathLabel = (path = []) =>
  path
    .map((item) =>
      typeof item === "string"
        ? item
        : item?.title || "",
    )
    .filter(Boolean)
    .join(" / ");

const LessonActions = ({
  lesson,
  onAction,
}) => {
  return (
    <div className="backlog-actions">
      {Object.values(ACTIONS).map((action) => {
        const config = actionConfig[action];
        const Icon = config.icon;
        const completed = Boolean(
          lesson[actionField[action]],
        );

        return (
          <button
            key={action}
            type="button"
            className={`backlog-action ${config.className}${
              completed ? " is-complete" : ""
            }`}
            onClick={() =>
              onAction(lesson, action)
            }
            title={
              completed
                ? `Undo ${getActionLabel(action)}`
                : getActionLabel(action)
            }
            aria-pressed={completed}
          >
            <span className="backlog-action-icon">
              {completed ? (
                <Check size={14} />
              ) : (
                <Icon size={14} />
              )}
            </span>

            <span>
              {getActionLabel(action)}
            </span>
          </button>
        );
      })}
    </div>
  );
};

function LessonCard({
  lesson,
  onAction,
}) {
  const [expanded, setExpanded] =
    useState(false);

  const StateIcon =
    stateIcon[lesson.state] || Circle;

  const pathLabel = getPathLabel(
    lesson.path,
  );

  const completedCount = [
    lesson.studied,
    lesson.practiced,
    lesson.reviewed,
    lesson.mastered,
  ].filter(Boolean).length;

  return (
    <article
      className={`backlog-lesson ${
        stateClass[lesson.state] || ""
      }${expanded ? " is-expanded" : ""}`}
    >
      <button
        type="button"
        className="backlog-lesson-main"
        onClick={() =>
          setExpanded((value) => !value)
        }
        aria-expanded={expanded}
      >
        <span className="backlog-state-icon">
          <StateIcon size={17} />
        </span>

        <span className="backlog-lesson-copy">
          <strong>{lesson.title}</strong>

          {pathLabel && (
            <span className="backlog-path">
              {pathLabel}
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

          <strong>{lesson.progress}%</strong>
        </span>

        <span className="backlog-progress-count">
          {completedCount}/4
        </span>

        <span className="backlog-chevron">
          {expanded ? (
            <ChevronDown size={18} />
          ) : (
            <ChevronRight size={18} />
          )}
        </span>
      </button>

      {expanded && (
        <div className="backlog-lesson-details">
          <div className="backlog-detail-top">
            <div>
              <span className="backlog-detail-eyebrow">
                Lesson progress
              </span>

              <strong>
                {completedCount} of 4 stages completed
              </strong>
            </div>

            <span
              className={`backlog-detail-state ${
                stateClass[lesson.state] || ""
              }`}
            >
              {lesson.stateLabel}
            </span>
          </div>

          <div className="backlog-detail-progress">
            <div className="backlog-detail-progress-track">
              <div
                className="backlog-detail-progress-fill"
                style={{
                  width: `${lesson.progress}%`,
                }}
              />
            </div>
          </div>

          <div className="backlog-action-heading">
            <div>
              <span className="backlog-detail-eyebrow">
                Learning stages
              </span>

              <strong>
                Tap any stage to update it
              </strong>
            </div>
          </div>

          <LessonActions
            lesson={lesson}
            onAction={onAction}
          />

          <div className="backlog-status-grid">
            <div
              className={`backlog-status-item ${
                lesson.studied
                  ? "is-complete"
                  : ""
              }`}
            >
              <span>
                {lesson.studied ? (
                  <Check size={14} />
                ) : (
                  <Circle size={14} />
                )}
              </span>
              <div>
                <strong>Study</strong>
                <small>
                  {lesson.studied
                    ? "Completed"
                    : "Not completed"}
                </small>
              </div>
            </div>

            <div
              className={`backlog-status-item ${
                lesson.practiced
                  ? "is-complete"
                  : ""
              }`}
            >
              <span>
                {lesson.practiced ? (
                  <Check size={14} />
                ) : (
                  <Circle size={14} />
                )}
              </span>
              <div>
                <strong>Practice</strong>
                <small>
                  {lesson.practiced
                    ? "Completed"
                    : "Not completed"}
                </small>
              </div>
            </div>

            <div
              className={`backlog-status-item ${
                lesson.reviewed
                  ? "is-complete"
                  : ""
              }`}
            >
              <span>
                {lesson.reviewed ? (
                  <Check size={14} />
                ) : (
                  <Circle size={14} />
                )}
              </span>
              <div>
                <strong>Review</strong>
                <small>
                  {lesson.reviewed
                    ? "Completed"
                    : "Not completed"}
                </small>
              </div>
            </div>

            <div
              className={`backlog-status-item ${
                lesson.mastered
                  ? "is-complete"
                  : ""
              }`}
            >
              <span>
                {lesson.mastered ? (
                  <Check size={14} />
                ) : (
                  <Circle size={14} />
                )}
              </span>
              <div>
                <strong>Master</strong>
                <small>
                  {lesson.mastered
                    ? "Completed"
                    : "Not completed"}
                </small>
              </div>
            </div>
          </div>

          {lesson.lastHistoryDate && (
            <div className="backlog-last-update">
              <Clock3 size={14} />
              <span>
                Last activity:{" "}
                {new Date(
                  lesson.lastHistoryDate,
                ).toLocaleDateString("en-GB")}
              </span>
            </div>
          )}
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

  const averageProgress =
    lessons.length > 0
      ? Math.round(
          lessons.reduce(
            (sum, lesson) =>
              sum + lesson.progress,
            0,
          ) / lessons.length,
        )
      : 0;

  return (
    <section className="backlog-subject">
      <button
        type="button"
        className="backlog-subject-header"
        onClick={() =>
          setOpen((value) => !value)
        }
        aria-expanded={open}
      >
        <span className="backlog-subject-icon">
          <BookOpen size={18} />
        </span>

        <span className="backlog-subject-title">
          <strong>{subject.name}</strong>

          <span>
            {lessons.length}{" "}
            {lessons.length === 1
              ? "lesson"
              : "lessons"}{" "}
            need attention
          </span>
        </span>

        <span className="backlog-subject-progress">
          <span>
            {averageProgress}% avg.
          </span>

          <span className="backlog-subject-progress-track">
            <span
              style={{
                width: `${averageProgress}%`,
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
        <div className="backlog-lessons">
          {lessons.map((lesson) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              onAction={onAction}
            />
          ))}
        </div>
      )}
    </section>
  );
}

const SummaryCard = ({
  icon,
  label,
  value,
  description,
  className = "",
}) => {
  const Icon = icon;

  return (
    <div
      className={`backlog-summary-card ${className}`}
    >
      <div className="backlog-summary-icon">
        <Icon size={18} />
      </div>

      <div className="backlog-summary-content">
        <span className="backlog-summary-label">
          {label}
        </span>

        <strong>{value}</strong>

        <span className="backlog-summary-description">
          {description}
        </span>
      </div>
    </div>
  );
};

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

  const subjects = data.subjects;

  const filteredLessons =
    useMemo(() => {
      let items = [
        ...app.backlog,
      ];

      if (subjectFilter !== "all") {
        items = items.filter(
          (lesson) =>
            lesson.subjectId ===
            subjectFilter,
        );
      }

      if (stateFilter !== "all") {
        items = items.filter(
          (lesson) =>
            lesson.state ===
            stateFilter,
        );
      }

      if (sort === "progress") {
        items.sort(
          (a, b) =>
            a.progress -
            b.progress,
        );
      }

      if (sort === "title") {
        items.sort((a, b) =>
          a.title.localeCompare(
            b.title,
            "en",
          ),
        );
      }

      if (sort === "priority") {
        items.sort(
          (a, b) =>
            b.score - a.score,
        );
      }

      return items;
    }, [
      app.backlog,
      subjectFilter,
      stateFilter,
      sort,
    ]);

  const grouped = useMemo(() => {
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
          .get(lesson.subjectId)
          .push(lesson);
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
          group.lessons.length >
          0,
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

    const wasCompleted =
      Boolean(
        lesson[
          actionField[action]
        ],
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

  const summary =
    app.backlogSummary;

  const hasFilters =
    subjectFilter !== "all" ||
    stateFilter !== "all";

  const clearFilters = () => {
    setSubjectFilter("all");
    setStateFilter("all");
    setSort("priority");
  };

  return (
    <div className="view-stack backlog-page">
      <style>{`
        .backlog-page {
          --backlog-border: rgba(148, 163, 184, 0.18);
          --backlog-muted: #64748b;
          --backlog-soft: rgba(148, 163, 184, 0.08);
          gap: 20px;
        }

        .backlog-page .page-heading {
          position: relative;
          overflow: hidden;
          padding: 26px;
          border-radius: 22px;
          border: 1px solid var(--backlog-border);
          background:
            linear-gradient(
              135deg,
              rgba(99, 102, 241, 0.08),
              transparent 55%
            ),
            var(--card-bg, var(--bg-card, #fff));
        }

        .backlog-page .page-heading::after {
          content: "";
          position: absolute;
          width: 180px;
          height: 180px;
          right: -70px;
          top: -90px;
          border-radius: 999px;
          background: rgba(99, 102, 241, 0.08);
          pointer-events: none;
        }

        .backlog-page .page-heading h1 {
          margin: 5px 0 7px;
          letter-spacing: -0.03em;
        }

        .backlog-page .page-heading p {
          max-width: 680px;
          margin: 0;
          color: var(--backlog-muted);
          line-height: 1.6;
        }

        .backlog-page .page-heading-icon {
          position: relative;
          z-index: 1;
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          border-radius: 15px;
          background: rgba(99, 102, 241, 0.11);
        }

        .backlog-summary-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
        }

        .backlog-summary-card {
          position: relative;
          display: flex;
          gap: 14px;
          min-width: 0;
          padding: 19px;
          border: 1px solid var(--backlog-border);
          border-radius: 18px;
          background: var(--card-bg, var(--bg-card, #fff));
          box-shadow: 0 7px 24px rgba(15, 23, 42, 0.035);
          transition:
            transform 180ms ease,
            border-color 180ms ease,
            box-shadow 180ms ease;
        }

        .backlog-summary-card:hover {
          transform: translateY(-2px);
          border-color: rgba(99, 102, 241, 0.25);
          box-shadow: 0 12px 28px rgba(15, 23, 42, 0.06);
        }

        .backlog-summary-icon {
          flex: 0 0 auto;
          display: grid;
          place-items: center;
          width: 39px;
          height: 39px;
          border-radius: 12px;
          background: var(--backlog-soft);
        }

        .backlog-summary-content {
          min-width: 0;
          display: flex;
          flex-direction: column;
        }

        .backlog-summary-label {
          font-size: 12px;
          font-weight: 700;
          color: var(--backlog-muted);
        }

        .backlog-summary-content strong {
          margin-top: 2px;
          font-size: 27px;
          line-height: 1.1;
          letter-spacing: -0.04em;
        }

        .backlog-summary-description {
          margin-top: 5px;
          color: var(--backlog-muted);
          font-size: 11px;
          line-height: 1.35;
        }

        .backlog-summary-card.is-severe
          .backlog-summary-icon {
          background: rgba(239, 68, 68, 0.1);
        }

        .backlog-summary-card.is-practice
          .backlog-summary-icon {
          background: rgba(245, 158, 11, 0.11);
        }

        .backlog-summary-card.is-review
          .backlog-summary-icon {
          background: rgba(59, 130, 246, 0.11);
        }

        .backlog-summary-card.is-mastery
          .backlog-summary-icon {
          background: rgba(168, 85, 247, 0.11);
        }

        .backlog-next {
          position: relative;
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 18px 20px;
          overflow: hidden;
          border: 1px solid rgba(99, 102, 241, 0.2);
          border-radius: 19px;
          background:
            linear-gradient(
              120deg,
              rgba(99, 102, 241, 0.1),
              rgba(99, 102, 241, 0.025)
            ),
            var(--card-bg, var(--bg-card, #fff));
        }

        .backlog-next-icon {
          flex: 0 0 auto;
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border-radius: 13px;
          background: rgba(99, 102, 241, 0.12);
        }

        .backlog-next-copy {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .backlog-next-copy strong {
          margin-top: 3px;
          font-size: 16px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .backlog-next-copy > span:last-child {
          margin-top: 2px;
          color: var(--backlog-muted);
          font-size: 12px;
        }

        .backlog-toolbar {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
          padding: 15px;
          border: 1px solid var(--backlog-border);
          border-radius: 18px;
          background: var(--card-bg, var(--bg-card, #fff));
        }

        .backlog-filter {
          min-width: 0;
        }

        .backlog-filter label {
          display: block;
          margin: 0 0 6px 2px;
          color: var(--backlog-muted);
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .backlog-filter select {
          width: 100%;
          min-height: 40px;
          border-radius: 11px;
        }

        .backlog-subjects {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .backlog-subject {
          overflow: hidden;
          border: 1px solid var(--backlog-border);
          border-radius: 19px;
          background: var(--card-bg, var(--bg-card, #fff));
          box-shadow: 0 7px 24px rgba(15, 23, 42, 0.035);
          animation: backlogSectionIn 280ms ease both;
        }

        @keyframes backlogSectionIn {
          from {
            opacity: 0;
            transform: translateY(7px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .backlog-subject-header {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 15px 17px;
          border: 0;
          background: transparent;
          color: inherit;
          text-align: left;
          cursor: pointer;
        }

        .backlog-subject-header:hover {
          background: var(--backlog-soft);
        }

        .backlog-subject-icon {
          flex: 0 0 auto;
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 11px;
          background: rgba(99, 102, 241, 0.1);
        }

        .backlog-subject-title {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .backlog-subject-title strong {
          font-size: 14px;
        }

        .backlog-subject-title span {
          margin-top: 2px;
          color: var(--backlog-muted);
          font-size: 11px;
        }

        .backlog-subject-progress {
          display: flex;
          align-items: center;
          gap: 9px;
          width: 125px;
          color: var(--backlog-muted);
          font-size: 10px;
          font-weight: 700;
        }

        .backlog-subject-progress-track {
          flex: 1;
          height: 5px;
          overflow: hidden;
          border-radius: 999px;
          background: var(--backlog-soft);
        }

        .backlog-subject-progress-track span {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: currentColor;
          opacity: 0.75;
        }

        .backlog-subject-chevron {
          flex: 0 0 auto;
          display: grid;
          place-items: center;
          color: var(--backlog-muted);
        }

        .backlog-lessons {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 0 10px 10px;
        }

        .backlog-lesson {
          overflow: hidden;
          border: 1px solid var(--backlog-border);
          border-radius: 14px;
          background: var(--card-bg, var(--bg-card, #fff));
          transition:
            border-color 180ms ease,
            box-shadow 180ms ease,
            transform 180ms ease;
        }

        .backlog-lesson:hover {
          border-color: rgba(99, 102, 241, 0.2);
          box-shadow: 0 5px 18px rgba(15, 23, 42, 0.045);
        }

        .backlog-lesson.is-expanded {
          border-color: rgba(99, 102, 241, 0.28);
          box-shadow: 0 9px 26px rgba(15, 23, 42, 0.065);
        }

        .backlog-lesson-main {
          width: 100%;
          min-width: 0;
          display: grid;
          grid-template-columns: 30px minmax(0, 1fr) 125px 35px 25px;
          align-items: center;
          gap: 10px;
          padding: 12px 13px;
          border: 0;
          background: transparent;
          color: inherit;
          text-align: left;
          cursor: pointer;
        }

        .backlog-state-icon {
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          border-radius: 9px;
          background: var(--backlog-soft);
        }

        .backlog-lesson-copy {
          min-width: 0;
          display: flex;
          flex-direction: column;
        }

        .backlog-lesson-copy strong {
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          font-size: 13px;
        }

        .backlog-path {
          margin-top: 2px;
          overflow: hidden;
          color: var(--backlog-muted);
          font-size: 10px;
          white-space: nowrap;
          text-overflow: ellipsis;
        }

        .backlog-state-label {
          margin-top: 4px;
          font-size: 10px;
          font-weight: 700;
          color: var(--backlog-muted);
        }

        .backlog-progress {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--backlog-muted);
          font-size: 10px;
        }

        .backlog-progress-track {
          flex: 1;
          height: 6px;
          overflow: hidden;
          border-radius: 999px;
          background: var(--backlog-soft);
        }

        .backlog-progress-fill {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: currentColor;
          opacity: 0.85;
        }

        .backlog-progress strong {
          min-width: 31px;
          text-align: right;
          font-size: 10px;
        }

        .backlog-progress-count {
          color: var(--backlog-muted);
          font-size: 10px;
          font-weight: 700;
          text-align: center;
        }

        .backlog-chevron {
          display: grid;
          place-items: center;
          color: var(--backlog-muted);
        }

        .backlog-lesson-details {
          padding: 0 15px 15px;
          border-top: 1px solid var(--backlog-border);
          animation: backlogDetailsIn 180ms ease both;
        }

        @keyframes backlogDetailsIn {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .backlog-detail-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-top: 14px;
        }

        .backlog-detail-top > div {
          display: flex;
          flex-direction: column;
        }

        .backlog-detail-eyebrow {
          color: var(--backlog-muted);
          font-size: 9px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.07em;
        }

        .backlog-detail-top strong {
          margin-top: 3px;
          font-size: 12px;
        }

        .backlog-detail-state {
          flex: 0 0 auto;
          padding: 5px 9px;
          border-radius: 999px;
          background: var(--backlog-soft);
          font-size: 10px;
          font-weight: 800;
        }

        .backlog-detail-progress {
          margin-top: 12px;
        }

        .backlog-detail-progress-track {
          height: 7px;
          overflow: hidden;
          border-radius: 999px;
          background: var(--backlog-soft);
        }

        .backlog-detail-progress-fill {
          height: 100%;
          border-radius: inherit;
          background: currentColor;
          opacity: 0.8;
        }

        .backlog-action-heading {
          display: flex;
          justify-content: space-between;
          margin-top: 17px;
        }

        .backlog-action-heading > div {
          display: flex;
          flex-direction: column;
        }

        .backlog-action-heading strong {
          margin-top: 3px;
          font-size: 12px;
        }

        .backlog-actions {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 8px;
          margin-top: 10px;
        }

        .backlog-action {
          min-height: 39px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 7px 9px;
          border: 1px solid var(--backlog-border);
          border-radius: 10px;
          background: var(--backlog-soft);
          color: inherit;
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;
          transition:
            transform 150ms ease,
            border-color 150ms ease,
            background 150ms ease;
        }

        .backlog-action:hover {
          transform: translateY(-1px);
        }

        .backlog-action-icon {
          display: grid;
          place-items: center;
        }

        .backlog-action.is-complete {
          border-color: currentColor;
          background: transparent;
        }

        .backlog-action.study {
          color: #6366f1;
        }

        .backlog-action.practice {
          color: #d97706;
        }

        .backlog-action.review {
          color: #2563eb;
        }

        .backlog-action.master {
          color: #9333ea;
        }

        .backlog-status-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 8px;
          margin-top: 12px;
        }

        .backlog-status-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 9px;
          border-radius: 10px;
          background: var(--backlog-soft);
        }

        .backlog-status-item > span {
          display: grid;
          place-items: center;
          color: var(--backlog-muted);
        }

        .backlog-status-item.is-complete > span {
          color: #16a34a;
        }

        .backlog-status-item div {
          min-width: 0;
          display: flex;
          flex-direction: column;
        }

        .backlog-status-item strong {
          font-size: 10px;
        }

        .backlog-status-item small {
          margin-top: 1px;
          color: var(--backlog-muted);
          font-size: 8px;
        }

        .backlog-last-update {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 12px;
          color: var(--backlog-muted);
          font-size: 10px;
        }

        .backlog-empty {
          padding: 45px 25px;
          text-align: center;
          border: 1px solid var(--backlog-border);
          border-radius: 18px;
        }

        .backlog-empty h2 {
          margin: 10px 0 5px;
          font-size: 17px;
        }

        .backlog-empty p {
          max-width: 520px;
          margin: 0 auto;
          color: var(--backlog-muted);
          font-size: 12px;
          line-height: 1.6;
        }

        .backlog-empty-action {
          margin-top: 15px;
        }

        .backlog-severe .backlog-state-icon {
          color: #dc2626;
          background: rgba(239, 68, 68, 0.1);
        }

        .backlog-medium .backlog-state-icon {
          color: #d97706;
          background: rgba(245, 158, 11, 0.1);
        }

        .backlog-review .backlog-state-icon {
          color: #2563eb;
          background: rgba(59, 130, 246, 0.1);
        }

        .backlog-mastery .backlog-state-icon {
          color: #9333ea;
          background: rgba(168, 85, 247, 0.1);
        }

        @media (max-width: 900px) {
          .backlog-summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .backlog-lesson-main {
            grid-template-columns:
              30px
              minmax(0, 1fr)
              100px
              30px;
          }

          .backlog-progress-count {
            display: none;
          }
        }

        @media (max-width: 680px) {
          .backlog-page {
            gap: 14px;
          }

          .backlog-page .page-heading {
            padding: 20px;
          }

          .backlog-summary-grid {
            grid-template-columns: 1fr 1fr;
            gap: 9px;
          }

          .backlog-summary-card {
            padding: 13px;
            gap: 9px;
          }

          .backlog-summary-icon {
            width: 33px;
            height: 33px;
          }

          .backlog-summary-content strong {
            font-size: 22px;
          }

          .backlog-toolbar {
            grid-template-columns: 1fr;
          }

          .backlog-next {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .backlog-next .button {
            width: 100%;
          }

          .backlog-subject-progress {
            display: none;
          }

          .backlog-lesson-main {
            grid-template-columns:
              28px
              minmax(0, 1fr)
              70px
              24px;
            gap: 8px;
            padding: 11px;
          }

          .backlog-progress {
            flex-direction: column;
            align-items: stretch;
            gap: 3px;
          }

          .backlog-progress strong {
            text-align: left;
          }

          .backlog-actions {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .backlog-status-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 430px) {
          .backlog-summary-grid {
            grid-template-columns: 1fr;
          }

          .backlog-summary-card {
            flex-direction: row;
          }

          .backlog-lesson-main {
            grid-template-columns:
              28px
              minmax(0, 1fr)
              24px;
          }

          .backlog-progress {
            display: none;
          }

          .backlog-detail-top {
            align-items: flex-start;
            flex-direction: column;
          }

          .backlog-detail-state {
            align-self: flex-start;
          }
        }
      `}</style>

      <section className="page-heading">
        <div>
          <div className="eyebrow">
            Curriculum progress
          </div>

          <h1>Study Backlog</h1>

          <p>
            Your taught lessons that still need
            study, practice, review, or mastery.
            Work from the highest-priority items
            instead of guessing what to study next.
          </p>
        </div>

        <div className="page-heading-icon">
          <GraduationCap size={22} />
        </div>
      </section>

      <section className="backlog-summary-grid">
        <SummaryCard
          icon={GraduationCap}
          label="Total backlog"
          value={summary.total}
          description="Lessons needing attention"
        />

        <SummaryCard
          icon={Circle}
          label="Not started"
          value={summary.severe}
          description="Taught but not studied"
          className="is-severe"
        />

        <SummaryCard
          icon={Pencil}
          label="Needs practice"
          value={summary.practiceNeeded}
          description="Studied but not practiced"
          className="is-practice"
        />

        <SummaryCard
          icon={RotateCcw}
          label="Needs review"
          value={summary.reviewNeeded}
          description="Needs reinforcement"
          className="is-review"
        />
      </section>

      {app.bestBacklogItem && (
        <section className="backlog-next">
          <div className="backlog-next-icon">
            <Star size={18} />
          </div>

          <div className="backlog-next-copy">
            <span className="eyebrow">
              Best next step
            </span>

            <strong>
              {app.bestBacklogItem.title}
            </strong>

            <span>
              {app.bestBacklogItem.nextActionLabel}
              {" · "}
              {app.bestBacklogItem.progress}% complete
            </span>
          </div>

          <button
            type="button"
            className="button button-primary"
            onClick={() =>
              handleAction(
                app.bestBacklogItem,
                app.bestBacklogItem.nextAction,
              )
            }
          >
            Start now
          </button>
        </section>
      )}

      <section className="backlog-toolbar">
        <div className="backlog-filter">
          <label htmlFor="backlog-subject">
            Subject
          </label>

          <select
            id="backlog-subject"
            value={subjectFilter}
            onChange={(event) =>
              setSubjectFilter(
                event.target.value,
              )
            }
          >
            <option value="all">
              All subjects
            </option>

            {subjects.map((subject) => (
              <option
                key={subject.id}
                value={subject.id}
              >
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        <div className="backlog-filter">
          <label htmlFor="backlog-state">
            Status
          </label>

          <select
            id="backlog-state"
            value={stateFilter}
            onChange={(event) =>
              setStateFilter(
                event.target.value,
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
          {grouped.map((group) => (
            <SubjectSection
              key={group.subject.id}
              subject={group.subject}
              lessons={group.lessons}
              onAction={handleAction}
            />
          ))}
        </div>
      ) : (
        <section className="card empty-state backlog-empty">
          <Check size={26} />

          <h2>
            {hasFilters
              ? "No matching lessons"
              : "No backlog right now"}
          </h2>

          <p>
            {hasFilters
              ? "Try changing your filters to see other lessons in your backlog."
              : "All taught lessons are currently up to date. Lessons that have not been taught will not appear here."}
          </p>

          {hasFilters && (
            <button
              type="button"
              className="button backlog-empty-action"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </section>
      )}
    </div>
  );
}
