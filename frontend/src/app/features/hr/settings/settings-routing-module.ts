import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'document-requirements',
    pathMatch: 'full'
  },
  {
    path: 'document-requirements',
    loadComponent: () => import('./document-requirements/requirement-list/requirement-list').then(m => m.RequirementListComponent),
    title: 'Document Requirements'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SettingsRoutingModule { }
