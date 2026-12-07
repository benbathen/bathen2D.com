import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'introduction', pathMatch: 'full' },
  {
    path: 'introduction',
    loadComponent: () =>
      import('./introduction/introduction.component').then((m) => m.IntroductionComponent)
  },
  {
    path: 'resume',
    loadComponent: () =>
      import('./resume/resume.component').then((m) => m.ResumeComponent)
  },
  {
    path: 'contact',
    loadComponent: () => import('./contact/contact').then((m) => m.Contact)
  },
  { path: '**', redirectTo: 'introduction' }
];
