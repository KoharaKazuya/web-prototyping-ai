import type { UserStatus } from '../types';

interface UserStatusBadgeProps {
  status: UserStatus;
}

export const UserStatusBadge: React.FC<UserStatusBadgeProps> = ({ status }) => {
  const getStatusConfig = (status: UserStatus) => {
    switch (status) {
      case 'active':
        return {
          label: 'アクティブ',
          className: 'bg-green-100 text-green-800',
        };
      case 'inactive':
        return {
          label: '非アクティブ',
          className: 'bg-orange-100 text-orange-800',
        };
      case 'retired':
        return {
          label: '退職済み',
          className: 'bg-gray-100 text-gray-800',
        };
      default:
        return {
          label: status,
          className: 'bg-gray-100 text-gray-800',
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${config.className}`}>
      {config.label}
    </span>
  );
};

export default UserStatusBadge;