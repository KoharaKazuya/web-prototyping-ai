import { Link } from 'react-router';

interface QuickActionProps {
  title: string;
  description: string;
  icon: string;
  to: string;
  color: 'blue' | 'green' | 'orange' | 'purple';
  onClick?: () => void;
}

function QuickActionCard({ title, description, icon, to, color, onClick }: QuickActionProps) {
  const colorClasses = {
    blue: 'border-blue-200 hover:border-blue-300 hover:bg-blue-50',
    green: 'border-green-200 hover:border-green-300 hover:bg-green-50',
    orange: 'border-orange-200 hover:border-orange-300 hover:bg-orange-50',
    purple: 'border-purple-200 hover:border-purple-300 hover:bg-purple-50',
  };

  const iconColorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    orange: 'bg-orange-100 text-orange-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  const content = (
    <div className={`bg-white border-2 rounded-lg p-6 transition-all duration-200 cursor-pointer ${colorClasses[color]}`}>
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${iconColorClasses[color]}`}>
          <span className="text-2xl">{icon}</span>
        </div>
        <div className="ml-4">
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>
        <div className="ml-auto">
          <span className="text-gray-400">→</span>
        </div>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button onClick={onClick} className="w-full text-left">
        {content}
      </button>
    );
  }

  return (
    <Link to={to} className="block">
      {content}
    </Link>
  );
}

export function DashboardQuickActions() {
  const handleExport = () => {
    // CSV エクスポート機能（モック）
    const csvData = [
      ['ID', 'デバイス名', 'ユーザー', '貸出日', '返却予定日', '状態'],
      ['001', 'MacBook Pro 001', '田中太郎', '2025-08-10', '2025-08-17', 'アクティブ'],
      ['002', 'iPad Pro 002', '佐藤花子', '2025-08-12', '2025-08-19', 'アクティブ'],
      // 実際のデータはuseRentals()から取得
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `rental_data_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleQuickReturn = () => {
    // 返却処理のクイックアクセス（モック）
    const deviceId = prompt('返却するデバイスのIDを入力してください:');
    if (deviceId) {
      // 実際の実装では返却処理を行う
      alert(`デバイス ${deviceId} の返却処理を開始します。\n（実際の実装では返却画面に遷移します）`);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">クイックアクション</h3>
        <p className="text-sm text-gray-600 mt-1">よく使用する操作への素早いアクセス</p>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <QuickActionCard
            title="新規貸出登録"
            description="デバイスの貸出を開始"
            icon="📦"
            to="/rental-new"
            color="blue"
          />
          
          <QuickActionCard
            title="新規デバイス登録"
            description="新しいデバイスを追加"
            icon="➕"
            to="/device-new"
            color="green"
          />
          
          <QuickActionCard
            title="返却処理"
            description="デバイスの返却を実行"
            icon="↩️"
            to="#"
            color="orange"
            onClick={handleQuickReturn}
          />
          
          <QuickActionCard
            title="データエクスポート"
            description="CSV形式でデータを出力"
            icon="📊"
            to="#"
            color="purple"
            onClick={handleExport}
          />
        </div>

        {/* 追加のショートカット */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-3">その他のショートカット</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link
              to="/devices"
              className="flex items-center p-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <span className="mr-2">💻</span>
              デバイス一覧
            </Link>
            
            <Link
              to="/users"
              className="flex items-center p-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <span className="mr-2">👥</span>
              ユーザー一覧
            </Link>
            
            <Link
              to="/rentals"
              className="flex items-center p-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <span className="mr-2">📋</span>
              貸出履歴
            </Link>
            
            <Link
              to="/logs"
              className="flex items-center p-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <span className="mr-2">📜</span>
              操作ログ
            </Link>
            
            <Link
              to="/settings"
              className="flex items-center p-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <span className="mr-2">⚙️</span>
              システム設定
            </Link>
            
            <button
              onClick={() => window.location.reload()}
              className="flex items-center p-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <span className="mr-2">🔄</span>
              データ更新
            </button>
            
            <Link
              to="/rental-history"
              className="flex items-center p-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <span className="mr-2">📈</span>
              分析レポート
            </Link>
            
            <button
              onClick={() => alert('ヘルプドキュメントを開きます（実装予定）')}
              className="flex items-center p-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <span className="mr-2">❓</span>
              ヘルプ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}