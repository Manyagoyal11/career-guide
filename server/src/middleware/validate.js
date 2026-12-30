import { AppError } from '../utils/AppError.js';

/** Checks req.body against a Zod schema and replaces it with the cleaned value. */
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'form';
      fields[key] ??= issue.message;
    }
    throw new AppError(400, 'VALIDATION_ERROR', 'Some details need fixing.', fields);
  }
  req.body = result.data;
  next();
};
