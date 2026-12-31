import { apiClient } from '@/core/network';
import { API_ENDPOINTS } from '@/core/constants';
import { ChatMessage } from '../models/chat.model';

export const chatRemoteDataSource = {
  async getMessages(
    consultationId: number,
    params?: { expertUserId?: number; page?: number; pageSize?: number }
  ): Promise<ChatMessage[]> {
    return apiClient.get<ChatMessage[]>(
      API_ENDPOINTS.chats.messages(consultationId),
      params as Record<string, unknown>
    );
  },

  async markAsRead(consultationId: number): Promise<void> {
    return apiClient.put<void>(API_ENDPOINTS.chats.markRead(consultationId));
  },

  async getActiveOrCreateConsultation(expertId: number): Promise<{ id: number }> {
    return apiClient.get<{ id: number }>(
      API_ENDPOINTS.consultationChat.activeOrCreate(expertId)
    );
  },
};
