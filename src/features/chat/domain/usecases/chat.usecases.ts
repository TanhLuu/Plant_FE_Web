import { chatRepository } from '../../data/repositories/chat.repository.impl';
import { SendMessageRequest } from '../../data/models/chat.model';

export const getChatMessagesUseCase = async (
  consultationId: number,
  params?: { expertUserId?: number; page?: number; pageSize?: number }
) => {
  return chatRepository.getMessages(consultationId, params);
};

export const markAsReadUseCase = async (consultationId: number) => {
  return chatRepository.markAsRead(consultationId);
};

export const getActiveOrCreateConsultationUseCase = async (expertId: number) => {
  return chatRepository.getActiveOrCreateConsultation(expertId);
};

export const sendChatMessageUseCase = async (consultationId: number, request: SendMessageRequest) => {
  return chatRepository.sendMessage(consultationId, request);
};

export const joinConsultationUseCase = async (consultationId: number) => {
  return chatRepository.joinConsultation(consultationId);
};

export const leaveConsultationUseCase = async (consultationId: number) => {
  return chatRepository.leaveConsultation(consultationId);
};

export const startChatConnectionUseCase = async () => {
  return chatRepository.startConnection();
};

export const stopChatConnectionUseCase = async () => {
  return chatRepository.stopConnection();
};

export const onChatMessageUseCase = (callback: (message: import('../../data/models/chat.model').ChatMessage) => void) => {
  return chatRepository.onMessage(callback);
};
