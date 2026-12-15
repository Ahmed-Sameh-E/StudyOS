import { safeDate, studyNow } from "../data/studyData";

export const ACTIONS = {
  STUDY: "study",
  PRACTICE: "practice",
  REVIEW: "review",
  MASTER: "master",
};

const ACTION_LABELS = {
  [ACTIONS.STUDY]: "Study",
  [ACTIONS.PRACTICE]: "Practice",
  [ACTIONS.REVIEW]: "Review",
  [ACTIONS.MASTER]: "Master",
};

export const getActionLabel = (action) =>
  ACTION_LABELS[action] || action;

const flattenCurriculumNodes = (
  nodes,
  path = [],
  result = [],
) => {
  if (!Array.isArray(nodes)) {
    return result;
  }

  for (const node of nodes) {
    if (!node || typeof node !== "object") {
      continue;
    }

    const currentPath = node.title
      ? [...path, node.title]
      : path;

    if (node.type === "lesson") {
      result.push({
        ...node,
        taught: Boolean(node.taught),
        studied: Boolean(node.studied),
        practiced: Boolean(node.practiced),
        reviewed: Boolean(node.reviewed),
        mastered: Boolean(node.mastered),
        history: Array.isArray(node.history)
          ? node.history
          : [],
        path: currentPath,
      });

      continue;
    }

    flattenCurriculumNodes(
      node.children,
      currentPath,
      result,
    );
  }

  return result;
};

export const getCurriculumLessons = (curriculum) => {
  if (!curriculum || typeof curriculum !== "object") {
    return [];
  }

  return flattenCurriculumNodes(
    curriculum.children || [],
  );
};

export const getMissingActions = (lesson) => {
  if (!lesson || lesson.type !== "lesson") {
    return [];
  }

  const missing = [];

  if (!lesson.studied) {
    missing.push(ACTIONS.STUDY);
  }

  if (!lesson.practiced) {
    missing.push(ACTIONS.PRACTICE);
  }

  if (!lesson.reviewed) {
    missing.push(ACTIONS.REVIEW);
  }

  if (!lesson.mastered) {
    missing.push(ACTIONS.MASTER);
  }

  return missing;
};

