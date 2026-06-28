import { describe, it, expect } from '@jest/globals';
import { cn } from '@/lib/utils';

describe('Utils', () => {
  describe('cn (className merge)', () => {
    it('should merge class names', () => {
      const result = cn('text-red-500', 'bg-blue-500');
      expect(result).toBe('text-red-500 bg-blue-500');
    });

    it('should handle conditional classes', () => {
      const isActive = true;
      const result = cn('base-class', isActive && 'active-class');
      expect(result).toBe('base-class active-class');
    });

    it('should filter out falsy values', () => {
      const result = cn('base-class', false && 'ignored-class', undefined && 'also-ignored');
      expect(result).toBe('base-class');
    });

    it('should handle null values', () => {
      const result = cn('class1', null, 'class2');
      expect(result).toBe('class1 class2');
    });
  });
});
