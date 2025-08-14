import { useState, useEffect } from 'react';
import { useDevices } from '../hooks/useDevices';
import { useUsers } from '../hooks/useUsers';
import { useRentals } from '../hooks/useRentals';
import { useActivityLog } from '../hooks/useActivityLog';
import { Link } from 'react-router';

export default function Dashboard() {
  const { devices } = useDevices();
  const { users } = useUsers();
  const { rentals } = useRentals();
  const { getDashboardData } = useActivityLog();
  
  const [dashboardData, setDashboardData] = useState<any>(null);

  // デバイス統計の計算
  const deviceStats = {
    total: devices.length,
    available: devices.filter(d => d.status === 'available').length,
    rented: devices.filter(d => d.status === 'rented').length,
    maintenance: devices.filter(d => d.status === 'maintenance').length,
    unavailable: devices.filter(d => d.status === 'unavailable').length,
  };

  // ユーザー統計の計算
  const userStats = {
    total: users.length,
    active: users.filter(u => u.status === 'active').length,
  };

  // 貸出統計の計算
  const rentalStats = {
    total: rentals.length,
    active: rentals.filter(r => r.status === 'active').length,
    overdue: rentals.filter(r => r.status === 'overdue').length,
  };

  // ログダッシュボードデータの取得
  useEffect(() => {
    try {
      const data = getDashboardData();
      setDashboardData(data);
    } catch (error) {
      console.error('ダッシュボードデータの取得に失敗しました:', error);
    }
  }, [getDashboardData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">ダッシュボード</h2>
        <div className="text-sm text-gray-500">
          最終更新: {new Date().toLocaleString('ja-JP')}
        </div>
      </div>
      
      {/* 基本統計カード */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-50 rounded-lg">
              <span className="text-2xl">💻</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">総デバイス数</p>
              <p className="text-2xl font-semibold text-gray-900">{deviceStats.total}</p>
              <p className="text-xs text-gray-500">
                利用可能: {deviceStats.available} | 貸出中: {deviceStats.rented}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-50 rounded-lg">
              <span className="text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">利用可能</p>
              <p className="text-2xl font-semibold text-gray-900">{deviceStats.available}</p>
              <p className="text-xs text-gray-500">
                全体の {Math.round((deviceStats.available / deviceStats.total) * 100)}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-50 rounded-lg">
              <span className="text-2xl">📦</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">貸出中</p>
              <p className="text-2xl font-semibold text-gray-900">{deviceStats.rented}</p>
              <p className="text-xs text-gray-500">
                アクティブ貸出: {rentalStats.active}件
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-50 rounded-lg">
              <span className="text-2xl">⚠️</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">要注意</p>
              <p className="text-2xl font-semibold text-gray-900">
                {deviceStats.maintenance + deviceStats.unavailable + rentalStats.overdue}
              </p>
              <p className="text-xs text-gray-500">
                メンテナンス: {deviceStats.maintenance} | 延滞: {rentalStats.overdue}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ログアクティビティカード */}
      {dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-50 rounded-lg">
                <span className="text-2xl">📋</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">今週の操作</p>
                <p className="text-2xl font-semibold text-gray-900">{dashboardData.statistics.total}</p>
                <p className="text-xs text-gray-500">
                  成功: {dashboardData.statistics.byResult.success || 0} | 
                  失敗: {dashboardData.statistics.byResult.failure || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <span className="text-2xl">👥</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">アクティブユーザー</p>
                <p className="text-2xl font-semibold text-gray-900">{userStats.active}</p>
                <p className="text-xs text-gray-500">
                  今週活動: {dashboardData.statistics.topUsers.length}人
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-50 rounded-lg">
                <span className="text-2xl">📈</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">成功率</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {dashboardData.statistics.total > 0 
                    ? Math.round(((dashboardData.statistics.byResult.success || 0) / dashboardData.statistics.total) * 100)
                    : 100
                  }%
                </p>
                <p className="text-xs text-gray-500">
                  週間平均
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className={`p-2 rounded-lg ${
                dashboardData.anomalies.length > 0 ? 'bg-red-50' : 'bg-gray-50'
              }`}>
                <span className="text-2xl">{dashboardData.anomalies.length > 0 ? '🚨' : '🔒'}</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">セキュリティ</p>
                <p className={`text-2xl font-semibold ${
                  dashboardData.anomalies.length > 0 ? 'text-red-600' : 'text-green-600'
                }`}>
                  {dashboardData.anomalies.length}
                </p>
                <p className="text-xs text-gray-500">
                  {dashboardData.anomalies.length > 0 ? '異常検出' : '正常'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 最近のアクティビティと異常検出 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 最近のアクティビティ */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">最近のアクティビティ</h3>
            <Link 
              to="/logs" 
              className="text-sm text-blue-600 hover:text-blue-500"
            >
              すべて表示
            </Link>
          </div>
          <div className="p-6">
            {dashboardData?.recentLogs?.length > 0 ? (
              <div className="space-y-4">
                {dashboardData.recentLogs.slice(0, 5).map((log: any) => (
                  <div key={log.id} className="flex items-start space-x-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      log.result === 'success' ? 'bg-green-400' : 
                      log.result === 'failure' ? 'bg-red-400' : 'bg-yellow-400'
                    }`}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {log.description}
                      </p>
                      <p className="text-xs text-gray-500">
                        {log.user.firstName} {log.user.lastName} • {
                          new Date(log.createdAt).toLocaleString('ja-JP', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        }
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                まだアクティビティがありません
              </p>
            )}
          </div>
        </div>

        {/* 異常検出とシステム状態 */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">システム状態</h3>
          </div>
          <div className="p-6">
            {/* 異常検出 */}
            {dashboardData?.anomalies?.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <span className="text-red-500">⚠️</span>
                  <h4 className="font-medium text-red-800">異常が検出されました</h4>
                </div>
                {dashboardData.anomalies.slice(0, 3).map((anomaly: any) => (
                  <div key={anomaly.id} className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-red-800">
                      {anomaly.type === 'consecutive_failures' ? '連続失敗' :
                       anomaly.type === 'bulk_operations' ? '大量操作' :
                       anomaly.type === 'unusual_time' ? '異常時間帯' : '異常な活動'}
                    </p>
                    <p className="text-xs text-red-600 mt-1">
                      {anomaly.description}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <span className="text-4xl">✅</span>
                <p className="text-sm text-gray-600 mt-2">
                  システムは正常に動作しています
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  異常は検出されていません
                </p>
              </div>
            )}

            {/* システム統計 */}
            {dashboardData && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-700 mb-3">週間統計</h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-lg font-semibold text-green-600">
                      {dashboardData.statistics.byResult.success || 0}
                    </p>
                    <p className="text-xs text-gray-500">成功</p>
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-yellow-600">
                      {dashboardData.statistics.byResult.warning || 0}
                    </p>
                    <p className="text-xs text-gray-500">警告</p>
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-red-600">
                      {dashboardData.statistics.byResult.failure || 0}
                    </p>
                    <p className="text-xs text-gray-500">失敗</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}