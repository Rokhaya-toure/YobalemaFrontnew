/** Nommé AppNotification pour ne pas masquer le type global `Notification` du navigateur. */
export interface AppNotification {
  id: number;
  message: string;
  type: string;
  lue: boolean;
  date?: string;
}
