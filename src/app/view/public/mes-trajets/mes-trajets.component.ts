import { NgClass } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { ReceivedReservation, Reservation, Trajet } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { TrajetService } from '../../../core/services/trajet.service';
import { messageFromError } from '../../../core/utils/http-error';

type Onglet = 'publies' | 'recues' | 'reservations';

const LIBELLES: Record<string, string> = {
  EN_ATTENTE: 'En attente', ACCEPTEE: 'Acceptée', ANNULEE: 'Annulée', TERMINEE: 'Terminée',
};
const CLASSES: Record<string, string> = {
  EN_ATTENTE: 'bg-yellow-100 text-yellow-800', ACCEPTEE: 'bg-emerald-100 text-emerald-800',
  ANNULEE: 'bg-red-100 text-red-800', TERMINEE: 'bg-slate-200 text-slate-700',
};
const TRAJET_LIBELLES: Record<string, string> = {
  DISPONIBLE: 'Disponible', COMPLET: 'Complet', TERMINE: 'Terminé', ANNULE: 'Annulé',
};

/** Accepte un tableau, une réponse enveloppée ({ content: [...] }) ou rien : renvoie toujours un tableau. */
function enListe<T>(v: unknown): T[] {
  if (Array.isArray(v)) return v as T[];
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    for (const k of ['content', 'data', 'items', 'trajets', 'reservations']) {
      if (Array.isArray(o[k])) return o[k] as T[];
    }
  }
  return [];
}

@Component({
  selector: 'app-mes-trajets',
  standalone: true,
  imports: [RouterLink, NgClass],
  templateUrl: './mes-trajets.component.html',
})
export class MesTrajetsComponent implements OnInit {
  private readonly trajetApi = inject(TrajetService);
  private readonly reservationApi = inject(ReservationService);
  readonly auth = inject(AuthService);

  readonly onglet = signal<Onglet>(this.auth.isConducteur() ? 'publies' : 'reservations');
  readonly publies = signal<Trajet[]>([]);
  readonly recues = signal<ReceivedReservation[]>([]);
  readonly reservations = signal<Reservation[]>([]);
  readonly message = signal('');

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.reservationApi.mine().subscribe({
      next: (l: unknown) => this.reservations.set(enListe<Reservation>(l)),
      error: () => this.reservations.set([]),
    });

    if (this.auth.isConducteur()) {
      this.trajetApi.mine().subscribe({
        next: (l: unknown) => this.publies.set(enListe<Trajet>(l)),
        error: () => this.publies.set([]),
      });
      this.reservationApi.received().subscribe({
        next: (l: unknown) => this.recues.set(enListe<ReceivedReservation>(l)),
        error: () => this.recues.set([]),
      });
    }
  }

  // confirmer(r: Reservation): void {
  //   this.agir(this.reservationApi.confirm(r.id), 'Réservation confirmée.');
  // }

  // /** Passager : annule sa réservation. Conducteur : refuse la demande. */
  // annuler(r: Reservation): void {
  //   this.agir(this.reservationApi.cancel(r.id), 'Réservation annulée.');
  // }
confirmer(r: Reservation | ReceivedReservation) {
  // code existant de la méthode
}

annuler(r: Reservation | ReceivedReservation) {
  // code existant de la méthode
}
  annulerTrajet(t: Trajet): void {
    if (!confirm('Annuler ce trajet ?')) return;
    this.agir(this.trajetApi.cancel(t.id), 'Trajet annulé.');
  }

  private agir(action$: Observable<unknown>, succes: string): void {
    action$.subscribe({
      next: () => { this.message.set(succes); this.charger(); },
      error: (err: unknown) => this.message.set(messageFromError(err, 'Action impossible pour le moment.')),
    });
  }

  jour(d: string): string {
    return new Date(`${d}T00:00:00`).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  }
  heure(h: string): string { return h.slice(0, 5); }
  prix(n: number): string { return n.toLocaleString('fr-FR'); }

  /** Les statuts sont comparés sans tenir compte de la casse (le backend renvoie du minuscule). */
  private norm(s: string): string { return (s ?? '').toUpperCase(); }
  libelle(s: string): string { return LIBELLES[this.norm(s)] ?? s; }
  classe(s: string): string { return CLASSES[this.norm(s)] ?? 'bg-slate-100 text-slate-700'; }
  libelleTrajet(s: string): string { return TRAJET_LIBELLES[this.norm(s)] ?? s; }
  estDisponible(s: string): boolean { return this.norm(s) === 'DISPONIBLE'; }
  enAttente(s: string): boolean { return this.norm(s) === 'EN_ATTENTE'; }
  enCours(s: string): boolean { return this.enAttente(s) || this.norm(s) === 'ACCEPTEE'; }

  
}