import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router';
import { useRentals } from '../hooks/useRentals';
import type { RentalFilters, RentalSort, Department } from '../types';

const RentalHistory: React.FC = () => {
  const {
    loading,
    error,
    getRentalHistory,
    exportRentalHistory,
    formatDate
  } = useRentals();

  const [filters, setFilters] = useState<RentalFilters>({
    search: '',
    department: undefined,
    deviceName: '',
    employeeName: '',
    dateRange: undefined,
  });

  const [sort, setSort] = useState<RentalSort>({
    field: 'startDate',
    order: 'desc'
  });

  const [currentPage, setCurrentPage] = useState(1);

  // フィルターされた履歴データを取得
  const filteredData = useMemo(() => {
    return getRentalHistory(filters, sort, currentPage);
  }, [filters, sort, currentPage, getRentalHistory]);

  // 貸出期間を計算
  const calculateRentalDuration = (startDate: string, actualReturnDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(actualReturnDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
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
  const handleFilterChange = (key: keyof RentalFilters, value: string | { start: string; end: string }) => {
    if (key === 'dateRange') {
      setFilters(prev => ({
        ...prev,
        [key]: value && typeof value === 'object' && value.start && value.end ? value : undefined
      }));
    } else {
      setFilters(prev => ({
        ...prev,
        [key]: key === 'department' ? value || undefined : value
      }));
    }
    setCurrentPage(1);
  };

  // CSV エクスポート
  const handleExport = useCallback(() => {
    try {
      const csvData = exportRentalHistory();
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `rental_history_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('エクスポートエラー:', error);
      // TODO: エラー通知を表示
    }
  }, [exportRentalHistory]);

  // 部署名の日本語表示
  const getDepartmentName = (department: string): string => {
    const departmentMap: Record<string, string> = {
      development: '開発部',
      sales: '営業部',
      marketing: 'マーケティング部',
      hr: '人事部',
      general_affairs: '総務部',
      finance: '経理部'
    };
    return departmentMap[department] || department;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">履歴データを読み込み中...</div>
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
        <div className="flex items-center">
          <Link
            to="/rentals"
            className="text-gray-600 hover:text-gray-800 mr-4"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">貸出履歴</h1>
        </div>
        <button
          onClick={handleExport}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 inline-flex items-center"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          CSV エクスポート
        </button>
      </div>

      {/* 検索・フィルター */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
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
        
        {/* 期間フィルター */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              貸出期間（開始）
            </label>
            <input
              type="date"
              value={filters.dateRange?.start || ''}
              onChange={(e) => {
                const start = e.target.value;
                const end = filters.dateRange?.end || '';
                handleFilterChange('dateRange', start || end ? { start, end } : '');
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              貸出期間（終了）
            </label>
            <input
              type="date"
              value={filters.dateRange?.end || ''}
              onChange={(e) => {
                const end = e.target.value;
                const start = filters.dateRange?.start || '';
                handleFilterChange('dateRange', start || end ? { start, end } : '');
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* 履歴一覧テーブル */}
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
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('actualReturnDate')}
                >
                  実際の返却日 {sort.field === 'actualReturnDate' && (sort.order === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  貸出期間
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  目的
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.data.map((rental) => {
                const duration = rental.actualReturnDate
                  ? calculateRentalDuration(rental.startDate, rental.actualReturnDate)
                  : null;
                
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
                      {getDepartmentName(rental.user.department)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(rental.startDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(rental.expectedReturnDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {rental.actualReturnDate ? formatDate(rental.actualReturnDate) : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {duration ? `${duration}日` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {(() => {
                        const purposeMap: Record<string, string> = {
                          business_trip: '出張',
                          home_work: '在宅勤務',
                          project: 'プロジェクト',
                          presentation: 'プレゼンテーション',
                          training: '研修・トレーニング',
                          other: 'その他'
                        };
                        return purposeMap[rental.purpose] || rental.purpose;
                      })()
                      }
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredData.data.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500">該当する貸出履歴が見つかりません</div>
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
                  <span className="font-medium">{(currentPage - 1) * 50 + 1}</span>
                  ～
                  <span className="font-medium">{Math.min(currentPage * 50, filteredData.total)}</span>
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

      {/* 統計情報 */}
      {filteredData.data.length > 0 && (
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">履歴統計</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{filteredData.total}</div>
              <div className="text-sm text-gray-500">総貸出件数</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {Math.round(
                  filteredData.data
                    .filter(r => r.actualReturnDate)
                    .reduce((acc, r) => acc + calculateRentalDuration(r.startDate, r.actualReturnDate!), 0) /
                  filteredData.data.filter(r => r.actualReturnDate).length
                )}
              </div>
              <div className="text-sm text-gray-500">平均貸出期間（日）</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {filteredData.data.filter(r => {
                  if (!r.actualReturnDate) return false;
                  return new Date(r.actualReturnDate) <= new Date(r.expectedReturnDate);
                }).length}
              </div>
              <div className="text-sm text-gray-500">期限内返却件数</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RentalHistory;