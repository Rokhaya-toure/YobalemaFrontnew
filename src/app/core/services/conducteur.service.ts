import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ApiMessage,
  DemandeConducteur,
  InfosConducteurRequest,
  UpdateInfosConducteurRequest,
} from '../models';
import { environment } from '../../envirenement/environment.development';

/** Demande « devenir conducteur » et infos du conducteur validé. */
@Injectable({ providedIn: 'root' })
export class ConducteurService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/infos-conducteur`;

  /** Statut de ma demande (hasDemande = false si aucune). */
  myRequest(): Observable<DemandeConducteur> {
    return this.http.get<DemandeConducteur>(`${this.url}/statut`);
  }

  submit(req: InfosConducteurRequest): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(this.url, req);
  }

  /** Conducteur validé uniquement. */
  myInfos(): Observable<DemandeConducteur> {
    return this.http.get<DemandeConducteur>(this.url);
  }

  update(req: UpdateInfosConducteurRequest): Observable<ApiMessage> {
    return this.http.put<ApiMessage>(this.url, req);
  }
}
