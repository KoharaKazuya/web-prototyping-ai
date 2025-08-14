import { useState, useEffect, useCallback } from 'react';
import type { 
  LabelDefinition, 
  LabelDefinitionFormData, 
  LabelValue, 
  LabelTarget, 
  LabelDataType,
  Label 
} from '../types';

const LABEL_DEFINITIONS_KEY = 'device-rental-label-definitions';
const LABEL_VALUES_KEY = 'device-rental-label-values';

// デフォルトのラベル定義を生成
const generateDefaultLabelDefinitions = (): LabelDefinition[] => {
  const now = new Date().toISOString();
  
  return [
    {
      id: 'label_def_1',
      key: 'team',
      name: 'チーム',
      description: '所属チーム名',
      dataType: 'select',
      required: false,
      options: ['フロントエンド', 'バックエンド', 'インフラ', 'QA', 'デザイン'],
      applicableTargets: ['user'],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'label_def_2',
      key: 'project',
      name: 'プロジェクト',
      description: '現在参加中のプロジェクト',
      dataType: 'string',
      required: false,
      validation: {
        maxLength: 50,
      },
      applicableTargets: ['user', 'device'],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'label_def_3',
      key: 'priority',
      name: '優先度',
      description: 'デバイスの優先度',
      dataType: 'select',
      required: false,
      options: ['高', '中', '低'],
      applicableTargets: ['device'],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'label_def_4',
      key: 'cost_center',
      name: 'コストセンター',
      description: '予算計上先',
      dataType: 'string',
      required: false,
      validation: {
        pattern: '^CC[0-9]{4}$',
      },
      applicableTargets: ['user', 'device'],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'label_def_5',
      key: 'security_level',
      name: 'セキュリティレベル',
      description: '機密レベル',
      dataType: 'select',
      required: false,
      options: ['公開', '社内限定', '機密', '極秘'],
      applicableTargets: ['device', 'rental'],
      createdAt: now,
      updatedAt: now,
    },
  ];
};

