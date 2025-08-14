import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useUsers } from '../hooks/useUsers';
import { usePermissions } from '../hooks/usePermissions';
import { UserStatusBadge } from '../components/UserStatusBadge';
import { Toast } from '../components/Toast';
import type { UserFilters, UserSort, Department, UserRole, UserStatus, User } from '../types';
import { 
  getDepartmentDisplayName, 
  getRoleDisplayName, 
  getPositionDisplayName,
  getAvatarColor,
  getUserDisplayName,
  getAvatarText,
  formatPhoneNumber,
  getSortFieldDisplayName 
} from '../utils/userUtils';

export default function Users() {
  const navigate = useNavigate();
  const {
    users,
    loading,
    error,
    getFilteredUsers,
    getUserStats,
    deleteUser,
    refreshUsers
  } = useUsers();
  
  const {
    canCreateUsers,
    canUpdateUsers,
    canDeleteUsers,
    canViewUsers,
    requiresDeleteConfirmation,
    currentUserRole
  } = usePermissions();

  // 状態管理
  const [filters, setFilters] = useState<UserFilters>({
    search: '',
    department: undefined,
    role: undefined,
    status: undefined,
  });
  
  const [sort, setSort] = useState<UserSort>({
    field: 'updatedAt',
    order: 'desc'
  });
  
  const [currentPage, setCurrentPage] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; user: User | null }>({ show: false, user: null });

  // フィルターされたユーザーデータを取得
  const filteredData = getFilteredUsers(filters, sort, currentPage);
  const stats = getUserStats();

  // アクセス権限チェック
  useEffect(() => {
    if (!canViewUsers()) {
      navigate('/');
    }
  }, [canViewUsers, navigate]);

  // トースト表示
  const showToastMessage = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
  };

  // フィルター変更ハンドラー
  const handleFilterChange = (key: keyof UserFilters, value: string) => {
    setFilters(prev => ({ 
      ...prev, 
      [key]: value === '' ? undefined : value 
    }));
    setCurrentPage(1); // フィルター変更時は1ページ目に戻る
  };

  // ソート変更ハンドラー
  const handleSort = (field: keyof User) => {
    setSort(prev => ({
      field,
      order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc'
    }));
    setCurrentPage(1);
  };

  // 削除処理
  const handleDelete = async (user: User) => {
    if (requiresDeleteConfirmation('users')) {
      setDeleteConfirm({ show: true, user });
    } else {
      await performDelete(user);
    }
  };

  const performDelete = async (user: User) => {
    try {
      const physicalDelete = currentUserRole === 'system_admin';
      const success = await deleteUser(user.id, physicalDelete);
      
      if (success) {
        showToastMessage(
          physicalDelete 
            ? `${getUserDisplayName(user.firstName, user.lastName)}を削除しました`
            : `${getUserDisplayName(user.firstName, user.lastName)}を退職済みに変更しました`
        );
        refreshUsers();
      }
    } catch (err) {
      showToastMessage(
        err instanceof Error ? err.message : '削除に失敗しました',
        'error'
      );
    }
    setDeleteConfirm({ show: false, user: null });
  };

  // 編集ページへ遮移
  const handleEdit = (user: User) => {
    navigate(`/users/${user.id}/edit`);
  };

  if (!canViewUsers()) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">アクセス権限がありません。</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-red-500">エラー: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">社員管理</h2>
        {canCreateUsers() && (
          <Link
            to="/users/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            新規社員登録
          </Link>
        )}
      </div>

      {/* 統計情報 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-50 rounded-lg">
              <span className="text-2xl">👥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">総社員数</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-50 rounded-lg">
              <span className="text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">アクティブ</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.byStatus.active}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-50 rounded-lg">
              <span className="text-2xl">📦</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">貸出中社員</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.withActiveRentals}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-gray-50 rounded-lg">
              <span className="text-2xl">⏸️</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">非アクティブ</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.byStatus.inactive + stats.byStatus.retired}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 検索・フィルター・ユーザー一覧 */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <h3 className="text-lg font-medium text-gray-900">社員一覧</h3>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <input
                type="text"
                placeholder="名前、メール、社員番号で検索..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[200px]"
              />
              <select 
                value={filters.department || ''}
                onChange={(e) => handleFilterChange('department', e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">すべての部署</option>
                <option value="sales">営業部</option>
                <option value="development">開発部</option>
                <option value="marketing">マーケティング部</option>
                <option value="hr">人事部</option>
                <option value="general_affairs">総務部</option>
                <option value="finance">経理部</option>
                <option value="other">その他</option>
              </select>
              <select 
                value={filters.role || ''}
                onChange={(e) => handleFilterChange('role', e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">すべての権限</option>
                <option value="general_user">一般ユーザー</option>
                <option value="department_manager">管理部門担当者</option>
                <option value="system_admin">システム管理者</option>
              </select>
              <select 
                value={filters.status || ''}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">すべてのステータス</option>
                <option value="active">アクティブ</option>
                <option value="inactive">非アクティブ</option>
                <option value="retired">退職済み</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('firstName')}
                >
                  <div className="flex items-center space-x-1">
                    <span>社員名</span>
                    {sort.field === 'firstName' && (
                      <span className="text-blue-600">
                        {sort.order === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('department')}
                >
                  <div className="flex items-center space-x-1">
                    <span>部署</span>
                    {sort.field === 'department' && (
                      <span className="text-blue-600">
                        {sort.order === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  役職
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('role')}
                >
                  <div className="flex items-center space-x-1">
                    <span>権限レベル</span>
                    {sort.field === 'role' && (
                      <span className="text-blue-600">
                        {sort.order === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  連絡先
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center space-x-1">
                    <span>ステータス</span>
                    {sort.field === 'status' && (
                      <span className="text-blue-600">
                        {sort.order === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('updatedAt')}
                >
                  <div className="flex items-center space-x-1">
                    <span>最終更新日</span>
                    {sort.field === 'updatedAt' && (
                      <span className="text-blue-600">
                        {sort.order === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
                {(canUpdateUsers() || canDeleteUsers()) && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    操作
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.data.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className={`h-10 w-10 rounded-full ${getAvatarColor(user.id)} flex items-center justify-center text-white font-medium`}>
                          {getAvatarText(user.firstName, user.lastName)}
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {getUserDisplayName(user.firstName, user.lastName)}
                        </div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                        {user.employeeId && (
                          <div className="text-xs text-gray-400">社員番号: {user.employeeId}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {getDepartmentDisplayName(user.department)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {getPositionDisplayName(user.position)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {getRoleDisplayName(user.role)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="space-y-1">
                      <div>{formatPhoneNumber(user.phone)}</div>
                      {user.labels && user.labels.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {user.labels.slice(0, 2).map((label, index) => (
                            <span key={index} className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                              {label.key}: {label.value}
                            </span>
                          ))}
                          {user.labels.length > 2 && (
                            <span className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                              +{user.labels.length - 2}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <UserStatusBadge status={user.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.updatedAt).toLocaleDateString('ja-JP')}
                  </td>
                  {(canUpdateUsers() || canDeleteUsers()) && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-3">
                        {canUpdateUsers() && (
                          <button 
                            onClick={() => handleEdit(user)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            編集
                          </button>
                        )}
                        {canDeleteUsers() && user.role !== 'system_admin' && (
                          <button 
                            onClick={() => handleDelete(user)}
                            className="text-red-600 hover:text-red-900"
                          >
                            {currentUserRole === 'system_admin' ? '削除' : '退職'}
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ページネーション */}
        {filteredData.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                {filteredData.total}件中 {((filteredData.page - 1) * 20) + 1} - {Math.min(filteredData.page * 20, filteredData.total)}件を表示
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  前へ
                </button>
                <span className="px-3 py-1 text-sm">
                  {currentPage} / {filteredData.totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(filteredData.totalPages, prev + 1))}
                  disabled={currentPage === filteredData.totalPages}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  次へ
                </button>
              </div>
            </div>
          </div>
        )}

        {filteredData.data.length === 0 && (
          <div className="px-6 py-12 text-center">
            <div className="text-gray-500">
              {filters.search || filters.department || filters.role || filters.status 
                ? '検索条件に一致する社員が見つかりません。'
                : '社員が登録されていません。'
              }
            </div>
          </div>
        )}
      </div>

      {/* 削除確認ダイアログ */}
      {deleteConfirm.show && deleteConfirm.user && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {currentUserRole === 'system_admin' ? '社員を削除' : '社員を退職済みに変更'}
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              {currentUserRole === 'system_admin' 
                ? `${getUserDisplayName(deleteConfirm.user.firstName, deleteConfirm.user.lastName)}を削除します。この操作は元に戻せません。`
                : `${getUserDisplayName(deleteConfirm.user.firstName, deleteConfirm.user.lastName)}を退職済みに変更します。`
              }
            </p>
            <div className="flex space-x-4">
              <button
                onClick={() => setDeleteConfirm({ show: false, user: null })}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                キャンセル
              </button>
              <button
                onClick={() => performDelete(deleteConfirm.user!)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                {currentUserRole === 'system_admin' ? '削除' : '退職済みに変更'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* トースト通知 */}
      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}