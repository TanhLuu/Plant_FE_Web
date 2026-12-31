import { ConsultationStatus } from '@/features/consultation/data/models/consultation.model';

const STATUS_COLORS: Record<ConsultationStatus, string> = {
  Pending: 'bg-yellow-100 text-yellow-800',
  Accepted: 'bg-blue-100 text-blue-800',
  Completed: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
  Cancelled: 'bg-gray-100 text-gray-800',
};

const STATUS_LABELS: Record<ConsultationStatus, string> = {
  Pending: 'Đang chờ',
  Accepted: 'Đã nhận',
  Completed: 'Hoàn thành',
  Rejected: 'Từ chối',
  Cancelled: 'Đã hủy',
};

interface StatusBadgeProps {
  status: ConsultationStatus;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[status]} ${className}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

const SEVERITY_COLORS: Record<string, string> = {
  Mild: 'bg-green-100 text-green-800',
  Moderate: 'bg-yellow-100 text-yellow-800',
  Severe: 'bg-red-100 text-red-800',
};

const SEVERITY_LABELS: Record<string, string> = {
  Mild: 'Nhẹ',
  Moderate: 'Trung bình',
  Severe: 'Nặng',
};

interface SeverityBadgeProps {
  severity: string;
  className?: string;
}

export function SeverityBadge({ severity, className = '' }: SeverityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${SEVERITY_COLORS[severity] || 'bg-gray-100 text-gray-800'} ${className}`}
    >
      {SEVERITY_LABELS[severity] || severity}
    </span>
  );
}
