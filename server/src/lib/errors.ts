import type { ZodType } from 'zod';

export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'UNPROCESSABLE'
  | 'INTERNAL'
  | 'DEV_LOGIN_DISABLED';

export class AppError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly fields?: Record<string, string[]>;

  constructor(status: number, code: ErrorCode, message: string, fields?: Record<string, string[]>) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export function parseOrThrow<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);

  if (!result.success) {
    const fields: Record<string, string[]> = {};

    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'body';
      fields[key] = [...(fields[key] ?? []), issue.message];
    }

    throw new AppError(400, 'VALIDATION_ERROR', 'Некорректные данные', fields);
  }

  return result.data;
}
