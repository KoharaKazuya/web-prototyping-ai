import { Link } from 'react-router';

export default function RentalNew() {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link to="/rentals" className="text-gray-600 hover:text-gray-900">
          ← 貸出管理に戻る
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">新規貸出登録</h2>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">貸出情報</h3>
        </div>
        <div className="p-6">
          <form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  貸出者 <span className="text-red-500">*</span>
                </label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">選択してください</option>
                  <option value="1">田中 太郎 (営業部)</option>
                  <option value="2">佐藤 花子 (開発部)</option>
                  <option value="3">鈴木 次郎 (マーケティング部)</option>
                  <option value="4">高橋 美咲 (人事部)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  デバイス <span className="text-red-500">*</span>
                </label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">選択してください</option>
                  <option value="1">MacBook Pro 16インチ #001 (利用可能)</option>
                  <option value="2">iPad Pro 12.9インチ #002 (利用可能)</option>
                  <option value="3">Dell XPS 13 #004 (利用可能)</option>
                  <option value="4">Surface Pro 9 #005 (利用可能)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  貸出開始日 <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  defaultValue={new Date().toISOString().split('T')[0]}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  返却予定日 <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                利用目的 <span className="text-red-500">*</span>
              </label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">選択してください</option>
                <option value="business_trip">出張</option>
                <option value="home_work">在宅勤務</option>
                <option value="project">プロジェクト作業</option>
                <option value="presentation">プレゼンテーション</option>
                <option value="training">研修・トレーニング</option>
                <option value="other">その他</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                備考
              </label>
              <textarea
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="貸出に関する追加情報があれば記入してください..."
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-blue-900 mb-2">貸出時の注意事項</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• デバイスは丁寧に取り扱ってください</li>
                <li>• 返却期限を厳守してください</li>
                <li>• 故障や紛失の場合は速やかに管理者にご連絡ください</li>
                <li>• 個人情報の取り扱いにはご注意ください</li>
              </ul>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="agreement"
                className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="agreement" className="ml-2 text-sm text-gray-700">
                上記の注意事項に同意します <span className="text-red-500">*</span>
              </label>
            </div>

            <div className="flex justify-end space-x-4">
              <Link
                to="/rentals"
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                キャンセル
              </Link>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                貸出登録
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}