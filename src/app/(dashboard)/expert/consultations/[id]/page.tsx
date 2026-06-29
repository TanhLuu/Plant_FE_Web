'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Send,
  MessageSquare,
  Loader2,
  User2,
  Leaf,
  Calendar,
  Clock,
  FileText,
  CircleCheck,
  CircleX,
  Wifi,
  WifiOff,
  ChevronRight,
  CornerDownLeft,
  RefreshCw,
  Lock,
  X,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  getConsultationByIdUseCase,
  acceptConsultationUseCase,
  completeConsultationUseCase,
} from '@/features/consultation/domain/usecases/consultation.usecases';
import { Consultation } from '@/features/consultation/data/models/consultation.model';
import { ChatMessage, SendMessageRequest } from '@/features/chat/data/models/chat.model';
import { chatSignalrDatasource } from '@/features/chat/data/datasources/chat.signalr.datasource';
import { getChatMessagesUseCase, sendChatMessageUseCase } from '@/features/chat/domain/usecases/chat.usecases';
import { useAuth } from '@/core/store/auth.store';

// ─── Zod Schema ───────────────────────────────────────────────────────────────

const completeSchema = z.object({
  expertNotes: z.string().optional(),
  recommendations: z.string().optional(),
  actionStatus: z.enum(['Completed', 'Rejected']),
});
type CompleteForm = z.infer<typeof completeSchema>;

// ─── Static config ─────────────────────────────────────────────────────────

const SEVERITY_CFG: Record<string, { label: string; dotCls: string; textCls: string; bgCls: string }> = {
  Mild:     { label: 'Nhẹ',   dotCls: 'bg-emerald-400', textCls: 'text-emerald-700', bgCls: 'bg-emerald-50' },
  Moderate: { label: 'Vừa',   dotCls: 'bg-amber-400',   textCls: 'text-amber-700',   bgCls: 'bg-amber-50'   },
  Severe:   { label: 'Nặng',  dotCls: 'bg-red-400',     textCls: 'text-red-700',     bgCls: 'bg-red-50'     },
};

const STATUS_CFG: Record<string, { label: string; bgCls: string; textCls: string; borderCls: string; barCls: string }> = {
  Pending:   { label: 'Chờ nhận',    bgCls: 'bg-amber-50',   textCls: 'text-amber-700',   borderCls: 'border-amber-200',   barCls: 'from-amber-400 to-orange-400' },
  Accepted:  { label: 'Đang xử lý', bgCls: 'bg-blue-50',    textCls: 'text-blue-700',    borderCls: 'border-blue-200',    barCls: 'from-blue-400 to-indigo-500'  },
  Completed: { label: 'Hoàn thành', bgCls: 'bg-emerald-50', textCls: 'text-emerald-700', borderCls: 'border-emerald-200', barCls: 'from-emerald-400 to-green-500' },
  Rejected:  { label: 'Từ chối',    bgCls: 'bg-red-50',     textCls: 'text-red-700',     borderCls: 'border-red-200',     barCls: 'from-red-400 to-rose-500'     },
  Cancelled: { label: 'Đã hủy',     bgCls: 'bg-gray-100',   textCls: 'text-gray-600',    borderCls: 'border-gray-200',    barCls: 'from-gray-300 to-gray-400'    },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtDateTime(s: string) {
  return new Date(s).toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}
function fmtTime(s: string) {
  return new Date(s).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

// ─── Image Lightbox ───────────────────────────────────────────────────────────

function ImageLightbox({ src, onClose }: { src: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
        aria-label="Đóng"
      >
        <X className="w-5 h-5" />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="Ảnh phóng to"
        className="max-w-[95vw] max-h-[95vh] object-contain rounded-lg shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}

// ─── Atomic UI pieces ─────────────────────────────────────────────────────────

function SeverityBadge({ severity }: { severity: string }) {
  const c = SEVERITY_CFG[severity] ?? SEVERITY_CFG.Mild;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${c.bgCls} ${c.textCls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dotCls}`} />
      {c.label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const c = STATUS_CFG[status] ?? STATUS_CFG.Pending;
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${c.bgCls} ${c.textCls} ${c.borderCls}`}>
      {c.label}
    </span>
  );
}

function MetaItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
      <div className="p-1.5 bg-white rounded-lg shadow-sm flex-shrink-0">
        <Icon className="w-4 h-4 text-gray-500" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-400 mb-0.5">{label}</p>
        <p className="text-sm font-semibold text-gray-700 truncate">{value}</p>
      </div>
    </div>
  );
}

