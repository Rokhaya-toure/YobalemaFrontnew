import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { messageFromError } from '../../../core/utils/http-error';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  erreur = signal('');
  succes = signal(false);
  chargement = signal(false);

  submit(e: Event, prenom: string, nom: string, email: string, telephone: string, password: string, confirm: string): void {
    e.preventDefault();
    if (!prenom.trim() || !nom.trim() || !email.trim() || !password) {
      this.erreur.set('Remplissez tous les champs obligatoires.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      this.erreur.set("L'adresse email n'est pas valide.");
      return;
    }
    if (password.length < 8) {
      this.erreur.set('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (password !== confirm) {
      this.erreur.set('Les mots de passe ne correspondent pas.');
      return;
    }

    this.erreur.set('');
    this.chargement.set(true);

    this.auth
      .register({
        prenom: prenom.trim(),
        nom: nom.trim(),
        email: email.trim(),
        telephone: telephone.trim(),
        password,
      })
      .subscribe({
        next: () => {
          this.succes.set(true);
          setTimeout(() => void this.router.navigate(['/login']), 1500);
        },
        error: (err: unknown) => {
          this.chargement.set(false);
          this.erreur.set(messageFromError(err, 'Inscription impossible. Cet email est peut-être déjà utilisé.'));
        },
      });
  }
}