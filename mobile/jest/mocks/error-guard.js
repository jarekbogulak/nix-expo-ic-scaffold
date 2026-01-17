// Jest mock for '@react-native/js-polyfills/error-guard'
// Avoids parsing Flow types from the real module in tests.

let _globalHandler = (e, isFatal) => {
  if (isFatal) {
    throw e;
  } else {
    // eslint-disable-next-line no-console
    console.error(e);
  }
};

global.ErrorUtils = {
  setGlobalHandler: fn => {
    _globalHandler = fn;
  },
  getGlobalHandler: () => _globalHandler,
  reportError: error => {
    _globalHandler && _globalHandler(error, false);
  },
  reportFatalError: error => {
    _globalHandler && _globalHandler(error, true);
  },
  applyWithGuard: (fn, context, args) => {
    try {
      return fn.apply(context, args);
    } catch (e) {
      global.ErrorUtils.reportError(e);
    }
    return null;
  },
  applyWithGuardIfNeeded: (fn, context, args) => {
    return global.ErrorUtils.applyWithGuard(fn, context, args);
  },
  inGuard: () => false,
  guard: fn => {
    return (...args) => global.ErrorUtils.applyWithGuard(fn, null, args);
  },
};

module.exports = {};

