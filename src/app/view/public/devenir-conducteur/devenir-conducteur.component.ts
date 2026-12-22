import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemandeConducteur } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ConducteurService } from '../../../core/services/conducteur.service';
import { messageFromError } from '../../../core/utils/http-error';

@Component({
  selector: 'app-devenir-conducteur',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './devenir-conducteur.component.html',
})
export class DevenirConducteurComponent implements OnInit {
  private readonly conducteurs = inject(ConducteurService);
  readonly auth = inject(AuthService);

  readonly demande = signal<DemandeConducteur | null>(null);
  readonly erreur = signal('');
  readonly chargement = signal(false);
  readonly aujourdhui = new Date().toISOString().slice(0, 10);

  ngOnInit(): void {
    this.auth.refreshUser();
    this.conducteurs.myRequest().subscribe({
      next: (d) => this.demande.set(d),
      error: () => this.demande.set(null),
    });
  }

  submit(e: Event, permis: string, date: string, pays: string): void {
    e.preventDefault();
    if (!permis.trim() || !date || !pays.trim()) { this.erreur.set('Renseignez tous les champs.'); return; }

    this.erreur.set('');
    this.chargement.set(true);
    this.conducteurs
      .submit({ numeropermis: permis.trim(), dateemission: date, payededelivrance: pays.trim() })
      .subscribe({
        next: () => {
          this.chargement.set(false);
          this.demande.set({ hasDemande: true, statut: 'EN_ATTENTE' });
        },
        error: (err: unknown) => {
          this.chargement.set(false);
          this.erreur.set(messageFromError(err, 'Envoi impossible. Réessayez.'));
        },
      });
  }
}
