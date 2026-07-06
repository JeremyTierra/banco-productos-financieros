import { HttpErrorResponse } from '@angular/common/http';

import { getApiErrorMessage } from './api-error.mapper';

describe('getApiErrorMessage', () => {
  it('should return fallback message when error is not HttpErrorResponse', () => {
    expect(getApiErrorMessage(new Error('unknown'), 'Mensaje fallback')).toBe(
      'Mensaje fallback'
    );
  });

  it('should return connection error message when status is zero', () => {
    const error = new HttpErrorResponse({
      status: 0,
      error: null,
    });

    expect(getApiErrorMessage(error)).toBe(
      'No se pudo conectar con el servicio. Verifica que el backend este levantado.'
    );
  });

  it('should return API message when backend provides a message', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: {
        message: 'Invalid body',
      },
    });

    expect(getApiErrorMessage(error)).toBe('Invalid body');
  });

  it('should return not found message for 404 without API message', () => {
    const error = new HttpErrorResponse({
      status: 404,
      error: {},
    });

    expect(getApiErrorMessage(error)).toBe(
      'No se encontro el recurso solicitado.'
    );
  });

  it('should return server error message for 500 without API message', () => {
    const error = new HttpErrorResponse({
      status: 500,
      error: {},
    });

    expect(getApiErrorMessage(error)).toBe(
      'El servidor presento un problema. Intenta nuevamente mas tarde.'
    );
  });

  it('should return fallback when API message is empty', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: {
        message: '',
      },
    });

    expect(getApiErrorMessage(error, 'No se pudo procesar la solicitud.')).toBe(
      'No se pudo procesar la solicitud.'
    );
  });

  it('should return fallback when error body is not an object', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: 'plain error',
    });

    expect(getApiErrorMessage(error, 'Fallback')).toBe('Fallback');
  });
});
