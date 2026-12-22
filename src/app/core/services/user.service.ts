import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { UpdateProfileRequest, User } from '../models';
import { environment } from '../../envirenement/environment.development';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/users`;

  me(): Observable<User> {
    return this.http.get<User>(`${this.url}/me`);
  }

  updateMe(req: UpdateProfileRequest): Observable<User> {
    return this.http.put<User>(`${this.url}/me`, req);
  }
}
