import { NgClass } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Trajet } from '../../../core/models';
import { AdminService } from '../../../core/services/admin.service';
import { messageFromError } from '../../../core/utils/http-error';

@Component({
  selector: 'app-admin-trajets',
  standalone: true,
  imports: [NgClass],
  templateUrl: './admin-trajets.component.html',
})
export class AdminTrajetsComponent implements OnInit {
  private readonly api = inject(AdminService);

  readonly trajets = signal<Trajet[]>([]);
  readonly message = signal('');

  // Pagination
  readonly tailles = [5, 10, 20, 50];
  readonly taillePage = signal(10);
  readonly page = signal(1);

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.trajets().length / this.taillePage())));
  // Reste valide même si la liste rétrécit après un rechargement
  readonly pageCourante = computed(() => Math.min(this.page(), this.totalPages()));

  readonly debut = computed(() => (this.pageCourante() - 1) * this.taillePage());
  readonly fin = computed(() => Math.min(this.debut() + this.taillePage(), this.trajets().length));
  readonly trajetsPage = computed(() => this.trajets().slice(this.debut(), this.fin()));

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
    this.api.trajets().subscribe({
      next: (l: unknown) => this.trajets.set(Array.isArray(l) ? (l as Trajet[]) : []),
      error: () => this.trajets.set([]),
    });
  }

  changerTaille(valeur: string): void {
    this.taillePage.set(Number(valeur));
    this.page.set(1);
  }

  allerA(n: number): void {
    this.page.set(Math.min(Math.max(n, 1), this.totalPages()));
  }

  annuler(t: Trajet): void {
    if (!confirm(`Annuler le trajet ${t.depart} → ${t.arrivee} ?`)) return;
    this.api.annulerTrajet(t.id).subscribe({
      next: () => { this.message.set('Trajet annulé.'); this.charger(); },
      error: (err: unknown) => this.message.set(messageFromError(err, 'Action impossible pour le moment.')),
    });
  }

  estDisponible(s: string): boolean { return (s ?? '').toLowerCase() === 'disponible'; }
  jour(d: string): string {
    return new Date(`${d}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  heure(h: string): string { return h.slice(0, 5); }
  prix(n: number): string { return n.toLocaleString('fr-FR'); }
}