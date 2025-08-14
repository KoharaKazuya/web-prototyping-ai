import { useState, useEffect } from 'react';
import type { Device, DeviceFormData, DeviceCategory, DeviceOS } from '../types';

interface DeviceFormProps {
  initialData?: Device;
  onSubmit: (data: DeviceFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const categoryOptions: { value: DeviceCategory; label: string }[] = [
  { value: 'smartphone', label: 'スマートフォン' },
  { value: 'tablet', label: 'タブレット' },
  { value: 'laptop', label: 'ノートPC' },
  { value: 'desktop', label: 'デスクトップPC' },
  { value: 'other', label: 'その他' },
];

const osOptions: { value: DeviceOS; label: string }[] = [
  { value: 'ios', label: 'iOS' },
  { value: 'android', label: 'Android' },
  { value: 'windows', label: 'Windows' },
  { value: 'macos', label: 'macOS' },
  { value: 'linux', label: 'Linux' },
  { value: 'other', label: 'その他' },
];

export default function DeviceForm({ initialData, onSubmit, onCancel, isLoading = false }: DeviceFormProps) {
  const [formData, setFormData] = useState<DeviceFormData>({
    name: '',
    category: 'laptop',
    manufacturer: '',
    model: '',
    serialNumber: '',
    os: 'windows',
    version: '',
    purchaseDate: '',
    notes: '',
    images: [],
  });

  const [errors, setErrors] = useState<Partial<Record<keyof DeviceFormData, string>>>({});

  // 初期データがある場合（編集モード）はフォームに設定
  useEffect(() => {
    if (initialData) {
      console.log('DeviceForm: 初期データを設定します', initialData);
      setFormData({
        name: initialData.name || '',
        category: initialData.category || 'laptop',
        manufacturer: initialData.manufacturer || '',
        model: initialData.model || '',
        serialNumber: initialData.serialNumber || '',
        os: initialData.os || 'windows',
        version: initialData.version || '',
        purchaseDate: initialData.purchaseDate || '',
        notes: initialData.notes || '',
        images: initialData.images || [],
      });
    }
  }, [initialData]);

  // バリデーション
  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof DeviceFormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'デバイス名は必須です';
    }

    if (!formData.category) {
      newErrors.category = '種類を選択してください';
    }

    if (!formData.serialNumber.trim()) {
      newErrors.serialNumber = '製造番号は必須です';
    }

    if (!formData.os) {
      newErrors.os = 'OSを選択してください';
    }

    if (!formData.purchaseDate) {
      newErrors.purchaseDate = '購入日は必須です';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // フォーム送信
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  // 入力値変更
  const handleChange = (field: keyof DeviceFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // エラーをクリア
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  // ファイル選択（プロトタイプなので実際のアップロードは行わない）
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const filePaths = files.map(file => URL.createObjectURL(file)); // プロトタイプ用の仮パス
    setFormData(prev => ({ ...prev, images: [...(prev.images || []), ...filePaths] }));
  };

  // 画像削除
  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images?.filter((_, i) => i !== index) || []
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* デバイス名 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            デバイス名 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="例：MacBook Pro 16インチ #001"
            disabled={isLoading}
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
        </div>

        {/* 種類 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            種類 <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.category ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={isLoading}
          >
            {categoryOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* メーカー */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            メーカー
          </label>
          <input
            type="text"
            value={formData.manufacturer}
            onChange={(e) => handleChange('manufacturer', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例：Apple"
            disabled={isLoading}
          />
        </div>

        {/* モデル名 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            モデル名
          </label>
          <input
            type="text"
            value={formData.model}
            onChange={(e) => handleChange('model', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例：MacBook Pro 16-inch"
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 製造番号 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            製造番号 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.serialNumber}
            onChange={(e) => handleChange('serialNumber', e.target.value)}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.serialNumber ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="例：C02XK1234567"
            disabled={isLoading}
          />
          {errors.serialNumber && <p className="mt-1 text-sm text-red-600">{errors.serialNumber}</p>}
        </div>

        {/* OS */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            OS <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.os}
            onChange={(e) => handleChange('os', e.target.value)}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.os ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={isLoading}
          >
            {osOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.os && <p className="mt-1 text-sm text-red-600">{errors.os}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* バージョン */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            バージョン
          </label>
          <input
            type="text"
            value={formData.version}
            onChange={(e) => handleChange('version', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例：14.5"
            disabled={isLoading}
          />
        </div>

        {/* 購入日 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            購入日 <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.purchaseDate}
            onChange={(e) => handleChange('purchaseDate', e.target.value)}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.purchaseDate ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={isLoading}
          />
          {errors.purchaseDate && <p className="mt-1 text-sm text-red-600">{errors.purchaseDate}</p>}
        </div>
      </div>

      {/* 画像アップロード */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          画像（複数選択可能）
        </label>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={isLoading}
        />
        {formData.images && formData.images.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-3">
            {formData.images.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={image}
                  alt={`デバイス画像 ${index + 1}`}
                  className="w-20 h-20 object-cover rounded-lg border border-gray-300"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                  disabled={isLoading}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
        <p className="mt-1 text-sm text-gray-500">
          ※ プロトタイプ版では実際のアップロードは行われません
        </p>
      </div>

      {/* 備考 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          備考
        </label>
        <textarea
          rows={4}
          value={formData.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="デバイスに関する追加情報があれば記入してください..."
          disabled={isLoading}
        />
      </div>

      {/* ボタン */}
      <div className="flex justify-end space-x-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          disabled={isLoading}
        >
          キャンセル
        </button>
        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isLoading}
        >
          {isLoading ? '処理中...' : initialData ? '更新' : '登録'}
        </button>
      </div>
    </form>
  );
}