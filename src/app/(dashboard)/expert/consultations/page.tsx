'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Search,
  Filter,
  LayoutGrid,
  List,
  RefreshCw,
  ChevronRight,
  User2,
  Leaf,
  Calendar,
  AlertTriangle,
  CircleCheck,
  CircleX,
  MessageCircle,
  Eye,
  Inbox,
} from 'lucide-react';
import {
  getAllRequestsUseCase,
  acceptConsultationUseCase,
  getMyExpertRequestsUseCase,
} from '@/features/consultation/domain/usecases/consultation.usecases';
import { Consultation } from '@/features/consultation/data/models/consultation.model';
import { toast } from 'sonner';
import { useAuth } from '@/core/store/auth.store';

// ─── Types ──────────────────────────────────────────────────────────────────

type TabFilter = 'all' | 'Pending' | 'Accepted' | 'Completed' | 'Rejected' | 'Cancelled';
type ViewMode = 'list' | 'grid';

// ─── Constants ───────────────────────────────────────────────────────────────

const TABS: { value: TabFilter; label: string; icon: React.ElementType; color: string }[] = [
  { value: 'all', label: 'Tất cả', icon: LayoutGrid, color: 'gray' },
  { value: 'Pending', label: 'Chờ nhận', icon: Clock, color: 'amber' },
  { value: 'Accepted', label: 'Đang xử lý', icon: MessageCircle, color: 'blue' },
  { value: 'Completed', label: 'Hoàn thành', icon: CircleCheck, color: 'green' },
  { value: 'Rejected', label: 'Từ chối', icon: CircleX, color: 'red' },
];

