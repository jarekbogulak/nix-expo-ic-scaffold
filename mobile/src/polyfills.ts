declare var global: any;

import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';
import { Buffer } from 'buffer';

if (typeof global.Buffer === 'undefined') {
  global.Buffer = Buffer;
}

if (typeof global.TextEncoder === 'undefined') {
  const { TextEncoder, TextDecoder } = require('text-encoding');
  global.TextEncoder = TextEncoder;
  global.TextDecoder = TextDecoder;
}

if (typeof global.process === 'undefined') {
  global.process = require('process');
}

type LocalStorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
  clear: () => void;
  key: (index: number) => string | null;
  readonly length: number;
};

if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map<string, string>();
  const localStorageShim: LocalStorageLike = {
    getItem: (key) => (store.has(key) ? store.get(key) ?? null : null),
    setItem: (key, value) => {
      store.set(key, String(value));
    },
    removeItem: (key) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };

  (globalThis as { localStorage?: LocalStorageLike }).localStorage = localStorageShim;
  const maybeWindow = globalThis as { window?: { localStorage?: LocalStorageLike } };
  if (maybeWindow.window && typeof maybeWindow.window.localStorage === 'undefined') {
    maybeWindow.window.localStorage = localStorageShim;
  }
}
