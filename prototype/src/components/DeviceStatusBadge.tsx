import type { DeviceStatus } from '../types';

interface DeviceStatusBadgeProps {
  status: DeviceStatus;
  className?: string;
}

const statusConfig = {
  available: {
    label: '利用可能',
    className: 'bg-green-100 text-green-800',
  },
  rented: {
    label: '貸出中',
    className: 'bg-blue-100 text-blue-800',
  },
  maintenance: {
    label: '故障中',
    className: 'bg-red-100 text-red-800',
  },
  unavailable: {
    label: '利用不可',
    className: 'bg-gray-100 text-gray-800',
  },
} as const;

export default function DeviceStatusBadge({ status, className = '' }: DeviceStatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${config.className} ${className}`}>
      {config.label}
    </span>
  );
}