'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, XCircle, Send, MessageSquare, Star } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  getConsultationByIdUseCase,
} from '@/features/consultation/domain/usecases/consultation.usecases';
import { Consultation } from '@/features/consultation/data/models/consultation.model';
import { useAuth } from '@/core/store/auth.store';
import { StatusBadge, SeverityBadge } from '@/components/shared/StatusBadge';
import { ChatMessage, SendMessageRequest } from '@/features/chat/data/models/chat.model';
import { chatSignalrDatasource } from '@/features/chat/data/datasources/chat.signalr.datasource';
import { getChatMessagesUseCase, sendChatMessageUseCase } from '@/features/chat/domain/usecases/chat.usecases';
import { rateExpertUseCase } from '@/features/expert/domain/usecases/expert.usecases';

const rateSchema = z.object({
  ratingScore: z.number().min(1).max(5),
  comment: z.string().max(500).optional(),
});

type RateForm = z.infer<typeof rateSchema>;

export default function ConsultationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const id = Number(params.id);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const [hoveredStar, setHoveredStar] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const [isRating, setIsRating] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RateForm>({
    resolver: zodResolver(rateSchema),
    defaultValues: {
      ratingScore: 0,
      comment: '',
    },
  });

  useEffect(() => {
    const fetchConsultation = async () => {
      try {
        const data = await getConsultationByIdUseCase(id);
        setConsultation(data);
      } catch (error) {
        console.error('Failed to fetch consultation:', error);
        toast.error('Không thể tải chi tiết tư vấn');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchConsultation();
  }, [id]);

  useEffect(() => {
    if (!consultation || consultation.status !== 'Accepted') return;

    const loadMessages = async () => {
      setIsChatLoading(true);
      try {
        const response = await getChatMessagesUseCase(id);
        setMessages(response);
      } catch (error) {
        console.error('Failed to load chat messages:', error);
      } finally {
        setIsChatLoading(false);
      }
    };

    loadMessages();

    chatSignalrDatasource.start().then(() => {
      chatSignalrDatasource.joinConsultation(id);
    });

    const unsubscribe = chatSignalrDatasource.onMessage((message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      unsubscribe();
      chatSignalrDatasource.leaveConsultation(id);
    };
  }, [consultation, id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      const request: SendMessageRequest = {
        content: newMessage.trim(),
        attachmentUrl: null,
      };
      await sendChatMessageUseCase(id, request);
      setNewMessage('');
    } catch (error) {
      toast.error('Không thể gửi tin nhắn');
    }
  };

  const onSubmitRating = async (data: RateForm) => {
    setIsRating(true);
    try {
      await rateExpertUseCase(id, data.ratingScore, data.comment || null);
      toast.success('Đánh giá chuyên gia thành công');
      reset();
      setSelectedRating(0);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Đánh giá thất bại');
    } finally {
      setIsRating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
      </div>
    );
  }

  if (!consultation) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Không tìm thấy yêu cầu tư vấn</p>
        <Link href="/consultations" className="text-green-600 hover:underline mt-4 inline-block">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  const isExpert = user?.role === 'expert';
  const canAccept = isExpert && consultation.status === 'Pending';
  const canComplete = isExpert && consultation.status === 'Accepted';
  const canRate = consultation.status === 'Completed' && consultation.userId === user?.id;

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        href="/consultations"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800"
      >
        <ArrowLeft className="w-5 h-5" />
        Quay lại danh sách
      </Link>

      {/* Consultation Info */}
      <div className="bg-white rounded-xl p-8 shadow-sm space-y-6">
        <div>
          <div className="flex items-start justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800">{consultation.subject}</h1>
            <div className="flex items-center gap-2">
              <SeverityBadge severity={consultation.severity} />
              <StatusBadge status={consultation.status} />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Người dùng</span>
              <p className="font-medium text-gray-800">{consultation.userName}</p>
            </div>
            <div>
              <span className="text-gray-500">Cây trồng</span>
              <p className="font-medium text-gray-800">{consultation.plantName}</p>
            </div>
            <div>
              <span className="text-gray-500">Chuyên gia</span>
              <p className="font-medium text-gray-800">{consultation.expertName || 'Chưa phân công'}</p>
            </div>
            <div>
              <span className="text-gray-500">Ngày tạo</span>
              <p className="font-medium text-gray-800">
                {new Date(consultation.createdAt).toLocaleDateString('vi-VN')}
              </p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-2">Mô tả vấn đề</h2>
          <p className="text-gray-800 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
            {consultation.description}
          </p>
        </div>

        {consultation.expertNotes && (
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-2">Ghi chú chuyên gia</h2>
            <p className="text-gray-800 whitespace-pre-wrap bg-blue-50 p-4 rounded-lg">
              {consultation.expertNotes}
            </p>
          </div>
        )}

        {consultation.recommendations && (
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-2">Khuyến nghị</h2>
            <p className="text-gray-800 whitespace-pre-wrap bg-green-50 p-4 rounded-lg">
              {consultation.recommendations}
            </p>
          </div>
        )}

        {consultation.resolvedAt && (
          <div className="text-sm text-gray-500">
            Giải quyết lúc: {new Date(consultation.resolvedAt).toLocaleString('vi-VN')}
          </div>
        )}
      </div>

      {/* Chat Section - Only when Accepted */}
      {canComplete && (
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Trò chuyện với người dùng
          </h2>

          <div className="border rounded-lg overflow-hidden">
            <div className="h-80 overflow-y-auto p-4 bg-gray-50 space-y-3">
              {isChatLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-400">
                  Chưa có tin nhắn nào
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-lg px-4 py-2 ${
                        msg.senderId === user?.id
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-200 text-gray-800'
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <p className={`text-xs mt-1 ${msg.senderId === user?.id ? 'text-green-100' : 'text-gray-500'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString('vi-VN')}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="border-t p-3 bg-white">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Nhập tin nhắn..."
                  className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rating Section - Only when Completed and user is the consultation creator */}
      {canRate && (
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Đánh giá chuyên gia
          </h2>

          <form onSubmit={handleSubmit(onSubmitRating)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Đánh giá sao <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoveredStar(star)}
                    onMouseLeave={() => setHoveredStar(0)}
                    onClick={() => {
                      setSelectedRating(star);
                      reset({ ratingScore: star, comment: undefined });
                    }}
                    className="p-1"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= (hoveredStar || selectedRating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'fill-gray-200 text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <input type="hidden" {...register('ratingScore')} value={selectedRating} />
              {errors.ratingScore && (
                <p className="text-red-500 text-sm mt-1">{errors.ratingScore.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nhận xét (tùy chọn)
              </label>
              <textarea
                {...register('comment')}
                rows={3}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Chia sẻ trải nghiệm của bạn về chuyên gia..."
              />
              {errors.comment && (
                <p className="text-red-500 text-sm mt-1">{errors.comment.message}</p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isRating || selectedRating === 0}
                className="flex items-center gap-2 px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50 font-semibold"
              >
                <Star className="w-4 h-4" />
                {isRating ? 'Đang gửi...' : 'Gửi đánh giá'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Read-only status for completed/rejected/cancelled */}
      {!canAccept && !canComplete && !canRate && consultation.status !== 'Pending' && (
        <div className="bg-white rounded-xl p-8 shadow-sm">
          <div className="flex items-center gap-2 text-gray-500">
            {consultation.status === 'Completed' && <CheckCircle className="w-5 h-5 text-green-500" />}
            {consultation.status === 'Rejected' && <XCircle className="w-5 h-5 text-red-500" />}
            {consultation.status === 'Cancelled' && <XCircle className="w-5 h-5 text-gray-400" />}
            <span>
              {consultation.status === 'Completed'
                ? 'Tư vấn đã hoàn thành'
                : consultation.status === 'Rejected'
                ? 'Tư vấn đã bị từ chối'
                : consultation.status === 'Accepted'
                ? 'Đang chờ xử lý'
                : 'Tư vấn đã bị hủy'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
