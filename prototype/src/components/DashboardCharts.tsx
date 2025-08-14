import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  ResponsiveContainer,
} from 'recharts';
import type { ChartData } from '../hooks/useDashboard';

interface DashboardChartsProps {
  chartData: ChartData;
}

export function DashboardCharts({ chartData }: DashboardChartsProps) {
  return (
    <div className="space-y-6">
      {/* 最初の行：デバイス状況円グラフと月別推移 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* デバイス状況円グラフ */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">デバイス状況</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData.deviceStatusChart}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.deviceStatusChart.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 月別貸出推移 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">月別貸出推移</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.monthlyTrendsChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="rentals"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  name="貸出"
                />
                <Line
                  type="monotone"
                  dataKey="returns"
                  stroke="#10B981"
                  strokeWidth={2}
                  name="返却"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 二番目の行：デバイス種別と部署別 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* デバイス種別別貸出数 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">デバイス種別別貸出数</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.deviceTypeChart} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="type" type="category" width={80} />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 部署別貸出数 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">部署別貸出数</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.departmentChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 三番目の行：時間別貸出パターン（ヒートマップ風） */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">時間別貸出パターン</h3>
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            <div className="grid grid-cols-25 gap-1 text-xs">
              {/* ヘッダー（時間） */}
              <div className="font-medium text-gray-500 text-center py-1"></div>
              {Array.from({ length: 24 }, (_, hour) => (
                <div key={hour} className="font-medium text-gray-500 text-center py-1">
                  {hour}
                </div>
              ))}
              
              {/* データ行（曜日別） */}
              {['月', '火', '水', '木', '金', '土', '日'].map(day => (
                <div key={day} className="contents">
                  <div className="font-medium text-gray-700 text-center py-1 pr-2">
                    {day}
                  </div>
                  {Array.from({ length: 24 }, (_, hour) => {
                    const dataPoint = chartData.timeHeatmapChart.find(
                      item => item.day === day && item.hour === hour
                    );
                    const count = dataPoint?.count || 0;
                    const intensity = Math.min(count / 15, 1); // 最大値15で正規化
                    
                    return (
                      <div
                        key={`${day}-${hour}`}
                        className="w-6 h-6 rounded-sm flex items-center justify-center text-xs font-medium"
                        style={{
                          backgroundColor: `rgba(59, 130, 246, ${intensity})`,
                          color: intensity > 0.5 ? 'white' : 'black',
                        }}
                        title={`${day}曜日 ${hour}時: ${count}件`}
                      >
                        {count > 0 ? count : ''}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
          <span>貸出件数が多い時間帯ほど濃い色で表示されます</span>
          <div className="flex items-center space-x-2">
            <span>少ない</span>
            <div className="flex space-x-1">
              {[0.2, 0.4, 0.6, 0.8, 1.0].map(intensity => (
                <div
                  key={intensity}
                  className="w-4 h-4 rounded-sm"
                  style={{ backgroundColor: `rgba(59, 130, 246, ${intensity})` }}
                />
              ))}
            </div>
            <span>多い</span>
          </div>
        </div>
      </div>
    </div>
  );
}