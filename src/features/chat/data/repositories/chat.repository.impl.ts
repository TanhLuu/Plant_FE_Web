import { chatRemoteDataSource } from '../datasources/chat.remote-datasource';
import { chatSignalrDatasource } from '../datasources/chat.signalr.datasource';
import { ChatRepository } from '../../domain/repositories/chat.repository.interface';
import { ChatMessage, SendMessageRequest } from '../models/chat.model';

export class ChatRepositoryImpl implements ChatRepository {
  async getMessages(
    consultationId: number,
    params?: { expertUserId?: number; page?: number; pageSize?: number }
  ): Promise<ChatMessage[]> {
    return chatRemoteDataSource.getMessages(consultationId, params);
  }

  async markAsRead(consultationId: number): Promise<void> {
    return chatRemoteDataSource.markAsRead(consultationId);
  }

  async getActiveOrCreateConsultation(expertId: number): Promise<{ id: number }> {
    return chatRemoteDataSource.getActiveOrCreateConsultation(expertId);
  }

  async sendMessage(consultationId: number, request: SendMessageRequest): Promise<void> {
    return chatSignalrDatasource.sendMessage(consultationId, request);
  }

  async joinConsultation(consultationId: number): Promise<void> {
    return chatSignalrDatasource.joinConsultation(consultationId);
  }

  async leaveConsultation(consultationId: number): Promise<void> {
    return chatSignalrDatasource.leaveConsultation(consultationId);
  }

  async startConnection(): Promise<void> {
    return chatSignalrDatasource.start();
  }

  async stopConnection(): Promise<void> {
    return chatSignalrDatasource.stop();
  }

  onMessage(callback: (message: ChatMessage) => void): () => void {
    return chatSignalrDatasource.onMessage(callback);
  }
}

export const chatRepository = new ChatRepositoryImpl();
