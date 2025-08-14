import { useEffect, useState } from 'react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

interface ToastProps {
  message: ToastMessage;
  onRemove: (id: string) => void;
}

interface ToastContainerProps {
  messages: ToastMessage[];
  onRemove: (id: string) => void;
}

// 個別のトーストコンポーネント
export function Toast({ message, onRemove }: ToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // アニメーション用の遅延
    const showTimer = setTimeout(() => setIsVisible(true), 100);
    
    // 自動消去タイマー
    const duration = message.duration || 5000;
    const hideTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onRemove(message.id), 300); // フェードアウト完了後に削除
    }, duration);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [message.id, message.duration, onRemove]);

  const typeStyles = {
    success: 'bg-green-500 border-green-600',
    error: 'bg-red-500 border-red-600',
    warning: 'bg-yellow-500 border-yellow-600',
    info: 'bg-blue-500 border-blue-600',
  };

  const iconMap = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ⓘ',
  };

  return (
    <div
      className={`
        transform transition-all duration-300 ease-in-out
        ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
        max-w-md w-full ${typeStyles[message.type]} text-white rounded-lg shadow-lg border-l-4 p-4 flex items-center space-x-3
      `}
    >
      <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-white bg-opacity-20">
        <span className="text-sm font-bold">{iconMap[message.type]}</span>
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium">{message.message}</p>
      </div>
      <button
        onClick={() => onRemove(message.id)}
        className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
      >
        <span className="text-sm">×</span>
      </button>
    </div>
  );
}

// トーストコンテナコンポーネント
export function ToastContainer({ messages, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {messages.map(message => (
        <Toast key={message.id} message={message} onRemove={onRemove} />
      ))}
    </div>
  );
}

// トースト管理用のカスタムフック
export const useToast = () => {
  const [messages, setMessages] = useState<ToastMessage[]>([]);

  const addToast = (
    type: ToastMessage['type'],
    message: string,
    duration?: number
  ) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newMessage: ToastMessage = { id, type, message, duration };
    setMessages(prev => [...prev, newMessage]);
  };

  const removeToast = (id: string) => {
    setMessages(prev => prev.filter(msg => msg.id !== id));
  };

  const success = (message: string, duration?: number) => addToast('success', message, duration);
  const error = (message: string, duration?: number) => addToast('error', message, duration);
  const warning = (message: string, duration?: number) => addToast('warning', message, duration);
  const info = (message: string, duration?: number) => addToast('info', message, duration);

  return {
    messages,
    addToast,
    removeToast,
    success,
    error,
    warning,
    info,
  };
};