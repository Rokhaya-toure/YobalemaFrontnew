import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LieuInputComponent } from '../../../layout/lieu-input/lieu-input.component';

@Component({
  selector: 'app-acceuill',
  standalone: true,
  imports: [RouterLink , LieuInputComponent], 
  templateUrl: './acceuill.component.html',
})
export class AcceuillComponent {
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  avantages = [
    { titre: 'Économique', texte: 'Partagez les frais de route. Des prix justes fixés par les conducteurs, sans commission cachée.', bg: 'bg-brand/10', fg: 'text-brand', icon: 'M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2M16 12h6v4h-6a2 2 0 0 1 0-4z' },
    { titre: 'Sécurisé', texte: 'Les conducteurs sont vérifiés (permis et véhicule). Vous voyagez en toute confiance.', bg: 'bg-gold/25', fg: 'text-brand', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zm-3-10 2 2 4-4' },
    { titre: 'Écologique', texte: "Réduisez votre empreinte carbone en partageant vos trajets avec d'autres voyageurs.", bg: 'bg-brand/10', fg: 'text-brand', icon: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10zM2 21c0-3 1.9-5.4 5-6' },
  ];

  etapes = [
    { titre: 'Inscrivez-vous', texte: 'Créez votre compte en quelques secondes. Vous commencez en tant que passager.', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8' },
    { titre: 'Trouvez un trajet', texte: "Recherchez par ville de départ et d'arrivée. Réservez votre place en un clic.", icon: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm10 3-4.3-4.3' },
    { titre: 'Devenir conducteur', texte: 'Envie de proposer des trajets ? Soumettez votre demande conducteur avec vos informations.', icon: 'M19 17h2v-6l-2-5H5L3 11v6h2m2 0a2 2 0 1 0 4 0m4 0a2 2 0 1 0 4 0M3 11h18' },
  ];

  /** N'envoie que les filtres renseignés : sans filtre, /trajets affiche tous les trajets. */
  go(e: Event, depart: string, arrivee: string): void {
    e.preventDefault();
    const queryParams: Record<string, string> = {};
    if (depart.trim()) queryParams['depart'] = depart.trim();
    if (arrivee.trim()) queryParams['arrivee'] = arrivee.trim();
    void this.router.navigate(['/trajets'], { queryParams });
  }
}