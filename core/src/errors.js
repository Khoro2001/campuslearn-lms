export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const bad = (m) => new AppError(400, m);
export const unauthorised = (m = 'Please sign in.') => new AppError(401, m);
export const forbidden = (m = 'You do not have access to that.') => new AppError(403, m);
export const notFound = (m = 'Not found.') => new AppError(404, m);
export const conflict = (m) => new AppError(409, m);
