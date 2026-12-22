import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { TokenStorage } from '../services/token-storage.service';
import { isJwtExpired } from '../utils/jwt';
import { environment } from '../../envirenement/environment.development';

/** Routes qui ne doivent jamais recevoir de token. */
export const isAuthEndpoint = (url: string): boolean =>
  url === `${environment.apiUrl}/login` || url === `${environment.apiUrl}/register`;

/** Ajoute `Authorization: Bearer <token>` aux appels vers notre API uniquement. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(TokenStorage).token;

  if (!token || isJwtExpired(token) || !req.url.startsWith(environment.apiUrl) || isAuthEndpoint(req.url)) {
    return next(req);
  }
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
