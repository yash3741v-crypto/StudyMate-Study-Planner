import { useCallback, useEffect, useState } from 'react';

/**
 * Reusable React hook synced with window.localStorage.
 * Handles JSON parse failures and storage errors gracefully.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored === null) {
        return typeof initialValue === 'function' ? initialValue() : initialValue;
      }
      return JSON.parse(stored);
    } catch (error) {
      console.warn(`useLocalStorage read error for "${key}":`, error);
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`useLocalStorage write error for "${key}":`, error);
    }
  }, [key, value]);

  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      console.warn(`useLocalStorage remove error for "${key}":`, error);
    }
    setValue(typeof initialValue === 'function' ? initialValue() : initialValue);
  }, [key, initialValue]);

  return [value, setValue, removeValue];
}
