import { Contact } from './user.model';

export interface Avis {
  id: number;
  vote: number;
  commentaire: string;
  date: string;
  utilisateur?: Contact;
}

export interface AvisRequest {
  vote: number;
  commentaire: string;
}

export interface AvisSaved {
  message: string;
  avis?: Avis;
}
