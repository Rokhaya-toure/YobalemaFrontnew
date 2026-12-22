import { Component, inject, OnInit, signal } from '@angular/core';
import { Trajet } from '../../../core/models';
import { AdminService } from '../../../core/services/admin.service';
import { messageFromError } from '../../../core/utils/http-error';

@Component({
  selector: 'app-admin-trajets',
  standalone: true,
  templateUrl: './admin-trajets.component.html',
})
export class AdminTrajetsComponent implements OnInit {
  private readonly api = inject(AdminService);

  readonly trajets = signal<Trajet[]>([]);
  readonly message = signal('');

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.api.trajets().subscribe({
      next: (l: unknown) => this.trajets.set(Array.isArray(l) ? (l as Trajet[]) : []),
      error: () => this.trajets.set([]),
    });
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