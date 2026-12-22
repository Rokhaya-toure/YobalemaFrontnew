import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import {
  CreateReservationRequest,
  ReceivedReservation,
  Reservation,
  ReservationCreated,
  ReservationStatutResponse,
} from '../models';
import { environment } from '../../envirenement/environment.development';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  reserve(req: CreateReservationRequest): Observable<ReservationCreated> {
    return this.http.post<ReservationCreated>(`${this.api}/reservation_create`, req);
  }

  /** Mes réservations (passager). */
  mine(): Observable<Reservation[]> {
    return this.http
      .get<{ reservations: Reservation[]; total: number }>(`${this.api}/utilisateur/reservations`)
      .pipe(map((res) => res.reservations ?? []));
  }

  /** Demandes reçues sur mes trajets (conducteur). */
  received(): Observable<ReceivedReservation[]> {
    return this.http
      .get<{ reservations: ReceivedReservation[]; total: number }>(`${this.api}/conducteur/reservations`)
      .pipe(map((res) => res.reservations ?? []));
  }

  /** Réservations d'un trajet précis (conducteur du trajet). */
  forTrajet(trajetId: number): Observable<ReceivedReservation[]> {
    return this.http
      .get<{ reservations: ReceivedReservation[]; total_reservations: number }>(
        `${this.api}/trajet/${trajetId}/reservations`)
      .pipe(map((res) => res.reservations ?? []));
  }

  confirm(id: number): Observable<ReservationStatutResponse> {
    return this.http.patch<ReservationStatutResponse>(`${this.api}/reservation/${id}/confirmer`, {});
  }

  /** Annulation par le passager, ou refus par le conducteur. */
  cancel(id: number): Observable<ReservationStatutResponse> {
    return this.http.patch<ReservationStatutResponse>(`${this.api}/reservation/${id}/annuler`, {});
  }
}