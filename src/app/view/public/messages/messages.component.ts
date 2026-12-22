import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { interval } from 'rxjs';
import { ChatMessage, ChatUser, Conversation } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { MessageService } from '../../../core/services/message.service';
import { messageFromError } from '../../../core/utils/http-error';

@Component({
  selector: 'app-messages',
  standalone: true,
  templateUrl: './messages.component.html',
})
export class MessagesComponent implements OnInit {
  private readonly messageApi = inject(MessageService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly moi = inject(AuthService).user;

  readonly conversations = signal<Conversation[]>([]);
  readonly autre = signal<ChatUser | null>(null);
  readonly messages = signal<ChatMessage[]>([]);
  readonly erreur = signal('');

  ngOnInit(): void {
    this.chargerConversations();

    // /messages?to=12 ouvre directement la discussion avec l'utilisateur 12 (même sans historique).
    const to = Number(this.route.snapshot.queryParamMap.get('to'));
    if (to) this.ouvrir(to);

    // Rafraîchissement périodique, arrêté automatiquement à la destruction du composant.
    interval(5000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.chargerConversations();
      const a = this.autre();
      if (a) this.charger(a.id);
    });
  }

  ouvrir(id: number): void {
    this.charger(id);
  }

  envoyer(e: Event, champ: HTMLInputElement): void {
    e.preventDefault();
    const a = this.autre();
    const texte = champ.value.trim();
    if (!a || !texte) return;

    this.messageApi.send({ receiverId: a.id, contenue: texte }).subscribe({
      next: () => { champ.value = ''; this.charger(a.id); this.chargerConversations(); },
      error: (err: unknown) => this.erreur.set(messageFromError(err, "Le message n'a pas pu être envoyé.")),
    });
  }

  initiales(nom: string): string {
    return nom.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }

  heure(d: string): string {
    const date = new Date(d.replace(' ', 'T'));
    return isNaN(date.getTime())
      ? d
      : date.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  }

  private chargerConversations(): void {
    this.messageApi.conversations().subscribe((c) => this.conversations.set(c));
  }

  private charger(id: number): void {
    this.messageApi.conversation(id).subscribe({
      next: (d) => { this.autre.set(d.otherUser); this.messages.set(d.messages); this.erreur.set(''); },
      error: (err: unknown) => this.erreur.set(messageFromError(err, 'Conversation introuvable.')),
    });
  }
}
