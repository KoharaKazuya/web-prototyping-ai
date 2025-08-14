import { useState } from 'react';
import { useDashboard } from '../hooks/useDashboard';
import { DashboardStats } from '../components/DashboardStats';
import { DashboardCharts } from '../components/DashboardCharts';
import { DashboardAlerts } from '../components/DashboardAlerts';
import { DashboardActivity } from '../components/DashboardActivity';
import { DashboardQuickActions } from '../components/DashboardQuickActions';

export default function Dashboard() {
  const { stats, chartData, activityData, isLoading } = useDashboard();
  const [showCharts, setShowCharts] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">ダッシュボード</h2>
          <div className="text-sm text-gray-500">読み込み中...</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-full"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ヘッダーとコントロール */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">ダッシュボード</h2>
          <p className="text-sm text-gray-600 mt-1">
            最終更新: {new Date().toLocaleString('ja-JP')}
          </p>
        </div>
        
        <div className="mt-4 sm:mt-0 flex items-center space-x-4">
          {/* 部署フィルター */}
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">全部署</option>
            <option value="開発部">開発部</option>
            <option value="営業部">営業部</option>
            <option value="総務部">総務部</option>
          </select>
          
          {/* 表示オプション */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowCharts(!showCharts)}
              className={`text-sm px-3 py-1 rounded-md transition-colors ${
                showCharts 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              📊 グラフ
            </button>
            
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`text-sm px-3 py-1 rounded-md transition-colors ${
                autoRefresh 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              🔄 自動更新
            </button>
            
            <button
              onClick={() => window.location.reload()}
              className="text-sm px-3 py-1 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-md transition-colors"
            >
              ⟳ 更新
            </button>
          </div>
        </div>
      </div>

      {/* 統計カード */}
      <DashboardStats stats={stats} />

      {/* グラフ表示（表示/非表示切り替え可能） */}
      {showCharts && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">データ可視化</h3>
            <p className="text-sm text-gray-600">リアルタイムでの統計表示</p>
          </div>
          <DashboardCharts chartData={chartData} />
        </div>
      )}

      {/* アラート・通知 */}
      <DashboardAlerts alerts={stats.alerts} />

      {/* メインコンテンツエリア */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* アクティビティ（2/3幅） */}
        <div className="lg:col-span-2">
          <DashboardActivity activityData={activityData} />
        </div>
        
        {/* クイックアクション（1/3幅） */}
        <div className="lg:col-span-1">
          <DashboardQuickActions />
        </div>
      </div>
    </div>
  );
}