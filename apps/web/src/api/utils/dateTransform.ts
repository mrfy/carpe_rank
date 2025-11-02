// Utility to transform date strings to Date objects in API responses
// This replaces class-transformer since we don't need decorators for simple date transformation

export function transformDates<T>(data: any): T {
  if (!data) return data;

  // Handle arrays
  if (Array.isArray(data)) {
    return data.map(item => transformDates(item)) as any;
  }

  // Handle objects
  if (typeof data === 'object') {
    const transformed: any = {};
    for (const key in data) {
      const value = data[key];

      // Convert ISO date strings to Date objects
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
        transformed[key] = new Date(value);
      }
      // Recursively transform nested objects/arrays
      else if (value && typeof value === 'object') {
        transformed[key] = transformDates(value);
      }
      // Keep primitives as-is
      else {
        transformed[key] = value;
      }
    }
    return transformed;
  }

  return data;
}
