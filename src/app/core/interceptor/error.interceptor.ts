import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { isAuthEndpoint } from './auth.interceptor';

/** 401 sur une route protégée = session invalide ou expirée : on déconnecte. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && err.status === 401 && !isAuthEndpoint(req.url) && auth.isConnecte()) {
        auth.logout();
      }
      return throwError(() => err);
    }),
  );
};
