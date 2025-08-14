import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useRentals } from '../hooks/useRentals';
import { useDevices } from '../hooks/useDevices';
import { useUsers } from '../hooks/useUsers';
import type { RentalFormData, RentalPurpose, RentalLabel } from '../types';

const RentalNew: React.FC = () => {
  const navigate = useNavigate();
  const { createRental, loading: rentalLoading, error: rentalError } = useRentals();
  const { devices, loading: devicesLoading } = useDevices();
  const { users, loading: usersLoading, getActiveUsers } = useUsers();

  const [formData, setFormData] = useState<RentalFormData>({
    deviceId: '',
    userId: '',
    startDate: new Date().toISOString().split('T')[0], // 今日の日付をデフォルト
    expectedReturnDate: '',
    purpose: 'project',
    notes: '',
    labels: []
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newLabel, setNewLabel] = useState<RentalLabel>({ key: '', value: '' });

  // 利用可能なデバイス一覧
  const availableDevices = useMemo(() => {
    return devices.filter(device => device.status === 'available');
  }, [devices]);

  // アクティブなユーザー一覧
  const activeUsers = useMemo(() => {
    return getActiveUsers();
  }, [getActiveUsers]);

  // フォームフィールドの変更
  const handleInputChange = (field: keyof RentalFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // エラーをクリア
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // ラベル追加
  const handleAddLabel = () => {
    if (newLabel.key.trim() && newLabel.value.trim()) {
      setFormData(prev => ({
        ...prev,
        labels: [...prev.labels, { ...newLabel }]
      }));
      setNewLabel({ key: '', value: '' });
    }
  };

  // ラベル削除
  const handleRemoveLabel = (index: number) => {
    setFormData(prev => ({
      ...prev,
      labels: prev.labels.filter((_, i) => i !== index)
    }));
  };

  // バリデーション
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.deviceId) {
      newErrors.deviceId = 'デバイスを選択してください';
    }

    if (!formData.userId) {
      newErrors.userId = 'ユーザーを選択してください';
    }

    if (!formData.startDate) {
      newErrors.startDate = '貸出開始日を選択してください';
    }

    if (!formData.expectedReturnDate) {
      newErrors.expectedReturnDate = '返却予定日を選択してください';
    }

    if (formData.startDate && formData.expectedReturnDate) {
      if (new Date(formData.startDate) > new Date(formData.expectedReturnDate)) {
        newErrors.expectedReturnDate = '返却予定日は貸出開始日以降の日付を選択してください';
      }
    }

    // 過去日の開始日チェック（警告）
    if (formData.startDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startDate = new Date(formData.startDate);
      startDate.setHours(0, 0, 0, 0);
      
      if (startDate < today) {
        newErrors.startDate = '過去の日付が選択されています。よろしいですか？';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // フォーム送信
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const rental = await createRental(formData);
      if (rental) {
        // 成功時は貸出一覧にリダイレクト
        navigate('/rentals');
      }
    } catch (error) {
      console.error('貸出登録エラー:', error);
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, createRental, navigate]);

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

  // 目的の日本語表示
  const getPurposeOptions = (): { value: RentalPurpose; label: string }[] => [
    { value: 'business_trip', label: '出張' },
    { value: 'home_work', label: '在宅勤務' },
    { value: 'project', label: 'プロジェクト' },
    { value: 'presentation', label: 'プレゼンテーション' },
    { value: 'training', label: '研修・トレーニング' },
    { value: 'other', label: 'その他' }
  ];

  if (devicesLoading || usersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">データを読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate('/rentals')}
            className="text-gray-600 hover:text-gray-800 mr-4"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">新規貸出登録</h1>
        </div>

        {rentalError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="text-red-800">{rentalError}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">基本情報</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* デバイス選択 */}
              <div>
                <label htmlFor="deviceId" className="block text-sm font-medium text-gray-700 mb-1">
                  デバイス <span className="text-red-500">*</span>
                </label>
                <select
                  id="deviceId"
                  value={formData.deviceId}
                  onChange={(e) => handleInputChange('deviceId', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.deviceId ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">デバイスを選択してください</option>
                  {availableDevices.map(device => (
                    <option key={device.id} value={device.id}>
                      {device.name} ({device.manufacturer} {device.model})
                    </option>
                  ))}
                </select>
                {errors.deviceId && (
                  <p className="mt-1 text-sm text-red-600">{errors.deviceId}</p>
                )}
                {availableDevices.length === 0 && (
                  <p className="mt-1 text-sm text-yellow-600">現在利用可能なデバイスがありません</p>
                )}
              </div>

              {/* ユーザー選択 */}
              <div>
                <label htmlFor="userId" className="block text-sm font-medium text-gray-700 mb-1">
                  貸出先ユーザー <span className="text-red-500">*</span>
                </label>
                <select
                  id="userId"
                  value={formData.userId}
                  onChange={(e) => handleInputChange('userId', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.userId ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">ユーザーを選択してください</option>
                  {activeUsers.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.lastName} {user.firstName} ({user.employeeId}) - {getDepartmentName(user.department)}
                    </option>
                  ))}
                </select>
                {errors.userId && (
                  <p className="mt-1 text-sm text-red-600">{errors.userId}</p>
                )}
              </div>

              {/* 貸出開始日 */}
              <div>
                <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
                  貸出開始日 <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="startDate"
                  value={formData.startDate}
                  onChange={(e) => handleInputChange('startDate', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.startDate ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.startDate && (
                  <p className={`mt-1 text-sm ${errors.startDate.includes('過去') ? 'text-yellow-600' : 'text-red-600'}`}>
                    {errors.startDate}
                  </p>
                )}
              </div>

              {/* 返却予定日 */}
              <div>
                <label htmlFor="expectedReturnDate" className="block text-sm font-medium text-gray-700 mb-1">
                  返却予定日 <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="expectedReturnDate"
                  value={formData.expectedReturnDate}
                  onChange={(e) => handleInputChange('expectedReturnDate', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.expectedReturnDate ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.expectedReturnDate && (
                  <p className="mt-1 text-sm text-red-600">{errors.expectedReturnDate}</p>
                )}
              </div>

              {/* 目的 */}
              <div>
                <label htmlFor="purpose" className="block text-sm font-medium text-gray-700 mb-1">
                  貸出目的 <span className="text-red-500">*</span>
                </label>
                <select
                  id="purpose"
                  value={formData.purpose}
                  onChange={(e) => handleInputChange('purpose', e.target.value as RentalPurpose)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {getPurposeOptions().map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 備考 */}
            <div className="mt-6">
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                備考・コメント
              </label>
              <textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="貸出に関する備考やコメントがあれば入力してください"
              />
            </div>
          </div>

          {/* ラベル設定 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">ラベル（任意）</h2>
            
            {/* 新しいラベル追加 */}
            <div className="flex gap-3 mb-4">
              <div className="flex-1">
                <input
                  type="text"
                  value={newLabel.key}
                  onChange={(e) => setNewLabel(prev => ({ ...prev, key: e.target.value }))}
                  placeholder="キー（例：プロジェクト）"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  value={newLabel.value}
                  onChange={(e) => setNewLabel(prev => ({ ...prev, value: e.target.value }))}
                  placeholder="値（例：モバイルアプリ開発）"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={handleAddLabel}
                disabled={!newLabel.key.trim() || !newLabel.value.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                追加
              </button>
            </div>

            {/* 既存のラベル一覧 */}
            {formData.labels.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">設定済みラベル</h3>
                <div className="space-y-2">
                  {formData.labels.map((label, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
                      <span className="text-sm">
                        <strong>{label.key}:</strong> {label.value}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveLabel(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 送信ボタン */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/rentals')}
              className="px-6 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={isSubmitting || rentalLoading || availableDevices.length === 0}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? '登録中...' : '貸出登録'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RentalNew;