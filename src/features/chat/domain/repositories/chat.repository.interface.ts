import { ChatMessage, SendMessageRequest } from '../../data/models/chat.model';

export interface ChatRepository {
  getMessages(
    consultationId: number,
    params?: { expertUserId?: number; page?: number; pageSize?: number }
  ): Promise<ChatMessage[]>;
  markAsRead(consultationId: number): Promise<void>;
  getActiveOrCreateConsultation(expertId: number): Promise<{ id: number }>;
  sendMessage(consultationId: number, request: SendMessageRequest): Promise<void>;
  joinConsultation(consultationId: number): Promise<void>;
  leaveConsultation(consultationId: number): Promise<void>;
  startConnection(): Promise<void>;
  stopConnection(): Promise<void>;
  onMessage(callback: (message: ChatMessage) => void): () => void;
}
