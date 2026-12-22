import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Conversation, ConversationDetail, SendMessageRequest, SendMessageResponse } from '../models';
import { environment } from '../../envirenement/environment.development';

// Formes exactes renvoyées par Spring (MessageDto)
interface ApiConversation {
  userId: number;
  userName: string;
  userPhoto: string | null;
  lastMessage: string;
  lastMessageDate: string;
  unreadCount: number;
}

interface ApiConversationDetail {
  messages: ConversationDetail['messages'];
  otherUser: { id: number; name: string; photo: string | null };
}

@Injectable({ providedIn: 'root' })
export class MessageService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/messages`;

  send(req: SendMessageRequest): Observable<SendMessageResponse> {
    // Spring attend "receiver_id" (@JsonProperty), pas "receiverId"
    const body = { receiver_id: req.receiverId, contenue: req.contenue };
    return this.http.post<SendMessageResponse>(this.url, body);
  }

  conversations(): Observable<Conversation[]> {
    return this.http.get<ApiConversation[]>(`${this.url}/conversations`).pipe(
      map((list) =>
        list.map((c) => ({
          id: c.userId,
          nom: c.userName,
          photo: c.userPhoto,
          dernierMessage: c.lastMessage,
          date: c.lastMessageDate,
          nonLus: c.unreadCount,
        }) as unknown as Conversation),
      ),
    );
  }

  conversation(otherUserId: number): Observable<ConversationDetail> {
    return this.http.get<ApiConversationDetail>(`${this.url}/conversation/${otherUserId}`).pipe(
      map((d) => ({
        messages: d.messages,
        otherUser: { id: d.otherUser.id, nom: d.otherUser.name, photo: d.otherUser.photo },
      }) as unknown as ConversationDetail),
    );
  }
}