import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IntroductionComponent } from './introduction/introduction.component';
import { ResumeComponent } from './resume/resume.component';

const routes: Routes = [
  { path: 'introduction', component: IntroductionComponent },
  { path: 'resume', component: ResumeComponent },
  { path: '**', component: IntroductionComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
