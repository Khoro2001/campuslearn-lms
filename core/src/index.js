import { Base } from './service/base.js';
import { accounts } from './service/accounts.js';
import { courses } from './service/courses.js';
import { assignments } from './service/assignments.js';
import { quizzes } from './service/quizzes.js';
import { community } from './service/community.js';
import { grades } from './service/grades.js';
import { dashboards } from './service/dashboards.js';

/** All of CampusLearn's rules, independent of where the data is kept. */
export class CampusLearn extends Base {}
Object.assign(CampusLearn.prototype, accounts, courses, assignments, quizzes, community, grades, dashboards);

export { AppError } from './errors.js';
export { MemoryStore } from './store/memory.js';
export { markAnswer } from './service/quizzes.js';
export { latePenalty } from './service/assignments.js';
export { parseCsv, toCsv } from './csv.js';
