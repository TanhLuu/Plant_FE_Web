export interface ChatMessage {
  id: number;
  consultationRequestId: number;
  senderId: number;
  senderName: string | null;
  senderAvatarUrl: string | null;
  content: string | null;
  attachmentUrl: string | null;
  createdAt: string;
  isRead: boolean;
}

export interface SendMessageRequest {
  content: string | null;
  attachmentUrl: string | null;
}

export interface ChatMessagesResponse {
  messages: ChatMessage[];
  page: number;
  pageSize: number;
  totalCount: number;
}
