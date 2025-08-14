import React, { useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router';
import { useRentals } from '../hooks/useRentals';
import type { RentalFilters, RentalSort, RentalStatus, Department } from '../types';

const Rentals: React.FC = () => {
  const {
    loading,
    error,
    getFilteredRentals,
    getActiveRentals,
    returnRental,
    getRentalStats,
    calculateDaysRemaining,
    formatDate
  } = useRentals();

  const [filters, setFilters] = useState<RentalFilters>({
    search: '',
    status: undefined,
    department: undefined,
    deviceName: '',
    employeeName: '',
  });

  const [sort, setSort] = useState<RentalSort>({
    field: 'startDate',
    order: 'desc'
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [showReturnDialog, setShowReturnDialog] = useState<string | null>(null);

  // 統計情報を取得
  const stats = useMemo(() => getRentalStats(), [getRentalStats]);

  // フィルターされた貸出データを取得
  const filteredData = useMemo(() => {
    const activeFilters = { ...filters, status: undefined }; // アクティブな貸出のみ表示
    const allData = getFilteredRentals(activeFilters, sort, currentPage);
    // アクティブ（貸出中・延滞中）のものだけフィルター
    const activeRentals = allData.data.filter(rental => 
      rental.status === 'active' || rental.status === 'overdue'
    );
    return {
      ...allData,
      data: activeRentals,
      total: activeRentals.length
    };
  }, [filters, sort, currentPage, getFilteredRentals]);

  // 残り日数に応じた色分けクラス
  const getDaysRemainingColor = (daysRemaining: number): string => {
    if (daysRemaining < 0) return 'text-red-600 font-bold';
    if (daysRemaining <= 3) return 'text-yellow-600 font-semibold';
    return 'text-green-600';
  };

  // ステータス表示
  const getStatusDisplay = (status: RentalStatus, expectedReturnDate: string) => {
    const daysRemaining = calculateDaysRemaining(expectedReturnDate);
    
    if (status === 'overdue') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          延滞中
        </span>
      );
    }
    
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        貸出中
      </span>
    );
  };

  // 残り日数表示
  const getDaysRemainingDisplay = (expectedReturnDate: string): string => {
    const daysRemaining = calculateDaysRemaining(expectedReturnDate);
    if (daysRemaining < 0) {
      return `${Math.abs(daysRemaining)}日経過`;
    } else if (daysRemaining === 0) {
      return '期限日';
    } else {
      return `残り${daysRemaining}日`;
    }
  };

  // ソート変更
  const handleSort = (field: keyof any) => {
    setSort(prev => ({
      field: field as keyof any,
      order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc'
    }));
    setCurrentPage(1);
  };

  // フィルター変更
  const handleFilterChange = (key: keyof RentalFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: key === 'department' ? value || undefined : value
    }));
    setCurrentPage(1);
  };

  // 返却処理
  const handleReturn = useCallback(async (rentalId: string) => {
    const success = await returnRental(rentalId);
    if (success) {
      setShowReturnDialog(null);
      // TODO: 成功通知を表示
    }
  }, [returnRental]);

  // 返却確認ダイアログ
  const ReturnDialog: React.FC<{ rentalId: string; onClose: () => void }> = ({ rentalId, onClose }) => {
    const rental = filteredData.data.find(r => r.id === rentalId);
    if (!rental) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md">
          <h3 className="text-lg font-semibold mb-4">返却確認</h3>
          <p className="text-gray-600 mb-4">
            以下の貸出を返却しますか？
          </p>
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <p><strong>デバイス:</strong> {rental.device.name}</p>
            <p><strong>社員:</strong> {rental.user.lastName} {rental.user.firstName}</p>
            <p><strong>貸出期間:</strong> {formatDate(rental.startDate)} ～ {formatDate(rental.expectedReturnDate)}</p>
          </div>
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              キャンセル
            </button>
            <button
              onClick={() => handleReturn(rentalId)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              返却する
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">貸出データを読み込み中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="text-red-800">{error}</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">貸出管理</h1>
        <div className="flex space-x-3">
          <Link
            to="/rentals/history"
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            貸出履歴
          </Link>
          <Link
            to="/rentals/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 inline-flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            新規貸出
          </Link>
        </div>
      </div>

      {/* 概要統計 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-50 rounded-lg">
              <span className="text-2xl">📦</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">現在の貸出中</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.active}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-50 rounded-lg">
              <span className="text-2xl">🚨</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">返却期限超過</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.overdue}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-50 rounded-lg">
              <span className="text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">返却済み</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.returned}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 検索・フィルター */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              検索（ID・デバイス名・社員名）
            </label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="検索..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              デバイス名
            </label>
            <input
              type="text"
              value={filters.deviceName}
              onChange={(e) => handleFilterChange('deviceName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="デバイス名..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              社員名
            </label>
            <input
              type="text"
              value={filters.employeeName}
              onChange={(e) => handleFilterChange('employeeName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="社員名..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              部署
            </label>
            <select
              value={filters.department || ''}
              onChange={(e) => handleFilterChange('department', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">全部署</option>
              <option value="development">開発部</option>
              <option value="sales">営業部</option>
              <option value="marketing">マーケティング部</option>
              <option value="hr">人事部</option>
              <option value="general_affairs">総務部</option>
              <option value="finance">経理部</option>
            </select>
          </div>
        </div>
      </div>

      {/* 貸出一覧テーブル */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('id')}
                >
                  貸出ID {sort.field === 'id' && (sort.order === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('device')}
                >
                  デバイス名 {sort.field === 'device' && (sort.order === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('user')}
                >
                  社員名 {sort.field === 'user' && (sort.order === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  部署
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('startDate')}
                >
                  貸出開始日 {sort.field === 'startDate' && (sort.order === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('expectedReturnDate')}
                >
                  返却予定日 {sort.field === 'expectedReturnDate' && (sort.order === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ステータス
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  残り日数
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.data.map((rental) => {
                const daysRemaining = calculateDaysRemaining(rental.expectedReturnDate);
                return (
                  <tr key={rental.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {rental.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {rental.device.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {rental.device.manufacturer} {rental.device.model}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {rental.user.lastName} {rental.user.firstName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {rental.user.employeeId}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {rental.user.department}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(rental.startDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(rental.expectedReturnDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusDisplay(rental.status, rental.expectedReturnDate)}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${getDaysRemainingColor(daysRemaining)}`}>
                      {getDaysRemainingDisplay(rental.expectedReturnDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => setShowReturnDialog(rental.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        返却
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredData.data.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500">貸出中のデバイスはありません</div>
          </div>
        )}

        {/* ページネーション */}
        {filteredData.totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                前へ
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(filteredData.totalPages, currentPage + 1))}
                disabled={currentPage === filteredData.totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                次へ
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  <span className="font-medium">{(currentPage - 1) * 20 + 1}</span>
                  ～
                  <span className="font-medium">{Math.min(currentPage * 20, filteredData.total)}</span>
                  件（全
                  <span className="font-medium">{filteredData.total}</span>
                  件）
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  {Array.from({ length: filteredData.totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        page === currentPage
                          ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 返却確認ダイアログ */}
      {showReturnDialog && (
        <ReturnDialog
          rentalId={showReturnDialog}
          onClose={() => setShowReturnDialog(null)}
        />
      )}
    </div>
  );
};

export default Rentals;