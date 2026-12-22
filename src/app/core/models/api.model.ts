/** Réponse simple `{ message }` renvoyée par de nombreux endpoints. */
export interface ApiMessage {
  message: string;
}

/** Liste enveloppée `{ data, total }` (réservations). */
export interface ListResponse<T> {
  data: T[];
  total: number;
}
