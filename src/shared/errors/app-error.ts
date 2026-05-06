export const APP_ERROR_CODES = {
  invalidInput: 'INVALID_INPUT',
  unauthorized: 'UNAUTHORIZED',
  notFound: 'NOT_FOUND',
  zipNotFound: 'ZIP_NOT_FOUND',
  searchTypeDisabled: 'SEARCH_TYPE_DISABLED',
  outsideUsGeo: 'OUTSIDE_US_GEO',
  pharmacyNotFound: 'PHARMACY_NOT_FOUND',
  doctorNotFound: 'DOCTOR_NOT_FOUND',
  providerError: 'PROVIDER_ERROR',
  rankingWeightsMustSumToOne: 'RANKING_WEIGHTS_MUST_SUM_TO_ONE'
} as const;

export type AppErrorCode = (typeof APP_ERROR_CODES)[keyof typeof APP_ERROR_CODES];

export class AppError extends Error {
  public readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'AppError';
    this.code = code;
  }
}

export const isAppError = (error: unknown, code?: AppErrorCode): error is AppError => {
  if (!(error instanceof AppError)) {
    return false;
  }

  if (!code) {
    return true;
  }

  return error.code === code;
};
