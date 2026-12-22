import { NgClass } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AdminService, AdminUser } from '../../../core/services/admin.service';
import { messageFromError } from '../../../core/utils/http-error';

@Component({
  selector: 'app-admin-utilisateurs',
  standalone: true,
  imports: [NgClass],
  templateUrl: './admin-utilisateurs.component.html',
})
export class AdminUtilisateursComponent implements OnInit {
  private readonly api = inject(AdminService);

  readonly users = signal<AdminUser[]>([]);
  readonly recherche = signal('');
  readonly message = signal('');

  readonly filtres = computed(() => {
    const q = this.recherche().trim().toLowerCase();
    if (!q) return this.users();
    return this.users().filter((u) => `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(q));
  });

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.api.users().subscribe({
      next: (l: unknown) => this.users.set(Array.isArray(l) ? (l as AdminUser[]) : []),
      error: () => this.users.set([]),
    });
  }

  basculerActif(u: AdminUser): void {
    const action = u.actif ? 'désactiver' : 'activer';
    if (!confirm(`Voulez-vous ${action} le compte de ${u.prenom} ${u.nom} ?`)) return;
    this.api.basculerActif(u.id).subscribe({
      next: () => { this.message.set(u.actif ? 'Compte désactivé.' : 'Compte activé.'); this.charger(); },
      error: (err: unknown) => this.message.set(messageFromError(err, 'Action impossible pour le moment.')),
    });
  }

  role(u: AdminUser): string {
    if (u.roles?.includes('ROLE_ADMIN')) return 'Admin';
    if (u.roles?.includes('ROLE_CONDUCTEUR')) return 'Conducteur';
    return 'Passager';
  }
}