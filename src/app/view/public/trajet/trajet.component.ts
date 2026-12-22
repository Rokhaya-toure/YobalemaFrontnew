import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Reservation, Trajet } from '../../../core/models';
import { TrajetService } from '../../../core/services/trajet.service';
import { AuthService } from '../../../core/services/auth.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { messageFromError } from '../../../core/utils/http-error';
import { LieuInputComponent } from '../../../layout/lieu-input/lieu-input.component';

@Component({
  selector: 'app-trajets',
  standalone: true,
  imports: [RouterLink, LieuInputComponent],
  templateUrl: './trajet.component.html',
})
export class TrajetComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(TrajetService);
  private readonly reservationApi = inject(ReservationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly trajets = signal<Trajet[]>([]);
  readonly mesReservations = signal<Reservation[]>([]);
  readonly chargement = signal(true);
  readonly erreur = signal('');
  readonly depart = signal('');
  readonly arrivee = signal('');

  readonly enCours = signal<number | null>(null); // id du trajet en cours d'action
  readonly info = signal('');
  readonly erreurAction = signal('');

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((p) => {
      this.depart.set(p.get('depart') ?? '');
      this.arrivee.set(p.get('arrivee') ?? '');
      this.charger();
    });
    this.chargerReservations();
  }

  private charger(): void {
    this.chargement.set(true);
    this.erreur.set('');
    this.api.search({ depart: this.depart(), arrivee: this.arrivee() }).subscribe({
      next: (l: unknown) => {
        this.trajets.set(Array.isArray(l) ? (l as Trajet[]) : []);
        this.chargement.set(false);
      },
      error: () => {
        this.trajets.set([]);
        this.erreur.set('Impossible de charger les trajets pour le moment.');
        this.chargement.set(false);
      },
    });
  }

  private chargerReservations(): void {
    if (!this.auth.isConnecte()) return;
    this.reservationApi.mine().subscribe({
      next: (l) => this.mesReservations.set(l),
      error: () => this.mesReservations.set([]),
    });
  }

  /** Ma réservation active (ni annulée ni terminée) pour ce trajet. */
  reservationDe(trajetId: number): Reservation | undefined {
    return this.mesReservations().find((r) => {
      const statut = (r.statut ?? '').toLowerCase();
      return r.trajet_id === trajetId && !statut.includes('annul') && !statut.includes('termin');
    });
  }

  reserver(t: Trajet): void {
    this.info.set('');
    this.erreurAction.set('');
    this.enCours.set(t.id);

    this.reservationApi.reserve({ trajet: t.id, place: 1 }).subscribe({
      next: (res) => {
        this.enCours.set(null);
        this.info.set(`${res.message} (${t.depart} → ${t.arrivee}).`);
        this.charger();
        this.chargerReservations();
      },
      error: (err: unknown) => {
        this.enCours.set(null);
        this.erreurAction.set(messageFromError(err, 'Réservation impossible.'));
      },
    });
  }

  annulerReservation(t: Trajet): void {
    const r = this.reservationDe(t.id);
    if (!r) return;
    if (!confirm(`Annuler votre réservation ${t.depart} → ${t.arrivee} ?`)) return;

    this.info.set('');
    this.erreurAction.set('');
    this.enCours.set(t.id);

    this.reservationApi.cancel(r.id).subscribe({
      next: (res) => {
        this.enCours.set(null);
        this.info.set(res.message);
        this.charger();
        this.chargerReservations();
      },
      error: (err: unknown) => {
        this.enCours.set(null);
        this.erreurAction.set(messageFromError(err, 'Annulation impossible.'));
      },
    });
  }

  rechercher(e: Event, depart: string, arrivee: string): void {
    e.preventDefault();
    const queryParams: Record<string, string> = {};
    if (depart.trim()) queryParams['depart'] = depart.trim();
    if (arrivee.trim()) queryParams['arrivee'] = arrivee.trim();
    void this.router.navigate(['/trajets'], { queryParams });
  }

  jour(d: string): string {
    return new Date(`${d}T00:00:00`).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  }
  heure(h: string): string { return h.slice(0, 5); }
  prix(n: number): string { return n.toLocaleString('fr-FR'); }
}