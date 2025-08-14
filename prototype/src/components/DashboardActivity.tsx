import { Link } from 'react-router';

interface ActivityLog {
  id: string;
  operation: string;
  description: string;
  user: {
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  result: 'success' | 'failure' | 'warning';
  metadata?: {
    deviceId?: string;
    userId?: string;
    oldValue?: string;
    newValue?: string;
  };
}

interface DashboardActivityProps {
  activityData: {
    recentLogs: ActivityLog[];
    statistics: {
      total: number;
      byResult: Record<string, number>;
      byOperation: Record<string, number>;
      topUsers: Array<{ userId: string; count: number; userName: string }>;
    };
    anomalies: Array<{
      id: string;
      type: string;
      description: string;
      severity: 'low' | 'medium' | 'high';
    }>;
  } | null;
}

function ActivityItem({ log }: { log: ActivityLog }) {
  const getOperationIcon = (operation: string) => {
    switch (operation) {
      case 'rental_create': return '📦';
      case 'rental_return': return '↩️';
      case 'device_create': return '➕';
      case 'device_update': return '✏️';
      case 'device_delete': return '🗑️';
      case 'user_create': return '👤';
      case 'user_update': return '👥';
      case 'login': return '🔐';
      case 'logout': return '🚪';
      default: return '📋';
    }
  };

  const getOperationColor = (operation: string, result: string) => {
    if (result === 'failure') return 'text-red-600 bg-red-50';
    if (result === 'warning') return 'text-yellow-600 bg-yellow-50';
    
    switch (operation) {
      case 'rental_create': return 'text-blue-600 bg-blue-50';
      case 'rental_return': return 'text-green-600 bg-green-50';
      case 'device_create': return 'text-green-600 bg-green-50';
      case 'device_update': return 'text-orange-600 bg-orange-50';
      case 'device_delete': return 'text-red-600 bg-red-50';
      case 'user_create': return 'text-purple-600 bg-purple-50';
      case 'user_update': return 'text-purple-600 bg-purple-50';
      case 'login': return 'text-indigo-600 bg-indigo-50';
      case 'logout': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getResultIcon = (result: string) => {
    switch (result) {
      case 'success': return '✅';
      case 'failure': return '❌';
      case 'warning': return '⚠️';
      default: return '📝';
    }
  };

  return (
    <div className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
      <div className={`p-2 rounded-lg ${getOperationColor(log.operation, log.result)}`}>
        <span className="text-lg">{getOperationIcon(log.operation)}</span>
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium text-gray-900 truncate">
            {log.description}
          </p>
          <span className="text-xs">{getResultIcon(log.result)}</span>
        </div>
        
        <div className="flex items-center space-x-4 mt-1">
          <p className="text-xs text-gray-500">
            実行者: {log.user.firstName} {log.user.lastName}
          </p>
          <p className="text-xs text-gray-400">
            {new Date(log.createdAt).toLocaleString('ja-JP', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>
        
        {log.metadata && (log.metadata.deviceId || log.metadata.userId) && (
          <div className="flex items-center space-x-2 mt-1">
            {log.metadata.deviceId && (
              <Link
                to={`/devices?search=${log.metadata.deviceId}`}
                className="text-xs text-blue-600 hover:text-blue-500 underline"
              >
                デバイス: {log.metadata.deviceId}
              </Link>
            )}
            {log.metadata.userId && (
              <Link
                to={`/users?search=${log.metadata.userId}`}
                className="text-xs text-green-600 hover:text-green-500 underline"
              >
                ユーザー: {log.metadata.userId}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function DashboardActivity({ activityData }: DashboardActivityProps) {
  if (!activityData) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">最近のアクティビティ</h3>
        </div>
        <div className="p-6 text-center">
          <div className="text-4xl mb-4">📋</div>
          <p className="text-gray-500">アクティビティデータを読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* アクティビティ統計サマリー */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">アクティビティサマリー</h3>
          <p className="text-sm text-gray-600 mt-1">過去7日間のシステム利用状況</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-semibold text-gray-900">{activityData.statistics.total}</p>
              <p className="text-sm text-gray-600">総操作数</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-semibold text-green-600">
                {activityData.statistics.byResult.success || 0}
              </p>
              <p className="text-sm text-gray-600">成功</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-semibold text-yellow-600">
                {activityData.statistics.byResult.warning || 0}
              </p>
              <p className="text-sm text-gray-600">警告</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-semibold text-red-600">
                {activityData.statistics.byResult.failure || 0}
              </p>
              <p className="text-sm text-gray-600">失敗</p>
            </div>
          </div>
          
          {/* 成功率インジケーター */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>成功率</span>
              <span>
                {activityData.statistics.total > 0 
                  ? Math.round(((activityData.statistics.byResult.success || 0) / activityData.statistics.total) * 100)
                  : 100
                }%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${activityData.statistics.total > 0 
                    ? ((activityData.statistics.byResult.success || 0) / activityData.statistics.total) * 100
                    : 100
                  }%`
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 最近のアクティビティ一覧 */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">最近のアクティビティ</h3>
          <Link 
            to="/logs" 
            className="text-sm text-blue-600 hover:text-blue-500 transition-colors"
          >
            すべて表示 →
          </Link>
        </div>
        <div className="divide-y divide-gray-200">
          {activityData.recentLogs && activityData.recentLogs.length > 0 ? (
            activityData.recentLogs.slice(0, 8).map((log) => (
              <ActivityItem key={log.id} log={log} />
            ))
          ) : (
            <div className="p-6 text-center">
              <p className="text-gray-500">まだアクティビティがありません</p>
            </div>
          )}
        </div>
      </div>

      {/* アクティブユーザーランキング */}
      {activityData.statistics.topUsers.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">アクティブユーザーランキング</h3>
            <p className="text-sm text-gray-600 mt-1">今週最も活動したユーザー</p>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {activityData.statistics.topUsers.slice(0, 5).map((user, index) => (
                <div key={user.userId} className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index === 0 ? 'bg-yellow-100 text-yellow-800' :
                    index === 1 ? 'bg-gray-100 text-gray-800' :
                    index === 2 ? 'bg-orange-100 text-orange-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{user.userName}</p>
                    <p className="text-xs text-gray-500">操作数: {user.count}回</p>
                  </div>
                  <Link
                    to={`/users?search=${user.userId}`}
                    className="text-sm text-blue-600 hover:text-blue-500"
                  >
                    詳細
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}