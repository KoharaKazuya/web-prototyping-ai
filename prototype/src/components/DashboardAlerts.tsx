import { Link } from 'react-router';
import type { DashboardStats } from '../hooks/useDashboard';

interface DashboardAlertsProps {
  alerts: DashboardStats['alerts'];
}

export function DashboardAlerts({ alerts }: DashboardAlertsProps) {
  const hasAlerts = alerts.overdue.length > 0 || alerts.brokenDevices.length > 0 || alerts.lowStock.length > 0;

  if (!hasAlerts) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">アラート・通知</h3>
        </div>
        <div className="p-6 text-center">
          <div className="text-6xl mb-4">✅</div>
          <p className="text-gray-600 font-medium">現在アラートはありません</p>
          <p className="text-sm text-gray-500 mt-1">
            すべてのシステムが正常に動作しています
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">アラート・通知</h3>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          {alerts.overdue.length + alerts.brokenDevices.length + alerts.lowStock.length} 件
        </span>
      </div>
      <div className="p-6 space-y-4">
        {/* 延滞アラート */}
        {alerts.overdue.length > 0 && (
          <div className="border border-red-200 rounded-lg p-4 bg-red-50">
            <div className="flex items-center mb-3">
              <span className="text-red-500 text-xl mr-2">⏰</span>
              <h4 className="font-medium text-red-800">
                返却期限を過ぎた貸出 ({alerts.overdue.length}件)
              </h4>
            </div>
            <div className="space-y-2">
              {alerts.overdue.slice(0, 3).map(rental => (
                <div key={rental.id} className="flex items-center justify-between text-sm">
                  <span className="text-red-700">
                    デバイスID: {rental.deviceId} (返却期限: {
                      new Date(rental.expectedReturnDate).toLocaleDateString('ja-JP')
                    })
                  </span>
                  <Link
                    to={`/rentals?id=${rental.id}`}
                    className="text-red-600 hover:text-red-500 underline"
                  >
                    詳細
                  </Link>
                </div>
              ))}
              {alerts.overdue.length > 3 && (
                <div className="text-sm text-red-600">
                  他 {alerts.overdue.length - 3} 件...
                  <Link to="/rentals?status=overdue" className="ml-1 underline">
                    すべて表示
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 故障デバイスアラート */}
        {alerts.brokenDevices.length > 0 && (
          <div className="border border-orange-200 rounded-lg p-4 bg-orange-50">
            <div className="flex items-center mb-3">
              <span className="text-orange-500 text-xl mr-2">🔧</span>
              <h4 className="font-medium text-orange-800">
                メンテナンス中のデバイス ({alerts.brokenDevices.length}台)
              </h4>
            </div>
            <div className="space-y-2">
              {alerts.brokenDevices.slice(0, 3).map(device => (
                <div key={device.id} className="flex items-center justify-between text-sm">
                  <span className="text-orange-700">
                    {device.name} ({device.type || device.category}) - {device.model}
                  </span>
                  <Link
                    to={`/devices/${device.id}/edit`}
                    className="text-orange-600 hover:text-orange-500 underline"
                  >
                    編集
                  </Link>
                </div>
              ))}
              {alerts.brokenDevices.length > 3 && (
                <div className="text-sm text-orange-600">
                  他 {alerts.brokenDevices.length - 3} 台...
                  <Link to="/devices?status=maintenance" className="ml-1 underline">
                    すべて表示
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 在庫不足アラート */}
        {alerts.lowStock.length > 0 && (
          <div className="border border-yellow-200 rounded-lg p-4 bg-yellow-50">
            <div className="flex items-center mb-3">
              <span className="text-yellow-500 text-xl mr-2">📦</span>
              <h4 className="font-medium text-yellow-800">
                在庫不足警告 ({alerts.lowStock.length}種類)
              </h4>
            </div>
            <div className="space-y-2">
              {alerts.lowStock.map(stock => (
                <div key={stock.type} className="flex items-center justify-between text-sm">
                  <span className="text-yellow-700">
                    {stock.type}: 残り{stock.count}台 (閾値: {stock.threshold}台)
                  </span>
                  <Link
                    to="/device-new"
                    className="text-yellow-600 hover:text-yellow-500 underline"
                  >
                    追加
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* システムメンテナンス予定（モック） */}
        <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
          <div className="flex items-center mb-3">
            <span className="text-blue-500 text-xl mr-2">🔄</span>
            <h4 className="font-medium text-blue-800">システムメンテナンス予定</h4>
          </div>
          <div className="text-sm text-blue-700">
            <p>次回メンテナンス: 2025年8月20日 2:00-4:00</p>
            <p className="text-xs text-blue-600 mt-1">
              メンテナンス中はシステムが一時的に利用できません
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}