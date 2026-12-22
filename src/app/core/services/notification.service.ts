import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiMessage, AppNotification } from '../models';
import { environment } from '../../envirenement/environment.development';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/notifications`;

  list(): Observable<AppNotification[]> {
    return this.http.get<AppNotification[]>(this.url);
  }

  unread(): Observable<AppNotification[]> {
    return this.http.get<AppNotification[]>(`${this.url}/non-lues`);
  }

  markAllRead(): Observable<ApiMessage> {
    return this.http.patch<ApiMessage>(`${this.url}/tout-lire`, {});
  }

  markRead(id: number): Observable<ApiMessage> {
    return this.http.patch<ApiMessage>(`${this.url}/${id}/lire`, {});
  }

  remove(id: number): Observable<ApiMessage> {
    return this.http.delete<ApiMessage>(`${this.url}/${id}`);
  }
}
