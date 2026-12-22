/** Décode le payload d'un JWT (sans vérifier la signature : c'est le rôle du serveur). */
export function decodeJwt<T = Record<string, unknown>>(token: string): T | null {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

/** Vrai si le token est illisible ou expiré (marge de sécurité de 10 s). */
export function isJwtExpired(token: string, skewSeconds = 10): boolean {
  const payload = decodeJwt<{ exp?: number }>(token);
  if (!payload) return true;
  if (!payload.exp) return false;
  return payload.exp * 1000 <= Date.now() + skewSeconds * 1000;
}
