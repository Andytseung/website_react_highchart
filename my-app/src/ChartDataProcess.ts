export type NestedArray = (number | null)[][];

export const findIndexWithDifference = (
  nestedArray: NestedArray,
  threshold: number = 3,   // default threshold 2 to preserve original behavior
): number[] => {
  const result: number[] = [];

  if (!nestedArray.length) return result;

  // Number of indices assuming all inner arrays have same length
  const numIndices = nestedArray[0].length;

  for (let i = 0; i < numIndices; i++) {
    const values: number[] = [];

    for (const subArray of nestedArray) {
      const value = subArray[i];
      if (value !== null) {
        values.push(value);
      }
    }

    if (values.length > 0) {
      const maxVal = Math.max(...values);
      const minVal = Math.min(...values);
      if (maxVal - minVal > threshold) {
        result.push(i);
      }
    }
  }
  return result;
};


