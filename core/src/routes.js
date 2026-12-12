// Every API endpoint and the service method behind it. The Express API registers these routes,
// and the web client builds its HTTP calls from the same list, so the two cannot drift apart.
// Path parameters, the query string and the JSON body are merged into the method's arguments.
export const ROUTES = [
  ['POST', '/auth/login', 'login', { public: true }],
  ['POST', '/auth/register', 'register', { public: true }],
  ['GET', '/me', 'me'],
  ['PUT', '/me', 'updateProfile'],
  ['PUT', '/me/password', 'changePassword'],

  ['GET', '/dashboard/student', 'studentDashboard'],
  ['GET', '/dashboard/lecturer', 'lecturerDashboard'],
  ['GET', '/calendar', 'calendar'],
  ['GET', '/announcements', 'listAnnouncements'],
  ['POST', '/announcements', 'postAnnouncement'],
  ['DELETE', '/announcements/:id', 'deleteAnnouncement'],

  ['GET', '/catalogue', 'catalogue'],
  ['GET', '/courses', 'myCourses'],
  ['POST', '/courses', 'createCourse'],
  ['GET', '/courses/:id', 'getCourse'],
  ['PUT', '/courses/:id', 'updateCourse'],
  ['POST', '/courses/:courseId/enrol', 'enrol'],
  ['DELETE', '/courses/:courseId/enrol', 'drop'],
  ['GET', '/courses/:courseId/roster', 'roster'],
  ['POST', '/courses/:courseId/students', 'addStudents'],
  ['DELETE', '/courses/:courseId/students/:userId', 'removeStudent'],

  ['POST', '/courses/:courseId/modules', 'saveModule'],
  ['PUT', '/courses/:courseId/modules/:id', 'saveModule'],
  ['DELETE', '/modules/:id', 'deleteModule'],
  ['POST', '/move', 'move'],
  ['GET', '/lessons/:id', 'getLesson'],
  ['POST', '/courses/:courseId/lessons', 'saveLesson'],
  ['PUT', '/courses/:courseId/lessons/:id', 'saveLesson'],
  ['DELETE', '/lessons/:id', 'deleteLesson'],
  ['PUT', '/lessons/:id/done', 'setLessonDone'],

  ['GET', '/courses/:courseId/assignments', 'listAssignments'],
  ['POST', '/courses/:courseId/assignments', 'saveAssignment'],
  ['PUT', '/courses/:courseId/assignments/:id', 'saveAssignment'],
  ['GET', '/assignments/:id', 'getAssignment'],
  ['DELETE', '/assignments/:id', 'deleteAssignment'],
  ['POST', '/assignments/:assignmentId/submit', 'submit'],
  ['GET', '/assignments/:assignmentId/submissions', 'submissionsFor'],
  ['GET', '/submissions/:id', 'getSubmission'],
  ['PUT', '/submissions/:submissionId/grade', 'grade'],
  ['GET', '/submissions/:submissionId/files/:index', 'downloadFile'],

  ['GET', '/courses/:courseId/quizzes', 'listQuizzes'],
  ['POST', '/courses/:courseId/quizzes', 'saveQuiz'],
  ['PUT', '/courses/:courseId/quizzes/:id', 'saveQuiz'],
  ['GET', '/quizzes/:id', 'getQuiz'],
  ['DELETE', '/quizzes/:id', 'deleteQuiz'],
  ['GET', '/quizzes/:quizId/results', 'quizResults'],
  ['POST', '/quizzes/:quizId/attempts', 'startAttempt'],
  ['GET', '/attempts/:id', 'getAttempt'],
  ['PUT', '/attempts/:id/answers', 'saveAnswers'],
  ['POST', '/attempts/:id/submit', 'submitAttempt'],
  ['PUT', '/attempts/:id/marks', 'markAttempt'],

  ['GET', '/courses/:courseId/threads', 'listThreads'],
  ['POST', '/courses/:courseId/threads', 'startThread'],
  ['GET', '/threads/:id', 'getThread'],
  ['PUT', '/threads/:id', 'moderateThread'],
  ['DELETE', '/threads/:id', 'deleteThread'],
  ['POST', '/threads/:threadId/posts', 'reply'],
  ['PUT', '/posts/:postId/answer', 'markAnswer'],
  ['DELETE', '/posts/:id', 'deletePost'],

  ['GET', '/courses/:courseId/grades', 'myGrades'],
  ['GET', '/courses/:courseId/gradebook', 'gradebook'],
  ['GET', '/courses/:courseId/gradebook.csv', 'gradebookCsv'],
  ['GET', '/courses/:courseId/insights', 'courseInsights'],

  ['GET', '/admin/stats', 'adminStats'],
  ['GET', '/admin/users', 'listUsers'],
  ['POST', '/admin/users', 'createUser'],
  ['PUT', '/admin/users/:id', 'updateUser'],
  ['PUT', '/admin/users/:id/password', 'resetPassword'],
  ['POST', '/admin/users/import', 'importUsers'],
  ['POST', '/admin/enrolments/import', 'importEnrolments'],
  ['GET', '/admin/lecturers', 'lecturers'],
  ['GET', '/admin/audit', 'auditTrail']
];

/** Fills a route path with values from args, e.g. /courses/:id → /courses/4. Returns the leftover args. */
export function buildPath(path, args = {}) {
  const rest = { ...args };
  const url = path.replace(/:(\w+)/g, (_, k) => {
    const v = rest[k];
    delete rest[k];
    return encodeURIComponent(v);
  });
  return { url, rest };
}

