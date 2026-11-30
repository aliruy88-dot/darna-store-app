import { AppError } from '../errors/app-error';

export function getRequiredPathParam(value: unknown, name = 'parameter'): string {
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  if (Array.isArray(value) && value.length === 1 && typeof value[0] === 'string' && value[0].length > 0) {
    return value[0];
  }
  throw new AppError(400, 'INVALID_PARAMETER', `Invalid ${name}`);
}

export function getOptionalQueryString(value: unknown): string | undefined {
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  if (Array.isArray(value) && value.length === 1 && typeof value[0] === 'string' && value[0].length > 0) {
    return value[0];
  }
  return undefined;
}


