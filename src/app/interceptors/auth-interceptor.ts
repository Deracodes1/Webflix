import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const user = authService.currentUser();
  if (authService.checkAuthStatus() && user) {
    const modifiedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer JWT+${user.email}`,
        'X-User-Email': `${user.email}`,
      },
    });
    return next(modifiedRequest);
  }
  return next(req);
};
