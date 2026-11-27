import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then(m => m.Home),
    title: 'BharatSahayak - Home'
  },
  {
    path: 'chat',
    canActivate: [authGuard],
    loadComponent: () => import('./features/chat/chat').then(m => m.Chat),
    title: 'BharatSahayak - Chat'
  },
  {
    path: 'schemes',
    loadComponent: () => import('./features/schemes/schemes').then(m => m.Schemes),
    title: 'BharatSahayak - Schemes'
  },
  {
    path: 'eligibility',
    canActivate: [authGuard],
    loadComponent: () => import('./features/eligibility/eligibility').then(m => m.Eligibility),
    title: 'BharatSahayak - Eligibility'
  },
  {
    path: 'roadmap',
    canActivate: [authGuard],
    loadComponent: () => import('./features/roadmap/roadmap').then(m => m.Roadmap),
    title: 'BharatSahayak - Roadmap'
  },
  {
    path: 'tracker',
    loadComponent: () => import('./features/tracker/tracker').then(m => m.Tracker),
    title: 'BharatSahayak - My Farmer Hub'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login').then(m => m.Login),
    title: 'BharatSahayak - Sign In'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
