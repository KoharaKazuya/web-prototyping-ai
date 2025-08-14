import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useDevices } from '../hooks/useDevices';
import { useToastContext } from '../components/Layout';
import DeviceForm from '../components/DeviceForm';
import type { DeviceFormData } from '../types';

export default function DeviceNew() {
  const navigate = useNavigate();
  const { createDevice } = useDevices();
  const toast = useToastContext();
  const [isLoading, setIsLoading] = useState(false);

  // フォーム送信処理
  const handleSubmit = async (data: DeviceFormData) => {
    setIsLoading(true);
    try {
      await createDevice(data);
      toast.success('デバイスを登録しました');
      navigate('/devices');
    } catch (error) {
      toast.error('デバイスの登録に失敗しました');
      console.error('Device creation error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // キャンセル処理
  const handleCancel = () => {
    navigate('/devices');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link to="/devices" className="text-gray-600 hover:text-gray-900">
          ← デバイス管理に戻る
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">新規デバイス登録</h2>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">デバイス情報</h3>
        </div>
        <div className="p-6">
          <DeviceForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}