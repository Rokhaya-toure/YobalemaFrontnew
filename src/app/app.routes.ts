import { Routes } from '@angular/router';
import { AcceuillComponent } from './view/public/acceuill/acceuill.component';
import { ClientLayoutComponent } from './layout/client-layout/client-layout.component';
import { LoginComponent } from './view/auth/login/login.component';
import { RegisterComponent } from './view/auth/register/register.component';
import { MesTrajetsComponent } from './view/public/mes-trajets/mes-trajets.component';
import { CreerTrajetComponent } from './view/public/creer-trajet/creer-trajet.component';
import { MessagesComponent } from './view/public/messages/messages.component';
import { DevenirConducteurComponent } from './view/public/devenir-conducteur/devenir-conducteur.component';
import { TrajetComponent } from './view/public/trajet/trajet.component';
import { adminGuard } from './core/guard/admin.guard';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './view/admin/admin-dashboard/admin-dashboard.component';
import { AdminUtilisateursComponent } from './view/admin/admin-utilisateurs/admin-utilisateurs.component';
import { AdminTrajetsComponent } from './view/admin/admin-trajets/admin-trajets.component';
import { AdminDemandesComponent } from './view/admin/admin-demandes/admin-demandes.component';
// import { authGuard } from './core/guard/auth.guard';

export const routes: Routes = [
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },

  // L'admin doit être AVANT le layout client, sinon le '**' de celui-ci l'intercepte.
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'utilisateurs', component: AdminUtilisateursComponent },
      { path: 'trajets', component: AdminTrajetsComponent },
// ...
{ path: 'demandes', component: AdminDemandesComponent },
    ],
  },

  {
    path: '',
    component: ClientLayoutComponent,
    children: [
      { path: '', component: AcceuillComponent },
      { path: 'mes-trajets', component: MesTrajetsComponent /* , canActivate: [authGuard] */ },
      { path: 'creer-trajet', component: CreerTrajetComponent /* , canActivate: [authGuard, conducteurGuard] */ },
      { path: 'messages', component: MessagesComponent /* , canActivate: [authGuard] */ },
      { path: 'devenir-conducteur', component: DevenirConducteurComponent /* , canActivate: [authGuard] */ },
      { path: 'trajets', component: TrajetComponent },
      { path: '**', redirectTo: '' },
    ],
  },
];