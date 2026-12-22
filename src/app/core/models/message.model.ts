export interface SendMessageRequest {
  receiverId: number;
  contenue: string;
}

export interface SendMessageResponse {
  success: boolean;
  message: string;
  id: number;
}

export interface Conversation {
  id: number;
  nom: string;
  photo: string | null;
  dernierMessage: string;
  date: string;
  nonLus: number;
}

export interface ChatMessage {
  id: number;
  contenue: string;
  date: string;
  senderId: number;
  receiverId: number;
  senderName: string;
  senderPhoto: string | null;
}

export interface ChatUser {
  id: number;
  nom: string;
  photo: string | null;
}

export interface ConversationDetail {
  messages: ChatMessage[];
  otherUser: ChatUser;
}
