import { useState, useEffect, useMemo } from 'react';
import { useActivityLog } from '../hooks/useActivityLog';
import { 
  LogFilters, 
  LogSort, 
  LogAction, 
  LogTargetType, 
  LogResult, 
  Department,
  ActivityLog
} from '../types';

// ログアクションの表示名マッピング
const actionLabels: Record<LogAction, string> = {
  create: '作成',
  update: '更新',
  delete: '削除',
  login: 'ログイン',
  logout: 'ログアウト',
  rent: '貸出',
  return: '返却',
  extend: '延長',
  permission: '権限変更',
  setting: '設定変更',
  export: 'エクスポート',
};

// 対象リソースの表示名マッピング
const targetTypeLabels: Record<LogTargetType, string> = {
  device: 'デバイス',
  user: 'ユーザー',
  rental: '貸出',
  system: 'システム',
  permission: '権限',
  setting: '設定',
};

// 部署の表示名マッピング
const departmentLabels: Record<Department, string> = {
  sales: '営業',
  development: '開発',
  marketing: 'マーケティング',
  hr: '人事',
  general_affairs: '総務',
  finance: '経理',
  other: 'その他',
};

// 結果のスタイルマッピング
const getResultStyle = (result: LogResult) => {
  switch (result) {
    case 'success':
      return 'bg-green-100 text-green-800';
    case 'failure':
      return 'bg-red-100 text-red-800';
    case 'warning':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// 操作アイコンのマッピング
const getActionIcon = (action: LogAction, result: LogResult) => {
  const baseClasses = "w-8 h-8 rounded-full flex items-center justify-center text-sm";
  
  if (result === 'failure') {
    return <div className={`${baseClasses} bg-red-100 text-red-600`}>❌</div>;
  }
  
  switch (action) {
    case 'create':
      return <div className={`${baseClasses} bg-green-100 text-green-600`}>➕</div>;
    case 'update':
      return <div className={`${baseClasses} bg-blue-100 text-blue-600`}>✏️</div>;
    case 'delete':
      return <div className={`${baseClasses} bg-red-100 text-red-600`}>🗑️</div>;
    case 'login':
      return <div className={`${baseClasses} bg-purple-100 text-purple-600`}>🔑</div>;
    case 'logout':
      return <div className={`${baseClasses} bg-gray-100 text-gray-600`}>🚪</div>;
    case 'rent':
      return <div className={`${baseClasses} bg-orange-100 text-orange-600`}>📱</div>;
    case 'return':
      return <div className={`${baseClasses} bg-green-100 text-green-600`}>↩️</div>;
    case 'extend':
      return <div className={`${baseClasses} bg-yellow-100 text-yellow-600`}>⏰</div>;
    case 'export':
      return <div className={`${baseClasses} bg-indigo-100 text-indigo-600`}>📥</div>;
    default:
      return <div className={`${baseClasses} bg-gray-100 text-gray-600`}>📋</div>;
  }
};

export default function Logs() {
  const { logs, loading, error, filterLogs, exportLogs, getDashboardData } = useActivityLog();
  
  // フィルター状態
  const [filters, setFilters] = useState<LogFilters>({});
  const [sortConfig, setSortConfig] = useState<LogSort>({
    field: 'createdAt',
    order: 'desc'
  });
  
  // ページネーション状態
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);
  
  // カスタム期間の状態
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  
  // ユーザーリストの取得（フィルター用）
  const [users, setUsers] = useState<any[]>([]);
  
  useEffect(() => {
    try {
      const storedUsers = localStorage.getItem('users');
      if (storedUsers) {
        setUsers(JSON.parse(storedUsers));
      }
    } catch (error) {
      console.error('ユーザーデータの取得に失敗しました:', error);
    }
  }, []);

  // フィルターされたログの取得
  const filteredLogs = useMemo(() => {
    return filterLogs(filters, sortConfig);
  }, [filters, sortConfig, filterLogs]);

  // ページネーション処理
  const paginatedLogs = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredLogs.slice(startIndex, endIndex);
  }, [filteredLogs, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);

  // フィルター更新関数
  const updateFilter = (key: keyof LogFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1); // フィルター変更時は1ページ目に戻る
  };

  // 期間フィルターの更新
  const updateDateRange = (range: string) => {
    const now = new Date();
    let dateRange: { start: string; end: string } | undefined;

    switch (range) {
      case 'today':
        dateRange = {
          start: now.toISOString().split('T')[0],
          end: now.toISOString().split('T')[0]
        };
        break;
      case '3days':
        const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
        dateRange = {
          start: threeDaysAgo.toISOString().split('T')[0],
          end: now.toISOString().split('T')[0]
        };
        break;
      case '1week':
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateRange = {
          start: oneWeekAgo.toISOString().split('T')[0],
          end: now.toISOString().split('T')[0]
        };
        break;
      case '1month':
        const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        dateRange = {
          start: oneMonthAgo.toISOString().split('T')[0],
          end: now.toISOString().split('T')[0]
        };
        break;
      case 'custom':
        setShowCustomDate(true);
        return;
      default:
        dateRange = undefined;
    }

    setShowCustomDate(false);
    updateFilter('dateRange', dateRange);
  };

  // カスタム期間の適用
  const applyCustomDateRange = () => {
    if (customStartDate && customEndDate) {
      updateFilter('dateRange', {
        start: customStartDate,
        end: customEndDate
      });
      setShowCustomDate(false);
    }
  };

  // ソート処理
  const handleSort = (field: keyof ActivityLog) => {
    setSortConfig(prev => ({
      field,
      order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc'
    }));
  };

  // CSVエクスポート
  const handleExport = () => {
    exportLogs({
      filters,
      format: 'csv',
      includeMetadata: true,
      includeChanges: true,
      maskSensitiveData: true
    });
  };

  // フィルターのクリア
  const clearFilters = () => {
    setFilters({});
    setCurrentPage(1);
    setShowCustomDate(false);
    setCustomStartDate('');
    setCustomEndDate('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">ログデータを読み込み中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-red-800 mb-2">エラーが発生しました</h2>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">操作ログ</h2>
        <div className="flex space-x-3">
          <button
            onClick={clearFilters}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            フィルターをクリア
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            CSVエクスポート
          </button>
        </div>
      </div>

      {/* フィルター・検索パネル */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* フリーテキスト検索 */}
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              検索
            </label>
            <input
              type="text"
              placeholder="ユーザー名、操作内容で検索..."
              value={filters.search || ''}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* ユーザーフィルター */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              操作者
            </label>
            <select
              value={filters.userId || ''}
              onChange={(e) => updateFilter('userId', e.target.value || undefined)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">すべて</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </option>
              ))}
            </select>
          </div>

          {/* 部署フィルター */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              部署
            </label>
            <select
              value={filters.department || ''}
              onChange={(e) => updateFilter('department', e.target.value || undefined)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">すべて</option>
              {Object.entries(departmentLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* 操作種別フィルター */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              操作種別
            </label>
            <select
              value={filters.action || ''}
              onChange={(e) => updateFilter('action', e.target.value || undefined)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">すべて</option>
              {Object.entries(actionLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* 対象リソースフィルター */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              対象リソース
            </label>
            <select
              value={filters.targetType || ''}
              onChange={(e) => updateFilter('targetType', e.target.value || undefined)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">すべて</option>
              {Object.entries(targetTypeLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {/* 結果フィルター */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              結果
            </label>
            <select
              value={filters.result || ''}
              onChange={(e) => updateFilter('result', e.target.value || undefined)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">すべて</option>
              <option value="success">成功</option>
              <option value="failure">失敗</option>
              <option value="warning">警告</option>
            </select>
          </div>

          {/* 期間フィルター */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              期間
            </label>
            <select
              onChange={(e) => updateDateRange(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">すべて</option>
              <option value="today">今日</option>
              <option value="3days">過去3日</option>
              <option value="1week">過去1週間</option>
              <option value="1month">過去1ヶ月</option>
              <option value="custom">カスタム期間</option>
            </select>
          </div>

          {/* IPアドレスフィルター */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              IPアドレス
            </label>
            <input
              type="text"
              placeholder="192.168.1.100"
              value={filters.ipAddress || ''}
              onChange={(e) => updateFilter('ipAddress', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* カスタム期間選択 */}
        {showCustomDate && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                開始日
              </label>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                終了日
              </label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={applyCustomDateRange}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                適用
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ログテーブル */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">システム操作履歴</h3>
            <div className="text-sm text-gray-500">
              全 {filteredLogs.length} 件中 {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, filteredLogs.length)} 件を表示
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('createdAt')}
                >
                  <div className="flex items-center space-x-1">
                    <span>タイムスタンプ</span>
                    {sortConfig.field === 'createdAt' && (
                      <span>{sortConfig.order === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('user')}
                >
                  <div className="flex items-center space-x-1">
                    <span>操作者</span>
                    {sortConfig.field === 'user' && (
                      <span>{sortConfig.order === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('action')}
                >
                  <div className="flex items-center space-x-1">
                    <span>操作種別</span>
                    {sortConfig.field === 'action' && (
                      <span>{sortConfig.order === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('targetType')}
                >
                  <div className="flex items-center space-x-1">
                    <span>対象リソース</span>
                    {sortConfig.field === 'targetType' && (
                      <span>{sortConfig.order === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作詳細
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  IPアドレス
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('result')}
                >
                  <div className="flex items-center space-x-1">
                    <span>結果</span>
                    {sortConfig.field === 'result' && (
                      <span>{sortConfig.order === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  詳細
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(log.createdAt).toLocaleString('ja-JP')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getActionIcon(log.action, log.result)}
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">
                          {log.user.firstName} {log.user.lastName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {departmentLabels[log.user.department]}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {actionLabels[log.action]}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {targetTypeLabels[log.targetType]}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                    {log.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {log.ipAddress || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getResultStyle(log.result)}`}>
                      {log.result === 'success' ? '成功' : log.result === 'failure' ? '失敗' : '警告'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {log.changes && log.changes.length > 0 && (
                      <button 
                        className="text-blue-600 hover:text-blue-900"
                        title={log.changes.map(c => `${c.field}: ${c.oldValue} → ${c.newValue}`).join('\n')}
                      >
                        変更詳細
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ページネーション */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                全 {filteredLogs.length} 件中 {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, filteredLogs.length)} 件を表示
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:text-gray-400 disabled:bg-gray-100 enabled:text-gray-700 enabled:hover:bg-gray-50"
                >
                  前へ
                </button>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1 border border-gray-300 rounded text-sm ${
                        currentPage === page
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:text-gray-400 disabled:bg-gray-100 enabled:text-gray-700 enabled:hover:bg-gray-50"
                >
                  次へ
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ログが空の場合 */}
      {filteredLogs.length === 0 && (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">ログが見つかりません</h3>
          <p className="text-gray-500">
            {Object.keys(filters).length > 0 
              ? 'フィルター条件に一致するログがありません。フィルターを調整してください。'
              : 'まだ操作ログが記録されていません。'
            }
          </p>
        </div>
      )}
    </div>
  );
}