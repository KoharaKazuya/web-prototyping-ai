import type { DashboardStats } from '../hooks/useDashboard';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
  color: 'blue' | 'green' | 'orange' | 'red' | 'purple' | 'indigo';
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

interface DashboardStatsProps {
  stats: DashboardStats;
}

function StatCard({ title, value, subtitle, icon, color, trend }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <span className="text-2xl">{icon}</span>
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          )}
          {trend && (
            <div className="flex items-center mt-1">
              <span
                className={`text-xs font-medium ${
                  trend.isPositive ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {trend.isPositive ? '↗' : '↘'} {Math.abs(trend.value)}%
              </span>
              <span className="text-xs text-gray-500 ml-1">前月比</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="space-y-6">
      {/* 基本統計カード - 第1行 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="総デバイス数"
          value={stats.devices.total}
          subtitle={`利用可能: ${stats.devices.available} | 貸出中: ${stats.devices.rented}`}
          icon="💻"
          color="blue"
          trend={{ value: 5.2, isPositive: true }}
        />
        
        <StatCard
          title="利用可能"
          value={stats.devices.available}
          subtitle={`全体の ${Math.round((stats.devices.available / stats.devices.total) * 100)}%`}
          icon="✅"
          color="green"
        />
        
        <StatCard
          title="貸出中"
          value={stats.devices.rented}
          subtitle={`稼働率: ${stats.devices.utilizationRate}%`}
          icon="📦"
          color="orange"
          trend={{ value: 8.1, isPositive: true }}
        />
        
        <StatCard
          title="要注意"
          value={stats.devices.maintenance + stats.devices.unavailable + stats.rentals.overdue}
          subtitle={`メンテナンス: ${stats.devices.maintenance} | 延滞: ${stats.rentals.overdue}`}
          icon="⚠️"
          color="red"
        />
      </div>

      {/* ユーザー・部署統計 - 第2行 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="総ユーザー数"
          value={stats.users.total}
          subtitle={`アクティブ: ${stats.users.active}名`}
          icon="👥"
          color="indigo"
          trend={{ value: 2.3, isPositive: true }}
        />
        
        <StatCard
          title="アクティブユーザー"
          value={stats.users.active}
          subtitle={`利用率: ${Math.round((stats.users.active / stats.users.total) * 100)}%`}
          icon="🟢"
          color="green"
        />
        
        <StatCard
          title="部署数"
          value={stats.users.departmentCount}
          subtitle="登録済み部署"
          icon="🏢"
          color="purple"
        />
        
        <StatCard
          title="今月の貸出"
          value={stats.rentals.thisMonth}
          subtitle={`返却: ${stats.rentals.returnedThisMonth}件`}
          icon="📈"
          color="blue"
          trend={{ value: 12.5, isPositive: true }}
        />
      </div>

      {/* 詳細統計 - 第3行 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="総貸出件数"
          value={stats.rentals.total}
          subtitle={`完了: ${stats.rentals.returned}件`}
          icon="📊"
          color="blue"
        />
        
        <StatCard
          title="アクティブ貸出"
          value={stats.rentals.active}
          subtitle="現在貸出中"
          icon="🔄"
          color="orange"
        />
        
        <StatCard
          title="延滞件数"
          value={stats.rentals.overdue}
          subtitle="要返却処理"
          icon="⏰"
          color="red"
        />
        
        <StatCard
          title="稼働率"
          value={`${stats.devices.utilizationRate}%`}
          subtitle="デバイス利用効率"
          icon="📊"
          color="green"
          trend={{ 
            value: stats.devices.utilizationRate - 65, // 目標値65%との差分
            isPositive: stats.devices.utilizationRate > 65 
          }}
        />
      </div>
    </div>
  );
}