function ChatBubble({
  message,
  isOwn,
  onImageClick,
}: {
  message: ChatMessage;
  isOwn: boolean;
  onImageClick: (src: string) => void;
}) {
  const hasAttachment = !!message.attachmentUrl && message.attachmentUrl.length > 0;
  return (
    <div className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
      <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${isOwn ? 'bg-gradient-to-br from-green-400 to-emerald-600 text-white' : 'bg-gradient-to-br from-blue-200 to-indigo-300 text-blue-800'}`}>
        {message.senderName?.charAt(0).toUpperCase() ?? '?'}
      </div>
      <div className={`max-w-[68%] flex flex-col gap-0.5 ${isOwn ? 'items-end' : 'items-start'}`}>
        {!isOwn && <span className="text-xs text-gray-400 ml-1 font-medium">{message.senderName}</span>}
        {hasAttachment && (
          <button
            type="button"
            onClick={() => onImageClick(message.attachmentUrl!)}
            className={`block overflow-hidden rounded-2xl border ${isOwn ? 'border-emerald-200' : 'border-gray-100'} shadow-sm hover:opacity-95 active:scale-[0.99] transition-all p-0 cursor-zoom-in`}
            title="Bấm để xem ảnh phóng to"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={message.attachmentUrl!}
              alt="Ảnh đính kèm"
              className="block max-w-full max-h-72 object-cover"
              loading="lazy"
            />
          </button>
        )}
        {message.content && message.content.trim().length > 0 && (
          <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${isOwn ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-br-sm shadow-sm' : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm shadow-sm'}`}>
            {message.content}
          </div>
        )}
        <span className="text-xs text-gray-400 px-1">{fmtTime(message.createdAt)}</span>
      </div>
    </div>
  );
}

// ─── Chat panel (shared between active & read-only) ──────────────────────────

