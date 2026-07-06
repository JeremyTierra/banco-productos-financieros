import { HttpErrorResponse } from '@angular/common/http';

const DEFAULT_ERROR_MESSAGE = 'Ocurrio un error inesperado. Intenta nuevamente.';

export function getApiErrorMessage(
  error: unknown,
  fallbackMessage = DEFAULT_ERROR_MESSAGE
): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallbackMessage;
  }

  if (error.status === 0) {
    return 'No se pudo conectar con el servicio. Verifica que el backend este levantado.';
  }

  const apiMessage = getMessageFromApiError(error.error);

  if (apiMessage) {
    return apiMessage;
  }

  if (error.status === 404) {
    return 'No se encontro el recurso solicitado.';
  }

  if (error.status >= 500) {
    return 'El servidor presento un problema. Intenta nuevamente mas tarde.';
  }

  return fallbackMessage;
}

function getMessageFromApiError(errorBody: unknown): string | null {
  if (!isRecord(errorBody)) {
    return null;
  }

  const message = errorBody['message'];

  if (typeof message === 'string' && message.trim().length > 0) {
    return message;
  }

  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