export const useLabels = () => {
  const [labelDefinitions, setLabelDefinitions] = useState<LabelDefinition[]>([]);
  const [labelValues, setLabelValues] = useState<LabelValue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ラベル定義を読み込む
  const loadLabelDefinitions = useCallback(() => {
    try {
      const stored = localStorage.getItem(LABEL_DEFINITIONS_KEY);
      if (stored) {
        setLabelDefinitions(JSON.parse(stored));
      } else {
        // 初回起動時はデフォルトラベル定義を設定
        const defaultDefinitions = generateDefaultLabelDefinitions();
        setLabelDefinitions(defaultDefinitions);
        localStorage.setItem(LABEL_DEFINITIONS_KEY, JSON.stringify(defaultDefinitions));
      }
    } catch (err) {
      setError('ラベル定義の読み込みに失敗しました');
      console.error('Failed to load label definitions:', err);
    }
  }, []);

  // ラベル値を読み込む
  const loadLabelValues = useCallback(() => {
    try {
      const stored = localStorage.getItem(LABEL_VALUES_KEY);
      if (stored) {
        setLabelValues(JSON.parse(stored));
      } else {
        setLabelValues([]);
      }
    } catch (err) {
      setError('ラベル値の読み込みに失敗しました');
      console.error('Failed to load label values:', err);
    }
  }, []);

  // ラベル定義を保存する
  const saveLabelDefinitions = useCallback((newDefinitions: LabelDefinition[]) => {
    try {
      localStorage.setItem(LABEL_DEFINITIONS_KEY, JSON.stringify(newDefinitions));
      setLabelDefinitions(newDefinitions);
    } catch (err) {
      setError('ラベル定義の保存に失敗しました');
      console.error('Failed to save label definitions:', err);
    }
  }, []);

  // ラベル値を保存する
  const saveLabelValues = useCallback((newValues: LabelValue[]) => {
    try {
      localStorage.setItem(LABEL_VALUES_KEY, JSON.stringify(newValues));
      setLabelValues(newValues);
    } catch (err) {
      setError('ラベル値の保存に失敗しました');
      console.error('Failed to save label values:', err);
    }
  }, []);

  // 新規ラベル定義作成
  const createLabelDefinition = useCallback(async (data: LabelDefinitionFormData): Promise<LabelDefinition> => {
    const now = new Date().toISOString();
    
    // キーの重複チェック
    if (labelDefinitions.some(def => def.key === data.key)) {
      throw new Error('このキーは既に使用されています');
    }
    
    const newDefinition: LabelDefinition = {
      id: `label_def_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    
    const updatedDefinitions = [...labelDefinitions, newDefinition];
    saveLabelDefinitions(updatedDefinitions);
    return newDefinition;
  }, [labelDefinitions, saveLabelDefinitions]);

  // ラベル定義更新
  const updateLabelDefinition = useCallback(async (id: string, data: Partial<LabelDefinitionFormData>): Promise<LabelDefinition | null> => {
    const definitionIndex = labelDefinitions.findIndex(def => def.id === id);
    if (definitionIndex === -1) {
      setError('更新対象のラベル定義が見つかりません');
      return null;
    }

    const updatedDefinition: LabelDefinition = {
      ...labelDefinitions[definitionIndex],
      ...data,
      updatedAt: new Date().toISOString(),
    };

    const updatedDefinitions = [...labelDefinitions];
    updatedDefinitions[definitionIndex] = updatedDefinition;
    saveLabelDefinitions(updatedDefinitions);
    return updatedDefinition;
  }, [labelDefinitions, saveLabelDefinitions]);

  // ラベル定義削除
  const deleteLabelDefinition = useCallback(async (id: string): Promise<boolean> => {
    // このラベル定義を使用している値があるかチェック
    const usedValues = labelValues.filter(value => value.definitionId === id);
    if (usedValues.length > 0) {
      setError('このラベル定義は使用中のため削除できません');
      return false;
    }

    const updatedDefinitions = labelDefinitions.filter(def => def.id !== id);
    saveLabelDefinitions(updatedDefinitions);
    return true;
  }, [labelDefinitions, labelValues, saveLabelDefinitions]);

  // 特定のターゲットタイプに適用可能なラベル定義を取得
  const getLabelDefinitionsForTarget = useCallback((target: LabelTarget): LabelDefinition[] => {
    return labelDefinitions.filter(def => def.applicableTargets.includes(target));
  }, [labelDefinitions]);

  // ラベル値の設定
  const setLabelValue = useCallback(async (
    targetType: LabelTarget,
    targetId: string,
    definitionId: string,
    value: string
  ): Promise<LabelValue> => {
    const definition = labelDefinitions.find(def => def.id === definitionId);
    if (!definition) {
      throw new Error('ラベル定義が見つかりません');
    }

    // バリデーション
    const validationResult = validateLabelValue(definition, value);
    if (!validationResult.isValid) {
      throw new Error(validationResult.errorMessage);
    }

    const now = new Date().toISOString();
    
    // 既存の値を更新または新規作成
    const existingValueIndex = labelValues.findIndex(
      lv => lv.targetType === targetType && lv.targetId === targetId && lv.definitionId === definitionId
    );

    let newLabelValue: LabelValue;
    let updatedValues: LabelValue[];

    if (existingValueIndex >= 0) {
      // 既存値を更新
      newLabelValue = {
        ...labelValues[existingValueIndex],
        value,
        updatedAt: now,
      };
      updatedValues = [...labelValues];
      updatedValues[existingValueIndex] = newLabelValue;
    } else {
      // 新規作成
      newLabelValue = {
        definitionId,
        key: definition.key,
        value,
        targetType,
        targetId,
        createdAt: now,
        updatedAt: now,
      };
      updatedValues = [...labelValues, newLabelValue];
    }

    saveLabelValues(updatedValues);
    return newLabelValue;
  }, [labelDefinitions, labelValues, saveLabelValues]);

  // ラベル値の削除
  const removeLabelValue = useCallback(async (
    targetType: LabelTarget,
    targetId: string,
    definitionId: string
  ): Promise<boolean> => {
    const updatedValues = labelValues.filter(
      lv => !(lv.targetType === targetType && lv.targetId === targetId && lv.definitionId === definitionId)
    );
    saveLabelValues(updatedValues);
    return true;
  }, [labelValues, saveLabelValues]);

  // 特定のターゲットのラベル値を取得
  const getLabelsForTarget = useCallback((targetType: LabelTarget, targetId: string): Label[] => {
    const values = labelValues.filter(lv => lv.targetType === targetType && lv.targetId === targetId);
    return values.map(value => ({
      key: value.key,
      value: value.value,
    }));
  }, [labelValues]);

  // ターゲットのラベル値を一括設定
  const setLabelsForTarget = useCallback(async (
    targetType: LabelTarget,
    targetId: string,
    labels: Label[]
  ): Promise<void> => {
    // 既存のラベルを削除
    const otherValues = labelValues.filter(
      lv => !(lv.targetType === targetType && lv.targetId === targetId)
    );

    // 新しいラベル値を作成
    const now = new Date().toISOString();
    const newValues: LabelValue[] = [];

    for (const label of labels) {
      const definition = labelDefinitions.find(def => def.key === label.key);
      if (!definition) {
        console.warn(`ラベル定義が見つかりません: ${label.key}`);
        continue;
      }

      // バリデーション
      const validationResult = validateLabelValue(definition, label.value);
      if (!validationResult.isValid) {
        throw new Error(`${definition.name}: ${validationResult.errorMessage}`);
      }

      newValues.push({
        definitionId: definition.id,
        key: label.key,
        value: label.value,
        targetType,
        targetId,
        createdAt: now,
        updatedAt: now,
      });
    }

    const updatedValues = [...otherValues, ...newValues];
    saveLabelValues(updatedValues);
  }, [labelDefinitions, labelValues, saveLabelValues]);

  // 初期化
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        loadLabelDefinitions();
        loadLabelValues();
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [loadLabelDefinitions, loadLabelValues]);

  return {
    // ラベル定義
    labelDefinitions,
    createLabelDefinition,
    updateLabelDefinition,
    deleteLabelDefinition,
    getLabelDefinitionsForTarget,
    
    // ラベル値
    labelValues,
    setLabelValue,
    removeLabelValue,
    getLabelsForTarget,
    setLabelsForTarget,
    
    // 共通
    loading,
    error,
    refreshLabels: () => {
      loadLabelDefinitions();
      loadLabelValues();
    },
  };
};

// ラベル値のバリデーション
export const validateLabelValue = (definition: LabelDefinition, value: string): { isValid: boolean; errorMessage?: string } => {
  // 必須チェック
  if (definition.required && (!value || value.trim() === '')) {
    return { isValid: false, errorMessage: '必須項目です' };
  }

  // 空の場合は必須でなければOK
  if (!value || value.trim() === '') {
    return { isValid: true };
  }

  const { validation } = definition;
  if (!validation) {
    return { isValid: true };
  }

  // データ型別バリデーション
  switch (definition.dataType) {
    case 'number':
      const numValue = parseFloat(value);
      if (isNaN(numValue)) {
        return { isValid: false, errorMessage: '数値を入力してください' };
      }
      if (validation.min !== undefined && numValue < validation.min) {
        return { isValid: false, errorMessage: `${validation.min}以上の値を入力してください` };
      }
      if (validation.max !== undefined && numValue > validation.max) {
        return { isValid: false, errorMessage: `${validation.max}以下の値を入力してください` };
      }
      break;

    case 'date':
      const dateValue = new Date(value);
      if (isNaN(dateValue.getTime())) {
        return { isValid: false, errorMessage: '有効な日付を入力してください' };
      }
      if (validation.minDate && value < validation.minDate) {
        return { isValid: false, errorMessage: `${validation.minDate}以降の日付を入力してください` };
      }
      if (validation.maxDate && value > validation.maxDate) {
        return { isValid: false, errorMessage: `${validation.maxDate}以前の日付を入力してください` };
      }
      break;

    case 'boolean':
      if (!['true', 'false'].includes(value.toLowerCase())) {
        return { isValid: false, errorMessage: 'true または false を入力してください' };
      }
      break;

    case 'select':
      if (definition.options && !definition.options.includes(value)) {
        return { isValid: false, errorMessage: '有効な選択肢を選んでください' };
      }
      break;

    case 'string':
    default:
      if (validation.minLength !== undefined && value.length < validation.minLength) {
        return { isValid: false, errorMessage: `${validation.minLength}文字以上で入力してください` };
      }
      if (validation.maxLength !== undefined && value.length > validation.maxLength) {
        return { isValid: false, errorMessage: `${validation.maxLength}文字以下で入力してください` };
      }
      if (validation.pattern) {
        const regex = new RegExp(validation.pattern);
        if (!regex.test(value)) {
          return { isValid: false, errorMessage: '入力形式が正しくありません' };
        }
      }
      break;
  }

  return { isValid: true };
};

// 型をエクスポート
export type { LabelDefinition, LabelValue, Label, LabelTarget, LabelDataType };