import { NgClass } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Trajet } from '../../../core/models';
import { AdminService, AdminStats } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [NgClass, RouterLink],
  templateUrl: './admin-dashboard.component.html',
})
export class AdminDashboardComponent implements OnInit {
  private readonly api = inject(AdminService);

  readonly stats = signal<AdminStats | null>(null);
  readonly recents = signal<Trajet[]>([]);
  readonly chargement = signal(true);

  readonly cartes = computed(() => {
    const s = this.stats();
    if (!s) return [];
    return [
      { label: 'Utilisateurs', valeur: s.utilisateurs, couleur: 'text-brand' },
      { label: 'Conducteurs', valeur: s.conducteurs, couleur: 'text-brand' },
      { label: 'Trajets publiés', valeur: s.trajets, couleur: 'text-brand' },
      { label: 'Trajets disponibles', valeur: s.disponibles, couleur: 'text-emerald-600' },
    ];
  });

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

  ngOnInit(): void {
    this.api.stats().subscribe({
      next: (s) => { this.stats.set(s); this.chargement.set(false); },
      error: () => { this.stats.set(null); this.chargement.set(false); },
    });
    this.api.trajets().subscribe({
      next: (l: unknown) => this.recents.set(Array.isArray(l) ? (l as Trajet[]).slice(0, 5) : []),
      error: () => this.recents.set([]),
    });
  }

  jour(d: string): string {
    return new Date(`${d}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }
  prix(n: number): string { return n.toLocaleString('fr-FR'); }
}