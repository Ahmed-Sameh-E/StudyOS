import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import {
  createEmptyData,
  makeId,
  safeReadStorage,
  safeWriteStorage,
  todayKey,
  studyNow,
  validateData,
  migrateStoredData,
} from '../data/studyData'

import { getNextTask } from '../utils/taskScoring'

import {
  buildStudyBacklog,
  getBacklogSummary,
  getBestBacklogItem,
} from '../utils/curriculumBacklog'

const NEXT_CURRICULUM_LESSON_STORAGE_KEY =
  'studyos-next-curriculum-lesson'

const readLockedCurriculumLessonId = () => {
  try {
    return localStorage.getItem(
      NEXT_CURRICULUM_LESSON_STORAGE_KEY
    ) || null
  } catch {
    return null
  }
}

const writeLockedCurriculumLessonId = (lessonId) => {
  try {
    if (lessonId) {
      localStorage.setItem(
        NEXT_CURRICULUM_LESSON_STORAGE_KEY,
        lessonId
      )
    } else {
      localStorage.removeItem(
        NEXT_CURRICULUM_LESSON_STORAGE_KEY
      )
    }
  } catch {
    // Ignore storage failures.
  }
}

export function useStudyOS() {
  const initial = useMemo(() => safeReadStorage(), [])

  const [data, setData] = useState(initial.data)
  const [storageWarning, setStorageWarning] = useState(initial.warning)
  const [minuteNow, setMinuteNow] = useState(Date.now())
  const [lockedCurriculumLessonId, setLockedCurriculumLessonId] =
    useState(readLockedCurriculumLessonId)

  const latest = useRef(data)
  latest.current = data

  useEffect(() => {
    if (!safeWriteStorage(data)) {
      setStorageWarning(
        (current) =>
          current ||
          'Changes could not be saved to browser storage. Export a backup before leaving this page.'
      )
    }
  }, [data])

  useEffect(() => {
    if (!data.timer.isRunning) return undefined

    const timer = window.setInterval(() => {
      setMinuteNow(Date.now())
    }, 1000)

    return () => window.clearInterval(timer)
  }, [data.timer.isRunning])

  useEffect(() => {
    if (!data.timer.isRunning || !data.timer.endAt) return

    const left = Math.max(
      0,
      Math.ceil(
        (new Date(data.timer.endAt).getTime() - minuteNow) / 1000
      )
    )

    if (left <= 0) {
      setData((current) => {
        if (
          !current.timer.isRunning ||
          !current.timer.endAt ||
          new Date(current.timer.endAt).getTime() > Date.now()
        ) {
          return current
        }

        const completedAt = studyNow().toISOString()

        const durationMinutes = Math.max(
          1,
          Math.round(current.timer.durationSeconds / 60)
        )

        const startedAt =
          current.timer.startedAt ||
          new Date(
            studyNow().getTime() -
              current.timer.durationSeconds * 1000
          ).toISOString()

        return {
          ...current,

          sessions: [
            ...current.sessions,
            {
              id: makeId(),
              subjectId: current.timer.subjectId || null,
              durationMinutes,
              startedAt,
              completedAt,
            },
          ],

          timer: {
            ...current.timer,
            isRunning: false,
            remainingSeconds: current.timer.durationSeconds,
            endAt: null,
            startedAt: null,
          },
        }
      })
    }
  }, [minuteNow])

  const update = useCallback((updater) => {
    setData((current) =>
      typeof updater === 'function'
        ? updater(current)
        : { ...current, ...updater }
    )
  }, [])

  const commit = useCallback(
    (key, records) => {
      update((current) => ({
        ...current,
        [key]: records,
      }))
    },
    [update]
  )

  const add = useCallback(
    (key, item) => {
      commit(key, [
        ...latest.current[key],
        {
          ...item,
          id: item.id || makeId(),
        },
      ])
    },
    [commit]
  )

  const edit = useCallback(
    (key, id, changes) => {
      commit(
        key,
        latest.current[key].map((item) =>
          item.id === id
            ? { ...item, ...changes }
            : item
        )
      )
    },
    [commit]
  )

  const remove = useCallback(
    (key, id) => {
      commit(
        key,
        latest.current[key].filter(
          (item) => item.id !== id
        )
      )
    },
    [commit]
  )

  // Tasks
  const toggleTask = useCallback(
    (id) =>
      update((current) => ({
        ...current,

        tasks: current.tasks.map((task) =>
          task.id === id
            ? {
                ...task,
                completed: !task.completed,
                completedAt: task.completed
                  ? null
                  : studyNow().toISOString(),
              }
            : task
        ),
      })),
    [update]
  )

  // Subtasks
  const toggleSubtask = useCallback(
    (taskId, subtaskId) =>
      update((current) => ({
        ...current,

        tasks: current.tasks.map((task) => {
          if (task.id !== taskId) {
            return task
          }

          const subtasks = Array.isArray(task.subtasks)
            ? task.subtasks
            : []

          return {
            ...task,

            subtasks: subtasks.map((subtask) =>
              subtask.id === subtaskId
                ? {
                    ...subtask,
                    completed: !subtask.completed,
                  }
                : subtask
            ),
          }
        }),
      })),
    [update]
  )

  // Curriculum helpers
  const updateCurriculumTree = useCallback(
    (subjectId, transformer) =>
      update((current) => {
        const subjectIndex =
          current.curriculum.findIndex(
            (subjectCurriculum) =>
              subjectCurriculum.subjectId ===
              subjectId
          )

        if (subjectIndex === -1) {
          return current
        }

        const subjectCurriculum =
          current.curriculum[subjectIndex]

        const nextChildren = transformer(
          subjectCurriculum.children || []
        )

        if (
          nextChildren ===
          subjectCurriculum.children
        ) {
          return current
        }

        const curriculum = [
          ...current.curriculum,
        ]

        curriculum[subjectIndex] = {
          ...subjectCurriculum,
          children: nextChildren,
        }

        return {
          ...current,
          curriculum,
        }
      }),
    [update]
  )

  const updateNodes = useCallback(
    (nodes, targetId, updater) => {
      if (!Array.isArray(nodes)) {
        return {
          nodes,
          changed: false,
        }
      }

      let changed = false

      const nextNodes = nodes.map((node) => {
        if (!node || typeof node !== 'object') {
          return node
        }

        if (node.id === targetId) {
          changed = true
          return updater(node)
        }

        if (Array.isArray(node.children)) {
          const result = updateNodes(
            node.children,
            targetId,
            updater
          )

          if (result.changed) {
            changed = true

            return {
              ...node,
              children: result.nodes,
            }
          }
        }

        return node
      })

      return {
        nodes: changed ? nextNodes : nodes,
        changed,
      }
    },
    []
  )

  // Add curriculum node
  const addCurriculumNode = useCallback(
    (
      subjectId,
      parentId,
      {
        type,
        title,
        taught = false,
      }
    ) => {
      const nodeId = makeId()

      updateCurriculumTree(
        subjectId,
        (nodes) => {
          const node = {
            id: nodeId,
            type,
            title: title || 'New item',
          }

          if (type === 'lesson') {
            Object.assign(node, {
              taught,
              studied: false,
              practiced: false,
              reviewed: false,
              mastered: false,
              history: [],
            })
          } else {
            node.children = []
          }

          if (!parentId) {
            return [...nodes, node]
          }

          const result = updateNodes(
            nodes,
            parentId,
            (parent) => ({
              ...parent,

              children: [
                ...(Array.isArray(
                  parent.children
                )
                  ? parent.children
                  : []),
                node,
              ],
            })
          )

          return result.changed
            ? result.nodes
            : nodes
        }
      )

      return nodeId
    },
    [updateCurriculumTree, updateNodes]
  )

  // Add multiple generated lessons
  const addCurriculumLessons = useCallback(
    (
      subjectId,
      parentId,
      count = 1
    ) => {
      const safeCount = Math.max(
        0,
        Math.min(
          50,
          Number(count) || 0
        )
      )

      if (!safeCount) {
        return
      }

      updateCurriculumTree(
        subjectId,
        (nodes) => {
          const existingLessonCount =
            parentId
              ? (() => {
                  let count = 0

                  const walk = (items) => {
                    if (!Array.isArray(items)) {
                      return
                    }

                    for (const item of items) {
                      if (
                        item.id === parentId
                      ) {
                        count =
                          Array.isArray(
                            item.children
                          )
                            ? item.children.filter(
                                (child) =>
                                  child.type ===
                                  'lesson'
                              ).length
                            : 0

                        return
                      }

                      if (
                        item.children?.length
                      ) {
                        walk(item.children)
                      }
                    }
                  }

                  walk(nodes)

                  return count
                })()
              : nodes.filter(
                  (node) =>
                    node.type ===
                    'lesson'
                ).length

          let result = nodes

          for (
            let index = 0;
            index < safeCount;
            index += 1
          ) {
            const lessonNumber =
              existingLessonCount +
              index +
              1

            const lesson = {
              id: makeId(),
              type: 'lesson',
              title: `Lesson ${lessonNumber}`,
              taught: false,
              studied: false,
              practiced: false,
              reviewed: false,
              mastered: false,
              history: [],
            }

            if (!parentId) {
              result = [
                ...result,
                lesson,
              ]

              continue
            }

            const updated =
              updateNodes(
                result,
                parentId,
                (parent) => ({
                  ...parent,

                  children: [
                    ...(Array.isArray(
                      parent.children
                    )
                      ? parent.children
                      : []),
                    lesson,
                  ],
                })
              )

            if (updated.changed) {
              result = updated.nodes
            }
          }

          return result
        }
      )
    },
    [updateCurriculumTree, updateNodes]
  )

  // Rename curriculum node
  const renameCurriculumNode = useCallback(
    (subjectId, nodeId, title) =>
      updateCurriculumTree(
        subjectId,
        (nodes) => {
          const nextTitle = String(
            title || ''
          ).trim()

          if (!nextTitle) {
            return nodes
          }

          const result = updateNodes(
            nodes,
            nodeId,
            (node) => ({
              ...node,
              title: nextTitle,
            })
          )

          return result.changed
            ? result.nodes
            : nodes
        }
      ),
    [updateCurriculumTree, updateNodes]
  )

  // Delete curriculum node
  const deleteCurriculumNode = useCallback(
    (subjectId, nodeId) =>
      updateCurriculumTree(
        subjectId,
        (nodes) => {
          const removeNode = (items) => {
            if (!Array.isArray(items)) {
              return {
                nodes: items,
                changed: false,
              }
            }

            let changed = false

            const next = []

            for (const node of items) {
              if (
                !node ||
                typeof node !== 'object'
              ) {
                next.push(node)
                continue
              }

              if (node.id === nodeId) {
                changed = true
                continue
              }

              if (
                Array.isArray(
                  node.children
                )
              ) {
                const result =
                  removeNode(
                    node.children
                  )

                if (result.changed) {
                  changed = true

                  next.push({
                    ...node,
                    children: result.nodes,
                  })

                  continue
                }
              }

              next.push(node)
            }

            return {
              nodes: changed ? next : items,
              changed,
            }
          }

          const result =
            removeNode(nodes)

          return result.changed
            ? result.nodes
            : nodes
        }
      ),
    [updateCurriculumTree]
  )

  // Mark lesson as taught / not taught
  const setCurriculumTaught = useCallback(
    (
      subjectId,
      lessonId,
      taught
    ) =>
      updateCurriculumTree(
        subjectId,
        (nodes) => {
          const result = updateNodes(
            nodes,
            lessonId,
            (node) => ({
              ...node,
              taught: Boolean(taught),
            })
          )

          return result.changed
            ? result.nodes
            : nodes
        }
      ),
    [updateCurriculumTree, updateNodes]
  )

  // Curriculum lesson progress
  const updateCurriculumLesson = useCallback(
    (
      subjectId,
      lessonId,
      action,
      durationMinutes = 0
    ) =>
      update((current) => {
        const actionFields = {
          study: 'studied',
          practice: 'practiced',
          review: 'reviewed',
          master: 'mastered',
        }

        const field =
          actionFields[action]

        if (!field) {
          return current
        }

        let changed = false

        const updateNodesRecursive = (
          nodes
        ) => {
          if (!Array.isArray(nodes)) {
            return nodes
          }

          return nodes.map((node) => {
            if (
              !node ||
              typeof node !== 'object'
            ) {
              return node
            }

            if (
              node.type === 'lesson'
            ) {
              if (
                node.id !== lessonId
              ) {
                return node
              }

              changed = true

              const currentlyCompleted =
                Boolean(node[field])

              const nextCompleted =
                !currentlyCompleted

              const history =
                Array.isArray(
                  node.history
                )
                  ? node.history
                  : []

              if (nextCompleted) {
                const historyItem = {
                  id: makeId(),
                  action,
                  date: studyNow().toISOString(),
                  durationMinutes:
                    Number.isFinite(
                      durationMinutes
                    ) &&
                    durationMinutes >= 0
                      ? durationMinutes
                      : 0,
                }

                return {
                  ...node,
                  [field]: true,
                  history: [
                    ...history,
                    historyItem,
                  ],
                }
              }

              let removeIndex = -1

              for (
                let index =
                  history.length - 1;
                index >= 0;
                index -= 1
              ) {
                if (
                  history[index]?.action ===
                  action
                ) {
                  removeIndex = index
                  break
                }
              }

              return {
                ...node,
                [field]: false,
                history:
                  removeIndex >= 0
                    ? history.filter(
                        (_, index) =>
                          index !==
                          removeIndex
                      )
                    : history,
              }
            }

            if (
              !Array.isArray(
                node.children
              )
            ) {
              return node
            }

            return {
              ...node,
              children:
                updateNodesRecursive(
                  node.children
                ),
            }
          })
        }

        const curriculum =
          current.curriculum.map(
            (subjectCurriculum) => {
              if (
                subjectCurriculum.subjectId !==
                subjectId
              ) {
                return subjectCurriculum
              }

              return {
                ...subjectCurriculum,
                children:
                  updateNodesRecursive(
                    subjectCurriculum.children
                  ),
              }
            }
          )

        if (!changed) {
          return current
        }

        return {
          ...current,
          curriculum,
        }
      }),
    [update]
  )

  // Settings
  const setSetting = useCallback(
    (key, value) =>
      update((current) => ({
        ...current,
        settings: {
          ...current.settings,
          [key]: value,
        },
      })),
    [update]
  )

  // Timer settings
  const setTimer = useCallback(
    (timer) =>
      update((current) => ({
        ...current,
        timer: {
          ...current.timer,
          ...timer,
        },
      })),
    [update]
  )

  // Start timer
  const startTimer = useCallback(() => {
    const timer = latest.current.timer

    const remaining =
      timer.remainingSeconds ||
      timer.durationSeconds

    const startedAt = Date.now()

    setMinuteNow(startedAt)

    update((current) => ({
      ...current,

      timer: {
        ...current.timer,
        remainingSeconds: remaining,
        isRunning: true,
        startedAt:
          current.timer.startedAt ||
          studyNow().toISOString(),
        endAt: new Date(
          startedAt +
            remaining * 1000
        ).toISOString(),
      },
    }))
  }, [update])

  // Pause timer
  const pauseTimer = useCallback(() => {
    const timer =
      latest.current.timer

    const remaining = timer.endAt
      ? Math.max(
          0,
          Math.ceil(
            (new Date(
              timer.endAt
            ).getTime() -
              Date.now()) /
              1000
          )
        )
      : timer.remainingSeconds

    setTimer({
      isRunning: false,
      remainingSeconds:
        remaining,
      endAt: null,
    })
  }, [setTimer])

  // Reset timer
  const resetTimer = useCallback(
    (
      durationSeconds =
        latest.current.timer
          .durationSeconds
    ) => {
      setTimer({
        durationSeconds,
        remainingSeconds:
          durationSeconds,
        isRunning: false,
        endAt: null,
        startedAt: null,
      })
    },
    [setTimer]
  )

  // Import backup
  const importData = useCallback(
    (next) => {
      const copied =
        JSON.parse(
          JSON.stringify(next)
        )

      const migrated =
        migrateStoredData(copied)

      validateData(migrated)

      update(migrated)
      setLockedCurriculumLessonId(null)
      writeLockedCurriculumLessonId(null)

      setStorageWarning(null)
    },
    [update]
  )

  // Reset workspace
  const reset = useCallback(() => {
    update(createEmptyData())
    setLockedCurriculumLessonId(null)
    writeLockedCurriculumLessonId(null)
    setStorageWarning(null)
  }, [update])

  // Smart study plan
  const nextTask = useMemo(
    () => getNextTask(data.tasks),
    [data.tasks]
  )

  // Study backlog
  const backlog = useMemo(
    () =>
      buildStudyBacklog(
        data.curriculum
      ),
    [data.curriculum]
  )

  const backlogSummary = useMemo(
    () =>
      getBacklogSummary(
        data.curriculum
      ),
    [data.curriculum]
  )

  const bestBacklogItem = useMemo(
    () =>
      getBestBacklogItem(
        data.curriculum
      ),
    [data.curriculum]
  )

  // Once a curriculum lesson becomes the Next Move, keep it locked
  // until it is mastered. Progressing from Study to Practice, Review,
  // or Master must not make another lesson replace it.
  useEffect(() => {
    const lockedItem = lockedCurriculumLessonId
      ? backlog.find(
          (item) =>
            item.id === lockedCurriculumLessonId
        )
      : null

    if (lockedCurriculumLessonId && !lockedItem) {
      setLockedCurriculumLessonId(null)
      writeLockedCurriculumLessonId(null)
      return
    }

    if (lockedCurriculumLessonId || !bestBacklogItem) {
      return
    }

    const taskScore = Number.isFinite(nextTask?.score)
      ? nextTask.score
      : 0

    const curriculumScore = Number.isFinite(
      bestBacklogItem.score
    )
      ? bestBacklogItem.score
      : 0

    if (!nextTask || curriculumScore > taskScore) {
      setLockedCurriculumLessonId(
        bestBacklogItem.id
      )
      writeLockedCurriculumLessonId(
        bestBacklogItem.id
      )
    }
  }, [
    backlog,
    bestBacklogItem,
    lockedCurriculumLessonId,
    nextTask,
  ])

  // Unified next move. A locked curriculum lesson always stays here
  // until it is mastered, then the normal scoring can choose the next one.
  const nextMove = useMemo(() => {
    const task = nextTask
    const lockedItem = lockedCurriculumLessonId
      ? backlog.find(
          (item) =>
            item.id === lockedCurriculumLessonId
        )
      : null

    if (lockedItem) {
      return {
        source: 'curriculum',
        type: 'curriculum',
        item: lockedItem,
        title: lockedItem.title,
        subjectId: lockedItem.subjectId,
        action: lockedItem.nextAction,
        actionLabel: lockedItem.nextActionLabel,
        score: lockedItem.score,
      }
    }

    const curriculumItem = bestBacklogItem

    if (!task && !curriculumItem) {
      return null
    }

    if (!task) {
      return {
        source: 'curriculum',
        type: 'curriculum',
        item: curriculumItem,
        title: curriculumItem.title,
        subjectId: curriculumItem.subjectId,
        action: curriculumItem.nextAction,
        actionLabel: curriculumItem.nextActionLabel,
        score: curriculumItem.score,
      }
    }

    if (!curriculumItem) {
      return {
        source: 'task',
        type: 'task',
        item: task,
        title: task.title,
        score: task.score ?? 0,
      }
    }

    const taskScore = Number.isFinite(task.score)
      ? task.score
      : 0

    const curriculumScore = Number.isFinite(
      curriculumItem.score
    )
      ? curriculumItem.score
      : 0

    if (curriculumScore > taskScore) {
      return {
        source: 'curriculum',
        type: 'curriculum',
        item: curriculumItem,
        title: curriculumItem.title,
        subjectId: curriculumItem.subjectId,
        action: curriculumItem.nextAction,
        actionLabel: curriculumItem.nextActionLabel,
        score: curriculumItem.score,
      }
    }

    return {
      source: 'task',
      type: 'task',
      item: task,
      title: task.title,
      score: taskScore,
    }
  }, [
    backlog,
    bestBacklogItem,
    lockedCurriculumLessonId,
    nextTask,
  ])

  // Statistics
  const stats = useMemo(() => {
    const now = studyNow()
    const today = todayKey(now)

    const weekStart = new Date(now)

    const dayOfWeek =
      (now.getDay() + 6) % 7

    weekStart.setDate(
      now.getDate() - dayOfWeek
    )

    weekStart.setHours(
      0,
      0,
      0,
      0
    )

    const weekEnd =
      new Date(weekStart)

    weekEnd.setDate(
      weekEnd.getDate() + 7
    )

    const monthStart =
      new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      )

    const monthEnd =
      new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        1
      )

    const sessions =
      data.sessions.filter(
        (session) =>
          Number.isFinite(
            new Date(
              session.completedAt
            ).getTime()
          )
      )

    const dayMinutes = (
      dateKey
    ) =>
      sessions
        .filter(
          (session) =>
            todayKey(
              new Date(
                session.completedAt
              )
            ) === dateKey
        )
        .reduce(
          (
            sum,
            session
          ) =>
            sum +
            session.durationMinutes,
          0
        )

    const daily =
      dayMinutes(today)

    const weekly =
      sessions
        .filter((session) => {
          const date =
            new Date(
              session.completedAt
            )

          return (
            date >= weekStart &&
            date < weekEnd
          )
        })
        .reduce(
          (
            sum,
            session
          ) =>
            sum +
            session.durationMinutes,
          0
        )

    const monthly =
      sessions
        .filter((session) => {
          const date =
            new Date(
              session.completedAt
            )

          return (
            date >= monthStart &&
            date < monthEnd
          )
        })
        .reduce(
          (
            sum,
            session
          ) =>
            sum +
            session.durationMinutes,
          0
        )

    let streak = 0

    const cursor =
      new Date(now)

    const studiedToday =
      sessions.some(
        (session) =>
          todayKey(
            new Date(
              session.completedAt
            )
          ) === today
      )

    if (!studiedToday) {
      cursor.setDate(
        cursor.getDate() - 1
      )
    }

    while (
      sessions.some(
        (session) =>
          todayKey(
            new Date(
              session.completedAt
            )
          ) ===
          todayKey(cursor)
      )
    ) {
      streak += 1

      cursor.setDate(
        cursor.getDate() - 1
      )
    }

    let longest = 0

    const activeDays = [
      ...new Set(
        sessions.map(
          (session) =>
            todayKey(
              new Date(
                session.completedAt
              )
            )
        )
      ),
    ].sort()

    let chain = 0
    let prior = null

    activeDays.forEach(
      (day) => {
        const date =
          new Date(
            `${day}T12:00:00`
          )

        if (prior) {
          const delta =
            Math.round(
              (date - prior) /
                86400000
            )

          chain =
            delta === 1
              ? chain + 1
              : 1
        } else {
          chain = 1
        }

        longest = Math.max(
          longest,
          chain
        )

        prior = date
      }
    )

    return {
      daily,
      weekly,
      monthly,
      streak,
      longest,
      dayMinutes,
    }
  }, [data.sessions])

  const timerRemainingSeconds =
    data.timer.isRunning &&
    data.timer.endAt
      ? Math.max(
          0,
          Math.ceil(
            (new Date(
              data.timer.endAt
            ).getTime() -
              minuteNow) /
              1000
          )
        )
      : data.timer
          .remainingSeconds

  return {
    data,
    update,
    add,
    edit,
    remove,

    toggleTask,
    toggleSubtask,

    updateCurriculumLesson,

    addCurriculumNode,
    addCurriculumLessons,
    renameCurriculumNode,
    deleteCurriculumNode,
    setCurriculumTaught,

    setSetting,
    setTimer,
    startTimer,
    pauseTimer,
    resetTimer,

    importData,
    reset,

    stats,
    nextTask,
    nextMove,

    backlog,
    backlogSummary,
    bestBacklogItem,

    timerRemainingSeconds,
    storageWarning,

    clearStorageWarning: () =>
      setStorageWarning(null),
  }
}
