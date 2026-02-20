import { Routes } from '@angular/router';
import { authorizedGuard } from './Guards/authorized-guard';
import { unauthorizedGuard } from './Guards/unauthorized-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomeComponent),
  },
  {
    path: 'Home',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomeComponent),
  },
  {
    path: 'movie/:id',
    loadComponent: () =>
      import('./pages/movie-detail/movie-detail').then((m) => m.MovieDetailComponent),
  },
  {
    path: 'favorites',
    canActivate: [authorizedGuard],
    loadComponent: () => import('./pages/favorites/favorites').then((m) => m.FavoritesComponent),
  },
  {
    path: 'signup',
    canActivate: [unauthorizedGuard],
    loadComponent: () => import('./auth/signup/signup').then((m) => m.SignupComponent),
  },
  {
    path: 'signin',
    canActivate: [unauthorizedGuard],
    loadComponent: () => import('./auth/signin/signin').then((m) => m.SigninComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
