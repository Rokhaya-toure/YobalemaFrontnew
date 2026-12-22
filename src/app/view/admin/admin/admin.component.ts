import { NgClass } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService, AdminStats, AdminUser } from '../../../core/services/admin.service';
import { AuthService } from '../../../core/services/auth.service';
import { Trajet } from '../../../core/models';
import { messageFromError } from '../../../core/utils/http-error';


type Vue = 'dashboard' | 'utilisateurs' | 'trajets';

const liste = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [RouterLink, NgClass],
  templateUrl: './admin.component.html',
})
export class AdminComponent implements OnInit {
  private readonly api = inject(AdminService);
  readonly auth = inject(AuthService);

  readonly vue = signal<Vue>('dashboard');
  readonly stats = signal<AdminStats| null>(null);
  readonly users = signal<AdminUser[]>([]);
  readonly trajets = signal<Trajet[]>([]);
  readonly recherche = signal('');
  readonly message = signal('');

  readonly usersFiltres = computed(() => {
    const q = this.recherche().trim().toLowerCase();
    if (!q) return this.users();
    return this.users().filter((u) =>
      `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(q));
  });

  /** Barres de répartition des trajets par statut. */
  readonly barres = computed(() => {
    const s = this.stats();
    if (!s) return [];
    const total = Math.max(s.trajets, 1);
    return [
      { label: 'Disponibles', n: s.disponibles, couleur: 'bg-emerald-500' },
      { label: 'Complets', n: s.complets, couleur: 'bg-yellow-500' },
      { label: 'Terminés', n: s.termines, couleur: 'bg-slate-500' },
      { label: 'Annulés', n: s.annules, couleur: 'bg-red-500' },
    ].map((b) => ({ ...b, pct: Math.round((b.n / total) * 100) }));
  });

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.api.stats().subscribe({ next: (s) => this.stats.set(s), error: () => this.stats.set(null) });
    this.api.users().subscribe({ next: (l: unknown) => this.users.set(liste<AdminUser>(l)), error: () => this.users.set([]) });
    this.api.trajets().subscribe({ next: (l: unknown) => this.trajets.set(liste<Trajet>(l)), error: () => this.trajets.set([]) });
  }

  annulerTrajet(t: Trajet): void {
    if (!confirm(`Annuler le trajet ${t.depart} → ${t.arrivee} ?`)) return;
    this.api.annulerTrajet(t.id).subscribe({
      next: () => { this.message.set('Trajet annulé.'); this.charger(); },
      error: (err: unknown) => this.message.set(messageFromError(err, 'Action impossible pour le moment.')),
    });
  }

  estDisponible(s: string): boolean { return (s ?? '').toLowerCase() === 'disponible'; }
  role(u: AdminUser): string {
    if (u.roles?.includes('ROLE_ADMIN')) return 'Admin';
    if (u.roles?.includes('ROLE_CONDUCTEUR')) return 'Conducteur';
    return 'Passager';
  }
  jour(d: string): string {
    return new Date(`${d}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  heure(h: string): string { return h.slice(0, 5); }
  prix(n: number): string { return n.toLocaleString('fr-FR'); }
}