export const getLessonState = (lesson) => {
  if (!lesson || lesson.type !== "lesson") {
    return "not-taught";
  }

  if (!lesson.taught) {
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

export const getStateLabel = (state) => {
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
      return "Complete";

    case "not-taught":
    default:
      return "Not taught";
  }
};

const getLastHistoryDate = (lesson) => {
  if (!Array.isArray(lesson.history)) {
    return null;
  }

  let latest = null;

  for (const item of lesson.history) {
    const date = safeDate(item?.date);

    if (!date) {
      continue;
    }

    if (!latest || date > latest) {
      latest = date;
    }
  }

  return latest;
};

const getAgeScore = (lesson) => {
  const lastHistoryDate = getLastHistoryDate(lesson);

  if (!lastHistoryDate) {
    return 40;
  }

  const now = studyNow();

  const difference =
    now.getTime() - lastHistoryDate.getTime();

  const days = Math.max(
    0,
    Math.floor(difference / 86400000),
  );

  if (days >= 14) return 40;
  if (days >= 8) return 30;
  if (days >= 4) return 20;
  if (days >= 1) return 10;

  return 5;
};

const getMissingScore = (lesson) => {
  if (!lesson.taught) {
    return 0;
  }

  if (!lesson.studied) {
    return 40;
  }

  if (!lesson.practiced) {
    return 25;
  }

  if (!lesson.reviewed) {
    return 15;
  }

  if (!lesson.mastered) {
    return 8;
  }

  return 0;
};

const getProgress = (lesson) => {
  if (!lesson.taught) {
    return 0;
  }

  const completedSteps = [
    lesson.studied,
    lesson.practiced,
    lesson.reviewed,
    lesson.mastered,
  ].filter(Boolean).length;

  return Math.round(
    (completedSteps / 4) * 100,
  );
};

const getNextAction = (lesson) => {
  const missing = getMissingActions(lesson);

  return missing[0] || null;
};

const buildLessonItem = ({
  lesson,
  subjectId,
  curriculumId,
}) => {
  const normalizedLesson = {
    ...lesson,
    taught: Boolean(lesson.taught),
    studied: Boolean(lesson.studied),
    practiced: Boolean(lesson.practiced),
    reviewed: Boolean(lesson.reviewed),
    mastered: Boolean(lesson.mastered),
  };

  const missingActions =
    getMissingActions(normalizedLesson);

  const state =
    getLessonState(normalizedLesson);

  const nextAction =
    getNextAction(normalizedLesson);

  return {
    id: normalizedLesson.id,
    curriculumId,
    subjectId,

    title: normalizedLesson.title,
    type: normalizedLesson.type,

    taught: normalizedLesson.taught,
    studied: normalizedLesson.studied,
    practiced: normalizedLesson.practiced,
    reviewed: normalizedLesson.reviewed,
    mastered: normalizedLesson.mastered,

    state,
    stateLabel: getStateLabel(state),

    progress: getProgress(normalizedLesson),

    missingActions,

    missingActionLabels: missingActions.map(
      (action) => ACTION_LABELS[action],
    ),

    nextAction,

    nextActionLabel:
      ACTION_LABELS[nextAction] || null,

    lastHistoryDate:
      getLastHistoryDate(
        normalizedLesson,
      )?.toISOString() || null,

    path: Array.isArray(normalizedLesson.path)
      ? normalizedLesson.path
      : [normalizedLesson.title],

    score:
      getAgeScore(normalizedLesson) +
      getMissingScore(normalizedLesson),
  };
};

export const buildStudyBacklog = (
  curriculum = [],
) => {
  const backlog = [];

  if (!Array.isArray(curriculum)) {
    return backlog;
  }

  for (const subjectCurriculum of curriculum) {
    if (
      !subjectCurriculum ||
      typeof subjectCurriculum !== "object"
    ) {
      continue;
    }

    const lessons = getCurriculumLessons(
      subjectCurriculum,
    );

    for (const lesson of lessons) {
      if (!lesson.taught) {
        continue;
      }

      const item = buildLessonItem({
        lesson,
        subjectId: subjectCurriculum.subjectId,
        curriculumId: subjectCurriculum.id,
      });

      if (item.state === "complete") {
        continue;
      }

      backlog.push(item);
    }
  }

  return backlog.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }

    if (a.progress !== b.progress) {
      return a.progress - b.progress;
    }

    return a.title.localeCompare(
      b.title,
      undefined,
      {
        sensitivity: "base",
      },
    );
  });
};

export const getBacklogSummary = (
  curriculum = [],
) => {
  const backlog = buildStudyBacklog(curriculum);

  return {
    total: backlog.length,

    severe: backlog.filter(
      (item) => item.state === "severe",
    ).length,

    medium: backlog.filter(
      (item) => item.state === "medium",
    ).length,

    review: backlog.filter(
      (item) => item.state === "review",
    ).length,

    mastery: backlog.filter(
      (item) => item.state === "mastery",
    ).length,

    studyNeeded: backlog.filter(
      (item) =>
        item.missingActions.includes(
          ACTIONS.STUDY,
        ),
    ).length,

    practiceNeeded: backlog.filter(
      (item) =>
        item.missingActions.includes(
          ACTIONS.PRACTICE,
        ),
    ).length,

    reviewNeeded: backlog.filter(
      (item) =>
        item.missingActions.includes(
          ACTIONS.REVIEW,
        ),
    ).length,

    masteryNeeded: backlog.filter(
      (item) =>
        item.missingActions.includes(
          ACTIONS.MASTER,
        ),
    ).length,
  };
};

export const getBestBacklogItem = (
  curriculum = [],
) => {
  const backlog =
    buildStudyBacklog(curriculum);

  return backlog[0] || null;
};
