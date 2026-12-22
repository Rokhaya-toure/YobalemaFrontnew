export interface TrajetConducteur {
  id: number;
  nom: string;
  prenom: string;
  photo: string | null;
}

export type TrajetStatut = 'disponible' | 'complet' | 'termine' | 'annule';

export interface Trajet {
  id: number;
  depart: string;
  arrivee: string;
  /** ISO `yyyy-MM-dd` */
  date: string;
  /** `HH:mm:ss` */
  heure: string;
  departLat: number;
  departLng: number;
  arriveeLat: number;
  arriveeLng: number;
  prix: number;
  placesDisponibles: number;
  statut: TrajetStatut;
  conducteur: TrajetConducteur;
}

// export interface TrajetRequest {
//   depart: string;
//   arrivee: string;
//   date: string;
//   heure: string;
//   departLat: number;
//   departLng: number;
//   arriveeLat: number;
//   arriveeLng: number;
//   prix: number;
//   placesDisponibles?: number; // 4 par défaut côté serveur
// }








export interface TrajetRequest {
  depart: string;
  arrivee: string;
  date: string;
  heure: string;
  departLat: number;
  departLng: number;
  arriveeLat: number;
  arriveeLng: number;
  prix: number;
  placesDisponibles?: number;
}
export interface TrajetSearch {
  depart?: string;
  arrivee?: string;
}