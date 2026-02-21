import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authorizedGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if (authService.checkAuthStatus()) {
    return true;
  }
  return router.parseUrl('/signin');
};
// Note:  authorizedGuard is meant to prevent users from navigating to pages like
// favorites when not logged in. this is achieved by importing the
// isLooged in state from the authservice and checking if it is true or false. when
// truthy they are taken back to the sign in page.
