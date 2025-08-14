import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useUsers } from '../hooks/useUsers';
import { usePermissions } from '../hooks/usePermissions';
import { Toast } from '../components/Toast';
import type { UserFormData, Department, Position, UserRole } from '../types';

export default function UserEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { 
    getUserById, 
    updateUser, 
    isEmailDuplicate, 
    isEmployeeIdDuplicate,
    loading: usersLoading 
  } = useUsers();
  const { canUpdateUsers } = usePermissions();
  
  // フォームデータ
  const [formData, setFormData] = useState<UserFormData>({
    firstName: '',
    lastName: '',
    email: '',
    employeeId: '',
    department: 'sales' as Department,
    position: undefined,
    role: 'general_user' as UserRole,
    status: 'active',
    phone: '',
    profileImage: '',
    joinDate: '',
    notes: '',
    labels: [],
  });
  
  // 状態管理
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [user, setUser] = useState<ReturnType<typeof getUserById>>(null);

  // ユーザーデータの読み込み
  useEffect(() => {
    if (!id) {
      navigate('/users');
      return;
    }

    const loadUser = () => {
      const userData = getUserById(id);
      if (!userData) {
        showToastMessage('ユーザーが見つかりません', 'error');
        navigate('/users');
        return;
      }

      setUser(userData);
      setFormData({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        employeeId: userData.employeeId || '',
        department: userData.department,
        position: userData.position,
        role: userData.role,
        status: userData.status,
        phone: userData.phone || '',
        profileImage: userData.profileImage || '',
        joinDate: userData.joinDate || '',
        notes: userData.notes || '',
        labels: userData.labels || [],
      });
      setDataLoading(false);
    };

    if (!usersLoading) {
      loadUser();
    }
  }, [id, getUserById, navigate, usersLoading]);

  // アクセス権限チェック
  useEffect(() => {
    if (!canUpdateUsers()) {
      navigate('/users');
    }
  }, [canUpdateUsers, navigate]);

  // トースト表示
  const showToastMessage = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
  };

  // 入力値変更ハンドラー
  const handleInputChange = (field: keyof UserFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // エラークリア
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // バリデーション
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // 必須項目チェック
    if (!formData.firstName.trim()) {
      newErrors.firstName = '名は必須です';
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = '姓は必須です';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'メールアドレスは必須です';
    } else {
      // メールフォーマットチェック
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = '有効なメールアドレスを入力してください';
      } else if (isEmailDuplicate(formData.email, id)) {
        newErrors.email = 'このメールアドレスは既に使用されています';
      }
    }
    
    if (!formData.department) {
      newErrors.department = '部署の選択は必須です';
    }
    
    if (!formData.role) {
      newErrors.role = '権限レベルの選択は必須です';
    }

    // 社員番号重複チェック
    if (formData.employeeId && isEmployeeIdDuplicate(formData.employeeId, id)) {
      newErrors.employeeId = 'この社員番号は既に使用されています';
    }

    // 電話番号フォーマットチェック
    if (formData.phone && formData.phone.trim()) {
      const phoneRegex = /^[0-9-]+$/;
      if (!phoneRegex.test(formData.phone)) {
        newErrors.phone = '有効な電話番号を入力してください（数字とハイフンのみ）';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 更新処理
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showToastMessage('入力内容にエラーがあります', 'error');
      return;
    }

    setLoading(true);
    
    try {
      const updatedUser = await updateUser(id!, formData);
      if (updatedUser) {
        showToastMessage(`${updatedUser.lastName} ${updatedUser.firstName}さんの情報を更新しました`);
        
        // 更新後は一覧ページにリダイレクト
        setTimeout(() => {
          navigate('/users');
        }, 1500);
      }
      
    } catch (err) {
      showToastMessage(
        err instanceof Error ? err.message : '更新に失敗しました',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!canUpdateUsers()) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">アクセス権限がありません。</p>
      </div>
    );
  }

  if (dataLoading || usersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">ユーザーが見つかりません。</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link to="/users" className="text-gray-600 hover:text-gray-900">
          ← 社員管理に戻る
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          社員編集: {user.lastName} {user.firstName}
        </h2>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">社員情報</h3>
          </div>
          <div className="p-6 space-y-6">
            {/* 姓名 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  姓 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.lastName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="例：田中"
                />
                {errors.lastName && (
                  <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.firstName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="例：太郎"
                />
                {errors.firstName && (
                  <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                )}
              </div>
            </div>

            {/* メールアドレス、社員番号 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  メールアドレス <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="例：tanaka@company.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  社員番号
                </label>
                <input
                  type="text"
                  value={formData.employeeId}
                  onChange={(e) => handleInputChange('employeeId', e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.employeeId ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="例：EMP001"
                />
                {errors.employeeId && (
                  <p className="mt-1 text-sm text-red-600">{errors.employeeId}</p>
                )}
              </div>
            </div>

            {/* 部署、役職 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  部署 <span className="text-red-500">*</span>
                </label>
                <select 
                  value={formData.department}
                  onChange={(e) => handleInputChange('department', e.target.value as Department)}
                  className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.department ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="sales">営業部</option>
                  <option value="development">開発部</option>
                  <option value="marketing">マーケティング部</option>
                  <option value="hr">人事部</option>
                  <option value="general_affairs">総務部</option>
                  <option value="finance">経理部</option>
                  <option value="other">その他</option>
                </select>
                {errors.department && (
                  <p className="mt-1 text-sm text-red-600">{errors.department}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  役職
                </label>
                <select 
                  value={formData.position || ''}
                  onChange={(e) => handleInputChange('position', e.target.value as Position || undefined)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">選択してください</option>
                  <option value="member">一般</option>
                  <option value="senior">主任</option>
                  <option value="manager">係長</option>
                  <option value="section_chief">課長</option>
                  <option value="department_head">部長</option>
                  <option value="executive">役員</option>
                </select>
              </div>
            </div>

            {/* 権限レベル、ステータス */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  権限レベル <span className="text-red-500">*</span>
                </label>
                <select 
                  value={formData.role}
                  onChange={(e) => handleInputChange('role', e.target.value as UserRole)}
                  className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.role ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="general_user">一般ユーザー</option>
                  <option value="department_manager">管理部門担当者</option>
                  <option value="system_admin">システム管理者</option>
                </select>
                <p className="mt-1 text-sm text-gray-500">
                  一般ユーザー: 貸出申請のみ / 管理部門担当者: 貸出管理 / システム管理者: 全機能
                </p>
                {errors.role && (
                  <p className="mt-1 text-sm text-red-600">{errors.role}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ステータス <span className="text-red-500">*</span>
                </label>
                <select 
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="active">アクティブ</option>
                  <option value="inactive">非アクティブ</option>
                  <option value="retired">退職済み</option>
                </select>
              </div>
            </div>

            {/* 入社日 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  入社日
                </label>
                <input
                  type="date"
                  value={formData.joinDate}
                  onChange={(e) => handleInputChange('joinDate', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                {/* 空のグリッドセル */}
              </div>
            </div>

            {/* 電話番号 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                電話番号
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.phone ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="例：090-1234-5678"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
              )}
            </div>

            {/* 備考 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                備考
              </label>
              <textarea
                rows={4}
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="社員に関する追加情報があれば記入してください..."
              />
            </div>
          </div>
        </div>

        {/* ラベル設定 */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">ラベル設定</h3>
            <p className="text-sm text-gray-600 mt-1">
              社員に付与するカスタムラベルを設定できます。
            </p>
          </div>
          <div className="p-6">
            {/* <LabelInput
              targetType="user"
              labels={formData.labels || []}
              onChange={(labels) => handleInputChange('labels', labels)}
            /> */}
            <p className="text-sm text-gray-500">ラベル機能は準備中です</p>
          </div>
        </div>

        {/* 送信ボタン */}
        <div className="flex justify-end space-x-4">
          <Link
            to="/users"
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            キャンセル
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {loading && (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            )}
            <span>{loading ? '更新中...' : '更新'}</span>
          </button>
        </div>
      </form>

      {/* トースト通知 */}
      {showToast && (
        <Toast
          message={{ 
            id: 'user-edit-toast', 
            message: toastMessage, 
            type: toastType 
          }}
          onRemove={() => setShowToast(false)}
        />
      )}
    </div>
  );
}