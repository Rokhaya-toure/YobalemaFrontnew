import { Contact } from './user.model';

export type DemandeStatut = 'EN_ATTENTE' | 'VALIDE' | 'REJETE';

/** Réponse de GET /infos-conducteur/statut (hasDemande = false s'il n'y a pas de demande). */
export interface DemandeConducteur {
  hasDemande: boolean;
  message?: string;
  id?: number;
  statut?: DemandeStatut;
  statutLabel?: string;
  numeropermis?: string;
  dateemission?: string;
  payededelivrance?: string;
  createdAt?: string;
  dateValidation?: string;
  motifRejet?: string;
}

export interface InfosConducteurRequest {
  numeropermis: string;
  /** ISO `yyyy-MM-dd` */
  dateemission: string;
  payededelivrance: string;
}

export type UpdateInfosConducteurRequest = Partial<InfosConducteurRequest>;

/** Vue administrateur d'une demande. */
export interface DemandeAdmin extends DemandeConducteur {
  utilisateur?: Contact & { email?: string };
}

export interface DemandesResponse {
  total: number;
  demandes: DemandeAdmin[];
}
