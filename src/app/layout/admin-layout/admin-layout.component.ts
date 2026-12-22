import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';


@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.component.html',
})
export class AdminLayoutComponent {
  readonly auth = inject(AuthService);
  readonly menuOuvert = signal(false);

  readonly liens = [
    { chemin: '/admin/dashboard', label: 'Tableau de bord', icon: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z' },
    { chemin: '/admin/utilisateurs', label: 'Utilisateurs', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8' },
    { chemin: '/admin/trajets', label: 'Trajets', icon: 'M19 17h2v-6l-2-5H5L3 11v6h2m2 0a2 2 0 1 0 4 0m4 0a2 2 0 1 0 4 0M3 11h18' },
    { chemin: '/admin/demandes', label: 'Demandes conducteur', icon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11' },
  ];
}