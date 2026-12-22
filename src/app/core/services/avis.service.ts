import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiMessage, Avis, AvisRequest, AvisSaved } from '../models';
import { environment } from '../../envirenement/environment.development';

@Injectable({ providedIn: 'root' })
export class AvisService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/avis`;

  list(): Observable<Avis[]> {
    return this.http.get<Avis[]>(this.url);
  }

  get(id: number): Observable<Avis> {
    return this.http.get<Avis>(`${this.url}/${id}`);
  }

  create(req: AvisRequest): Observable<AvisSaved> {
    return this.http.post<AvisSaved>(this.url, req);
  }

  update(id: number, req: AvisRequest): Observable<AvisSaved> {
    return this.http.put<AvisSaved>(`${this.url}/${id}`, req);
  }

  remove(id: number): Observable<ApiMessage> {
    return this.http.delete<ApiMessage>(`${this.url}/${id}`);
  }
}
