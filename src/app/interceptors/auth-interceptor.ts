import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const isLoggedIn = authService.isLoggedIn;
  const raWcurrentUser = localStorage.getItem('user');
  const modifiedUser = JSON.parse(raWcurrentUser!);
  // console.log(isLoggedIn());
  // console.log(modifiedUser);
  if (isLoggedIn() && modifiedUser) {
    const modifiedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer JWT+${modifiedUser.email}`,
        'X-User-Email': `${modifiedUser.email}`,
      },
    });
    return next(modifiedRequest);
  }
  return next(req);
};
