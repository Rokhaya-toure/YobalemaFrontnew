// Production : l'API est servie sur le même domaine (reverse proxy /api -> Spring Boot).

export const environment = {
  production: true,
  apiUrl: '/api',
  image: 'rokhayatoure/yobalema-front:latest'
};