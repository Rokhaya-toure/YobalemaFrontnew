import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiMessage, Trajet } from '../models';
import { environment } from '../../envirenement/environment.development';

export interface AdminStats {
  utilisateurs: number; conducteurs: number; trajets: number;
  disponibles: number; complets: number; termines: number; annules: number;
}

export interface AdminUser {
  id: number; nom: string; prenom: string; email: string;
  telephone?: string; roles: string[]; actif: boolean;
}

export interface DemandeConducteur {
  id: number;
  statut: string;
  statutLabel?: string;
  numeropermis?: string;
  dateemission?: string;
  payededelivrance?: string;
  createdAt?: string;
  dateValidation?: string | null;
  motifRejet?: string | null;
  utilisateur?: { id?: number; prenom?: string; nom?: string; email?: string; telephone?: string };
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/admin`;

  stats(): Observable<AdminStats> {
    return this.http.get<AdminStats>(`${this.api}/stats`);
  }

  users(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(`${this.api}/users`);
  }

  basculerActif(id: number): Observable<ApiMessage> {
    return this.http.patch<ApiMessage>(`${this.api}/users/${id}/actif`, {});
  }

  trajets(): Observable<Trajet[]> {
    return this.http.get<Trajet[]>(`${this.api}/trajets`);
  }

  annulerTrajet(id: number): Observable<ApiMessage> {
    return this.http.patch<ApiMessage>(`${this.api}/trajets/${id}/annuler`, {});
  }

  demandes(statut?: string): Observable<unknown> {
    let params = new HttpParams();
    if (statut) params = params.set('statut', statut);
    return this.http.get<unknown>(`${this.api}/demandes-conducteur`, { params });
  }

  validerDemande(id: number): Observable<unknown> {
    return this.http.post<unknown>(`${this.api}/demandes-conducteur/${id}/valider`, {});
  }

  rejeterDemande(id: number, motif: string): Observable<unknown> {
    return this.http.post<unknown>(`${this.api}/demandes-conducteur/${id}/rejeter`, { motif });
  }
}