function ChatPanel({
  messages,
  isLoading,
  isReadOnly,
  isConnected,
  newMessage,
  isSending,
  onChangeMessage,
  onSend,
  chatEndRef,
  currentUserId,
  onImageClick,
}: {
  messages: ChatMessage[];
  isLoading: boolean;
  isReadOnly: boolean;
  isConnected: boolean;
  newMessage: string;
  isSending: boolean;
  onChangeMessage: (v: string) => void;
  onSend: () => void;
  chatEndRef: React.RefObject<HTMLDivElement>;
  currentUserId: number | null;
  onImageClick: (src: string) => void;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-2">
        <MessageSquare className="w-4 h-4 text-blue-400" />
        <h2 className="text-sm font-semibold text-gray-700">
          {isReadOnly ? 'Lịch sử trò chuyện' : 'Trò chuyện với người dùng'}
        </h2>
        {messages.length > 0 && (
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {messages.length} tin
          </span>
        )}
        <div className="ml-auto">
          {isReadOnly ? (
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Lock className="w-3 h-3" /> Chỉ xem
            </span>
          ) : (
            <span className={`flex items-center gap-1 text-xs font-medium ${isConnected ? 'text-emerald-600' : 'text-gray-400'}`}>
              {isConnected ? <><Wifi className="w-3 h-3" /> Đã kết nối</> : <><WifiOff className="w-3 h-3" /> Đang kết nối...</>}
            </span>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="h-[380px] overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50/40 to-white">
        {isLoading ? (
          <div className="flex items-center justify-center h-full gap-2 text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Đang tải tin nhắn...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center">
              <MessageSquare className="w-7 h-7 text-blue-300" />
            </div>
            <p className="text-sm text-gray-400">
              {isReadOnly ? 'Không có tin nhắn trong phiên tư vấn này' : 'Chưa có tin nhắn — hãy bắt đầu cuộc trò chuyện'}
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <ChatBubble
              key={msg.id}
              message={msg}
              isOwn={currentUserId != null && msg.senderId === currentUserId}
              onImageClick={onImageClick}
            />
          ))
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input (hidden for read-only) */}
      {!isReadOnly && (
        <div className="border-t border-gray-100 p-3 bg-white">
          <div className="flex items-center gap-2 bg-gray-50 rounded-xl border border-gray-200 focus-within:border-green-400 focus-within:ring-2 focus-within:ring-green-100 transition-all pr-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => onChangeMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && onSend()}
              placeholder="Nhập tin nhắn... (Enter để gửi)"
              className="flex-1 px-4 py-3 bg-transparent text-sm placeholder:text-gray-400 focus:outline-none"
            />
            <button
              onClick={onSend}
              disabled={!newMessage.trim() || isSending}
              className="flex items-center justify-center w-9 h-9 bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-lg shadow-sm hover:from-green-600 hover:to-emerald-700 active:scale-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
            >
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1.5 ml-1 flex items-center gap-1">
            <CornerDownLeft className="w-3 h-3" /> Enter để gửi
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ExpertConsultationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const consultationId = Number(params.id);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // ── State ─────────────────────────────────────────────────────────────────

  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [isAccepting, setIsAccepting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isChatInitialized, setIsChatInitialized] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSignalRConnected, setIsSignalRConnected] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  // ── Form ──────────────────────────────────────────────────────────────────

  const { register, handleSubmit, watch, setValue } = useForm<CompleteForm>({
    resolver: zodResolver(completeSchema),
    defaultValues: { expertNotes: '', recommendations: '', actionStatus: 'Completed' },
  });
  const selectedAction = watch('actionStatus');

  // Auto-switch action status based on message presence
  useEffect(() => {
    if (isPageLoading || !isChatInitialized) return;
    if (consultation?.status !== 'Accepted') return;

    if (messages.length > 0) {
      if (selectedAction !== 'Completed') {
        setValue('actionStatus', 'Completed');
      }
    } else {
      if (selectedAction !== 'Rejected') {
        setValue('actionStatus', 'Rejected');
      }
    }
  }, [messages.length, isChatInitialized, isPageLoading, consultation?.status, selectedAction, setValue]);

  // ── Fetch consultation ────────────────────────────────────────────────────

  const fetchConsultation = useCallback(async (): Promise<Consultation | null> => {
    try {
      const data = await getConsultationByIdUseCase(consultationId);
      setConsultation(data);
      return data;
    } catch {
      toast.error('Không thể tải chi tiết tư vấn');
      return null;
    }
  }, [consultationId]);

  useEffect(() => {
    setIsPageLoading(true);
    fetchConsultation().finally(() => setIsPageLoading(false));
  }, [fetchConsultation]);

  // ── Load chat messages ────────────────────────────────────────────────────

  useEffect(() => {
    if (!consultation) return;
    const shouldLoadChat = ['Accepted', 'Completed', 'Rejected', 'Cancelled'].includes(consultation.status);
    if (!shouldLoadChat) return;

    let mounted = true;

    const loadMessages = async () => {
      // Don't show loading spinner if we already have messages (avoids flash during status transition)
      if (messages.length === 0) setIsChatLoading(true);
      try {
        const msgs = await getChatMessagesUseCase(consultationId);
        if (mounted) setMessages(msgs);
      } catch {
        // silent – chat might not exist yet
      } finally {
        if (mounted) {
          setIsChatLoading(false);
          setIsChatInitialized(true);
        }
      }
    };

    loadMessages();

    return () => { mounted = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consultation?.id, consultation?.status, consultationId]);

  // ── SignalR (only for Accepted) ───────────────────────────────────────────

  useEffect(() => {
    if (!consultation || consultation.status !== 'Accepted') return;

    let mounted = true;

    const connect = async () => {
      try {
        await chatSignalrDatasource.start();
        await chatSignalrDatasource.joinConsultation(consultationId);
        if (mounted) setIsSignalRConnected(true);
      } catch {
        if (mounted) setIsSignalRConnected(false);
      }
    };

    const unsub = chatSignalrDatasource.onMessage((msg) => {
      if (mounted) setMessages((prev) => [...prev, msg]);
    });

    connect();

    return () => {
      mounted = false;
      unsub();
      chatSignalrDatasource.leaveConsultation(consultationId);
      setIsSignalRConnected(false);
    };
  }, [consultation?.status, consultationId]);

  // ── Scroll to bottom on new messages ─────────────────────────────────────

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchConsultation();
    setIsRefreshing(false);
  };

  const handleAccept = async () => {
    setIsAccepting(true);
    try {
      await acceptConsultationUseCase(consultationId);
      toast.success('✅ Đã nhận yêu cầu tư vấn! Bạn có thể bắt đầu trao đổi với người dùng.');
      await fetchConsultation();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể nhận yêu cầu');
    } finally {
      setIsAccepting(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || isSending) return;
    const content = newMessage.trim();
    setNewMessage('');
    setIsSending(true);
    try {
      const req: SendMessageRequest = { content, attachmentUrl: null };
      await sendChatMessageUseCase(consultationId, req);
    } catch {
      toast.error('Không thể gửi tin nhắn');
      setNewMessage(content);
    } finally {
      setIsSending(false);
    }
  };

  const handleComplete = async (data: CompleteForm) => {
    setIsSubmitting(true);
    try {
      await completeConsultationUseCase(consultationId, {
        status: data.actionStatus,
        expertNotes: data.expertNotes || null,
        recommendations: data.recommendations || null,
      });

      // Refresh consultation to get latest status from server
      const updated = await fetchConsultation();
      const finalStatus = updated?.status ?? data.actionStatus;

      toast.success(
        finalStatus === 'Completed'
          ? '🎉 Tư vấn đã hoàn thành!'
          : '🔒 Đã từ chối yêu cầu tư vấn.'
      );
    } catch (error) {
      // Even if API returns 400, the operation may have succeeded on the server.
      // Refresh to check actual state.
      const updated = await fetchConsultation();
      if (updated && updated.status !== 'Accepted') {
        // State changed — operation actually succeeded despite error response
        toast.success(
          updated.status === 'Completed'
            ? '🎉 Tư vấn đã hoàn thành!'
            : '🔒 Đã từ chối yêu cầu tư vấn.'
        );
      } else {
        toast.error(error instanceof Error ? error.message : 'Thao tác thất bại, vui lòng thử lại.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Guards ────────────────────────────────────────────────────────────────

  if (isPageLoading || (consultation?.status === 'Accepted' && !isChatInitialized)) {
    return (
      <div className="flex flex-col items-center justify-center h-72 gap-3">
        <div className="w-12 h-12 rounded-full border-4 border-green-100 border-t-green-500 animate-spin" />
        <p className="text-sm text-gray-400">Đang tải chi tiết tư vấn...</p>
      </div>
    );
  }

  if (!consultation) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
          <CircleX className="w-8 h-8 text-red-300" />
        </div>
        <div>
          <p className="font-semibold text-gray-700">Không tìm thấy yêu cầu tư vấn</p>
          <p className="text-sm text-gray-400 mt-1">Yêu cầu có thể đã bị xóa hoặc bạn không có quyền truy cập.</p>
        </div>
        <Link href="/expert/consultations" className="px-5 py-2.5 bg-green-500 text-white rounded-xl text-sm font-semibold hover:bg-green-600 transition-colors">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  // ── Derived state ─────────────────────────────────────────────────────────

  const isPending   = consultation.status === 'Pending';
  const isAccepted  = consultation.status === 'Accepted';
  const isFinished  = ['Completed', 'Rejected', 'Cancelled'].includes(consultation.status);
  const statusCfg   = STATUS_CFG[consultation.status] ?? STATUS_CFG.Pending;

  // Expert: có thể nhận đơn Pending của mình
  const isExpert    = user?.role === 'Expert';
  // Admin: không được nhận, chỉ xem
  const canAcceptPending = isPending && isExpert && consultation.expertId === user?.id;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-10">

      {/* ── Breadcrumb + Refresh ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/expert/consultations" className="flex items-center gap-1.5 hover:text-green-600 transition-colors font-medium">
            <ArrowLeft className="w-4 h-4" /> Hàng chờ tư vấn
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
          <span className="text-gray-700 font-medium">#{consultation.id}</span>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      {/* ── Header Card ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Status accent bar */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${statusCfg.barCls}`} />

        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono bg-gray-100 text-gray-500 px-2 py-0.5 rounded">#{consultation.id}</span>
                <SeverityBadge severity={consultation.severity} />
              </div>
              <h1 className="text-xl font-bold text-gray-900 leading-snug">{consultation.subject}</h1>
            </div>
            <StatusBadge status={consultation.status} />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetaItem icon={User2}     label="Người dùng"          value={consultation.userName} />
            <MetaItem icon={Leaf}      label="Cây trồng"           value={consultation.plantName} />
            <MetaItem icon={User2}     label="Chuyên gia phụ trách" value={consultation.expertName ?? 'Chưa phân công'} />
            <MetaItem icon={Calendar}  label="Ngày tạo"            value={fmtDateTime(consultation.createdAt)} />
          </div>
        </div>
      </div>

      {/* ── Description ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="w-4 h-4 text-gray-400" />
          <h2 className="text-sm font-semibold text-gray-700">Mô tả vấn đề</h2>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
          <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{consultation.description}</p>
        </div>
      </div>

      {/* ── Expert notes: show for Completed always, or when content exists ── */}
      {(consultation.status === 'Completed' || consultation.expertNotes) && (
        <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-blue-700">Ghi chú chuyên gia</h2>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            {consultation.expertNotes ? (
              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{consultation.expertNotes}</p>
            ) : (
              <p className="text-gray-400 text-sm italic">Không có ghi chú.</p>
            )}
          </div>
        </div>
      )}

      {/* ── Recommendations: show for Completed always, or when content exists ── */}
      {(consultation.status === 'Completed' || consultation.recommendations) && (
        <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-emerald-700">Khuyến nghị chăm sóc</h2>
          </div>
          <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
            {consultation.recommendations ? (
              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{consultation.recommendations}</p>
            ) : (
              <p className="text-gray-400 text-sm italic">Không có khúyến nghị.</p>
            )}
          </div>
        </div>
      )}

      {/* ── PENDING: Accept panel (chỉ expert được gán mới thấy) ── */}
      {canAcceptPending && (
        <div className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
          <div className="px-6 py-3.5 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-semibold text-amber-800">Yêu cầu đang chờ được nhận</span>
          </div>
          <div className="p-6 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-gray-800">Nhận yêu cầu này?</p>
              <p className="text-sm text-gray-500 mt-0.5">Sau khi nhận, bạn có thể trao đổi với người dùng và gửi phản hồi.</p>
            </div>
            <button
              onClick={handleAccept}
              disabled={isAccepting}
              className="flex-shrink-0 flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl text-sm font-semibold shadow-md shadow-green-200 hover:from-green-600 hover:to-emerald-700 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isAccepting ? <><Loader2 className="w-4 h-4 animate-spin" /> Đang nhận...</> : <><CheckCircle2 className="w-4 h-4" /> Nhận tư vấn</>}
            </button>
          </div>
        </div>
      )}

      {/* ── ACCEPTED: Chat (live) + Complete form ── */}
      {isAccepted && (
        <>
          <ChatPanel
            messages={messages}
            isLoading={isChatLoading}
            isReadOnly={false}
            isConnected={isSignalRConnected}
            newMessage={newMessage}
            isSending={isSending}
            onChangeMessage={setNewMessage}
            onSend={handleSendMessage}
            chatEndRef={chatEndRef}
            currentUserId={user?.id ?? null}
            onImageClick={setLightboxSrc}
          />

          {/* Complete form */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <h2 className="text-sm font-semibold text-green-800">Kết thúc phiên tư vấn</h2>
              </div>
              <p className="text-xs text-green-600/80 mt-0.5">Chọn kết quả và điền thông tin phản hồi để hoàn tất</p>
            </div>

            <form onSubmit={handleSubmit(handleComplete)} className="p-6 space-y-5">
              {/* Action radio cards */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kết quả xử lý <span className="text-red-400">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {([
                    { 
                      value: 'Completed' as const, 
                      label: 'Hoàn thành', 
                      icon: CircleCheck, 
                      active: 'border-emerald-400 bg-emerald-50 text-emerald-700', 
                      inactive: 'border-gray-100 bg-gray-50 text-gray-500',
                      disabled: messages.length === 0
                    },
                    { 
                      value: 'Rejected'  as const, 
                      label: 'Từ chối',    
                      icon: CircleX,    
                      active: 'border-red-400 bg-red-50 text-red-700',         
                      inactive: 'border-gray-100 bg-gray-50 text-gray-500',
                      disabled: messages.length > 0
                    },
                  ] as const).map((opt) => {
                    const isSelected = selectedAction === opt.value;
                    const Icon = opt.icon;
                    const isDisabled = opt.disabled;
                    return (
                      <label 
                        key={opt.value} 
                        className={`flex items-center gap-2.5 p-3.5 rounded-xl border-2 transition-all ${
                          isDisabled 
                            ? 'opacity-40 cursor-not-allowed border-gray-100 bg-gray-50 text-gray-400' 
                            : isSelected 
                              ? opt.active 
                              : opt.inactive
                        } ${!isDisabled && 'hover:border-gray-200 cursor-pointer'}`}
                      >
                        <input 
                          type="radio" 
                          value={opt.value} 
                          {...register('actionStatus')} 
                          className="sr-only" 
                          disabled={isDisabled}
                        />
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span className="text-sm font-medium">{opt.label}</span>
                        {isSelected && !isDisabled && <span className="ml-auto w-2 h-2 rounded-full bg-current opacity-70" />}
                      </label>
                    );
                  })}
                </div>
                {messages.length === 0 ? (
                  <p className="text-xs text-amber-600 mt-2">
                    ⚠️ Hãy nhắn tin trao đổi với người dùng để có thể chọn Hoàn thành.
                  </p>
                ) : (
                  <p className="text-xs text-amber-600 mt-2">
                    ⚠️ Đã có tin nhắn trao đổi, không thể chọn Từ chối.
                  </p>
                )}
              </div>

              {/* Expert notes — only shown for Completed */}
              {selectedAction === 'Completed' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Ghi chú chuyên gia</label>
                  <textarea
                    {...register('expertNotes')}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all resize-none"
                    placeholder="Mô tả nguyên nhân, phân tích tình trạng cây, cách xử lý..."
                  />
                </div>
              )}

              {/* Recommendations — only shown for Completed */}
              {selectedAction === 'Completed' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Khuyến nghị chăm sóc</label>
                  <textarea
                    {...register('recommendations')}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all resize-none"
                    placeholder="Hướng dẫn cụ thể về cách chăm sóc, tưới nước, bón phân..."
                  />
                </div>
              )}

              {/* Buttons */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold shadow-sm active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                    selectedAction === 'Completed'
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-green-200'
                      : 'bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700 shadow-red-200'
                  }`}
                >
                  {isSubmitting ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Đang gửi...</>
                  ) : (
                    <><Send className="w-4 h-4" /> {selectedAction === 'Completed' ? 'Hoàn thành tư vấn' : 'Từ chối yêu cầu'}</>
                  )}
                </button>
                <Link href="/expert/consultations" className="px-5 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors">
                  Hủy
                </Link>
              </div>
            </form>
          </div>
        </>
      )}

      {/* ── FINISHED: Status banner ── */}
      {isFinished && (
        <div className={`rounded-2xl border shadow-sm p-5 flex items-center gap-4 ${
          consultation.status === 'Completed' ? 'bg-emerald-50 border-emerald-200' :
          consultation.status === 'Rejected'  ? 'bg-red-50 border-red-200'         :
                                                'bg-gray-50 border-gray-200'
        }`}>
          {consultation.status === 'Completed' && <CircleCheck className="w-7 h-7 text-emerald-500 flex-shrink-0" />}
          {consultation.status === 'Rejected'  && <CircleX     className="w-7 h-7 text-red-500 flex-shrink-0"     />}
          {consultation.status === 'Cancelled' && <CircleX     className="w-7 h-7 text-gray-400 flex-shrink-0"    />}
          <div>
            <p className="font-semibold text-gray-800">
              {consultation.status === 'Completed' ? 'Tư vấn đã hoàn thành' :
               consultation.status === 'Rejected'  ? 'Tư vấn đã bị từ chối' : 'Tư vấn đã bị hủy'}
            </p>
            {consultation.resolvedAt && (
              <p className="text-sm text-gray-500 mt-0.5">Xử lý lúc {fmtDateTime(consultation.resolvedAt)}</p>
            )}
          </div>
        </div>
      )}

      {/* ── FINISHED: Chat history (read-only, only for Completed) ── */}
      {consultation.status === 'Completed' && (
        <ChatPanel
          messages={messages}
          isLoading={isChatLoading}
          isReadOnly={true}
          isConnected={false}
          newMessage=""
          isSending={false}
          onChangeMessage={() => {}}
          onSend={() => {}}
          chatEndRef={chatEndRef}
          currentUserId={user?.id ?? null}
          onImageClick={setLightboxSrc}
        />
      )}

      {/* ── Lightbox for full-screen image preview ── */}
      {lightboxSrc && (
        <ImageLightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
      )}
    </div>
  );
}
