import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiMessage, Trajet, TrajetRequest, TrajetSearch } from '../models';
import { environment } from '../../envirenement/environment.development';

@Injectable({ providedIn: 'root' })
export class TrajetService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  /** Trajets disponibles à venir, filtrables par départ / arrivée. */
  search(filters: TrajetSearch = {}): Observable<Trajet[]> {
    let params = new HttpParams();
    const depart = filters.depart?.trim();
    const arrivee = filters.arrivee?.trim();
    if (depart) params = params.set('depart', depart);
    if (arrivee) params = params.set('arrivee', arrivee);
    return this.http.get<Trajet[]>(`${this.api}/trajets`, { params });
  }

  get(id: number): Observable<Trajet> {
    return this.http.get<Trajet>(`${this.api}/trajets/${id}`);
  }

  /** Trajets publiés par le conducteur connecté. */
  mine(): Observable<Trajet[]> {
    return this.http.get<Trajet[]>(`${this.api}/conducteur/trajets`);
  }

  create(req: TrajetRequest): Observable<Trajet> {
    return this.http.post<Trajet>(`${this.api}/trajets`, req);
  }

  cancel(id: number): Observable<ApiMessage> {
    return this.http.patch<ApiMessage>(`${this.api}/trajets/${id}/annuler`, {});
  }
}
