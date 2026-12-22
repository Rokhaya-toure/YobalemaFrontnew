export type Role = 'ROLE_USER' | 'ROLE_CONDUCTEUR' | 'ROLE_ADMIN';

export interface Contact {
  id: number;
  prenom: string;
  nom: string;
}

export interface User extends Contact {
  email: string;
  telephone?: string;
  roles: Role[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  password: string;
}

export interface UpdateProfileRequest {
  prenom: string;
  nom: string;
  telephone: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
}
