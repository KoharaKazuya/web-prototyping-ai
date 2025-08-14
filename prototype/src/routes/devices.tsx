import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { useDevices } from '../hooks/useDevices';
import { useToastContext } from '../components/Layout';
import DeviceStatusBadge from '../components/DeviceStatusBadge';
import type { DeviceFilters, DeviceSort, DeviceCategory, DeviceStatus, DeviceOS } from '../types';

const categoryLabels: Record<DeviceCategory, string> = {
  smartphone: 'スマートフォン',
  tablet: 'タブレット',
  laptop: 'ノートPC',
  desktop: 'デスクトップPC',
  other: 'その他',
};

const statusLabels: Record<DeviceStatus, string> = {
  available: '利用可能',
  rented: '貸出中',
  maintenance: '故障中',
  unavailable: '利用不可',
};

const osLabels: Record<DeviceOS, string> = {
  ios: 'iOS',
  android: 'Android',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
  other: 'その他',
};

export default function Devices() {
  const { getFilteredDevices, updateDeviceStatus, deleteDevice, loading } = useDevices();
  const toast = useToastContext();

  // 状態管理
  const [filters, setFilters] = useState<DeviceFilters>({
    search: '',
    category: undefined,
    status: undefined,
    os: undefined,
  });
  
  const [sort, setSort] = useState<DeviceSort>({
    field: 'name',
    order: 'asc',
  });
  
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showStatusChange, setShowStatusChange] = useState<{ deviceId: string; currentStatus: DeviceStatus } | null>(null);

  // フィルター済みデータの取得
  const paginatedData = getFilteredDevices(filters, sort, currentPage);

  // 検索フィルターの変更
  const handleSearchChange = (value: string) => {
    setFilters(prev => ({ ...prev, search: value }));
    setCurrentPage(1); // 検索時はページをリセット
  };

  // フィルターの変更
  const handleFilterChange = (key: keyof DeviceFilters, value: string) => {
    setFilters(prev => ({ 
      ...prev, 
      [key]: value === '' ? undefined : value 
    }));
    setCurrentPage(1); // フィルター変更時はページをリセット
  };

  // ソートの変更
  const handleSort = (field: keyof DeviceSort['field']) => {
    setSort(prev => ({
      field,
      order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc',
    }));
  };

  // ステータス変更
  const handleStatusChange = async (deviceId: string, newStatus: DeviceStatus) => {
    try {
      const success = await updateDeviceStatus(deviceId, newStatus);
      if (success) {
        toast.success('ステータスを更新しました');
        setShowStatusChange(null);
      }
    } catch (error) {
      console.error('Status update error:', error);
    }
  };

  // デバイス削除
  const handleDelete = async (deviceId: string) => {
    try {
      const success = await deleteDevice(deviceId);
      if (success) {
        toast.success('デバイスを削除しました');
        setShowDeleteConfirm(null);
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  // ローディング中の表示
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">データを読み込み中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">デバイス管理</h2>
        <Link
          to="/devices/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          新規デバイス登録
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow">
        {/* 検索・フィルターエリア */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
            <h3 className="text-lg font-medium text-gray-900">デバイス一覧</h3>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              {/* 検索ボックス */}
              <input
                type="text"
                placeholder="デバイス名、製造番号で検索..."
                value={filters.search}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-64"
              />
              
              {/* カテゴリフィルター */}
              <select
                value={filters.category || ''}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">すべてのカテゴリ</option>
                {Object.entries(categoryLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              
              {/* ステータスフィルター */}
              <select
                value={filters.status || ''}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">すべてのステータス</option>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              
              {/* OSフィルター */}
              <select
                value={filters.os || ''}
                onChange={(e) => handleFilterChange('os', e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">すべてのOS</option>
                {Object.entries(osLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* テーブル */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center space-x-1">
                    <span>デバイス名</span>
                    <span className="text-gray-400">
                      {sort.field === 'name' ? (sort.order === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('category')}
                >
                  <div className="flex items-center space-x-1">
                    <span>種類</span>
                    <span className="text-gray-400">
                      {sort.field === 'category' ? (sort.order === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  製造番号
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('os')}
                >
                  <div className="flex items-center space-x-1">
                    <span>OS</span>
                    <span className="text-gray-400">
                      {sort.field === 'os' ? (sort.order === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  バージョン
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center space-x-1">
                    <span>ステータス</span>
                    <span className="text-gray-400">
                      {sort.field === 'status' ? (sort.order === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('purchaseDate')}
                >
                  <div className="flex items-center space-x-1">
                    <span>購入日</span>
                    <span className="text-gray-400">
                      {sort.field === 'purchaseDate' ? (sort.order === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedData.data.map((device) => (
                <tr key={device.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{device.name}</div>
                      {device.manufacturer && (
                        <div className="text-sm text-gray-500">{device.manufacturer} {device.model}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {categoryLabels[device.category]}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                    {device.serialNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {osLabels[device.os]}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {device.version || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => setShowStatusChange({ deviceId: device.id, currentStatus: device.status })}
                      className="hover:scale-105 transition-transform"
                    >
                      <DeviceStatusBadge status={device.status} />
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {device.purchaseDate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3">
                    <Link 
                      to={`/devices/${device.id}/edit`} 
                      className="text-blue-600 hover:text-blue-900"
                    >
                      編集
                    </Link>
                    <button 
                      onClick={() => setShowDeleteConfirm(device.id)}
                      className="text-red-600 hover:text-red-900"
                      disabled={device.status === 'rented'}
                    >
                      削除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* データがない場合の表示 */}
        {paginatedData.data.length === 0 && (
          <div className="p-6 text-center text-gray-500">
            {filters.search || filters.category || filters.status || filters.os
              ? '条件に一致するデバイスが見つかりません'
              : 'デバイスが登録されていません'
            }
          </div>
        )}

        {/* ページネーション */}
        {paginatedData.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              {paginatedData.total}件中 {((currentPage - 1) * paginatedData.limit) + 1}-{Math.min(currentPage * paginatedData.limit, paginatedData.total)}件を表示
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                前へ
              </button>
              
              {/* ページ番号 */}
              {Array.from({ length: paginatedData.totalPages }, (_, i) => i + 1)
                .filter(page => Math.abs(page - currentPage) <= 2 || page === 1 || page === paginatedData.totalPages)
                .map((page, index, arr) => (
                  <div key={page} className="flex items-center">
                    {index > 0 && arr[index - 1] !== page - 1 && (
                      <span className="px-2 text-gray-400">...</span>
                    )}
                    <button
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1 text-sm border rounded ${
                        page === currentPage
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  </div>
                ))}
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, paginatedData.totalPages))}
                disabled={currentPage === paginatedData.totalPages}
                className="px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                次へ
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ステータス変更モーダル */}
      {showStatusChange && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-medium text-gray-900 mb-4">ステータス変更</h3>
            <div className="space-y-3">
              {Object.entries(statusLabels).map(([status, label]) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(showStatusChange.deviceId, status as DeviceStatus)}
                  className={`w-full text-left px-4 py-2 rounded-lg border ${
                    status === showStatusChange.currentStatus
                      ? 'bg-blue-50 border-blue-200 text-blue-900'
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <DeviceStatusBadge status={status as DeviceStatus} className="mr-2" />
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowStatusChange(null)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 削除確認モーダル */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-medium text-gray-900 mb-4">デバイス削除確認</h3>
            <p className="text-gray-600 mb-6">
              このデバイスを削除しますか？この操作は取り消せません。
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                キャンセル
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                削除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}