import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TrajetService } from '../../../core/services/trajet.service';
import { messageFromError } from '../../../core/utils/http-error';

/** Coordonnées approximatives (lat, lng) des lieux proposés. */
const COORDS: Record<string, [number, number]> = {
  'Keur Massar': [14.7826, -17.3159],
  'Rufisque': [14.7167, -17.2667],
  'Pikine': [14.7547, -17.3906],
  'Guédiawaye': [14.7692, -17.4060],
  'Thiaroye': [14.7506, -17.3444],
  'Yeumbeul': [14.7753, -17.3533],
  'Mbao': [14.7358, -17.3378],
  'Diamniadio': [14.7119, -17.1797],
  'Parcelles Assainies': [14.7603, -17.4437],
  'Liberté 6': [14.7270, -17.4640],
  'Sacré-Cœur': [14.7156, -17.4687],
  'Médina': [14.6847, -17.4492],
  'Dakar Plateau': [14.6708, -17.4381],
  'Almadies': [14.7447, -17.5115],
  'Ouakam': [14.7183, -17.4880],
  'Aéroport AIBD': [14.6700, -17.0733],
};

@Component({
  selector: 'app-creer-trajet',
  standalone: true,
  templateUrl: './creer-trajet.component.html',
})
export class CreerTrajetComponent {
  private readonly trajets = inject(TrajetService);
  private readonly router = inject(Router);

  readonly erreur = signal('');
  readonly chargement = signal(false);
  readonly aujourdhui = new Date().toISOString().slice(0, 10);

  readonly lieux = Object.keys(COORDS);

  private coords(lieu: string): [number, number] | undefined {
    const cle = this.lieux.find((l) => l.toLowerCase() === lieu.trim().toLowerCase());
    return cle ? COORDS[cle] : undefined;
  }

  submit(e: Event, depart: string, arrivee: string, date: string, heure: string, places: string, prix: string): void {
    e.preventDefault();
    if (!depart.trim() || !arrivee.trim() || !date || !heure) {
      this.erreur.set("Renseignez le départ, la destination, la date et l'heure.");
      return;
    }
    if (depart.trim().toLowerCase() === arrivee.trim().toLowerCase()) {
      this.erreur.set('Le départ et la destination doivent être différents.');
      return;
    }
    const nbPlaces = Number(places);
    const tarif = Number(prix);
    if (!(nbPlaces >= 1 && nbPlaces <= 8)) { this.erreur.set('Le nombre de places doit être entre 1 et 8.'); return; }
    if (!(tarif > 0)) { this.erreur.set('Le prix doit être un nombre positif.'); return; }

    const d = this.coords(depart);
    const a = this.coords(arrivee);
    if (!d || !a) {
      this.erreur.set('Choisissez le départ et la destination dans la liste proposée.');
      return;
    }

    this.erreur.set('');
    this.chargement.set(true);
    this.trajets
      .create({
        depart: depart.trim(), arrivee: arrivee.trim(), date, heure,
        departLat: d[0], departLng: d[1], arriveeLat: a[0], arriveeLng: a[1],
        placesDisponibles: nbPlaces, prix: tarif,
      })
      .subscribe({
        next: () => void this.router.navigateByUrl('/mes-trajets'),
        error: (err: unknown) => {
          this.chargement.set(false);
          this.erreur.set(messageFromError(err, 'Impossible de publier le trajet.'));
        },
      });
  }
}