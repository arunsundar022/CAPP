'use strict';
// Runs FIRST (before react-native and jest-expo setup files).
//
// expo/src/winter/installGlobal.ts checks: if (descriptor && !configurable) { return; }
// So defining globals with configurable: FALSE makes expo skip setting up
// its native-backed lazy getters, preventing NativeSourceCode from loading.

function lockGlobal(name, value) {
  if (!(name in globalThis)) {
    Object.defineProperty(globalThis, name, {
      value,
      configurable: false,   // ← expo sees this and skips the lazy getter
      writable: false,
      enumerable: false,
    });
  } else {
    // Already exists (e.g. Node built-in) — redefine as non-configurable to lock it
    try {
      Object.defineProperty(globalThis, name, {
        value: globalThis[name],
        configurable: false,
        writable: false,
        enumerable: false,
      });
    } catch (_) { /* already non-configurable, that's fine */ }
  }
}

// __ExpoImportMetaRegistry — needed to polyfill import.meta; stub with null URL
lockGlobal('__ExpoImportMetaRegistry', { url: null });

// structuredClone — available natively in Node 17+
lockGlobal('structuredClone', globalThis.structuredClone || ((obj) => {
  if (obj === undefined) return undefined;
  return JSON.parse(JSON.stringify(obj));
}));

// TextDecoder / TextEncoder — native Node.js APIs
const { TextDecoder, TextEncoder } = require('util');
lockGlobal('TextDecoder', globalThis.TextDecoder || TextDecoder);
lockGlobal('TextEncoder', globalThis.TextEncoder || TextEncoder);
lockGlobal('TextDecoderStream', globalThis.TextDecoderStream || class TextDecoderStream {});
lockGlobal('TextEncoderStream', globalThis.TextEncoderStream || class TextEncoderStream {});

// URL / URLSearchParams — native Node.js APIs
const { URL, URLSearchParams } = require('url');
lockGlobal('URL', globalThis.URL || URL);
lockGlobal('URLSearchParams', globalThis.URLSearchParams || URLSearchParams);

// Blob
lockGlobal('Blob', globalThis.Blob || class Blob { constructor() {} });
