export interface CreateReservationRequest {
  trajet: number;   // id du trajet
  place?: number;   // nombre de places (1 par défaut)
}

export interface ReservationCreated {
  message: string;
  id: number;
  statut: string;
}

export interface ReservationStatutResponse {
  message: string;
  statut: string;
}

export interface Reservation {
  id: number;
  trajet_id: number;
  depart: string;
  arrivee: string;
  date: string;
  heure: string;
  prix: number;
  place: number;
  statut: string;
  conducteur_nom?: string;
  conducteur_prenom?: string;
  conducteur_id?: number;


}

export interface ReceivedReservation {
  id: number;
  trajet_id?: number;
  depart?: string;
  arrivee?: string;
  date?: string;
  heure?: string;
  prix?: number;
  place: number;
  statut: string;
  passager_nom: string;
  passager_prenom: string;
    passager_id?: number;
    


}