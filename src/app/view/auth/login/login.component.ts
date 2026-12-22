import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { messageFromError } from '../../../core/utils/http-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);

  readonly erreur = signal('');
  readonly chargement = signal(false);

  submit(e: Event, email: string, password: string): void {
    e.preventDefault();
    if (!email.trim() || !password) {
      this.erreur.set('Renseignez votre email et votre mot de passe.');
      return;
    }
    this.erreur.set('');
    this.chargement.set(true);

    // En cas de succès, AuthService enregistre la session et redirige selon le rôle.
    this.auth.login({ email: email.trim(), password }).subscribe({
      error: (err: unknown) => {
        this.chargement.set(false);
        this.erreur.set(messageFromError(err, 'Email ou mot de passe incorrect.'));
      },
    });
  }
}
