import { useState } from 'react';
import { useLabels, validateLabelValue } from '../hooks/useLabels';
import type { Label, LabelDefinition, LabelTarget } from '../types';

interface LabelInputProps {
  targetType: LabelTarget;
  labels: Label[];
  onChange: (labels: Label[]) => void;
  className?: string;
}

export const LabelInput: React.FC<LabelInputProps> = ({
  targetType,
  labels,
  onChange,
  className = ''
}) => {
  const { labelDefinitions, loading } = useLabels();
  const [newLabelKey, setNewLabelKey] = useState('');
  const [newLabelValue, setNewLabelValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // このターゲットタイプに適用可能なラベル定義をフィルター
  const applicableDefinitions = labelDefinitions.filter(def => 
    def.applicableTargets.includes(targetType)
  );

  // 選択済みのラベルキーを取得
  const usedKeys = labels.map(label => label.key);

  // 選択可能なラベル定義（まだ使用されていないもの）
  const availableDefinitions = applicableDefinitions.filter(def => 
    !usedKeys.includes(def.key)
  );

  // ラベル追加処理
  const handleAddLabel = () => {
    if (!newLabelKey || !newLabelValue.trim()) {
      setValidationError('ラベルキーと値を入力してください');
      return;
    }

    const definition = labelDefinitions.find(def => def.key === newLabelKey);
    if (!definition) {
      setValidationError('無効なラベルキーです');
      return;
    }

    // バリデーション
    const validation = validateLabelValue(definition, newLabelValue);
    if (!validation.isValid) {
      setValidationError(validation.errorMessage || 'バリデーションエラー');
      return;
    }

    // 重複チェック
    if (labels.some(label => label.key === newLabelKey)) {
      setValidationError('このラベルキーは既に使用されています');
      return;
    }

    // ラベル追加
    const newLabel: Label = {
      key: newLabelKey,
      value: newLabelValue.trim()
    };

    onChange([...labels, newLabel]);
    setNewLabelKey('');
    setNewLabelValue('');
    setValidationError(null);
  };

  // ラベル削除処理
  const handleRemoveLabel = (keyToRemove: string) => {
    onChange(labels.filter(label => label.key !== keyToRemove));
  };

  // ラベル値変更処理
  const handleLabelValueChange = (key: string, value: string) => {
    const definition = labelDefinitions.find(def => def.key === key);
    if (definition) {
      const validation = validateLabelValue(definition, value);
      if (!validation.isValid) {
        setValidationError(validation.errorMessage || 'バリデーションエラー');
        return;
      }
    }

    onChange(labels.map(label => 
      label.key === key ? { ...label, value } : label
    ));
    setValidationError(null);
  };

  // ラベル定義を取得
  const getLabelDefinition = (key: string): LabelDefinition | undefined => {
    return labelDefinitions.find(def => def.key === key);
  };

  // 入力フィールドを生成
  const renderValueInput = (definition: LabelDefinition, value: string, onChange: (value: string) => void) => {
    const baseClass = "flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

    switch (definition.dataType) {
      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={baseClass}
          >
            <option value="">選択してください</option>
            {definition.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case 'boolean':
        return (
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={baseClass}
          >
            <option value="">選択してください</option>
            <option value="true">はい</option>
            <option value="false">いいえ</option>
          </select>
        );

      case 'date':
        return (
          <input
            type="date"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={baseClass}
            min={definition.validation?.minDate}
            max={definition.validation?.maxDate}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={baseClass}
            placeholder={definition.description}
            min={definition.validation?.min}
            max={definition.validation?.max}
          />
        );

      default: // string
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={baseClass}
            placeholder={definition.description}
            minLength={definition.validation?.minLength}
            maxLength={definition.validation?.maxLength}
            pattern={definition.validation?.pattern}
          />
        );
    }
  };

  if (loading) {
    return <div className="text-sm text-gray-500">ラベル定義を読み込み中...</div>;
  }

  return (
    <div className={className}>
      <div className="space-y-4">
        {/* 既存のラベル一覧 */}
        {labels.map((label) => {
          const definition = getLabelDefinition(label.key);
          if (!definition) return null;

          return (
            <div key={label.key} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0 w-32">
                <label className="text-sm font-medium text-gray-700">
                  {definition.name}
                  {definition.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                {definition.description && (
                  <p className="text-xs text-gray-500 mt-1">{definition.description}</p>
                )}
              </div>
              <div className="flex-1">
                {renderValueInput(
                  definition,
                  label.value,
                  (value) => handleLabelValueChange(label.key, value)
                )}
              </div>
              <button
                type="button"
                onClick={() => handleRemoveLabel(label.key)}
                className="text-red-600 hover:text-red-800 text-sm font-medium"
              >
                削除
              </button>
            </div>
          );
        })}

        {/* 新しいラベル追加フォーム */}
        {availableDefinitions.length > 0 && (
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-3">ラベルを追加</h4>
            <div className="flex items-end space-x-3">
              <div className="flex-shrink-0 w-48">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ラベル
                </label>
                <select
                  value={newLabelKey}
                  onChange={(e) => {
                    setNewLabelKey(e.target.value);
                    setNewLabelValue('');
                    setValidationError(null);
                  }}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">選択してください</option>
                  {availableDefinitions.map((definition) => (
                    <option key={definition.key} value={definition.key}>
                      {definition.name}
                    </option>
                  ))}
                </select>
              </div>
              
              {newLabelKey && (
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    値
                  </label>
                  {(() => {
                    const definition = getLabelDefinition(newLabelKey);
                    if (!definition) return null;
                    return renderValueInput(definition, newLabelValue, setNewLabelValue);
                  })()}
                </div>
              )}
              
              <button
                type="button"
                onClick={handleAddLabel}
                disabled={!newLabelKey || !newLabelValue.trim()}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                追加
              </button>
            </div>
            
            {validationError && (
              <p className="mt-2 text-sm text-red-600">{validationError}</p>
            )}
          </div>
        )}

        {/* ラベル定義がない場合 */}
        {applicableDefinitions.length === 0 && (
          <div className="text-sm text-gray-500 text-center py-4">
            このタイプに適用可能なラベル定義がありません。
          </div>
        )}
      </div>
    </div>
  );
};

export default LabelInput;