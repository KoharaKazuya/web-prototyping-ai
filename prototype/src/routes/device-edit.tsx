import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useDevices } from '../hooks/useDevices';
import { useToastContext } from '../components/Layout';
import DeviceForm from '../components/DeviceForm';
import type { Device, DeviceFormData } from '../types';

export default function DeviceEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getDeviceById, updateDevice, loading } = useDevices();
  const toast = useToastContext();
  
  const [device, setDevice] = useState<Device | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  // デバイス情報の取得
  useEffect(() => {
    if (!id) {
      setNotFound(true);
      return;
    }

    // useDevicesのロードが完了してからデバイスを取得
    if (loading) {
      console.log('DeviceEdit: useDevices読み込み中...');
      return;
    }

    // デバイスデータの非同期取得をシミュレート
    const loadDevice = async () => {
      try {
        console.log('DeviceEdit: デバイスID', id, 'でデータを取得します');
        const deviceData = getDeviceById(id);
        console.log('DeviceEdit: 取得したデバイスデータ', deviceData);
        if (deviceData) {
          setDevice(deviceData);
        } else {
          console.warn('DeviceEdit: デバイスが見つかりません', id);
          setNotFound(true);
        }
      } catch (error) {
        console.error('デバイス情報の取得に失敗しました:', error);
        setNotFound(true);
      }
    };

    loadDevice();
  }, [id, getDeviceById, loading]);

  // フォーム送信処理
  const handleSubmit = async (data: DeviceFormData) => {
    if (!id) return;
    
    setIsLoading(true);
    try {
      await updateDevice(id, data);
      toast.success('デバイス情報を更新しました');
      navigate('/devices');
    } catch (error) {
      toast.error('デバイス情報の更新に失敗しました');
      console.error('Device update error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // キャンセル処理
  const handleCancel = () => {
    navigate('/devices');
  };

  // デバイスが見つからない場合
  if (notFound) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link to="/devices" className="text-gray-600 hover:text-gray-900">
            ← デバイス管理に戻る
          </Link>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">デバイス編集</h2>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6 text-center">
            <div className="text-gray-500 mb-4">
              指定されたデバイスが見つかりません
            </div>
            <Link
              to="/devices"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              デバイス一覧に戻る
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // デバイス情報がまだ読み込まれていない場合
  if (loading || (!device && !notFound)) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link to="/devices" className="text-gray-600 hover:text-gray-900">
            ← デバイス管理に戻る
          </Link>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">データを読み込み中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link to="/devices" className="text-gray-600 hover:text-gray-900">
          ← デバイス管理に戻る
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">デバイス編集</h2>
        <div className="text-sm text-gray-500">
          デバイスID: {device?.id}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">デバイス情報</h3>
          <p className="text-sm text-gray-600 mt-1">
            現在のデバイス: {device?.name}
          </p>
        </div>
        <div className="p-6">
          <DeviceForm
            initialData={device || undefined}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}