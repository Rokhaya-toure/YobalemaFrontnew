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

  // Pagination
  readonly tailles = [5, 10, 20, 50];
  readonly taillePage = signal(10);
  readonly page = signal(1);

  readonly filtres = computed(() => {
    const q = this.recherche().trim().toLowerCase();
    if (!q) return this.users();
    return this.users().filter((u) => `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(q));
  });

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filtres().length / this.taillePage())));
  // Reste valide même si la liste rétrécit après un rechargement
  readonly pageCourante = computed(() => Math.min(this.page(), this.totalPages()));

  readonly debut = computed(() => (this.pageCourante() - 1) * this.taillePage());
  readonly fin = computed(() => Math.min(this.debut() + this.taillePage(), this.filtres().length));
  readonly utilisateursPage = computed(() => this.filtres().slice(this.debut(), this.fin()));

  // Ex. : 1 … 4 5 6 … 12 (null représente « … »)
  readonly numeros = computed<(number | null)[]>(() => {
    const total = this.totalPages();
    const courante = this.pageCourante();
    const visibles = Array.from({ length: total }, (_, i) => i + 1)
      .filter((n) => n === 1 || n === total || Math.abs(n - courante) <= 1);
    return visibles.flatMap((n, i) => (i > 0 && n - visibles[i - 1] > 1 ? [null, n] : [n]));
  });

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.api.users().subscribe({
      next: (l: unknown) => this.users.set(Array.isArray(l) ? (l as AdminUser[]) : []),
      error: () => this.users.set([]),
    });
  }

  rechercher(valeur: string): void {
    this.recherche.set(valeur);
    this.page.set(1);
  }

  changerTaille(valeur: string): void {
    this.taillePage.set(Number(valeur));
    this.page.set(1);
  }

  allerA(n: number): void {
    this.page.set(Math.min(Math.max(n, 1), this.totalPages()));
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