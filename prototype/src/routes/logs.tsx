export default function Logs() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">操作ログ</h2>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">システム操作履歴</h3>
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="ユーザー名 / 操作で検索..."
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>すべての操作</option>
                <option>デバイス登録</option>
                <option>デバイス編集</option>
                <option>貸出登録</option>
                <option>返却処理</option>
                <option>ユーザー登録</option>
                <option>ユーザー編集</option>
                <option>設定変更</option>
              </select>
              <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>今日</option>
                <option>過去3日</option>
                <option>過去1週間</option>
                <option>過去1ヶ月</option>
                <option>カスタム期間</option>
              </select>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {/* ログエントリ */}
            <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 text-sm">✓</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">
                    デバイス返却処理
                  </p>
                  <p className="text-sm text-gray-500">
                    2024-01-15 14:23:45
                  </p>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  佐藤 花子が「MacBook Pro 16インチ #001」の返却処理を実行しました
                </p>
                <div className="flex items-center mt-2 space-x-4">
                  <span className="text-xs text-gray-500">実行者: 管理者 佐藤 花子</span>
                  <span className="text-xs text-gray-500">IP: 192.168.1.100</span>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 text-sm">+</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">
                    新規貸出登録
                  </p>
                  <p className="text-sm text-gray-500">
                    2024-01-15 11:15:22
                  </p>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  田中 太郎に「iPad Pro 12.9インチ #003」を貸出登録しました
                </p>
                <div className="flex items-center mt-2 space-x-4">
                  <span className="text-xs text-gray-500">実行者: 管理者 山田 一郎</span>
                  <span className="text-xs text-gray-500">IP: 192.168.1.105</span>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 text-sm">✏️</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">
                    デバイス情報更新
                  </p>
                  <p className="text-sm text-gray-500">
                    2024-01-15 09:45:13
                  </p>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  「Surface Pro 9 #005」のデバイス情報を更新しました
                </p>
                <div className="flex items-center mt-2 space-x-4">
                  <span className="text-xs text-gray-500">実行者: 管理者 佐藤 花子</span>
                  <span className="text-xs text-gray-500">IP: 192.168.1.100</span>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                  <span className="text-orange-600 text-sm">👤</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">
                    新規ユーザー登録
                  </p>
                  <p className="text-sm text-gray-500">
                    2024-01-14 16:30:45
                  </p>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  高橋 美咲（人事部）を新規ユーザーとして登録しました
                </p>
                <div className="flex items-center mt-2 space-x-4">
                  <span className="text-xs text-gray-500">実行者: システム管理者 システム管理者</span>
                  <span className="text-xs text-gray-500">IP: 192.168.1.10</span>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                  <span className="text-red-600 text-sm">🚨</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">
                    返却期限超過アラート
                  </p>
                  <p className="text-sm text-gray-500">
                    2024-01-14 00:00:00
                  </p>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  鈴木 次郎の「Dell XPS 13 #004」が返却期限を3日超過しました
                </p>
                <div className="flex items-center mt-2 space-x-4">
                  <span className="text-xs text-gray-500">実行者: システム自動処理</span>
                  <span className="text-xs text-gray-500">IP: -</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              全 1,234 件中 1-10 件を表示
            </div>
            <div className="flex items-center space-x-2">
              <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-500 bg-gray-100">
                前へ
              </button>
              <button className="px-3 py-1 border border-gray-300 rounded text-sm bg-blue-600 text-white">
                1
              </button>
              <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50">
                2
              </button>
              <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50">
                3
              </button>
              <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50">
                次へ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}