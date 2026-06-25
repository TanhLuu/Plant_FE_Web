'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from '@/core/store/auth.store';
import { ChatMessage } from '@/features/chat/data/models/chat.model';
import {
  getChatMessagesUseCase,
  sendChatMessageUseCase,
  joinConsultationUseCase,
  leaveConsultationUseCase,
  startChatConnectionUseCase,
  stopChatConnectionUseCase,
  onChatMessageUseCase,
  markAsReadUseCase,
} from '@/features/chat/domain/usecases/chat.usecases';
import { getMyConsultationsUseCase } from '@/features/consultation/domain/usecases/consultation.usecases';
import { Consultation } from '@/features/consultation/data/models/consultation.model';
import {
  Send,
  ArrowLeft,
  MessageSquare,
  User,
  Clock,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function ChatPage() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [selectedConsultation, setSelectedConsultation] = useState<Consultation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoadingConsultations, setIsLoadingConsultations] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const connectionStarted = useRef(false);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    const loadConsultations = async () => {
      try {
        const data = await getMyConsultationsUseCase();
        setConsultations(data.filter((c) => c.status === 'Accepted' || c.status === 'Completed'));
      } catch {
        toast.error('Không thể tải danh sách tư vấn');
      } finally {
        setIsLoadingConsultations(false);
      }
    };
    loadConsultations();
  }, []);

  useEffect(() => {
    if (connectionStarted.current) return;
    connectionStarted.current = true;

    const init = async () => {
      try {
        await startChatConnectionUseCase();
        setIsConnected(true);
      } catch {
        console.error('Failed to start SignalR connection');
      }
    };
    init();

    return () => {
      stopChatConnectionUseCase();
      connectionStarted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedConsultation || !isConnected) return;

    let cancelled = false;
    let cleanupFn: (() => void) | undefined;

    const init = async () => {
      try {
        setIsLoadingMessages(true);
        setMessages([]);

        const history = await getChatMessagesUseCase(selectedConsultation.id, { page: 1, pageSize: 50 });
        if (!cancelled) {
          setMessages(history);
        }

        await joinConsultationUseCase(selectedConsultation.id);

        await markAsReadUseCase(selectedConsultation.id);

        cleanupFn = onChatMessageUseCase((message: ChatMessage) => {
          if (message.consultationRequestId === selectedConsultation.id) {
            setMessages((prev) => {
              if (prev.some((m) => m.id === message.id)) return prev;
              return [...prev, message];
            });

            if (message.senderId !== user?.id) {
              markAsReadUseCase(selectedConsultation.id).catch(() => {});
            }
          }
        });
      } catch {
        if (!cancelled) {
          toast.error('Không thể tải tin nhắn');
        }
      } finally {
        if (!cancelled) {
          setIsLoadingMessages(false);
        }
      }
    };

    init();

    return () => {
      cancelled = true;
      cleanupFn?.();
      leaveConsultationUseCase(selectedConsultation.id).catch(() => {});
    };
  }, [selectedConsultation, isConnected, user?.id]);

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedConsultation || isSending) return;

    const content = newMessage.trim();
    setNewMessage('');
    setIsSending(true);

    try {
      await sendChatMessageUseCase(selectedConsultation.id, {
        content,
        attachmentUrl: null,
      });
    } catch {
      toast.error('Gửi tin nhắn thất bại');
      setNewMessage(content);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getOtherParticipant = (consultation: Consultation) => {
    if (user?.role === 'expert') {
      return consultation.userName;
    }
    return consultation.expertName || 'Chuyên gia';
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Hôm nay';
    if (date.toDateString() === yesterday.toDateString()) return 'Hôm qua';
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const groupMessagesByDate = (msgs: ChatMessage[]) => {
    const groups: { date: string; messages: ChatMessage[] }[] = [];
    let currentGroup: { date: string; messages: ChatMessage[] } | null = null;

    msgs.forEach((msg) => {
      const date = formatDate(msg.createdAt);
      if (!currentGroup || currentGroup.date !== date) {
        currentGroup = { date, messages: [] };
        groups.push(currentGroup);
      }
      currentGroup.messages.push(msg);
    });

    return groups;
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Sidebar - Consultation List */}
      <div
        className={cn(
          'w-80 border-r border-gray-200 flex flex-col',
          selectedConsultation ? 'hidden md:flex' : 'flex'
        )}
      >
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-green-600" />
            Tin nhắn tư vấn
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {consultations.length} cuộc tư vấn
          </p>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoadingConsultations ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="w-6 h-6 animate-spin text-green-600" />
            </div>
          ) : consultations.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-gray-500 text-sm">Chưa có cuộc tư vấn nào</p>
            </div>
          ) : (
            consultations.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedConsultation(c)}
                className={cn(
                  'w-full p-4 text-left hover:bg-gray-50 transition-colors border-b border-gray-100',
                  selectedConsultation?.id === c.id && 'bg-green-50 hover:bg-green-50'
                )}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">
                      {getOtherParticipant(c)}
                    </p>
                    <p className="text-sm text-gray-500 truncate">{c.subject}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-400">
                        {new Date(c.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div
        className={cn(
          'flex-1 flex flex-col',
          !selectedConsultation && 'hidden md:flex'
        )}
      >
        {!selectedConsultation ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <MessageSquare className="w-16 h-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-1">
              Chọn cuộc tư vấn để bắt đầu nhắn tin
            </h3>
            <p className="text-sm text-gray-400">
              Tin nhắn sẽ được gửi real-time qua WebSocket
            </p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 bg-white">
              <button
                onClick={() => setSelectedConsultation(null)}
                className="md:hidden p-1 hover:bg-gray-100 rounded"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <User className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800">
                  {getOtherParticipant(selectedConsultation)}
                </p>
                <p className="text-sm text-gray-500">{selectedConsultation.subject}</p>
              </div>
              <div className="flex items-center gap-1">
                <div
                  className={cn(
                    'w-2 h-2 rounded-full',
                    isConnected ? 'bg-green-500' : 'bg-red-500'
                  )}
                />
                <span className="text-xs text-gray-500">
                  {isConnected ? 'Đã kết nối' : 'Đang kết nối...'}
                </span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {isLoadingMessages ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="w-6 h-6 animate-spin text-green-600" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center">
                  <AlertCircle className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-gray-500 text-sm">Chưa có tin nhắn nào</p>
                  <p className="text-gray-400 text-xs mt-1">Hãy gửi tin nhắn đầu tiên!</p>
                </div>
              ) : (
                groupMessagesByDate(messages).map((group) => (
                  <div key={group.date}>
                    <div className="flex items-center justify-center my-4">
                      <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
                        {group.date}
                      </span>
                    </div>
                    {group.messages.map((msg) => {
                      const isMine = msg.senderId === user?.id;
                      return (
                        <div
                          key={msg.id}
                          className={cn('flex mb-3', isMine ? 'justify-end' : 'justify-start')}
                        >
                          <div
                            className={cn(
                              'max-w-[70%] rounded-2xl px-4 py-2',
                              isMine
                                ? 'bg-green-600 text-white rounded-br-md'
                                : 'bg-gray-100 text-gray-800 rounded-bl-md'
                            )}
                          >
                            {!isMine && (
                              <p className="text-xs font-medium text-green-600 mb-1">
                                {msg.senderName}
                              </p>
                            )}
                            {msg.content && (
                              <p className="text-sm whitespace-pre-wrap break-words">
                                {msg.content}
                              </p>
                            )}
                            {msg.attachmentUrl && (
                              <div className="mt-1">
                                <img
                                  src={msg.attachmentUrl}
                                  alt="Attachment"
                                  className="rounded-lg max-w-full max-h-48 object-cover"
                                />
                              </div>
                            )}
                            <p
                              className={cn(
                                'text-xs mt-1',
                                isMine ? 'text-green-200' : 'text-gray-400'
                              )}
                            >
                              {formatTime(msg.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-gray-200 p-4 bg-white">
              <div className="flex items-end gap-2">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Nhập tin nhắn..."
                  rows={1}
                  className="flex-1 resize-none rounded-xl border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent max-h-24"
                  style={{ minHeight: '40px' }}
                  disabled={!isConnected}
                />
                <button
                  onClick={handleSend}
                  disabled={!newMessage.trim() || isSending || !isConnected}
                  className={cn(
                    'p-2 rounded-xl transition-colors',
                    newMessage.trim() && !isSending && isConnected
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  )}
                >
                  {isSending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
              {!isConnected && (
                <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Đang kết nối lại...
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
