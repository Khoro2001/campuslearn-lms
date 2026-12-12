// Every table, with the columns that need converting between JavaScript and SQL Server.
// The SQL Server tables themselves are created by database/scripts/01-schema.sql.
export const TABLES = {
  users: { dates: ['createdAt', 'lastLoginAt'], bools: ['active'] },
  courses: { dates: ['startDate', 'endDate', 'createdAt'], bools: ['enrolmentOpen'] },
  enrolments: { dates: ['enrolledAt'] },
  modules: { dates: ['unlockAt'], bools: ['published'] },
  lessons: { json: ['resources'], bools: ['published'] },
  lessonProgress: { dates: ['completedAt'] },
  announcements: { dates: ['createdAt'], bools: ['pinned'] },
  threads: { dates: ['createdAt', 'lastActivityAt'], bools: ['pinned', 'locked'] },
  posts: { dates: ['createdAt', 'editedAt'], bools: ['isAnswer'] },
  assignments: { dates: ['dueAt', 'createdAt'], bools: ['allowLate', 'published'] },
  submissions: { json: ['files'], dates: ['submittedAt', 'gradedAt'], bools: ['late'] },
  quizzes: { dates: ['opensAt', 'closesAt', 'createdAt'], bools: ['shuffleQuestions', 'published'] },
  questions: { json: ['options', 'answer'] },
  attempts: { json: ['answers', 'questionOrder', 'marks'], dates: ['startedAt', 'deadlineAt', 'submittedAt'], bools: ['needsMarking'] },
  auditLog: { dates: ['at'] }
};
