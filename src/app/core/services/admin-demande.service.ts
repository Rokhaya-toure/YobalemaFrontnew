import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiMessage, DemandeAdmin, DemandesResponse, DemandeStatut } from '../models';
import { environment } from '../../envirenement/environment.development';

/** Gestion des demandes conducteur (rôle ADMIN). */
@Injectable({ providedIn: 'root' })
export class AdminDemandeService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/admin/demandes-conducteur`;

  list(statut?: DemandeStatut): Observable<DemandesResponse> {
    const params = statut ? new HttpParams().set('statut', statut) : undefined;
    return this.http.get<DemandesResponse>(this.url, { params });
  }

  get(id: number): Observable<DemandeAdmin> {
    return this.http.get<DemandeAdmin>(`${this.url}/${id}`);
  }

  validate(id: number): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.url}/${id}/valider`, {});
  }

  reject(id: number, motif: string): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.url}/${id}/rejeter`, { motif });
  }
}
