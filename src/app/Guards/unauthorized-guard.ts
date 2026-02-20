import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
export const unauthorizedGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  console.log(authService.isLoggedIn());
  if (authService.isLoggedIn() === true) {
    return router.parseUrl('/Home');
  }
  return true;
};
// Note:   unauthorizedGuard is meant to prevent users from navigating to pages like
//  sign in and sign up when already logged in. this is achieved by importing the
// isLooged in state from the authservice and checking if it is true or false. when
// truthy they are taken back to the home page.