const SEVERITY_CONFIG: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  Mild: { label: 'Nhẹ', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-400' },
  Moderate: { label: 'Vừa', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400' },
  Severe: { label: 'Nặng', bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-400' },
};

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  Pending: { label: 'Chờ nhận', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  Accepted: { label: 'Đang xử lý', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  Completed: { label: 'Hoàn thành', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  Rejected: { label: 'Từ chối', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  Cancelled: { label: 'Đã hủy', bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-200' },
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function SeverityBadge({ severity }: { severity: string }) {
  const cfg = SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG['Mild'];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG['Pending'];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
      {cfg.label}
    </span>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return `${minutes} phút trước`;
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
}

// ─── Action button component ─────────────────────────────────────────────────

function ActionButton({
  consultation,
  isAccepting,
  onAccept,
  isAdmin,
}: {
  consultation: Consultation;
  isAccepting: boolean;
  onAccept: (id: number) => void;
  isAdmin: boolean;
}) {
  // Expert: thấy đơn của mình (bất kể status)
  if (!isAdmin) {
    // Đơn Pending: có thể xác nhận hoặc từ chối
    if (consultation.status === 'Pending') {
      return (
        <button
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onAccept(consultation.id);
          }}
          disabled={isAccepting}
          className="group inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-semibold shadow-sm hover:from-green-600 hover:to-emerald-700 active:scale-95 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isAccepting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Đang xử lý...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Xác nhận</span>
            </>
          )}
        </button>
      );
    }

    // Đơn đã xác nhận: xử lý tiếp
    return (
      <Link
        href={`/expert/consultations/${consultation.id}`}
        onClick={(e) => e.stopPropagation()}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-semibold shadow-sm hover:from-blue-600 hover:to-indigo-700 active:scale-95 transition-all duration-150"
      >
        <MessageCircle className="w-4 h-4" />
        <span>Xử lý</span>
      </Link>
    );
  }

  // Admin: chỉ được xem
  return (
    <Link
      href={`/expert/consultations/${consultation.id}`}
      onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 text-gray-600 text-sm font-medium hover:bg-gray-200 active:scale-95 transition-all duration-150"
    >
      <Eye className="w-4 h-4" />
      <span>Xem</span>
    </Link>
  );
}

// ─── Card View ────────────────────────────────────────────────────────────────

function ConsultationCard({
  consultation,
  isAccepting,
  onAccept,
  isAdmin,
}: {
  consultation: Consultation;
  isAccepting: boolean;
  onAccept: (id: number) => void;
  isAdmin: boolean;
}) {
  return (
    <div className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-green-100 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Card top accent */}
      <div
        className={`h-1 w-full ${
          consultation.status === 'Pending'
            ? 'bg-gradient-to-r from-amber-400 to-orange-400'
            : consultation.status === 'Accepted'
            ? 'bg-gradient-to-r from-blue-400 to-indigo-500'
            : consultation.status === 'Completed'
            ? 'bg-gradient-to-r from-emerald-400 to-green-500'
            : 'bg-gradient-to-r from-gray-300 to-gray-400'
        }`}
      />

      <div className="p-5 flex flex-col gap-4 flex-1">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-400 font-medium mb-1">#{consultation.id}</p>
            <h3 className="font-semibold text-gray-800 text-sm leading-tight line-clamp-2 group-hover:text-green-700 transition-colors">
              {consultation.subject}
            </h3>
          </div>
          <StatusBadge status={consultation.status} />
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-gray-500">
            <User2 className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" />
            <span className="truncate">{consultation.userName}</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-500">
            <Leaf className="w-3.5 h-3.5 flex-shrink-0 text-green-400" />
            <span className="truncate">{consultation.plantName}</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-500">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 text-amber-400" />
            <SeverityBadge severity={consultation.severity} />
          </div>
          <div className="flex items-center gap-1.5 text-gray-500">
            <Calendar className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" />
            <span>{timeAgo(consultation.createdAt)}</span>
          </div>
        </div>

        {/* Description preview */}
        {consultation.description && (
          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
            {consultation.description}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-50 mt-auto">
          <span className="text-xs text-gray-400">{formatDate(consultation.createdAt)}</span>
          <ActionButton
            consultation={consultation}
            isAccepting={isAccepting}
            onAccept={onAccept}
            isAdmin={isAdmin}
          />
        </div>
      </div>
    </div>
  );
}

// ─── List Row ─────────────────────────────────────────────────────────────────

function ConsultationRow({
  consultation,
  isAccepting,
  onAccept,
  isAdmin,
}: {
  consultation: Consultation;
  isAccepting: boolean;
  onAccept: (id: number) => void;
  isAdmin: boolean;
}) {
  return (
    <tr className="group hover:bg-green-50/40 transition-colors border-b border-gray-50 last:border-0">
      <td className="px-6 py-4">
        <span className="text-xs font-mono text-gray-400 bg-gray-50 px-2 py-0.5 rounded">
          #{consultation.id}
        </span>
      </td>
      <td className="px-6 py-4">
        <p className="font-medium text-gray-800 text-sm max-w-[220px] truncate group-hover:text-green-700 transition-colors">
          {consultation.subject}
        </p>
        {consultation.description && (
          <p className="text-xs text-gray-400 mt-0.5 max-w-[220px] truncate">
            {consultation.description}
          </p>
        )}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-200 to-emerald-300 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-green-800">
              {consultation.userName?.charAt(0).toUpperCase()}
            </span>
          </div>
          <span className="text-sm text-gray-600">{consultation.userName}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-1.5">
          <Leaf className="w-3.5 h-3.5 text-green-400" />
          <span className="text-sm text-gray-600">{consultation.plantName}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <SeverityBadge severity={consultation.severity} />
      </td>
      <td className="px-6 py-4">
        <StatusBadge status={consultation.status} />
      </td>
      <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
        <div>{formatDate(consultation.createdAt)}</div>
        <div className="text-xs text-gray-400">{timeAgo(consultation.createdAt)}</div>
      </td>
      <td className="px-6 py-4 text-right">
        <ActionButton
          consultation={consultation}
          isAccepting={isAccepting}
          onAccept={onAccept}
          isAdmin={isAdmin}
        />
      </td>
    </tr>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ tab }: { tab: TabFilter }) {
  const msgs: Record<TabFilter, { title: string; desc: string }> = {
    all: { title: 'Chưa có yêu cầu nào', desc: 'Khi người dùng gửi yêu cầu tư vấn, chúng sẽ xuất hiện tại đây.' },
    Pending: { title: 'Không có yêu cầu chờ', desc: 'Hiện tại không có yêu cầu nào đang chờ được nhận.' },
    Accepted: { title: 'Không có yêu cầu đang xử lý', desc: 'Bạn chưa nhận yêu cầu nào để xử lý.' },
    Completed: { title: 'Chưa có tư vấn hoàn thành', desc: 'Các tư vấn đã hoàn thành sẽ xuất hiện tại đây.' },
    Rejected: { title: 'Không có yêu cầu từ chối', desc: 'Chưa có yêu cầu nào bị từ chối.' },
    Cancelled: { title: 'Không có yêu cầu bị hủy', desc: 'Chưa có yêu cầu nào bị hủy.' },
  };

  const { title, desc } = msgs[tab];

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center mb-4 shadow-inner">
        <Inbox className="w-10 h-10 text-green-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-700 mb-1">{title}</h3>
      <p className="text-sm text-gray-400 max-w-xs">{desc}</p>
    </div>
  );
}

// ─── Stats bar ────────────────────────────────────────────────────────────────

function StatsBar({ consultations }: { consultations: Consultation[] }) {
  const pending = consultations.filter((c) => c.status === 'Pending').length;
  const inProgress = consultations.filter((c) => c.status === 'Accepted').length;
  const completed = consultations.filter((c) => c.status === 'Completed').length;

  return (
    <div className="grid grid-cols-3 gap-4">
      {[
        { label: 'Chờ nhận', value: pending, color: 'amber', icon: Clock },
        { label: 'Đang xử lý', value: inProgress, color: 'blue', icon: MessageCircle },
        { label: 'Hoàn thành', value: completed, color: 'emerald', icon: CircleCheck },
      ].map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className={`relative overflow-hidden bg-white rounded-2xl p-5 border border-gray-100 shadow-sm`}
          >
            <div className={`absolute inset-0 bg-gradient-to-br from-${stat.color}-50/60 to-transparent`} />
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                <p className={`text-3xl font-bold text-${stat.color}-600 mt-1`}>{stat.value}</p>
              </div>
              <div className={`p-3 rounded-2xl bg-${stat.color}-100`}>
                <Icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ExpertConsultationsPage() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [search, setSearch] = useState('');
  const [acceptingIds, setAcceptingIds] = useState<Set<number>>(new Set());

  const isAdmin = user?.role === 'admin';

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    try {
      let data: Consultation[];
      if (isAdmin) {
        data = await getAllRequestsUseCase();
      } else {
        data = await getMyExpertRequestsUseCase();
      }
      setConsultations(data);
    } catch {
      toast.error('Không thể tải danh sách tư vấn');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAccept = async (id: number) => {
    setAcceptingIds((prev) => new Set(prev).add(id));
    try {
      await acceptConsultationUseCase(id);
      toast.success('✅ Đã nhận yêu cầu tư vấn thành công!');
      // Optimistically update the status immediately
      setConsultations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: 'Accepted' as const } : c))
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể nhận yêu cầu tư vấn');
    } finally {
      setAcceptingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const filteredConsultations = consultations.filter((c) => {
    const matchesTab = activeTab === 'all' || c.status === activeTab;
    const searchLower = search.toLowerCase();
    const matchesSearch =
      !search ||
      c.subject.toLowerCase().includes(searchLower) ||
      c.userName.toLowerCase().includes(searchLower) ||
      c.plantName.toLowerCase().includes(searchLower);
    return matchesTab && matchesSearch;
  });

  const tabCount = (tab: TabFilter) =>
    tab === 'all' ? consultations.length : consultations.filter((c) => c.status === tab).length;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-72 gap-4">
        <div className="relative">
          <div className="w-14 h-14 rounded-full border-4 border-green-100 border-t-green-500 animate-spin" />
          <Leaf className="w-5 h-5 text-green-400 absolute inset-0 m-auto" />
        </div>
        <p className="text-sm text-gray-400 font-medium">Đang tải danh sách tư vấn...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-green-100 rounded-lg">
              <MessageCircle className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-xs font-semibold text-green-600 uppercase tracking-wide">
              {isAdmin ? 'Quản trị' : 'Chuyên gia'}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAdmin ? 'Danh sách tư vấn' : 'Hàng chờ tư vấn'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {isAdmin
              ? 'Xem tất cả yêu cầu tư vấn'
              : `Chào ${user?.fullName ?? 'chuyên gia'} — quản lý và xử lý các yêu cầu tư vấn`}
          </p>
        </div>
        <button
          onClick={() => fetchData(true)}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-50 shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      {/* ── Stats ── */}
      <StatsBar consultations={consultations} />

      {/* ── Filters Row ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo chủ đề, người dùng, cây..."
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent shadow-sm transition-all"
          />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* View toggle */}
          <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-green-500 text-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-green-500 text-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const count = tabCount(tab.value);
          const isActive = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-150 ${
                isActive
                  ? 'bg-green-500 text-white shadow-md shadow-green-200'
                  : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50 hover:text-gray-700 shadow-sm'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                  isActive ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Content ── */}
      {filteredConsultations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <EmptyState tab={activeTab} />
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid view */
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredConsultations.map((c) => (
            <ConsultationCard
              key={c.id}
              consultation={c}
              isAccepting={acceptingIds.has(c.id)}
              onAccept={handleAccept}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      ) : (
        /* List view */
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-gray-50 to-gray-50/50 border-b border-gray-100">
                  {['ID', 'Chủ đề', 'Người dùng', 'Cây trồng', 'Mức độ', 'Trạng thái', 'Ngày tạo', 'Thao tác'].map(
                    (col) => (
                      <th
                        key={col}
                        className={`px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider ${col === 'Thao tác' ? 'text-right' : ''}`}
                      >
                        {col}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredConsultations.map((c) => (
                  <ConsultationRow
                    key={c.id}
                    consultation={c}
                    isAccepting={acceptingIds.has(c.id)}
                    onAccept={handleAccept}
                    isAdmin={isAdmin}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="px-6 py-3 border-t border-gray-50 bg-gray-50/50 flex items-center justify-between">
            <p className="text-xs text-gray-400">
              Hiển thị <span className="font-semibold text-gray-600">{filteredConsultations.length}</span> /{' '}
              <span className="font-semibold text-gray-600">{consultations.length}</span> yêu cầu
            </p>
            {search && (
              <button
                onClick={() => setSearch('')}
                className="text-xs text-green-600 hover:underline font-medium"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
