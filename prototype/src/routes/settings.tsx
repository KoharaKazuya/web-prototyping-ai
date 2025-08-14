import { useState, useEffect } from 'react';
import { useDepartments } from '../hooks/useDepartments';
import { usePermissions } from '../hooks/usePermissions';
import { useUsers } from '../hooks/useUsers';
import type { 
  DepartmentFormData, 
  SystemSettings, 
  UserRole,
  DepartmentInfo,
  User,
  TemporaryPermissionFormData
} from '../types';
import { Toast } from '../components/Toast';

export default function Settings() {
  const { 
    departments, 
    addDepartment, 
    updateDepartment, 
    deleteDepartment,
    getDepartmentStats 
  } = useDepartments();
  
  const {
    currentUserRole,
    switchUserRole,
    getRoleDisplayName,
    canManageDepartments,
    canManagePermissions,
    canManageSettings
  } = usePermissions();
  
  const { users } = useUsers();
  
  // 状態管理
  const [showDepartmentForm, setShowDepartmentForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<DepartmentInfo | null>(null);
  const [showPermissionForm, setShowPermissionForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  
  // システム設定の状態
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    id: 'settings-1',
    defaultRentalPeriod: 30,
    returnNotificationDays: 3,
    maxRentalsPerUser: 3,
    logRetentionDays: 365,
    notifications: {
      returnReminder: true,
      overdueAlert: true,
      deviceRegistration: false,
      emailNotifications: true,
      slackNotifications: false,
      overdueEscalationDays: 7
    },
    application: {
      title: 'デバイス貸出管理システム',
      logoUrl: '',
      primaryColor: '#3B82F6',
      secondaryColor: '#6B7280',
      theme: 'light',
      language: 'ja',
      timezone: 'Asia/Tokyo',
      dateFormat: 'YYYY-MM-DD'
    },
    security: {
      passwordMinLength: 8,
      passwordRequireUppercase: true,
      passwordRequireLowercase: true,
      passwordRequireNumbers: true,
      passwordRequireSymbols: false,
      sessionTimeoutMinutes: 480,
      maxLoginAttempts: 5,
      accountLockoutMinutes: 30,
      requireTwoFactor: false
    },
    rental: {
      autoApprovalEnabled: false,
      extendedRentalRequiresApproval: true,
      maxExtensionDays: 30,
      allowWeekendReturns: true,
      requireReturnConfirmation: true,
      enableLateReturnPenalty: false,
      lateReturnPenaltyDays: 3
    },
    label: {
      enableUserLabels: true,
      enableDeviceLabels: true,
      enableRentalLabels: true,
      maxLabelsPerItem: 10,
      allowCustomLabels: true,
      requireLabelApproval: false
    },
    department: {
      enableDepartmentIsolation: false,
      allowCrossDepartmentAccess: true,
      enableDepartmentApproval: false,
      hierarchyLevels: 5,
      enableDepartmentQuota: false
    },
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: new Date().toISOString()
  });
  
  // 部門フォームの状態
  const [departmentForm, setDepartmentForm] = useState<DepartmentFormData>({
    name: '',
    code: '',
    description: '',
    parentId: undefined,
    managerId: undefined,
    isActive: true
  });
  
  // 一時権限フォームの状態
  const [tempPermissionForm, setTempPermissionForm] = useState<TemporaryPermissionFormData>({
    userId: '',
    resource: '',
    actions: [],
    reason: '',
    expirationDays: 7
  });
  
  // Toast表示
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
  };
  
  // LocalStorageからシステム設定を読み込み
  useEffect(() => {
    const stored = localStorage.getItem('device-rental-system-settings');
    if (stored) {
      try {
        setSystemSettings(JSON.parse(stored));
      } catch (e) {
        console.error('設定の読み込みに失敗しました:', e);
      }
    }
  }, []);
  
  // システム設定を保存
  const saveSystemSettings = () => {
    try {
      const updatedSettings = {
        ...systemSettings,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem('device-rental-system-settings', JSON.stringify(updatedSettings));
      setSystemSettings(updatedSettings);
      showToast('設定を保存しました');
    } catch (error) {
      showToast('設定の保存に失敗しました', 'error');
    }
  };
  
  // 部門追加・編集処理
  const handleDepartmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingDepartment) {
        await updateDepartment(editingDepartment.id, departmentForm);
        showToast('部門を更新しました');
      } else {
        await addDepartment(departmentForm);
        showToast('部門を追加しました');
      }
      
      setShowDepartmentForm(false);
      setEditingDepartment(null);
      setDepartmentForm({
        name: '',
        code: '',
        description: '',
        parentId: undefined,
        managerId: undefined,
        isActive: true
      });
    } catch (error) {
      showToast(error instanceof Error ? error.message : '操作に失敗しました', 'error');
    }
  };
  
  // 部門削除処理
  const handleDeleteDepartment = async (departmentId: string) => {
    if (!confirm('この部門を削除しますか？この操作は元に戻せません。')) {
      return;
    }
    
    try {
      await deleteDepartment(departmentId);
      showToast('部門を削除しました');
    } catch (error) {
      showToast(error instanceof Error ? error.message : '削除に失敗しました', 'error');
    }
  };
  
  // 部門編集の開始
  const startEditDepartment = (department: DepartmentInfo) => {
    setEditingDepartment(department);
    setDepartmentForm({
      name: department.name,
      code: department.code,
      description: department.description || '',
      parentId: department.parentId,
      managerId: department.managerId,
      isActive: department.isActive
    });
    setShowDepartmentForm(true);
  };
  
  // 部門統計の取得
  const departmentStats = getDepartmentStats();
  
  return (
    <div className="space-y-6">
      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage(null)}
        />
      )}
      
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">設定</h2>
        
        {/* 権限切り替え（プロトタイプ用） */}
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">現在の権限:</span>
          <select
            value={currentUserRole}
            onChange={(e) => switchUserRole(e.target.value as UserRole)}
            className="text-sm border border-gray-300 rounded px-2 py-1"
          >
            <option value="general_user">一般ユーザー</option>
            <option value="department_manager">管理部門担当者</option>
            <option value="system_admin">システム管理者</option>
          </select>
          <span className="text-sm font-medium text-blue-600">
            {getRoleDisplayName(currentUserRole)}
          </span>
        </div>
      </div>

      {/* 管理部門設定 */}
      {canManageDepartments() && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">管理部門設定</h3>
              <div className="text-sm text-gray-500">
                全{departmentStats.totalDepartments}部門 (有効: {departmentStats.activeDepartments})
              </div>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <label className="block text-sm font-medium text-gray-700">
                    部署一覧
                  </label>
                  <button
                    onClick={() => setShowDepartmentForm(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    新規部署追加
                  </button>
                </div>
                
                <div className="space-y-2">
                  {departments.map((dept) => {
                    const manager = dept.managerId ? users.find(u => u.id === dept.managerId) : null;
                    return (
                      <div key={dept.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div>
                              <h4 className="text-sm font-medium text-gray-900">{dept.name}</h4>
                              <p className="text-xs text-gray-500">コード: {dept.code}</p>
                            </div>
                            {!dept.isActive && (
                              <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
                                無効
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-xs text-gray-500">
                            {dept.description && <span>{dept.description} • </span>}
                            所属: {dept.memberCount || 0}人
                            {manager && <span> • 管理者: {manager.firstName} {manager.lastName}</span>}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => startEditDepartment(dept)}
                            className="text-blue-600 hover:text-blue-900 text-sm"
                          >
                            編集
                          </button>
                          <button
                            onClick={() => handleDeleteDepartment(dept.id)}
                            className="text-red-600 hover:text-red-900 text-sm"
                          >
                            削除
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* 部門フォームモーダル */}
      {showDepartmentForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {editingDepartment ? '部門編集' : '新規部門追加'}
            </h3>
            
            <form onSubmit={handleDepartmentSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  部門名 *
                </label>
                <input
                  type="text"
                  value={departmentForm.name}
                  onChange={(e) => setDepartmentForm({...departmentForm, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  部門コード *
                </label>
                <input
                  type="text"
                  value={departmentForm.code}
                  onChange={(e) => setDepartmentForm({...departmentForm, code: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  説明
                </label>
                <textarea
                  value={departmentForm.description}
                  onChange={(e) => setDepartmentForm({...departmentForm, description: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  親部門
                </label>
                <select
                  value={departmentForm.parentId || ''}
                  onChange={(e) => setDepartmentForm({...departmentForm, parentId: e.target.value || undefined})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">なし（ルート部門）</option>
                  {departments
                    .filter(d => d.id !== editingDepartment?.id)
                    .map(dept => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  管理者
                </label>
                <select
                  value={departmentForm.managerId || ''}
                  onChange={(e) => setDepartmentForm({...departmentForm, managerId: e.target.value || undefined})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">管理者を選択</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.firstName} {user.lastName} ({user.email})
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={departmentForm.isActive}
                    onChange={(e) => setDepartmentForm({...departmentForm, isActive: e.target.checked})}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="ml-2 text-sm text-gray-700">アクティブ</span>
                </label>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowDepartmentForm(false);
                    setEditingDepartment(null);
                    setDepartmentForm({
                      name: '',
                      code: '',
                      description: '',
                      parentId: undefined,
                      managerId: undefined,
                      isActive: true
                    });
                  }}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {editingDepartment ? '更新' : '追加'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 権限設定 */}
      {canManagePermissions() && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">権限設定</h3>
              <button
                onClick={() => setShowPermissionForm(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                一時権限付与
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-6">
              {/* 権限マトリックス表示 */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">権限レベル別機能制限マトリックス</h4>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                          機能
                        </th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                          一般ユーザー
                        </th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                          部門管理者
                        </th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                          システム管理者
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      <tr>
                        <td className="px-4 py-2 text-sm text-gray-900 border-r">デバイス閲覧</td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-green-600">✓</span>
                        </td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-green-600">✓</span>
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className="text-green-600">✓</span>
                        </td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="px-4 py-2 text-sm text-gray-900 border-r">デバイス管理</td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-red-600">✗</span>
                        </td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-green-600">✓</span>
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className="text-green-600">✓</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2 text-sm text-gray-900 border-r">貸出申請</td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-green-600">✓</span>
                        </td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-green-600">✓</span>
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className="text-green-600">✓</span>
                        </td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="px-4 py-2 text-sm text-gray-900 border-r">貸出管理・承認</td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-red-600">✗</span>
                        </td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-green-600">✓</span>
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className="text-green-600">✓</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2 text-sm text-gray-900 border-r">ユーザー管理</td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-red-600">✗</span>
                        </td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-yellow-600">制限</span>
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className="text-green-600">✓</span>
                        </td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="px-4 py-2 text-sm text-gray-900 border-r">部門管理</td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-red-600">✗</span>
                        </td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-yellow-600">制限</span>
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className="text-green-600">✓</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2 text-sm text-gray-900 border-r">権限管理</td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-red-600">✗</span>
                        </td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-red-600">✗</span>
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className="text-green-600">✓</span>
                        </td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="px-4 py-2 text-sm text-gray-900 border-r">システム設定</td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-red-600">✗</span>
                        </td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-red-600">✗</span>
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className="text-green-600">✓</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2 text-sm text-gray-900 border-r">操作ログ閲覧</td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-red-600">✗</span>
                        </td>
                        <td className="px-4 py-2 text-center border-r">
                          <span className="text-green-600">✓</span>
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className="text-green-600">✓</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              
              {/* アクティブユーザーの権限一覧 */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">ユーザー権限一覧</h4>
                <div className="space-y-2">
                  {users.slice(0, 5).map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div>
                          <h5 className="text-sm font-medium text-gray-900">
                            {user.firstName} {user.lastName}
                          </h5>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded ${
                          user.role === 'system_admin' 
                            ? 'bg-red-100 text-red-800'
                            : user.role === 'department_manager'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {getRoleDisplayName(user.role)}
                        </span>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setTempPermissionForm({...tempPermissionForm, userId: user.id});
                            setShowPermissionForm(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 text-sm"
                        >
                          一時権限付与
                        </button>
                        <button className="text-green-600 hover:text-green-900 text-sm">
                          権限変更
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* 一時権限付与フォームモーダル */}
      {showPermissionForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              一時権限付与
            </h3>
            
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  対象ユーザー *
                </label>
                <select
                  value={tempPermissionForm.userId}
                  onChange={(e) => setTempPermissionForm({...tempPermissionForm, userId: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">ユーザーを選択</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.firstName} {user.lastName} ({getRoleDisplayName(user.role)})
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  リソース *
                </label>
                <select
                  value={tempPermissionForm.resource}
                  onChange={(e) => setTempPermissionForm({...tempPermissionForm, resource: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">リソースを選択</option>
                  <option value="devices">デバイス管理</option>
                  <option value="users">ユーザー管理</option>
                  <option value="rentals">貸出管理</option>
                  <option value="departments">部門管理</option>
                  <option value="settings">システム設定</option>
                  <option value="logs">ログ閲覧</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  権限レベル *
                </label>
                <div className="space-y-2">
                  {['read', 'create', 'update', 'delete'].map(action => (
                    <label key={action} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={tempPermissionForm.actions.includes(action)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setTempPermissionForm({
                              ...tempPermissionForm,
                              actions: [...tempPermissionForm.actions, action]
                            });
                          } else {
                            setTempPermissionForm({
                              ...tempPermissionForm,
                              actions: tempPermissionForm.actions.filter(a => a !== action)
                            });
                          }
                        }}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="ml-2 text-sm text-gray-700 capitalize">{action}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  付与理由 *
                </label>
                <textarea
                  value={tempPermissionForm.reason}
                  onChange={(e) => setTempPermissionForm({...tempPermissionForm, reason: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="権限付与の理由を入力してください"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  有効期限（日数） *
                </label>
                <select
                  value={tempPermissionForm.expirationDays}
                  onChange={(e) => setTempPermissionForm({...tempPermissionForm, expirationDays: parseInt(e.target.value)})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value={1}>1日</option>
                  <option value={3}>3日</option>
                  <option value={7}>7日</option>
                  <option value={14}>14日</option>
                  <option value={30}>30日</option>
                </select>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowPermissionForm(false);
                    setSelectedUser(null);
                    setTempPermissionForm({
                      userId: '',
                      resource: '',
                      actions: [],
                      reason: '',
                      expirationDays: 7
                    });
                  }}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // プロトタイプ用の疑似処理
                    showToast('一時権限を付与しました');
                    setShowPermissionForm(false);
                    setSelectedUser(null);
                    setTempPermissionForm({
                      userId: '',
                      resource: '',
                      actions: [],
                      reason: '',
                      expirationDays: 7
                    });
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  権限付与
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* システム設定 */}
      {canManageSettings() && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">システム設定</h3>
          </div>
          <div className="p-6">
            <div className="space-y-8">
              {/* アプリケーション設定 */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">アプリケーション設定</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      アプリケーション名
                    </label>
                    <input
                      type="text"
                      value={systemSettings.application.title}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        application: { ...systemSettings.application, title: e.target.value }
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      テーマ
                    </label>
                    <select
                      value={systemSettings.application.theme}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        application: { ...systemSettings.application, theme: e.target.value as 'light' | 'dark' | 'auto' }
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="light">ライトテーマ</option>
                      <option value="dark">ダークテーマ</option>
                      <option value="auto">自動</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      プライマリカラー
                    </label>
                    <input
                      type="color"
                      value={systemSettings.application.primaryColor}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        application: { ...systemSettings.application, primaryColor: e.target.value }
                      })}
                      className="w-20 h-10 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      日付形式
                    </label>
                    <select
                      value={systemSettings.application.dateFormat}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        application: { ...systemSettings.application, dateFormat: e.target.value as any }
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 貸出設定 */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">貸出設定</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      デフォルト貸出期間（日）
                    </label>
                    <input
                      type="number"
                      value={systemSettings.defaultRentalPeriod}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        defaultRentalPeriod: parseInt(e.target.value) || 30
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      返却期限通知（日前）
                    </label>
                    <input
                      type="number"
                      value={systemSettings.returnNotificationDays}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        returnNotificationDays: parseInt(e.target.value) || 3
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      同時貸出可能数（ユーザーあたり）
                    </label>
                    <input
                      type="number"
                      value={systemSettings.maxRentalsPerUser}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        maxRentalsPerUser: parseInt(e.target.value) || 3
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      最大延長日数
                    </label>
                    <input
                      type="number"
                      value={systemSettings.rental.maxExtensionDays}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        rental: { ...systemSettings.rental, maxExtensionDays: parseInt(e.target.value) || 30 }
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <div className="mt-4 space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.rental.autoApprovalEnabled}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        rental: { ...systemSettings.rental, autoApprovalEnabled: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">自動承認を有効にする</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.rental.extendedRentalRequiresApproval}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        rental: { ...systemSettings.rental, extendedRentalRequiresApproval: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">延長貸出に承認を必要とする</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.rental.allowWeekendReturns}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        rental: { ...systemSettings.rental, allowWeekendReturns: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">週末返却を許可する</span>
                  </label>
                </div>
              </div>

              {/* 通知設定 */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">通知設定</h4>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.notifications.returnReminder}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        notifications: { ...systemSettings.notifications, returnReminder: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">返却期限前通知を有効にする</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.notifications.overdueAlert}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        notifications: { ...systemSettings.notifications, overdueAlert: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">返却期限超過通知を有効にする</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.notifications.deviceRegistration}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        notifications: { ...systemSettings.notifications, deviceRegistration: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">デバイス新規登録通知を有効にする</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.notifications.emailNotifications}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        notifications: { ...systemSettings.notifications, emailNotifications: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">メール通知を有効にする</span>
                  </label>
                </div>
              </div>

              {/* セキュリティ設定 */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">セキュリティ設定 <span className="text-xs text-gray-500">（プロトタイプのため表示のみ）</span></h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      パスワード最小長
                    </label>
                    <input
                      type="number"
                      value={systemSettings.security.passwordMinLength}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        security: { ...systemSettings.security, passwordMinLength: parseInt(e.target.value) || 8 }
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      セッションタイムアウト（分）
                    </label>
                    <input
                      type="number"
                      value={systemSettings.security.sessionTimeoutMinutes}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        security: { ...systemSettings.security, sessionTimeoutMinutes: parseInt(e.target.value) || 480 }
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <div className="mt-4 space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.security.passwordRequireUppercase}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        security: { ...systemSettings.security, passwordRequireUppercase: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">パスワードに大文字を必須とする</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.security.passwordRequireNumbers}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        security: { ...systemSettings.security, passwordRequireNumbers: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">パスワードに数字を必須とする</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.security.requireTwoFactor}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        security: { ...systemSettings.security, requireTwoFactor: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">二要素認証を必須とする</span>
                  </label>
                </div>
              </div>

              {/* 部門設定 */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">部門設定</h4>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.department.enableDepartmentIsolation}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        department: { ...systemSettings.department, enableDepartmentIsolation: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">部門別データ分離を有効にする</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.department.allowCrossDepartmentAccess}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        department: { ...systemSettings.department, allowCrossDepartmentAccess: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">部門横断アクセスを許可する</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.department.enableDepartmentApproval}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        department: { ...systemSettings.department, enableDepartmentApproval: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">部門承認機能を有効にする</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={systemSettings.department.enableDepartmentQuota}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        department: { ...systemSettings.department, enableDepartmentQuota: e.target.checked }
                      })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-2 text-sm text-gray-700">部門別デバイス割当を有効にする</span>
                  </label>
                </div>
              </div>

              {/* その他設定 */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-4">その他設定</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ログ保存期間（日）
                    </label>
                    <input
                      type="number"
                      value={systemSettings.logRetentionDays}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        logRetentionDays: parseInt(e.target.value) || 365
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      アイテムあたり最大ラベル数
                    </label>
                    <input
                      type="number"
                      value={systemSettings.label.maxLabelsPerItem}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        label: { ...systemSettings.label, maxLabelsPerItem: parseInt(e.target.value) || 10 }
                      })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-6">
                <button
                  onClick={saveSystemSettings}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  設定を保存
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}