/**
 * 数据验证工具
 * 提供对原始数据的完整性检查
 */
import { FileInputData } from './FilenameInputPanelTS';

// 定义必需字段列表（不包含station）
const REQUIRED_FIELDS = [
  'dateInput',
  'day',
  'model',
  'month',
  'time',
  'year'
];

/**
 * @param data 
 * @returns 
 */
export function ensureRequiredFields(data: any): {
  isValid: boolean;
  missingFields: string[];
} {
  const missingFields = REQUIRED_FIELDS.filter(field => {
    if (!(field in data)) return true;
    
    const value = data[field];
    
    if (value === undefined || value === null) return true;
    
    switch (field) {
      case 'dateInput':
        return !/^\d{4}-\d{2}-\d{2}$/.test(value);
      case 'day':
      case 'month':
      case 'year':
        return isNaN(Number(value));
      default:
        return value === '';
    }
  });

  return {
    isValid: missingFields.length === 0,
    missingFields
  };
}

/**
 * @param data 
 * @returns 
 */
export function filterData(data: any[]): {
  validData: FileInputData[];
  invalidData: { item: any; missingFields: string[] }[];
} {
  const result = {
    validData: [] as FileInputData[],
    invalidData: [] as { item: any; missingFields: string[] }[]
  };

  data.forEach(item => {
    const { isValid, missingFields } = ensureRequiredFields(item);
    if (isValid) {
      result.validData.push(item as FileInputData);
    } else {
      result.invalidData.push({ item, missingFields });
    }
  });

  return result;
}    