/* eslint-disable no-console */
export const logger = {
  debug: (...args: unknown[]) => {
    if (__DEV__) console.debug(...args);
  },
  warn: (...args: unknown[]) => {
    console.warn(...args);
  },
  error: (...args: unknown[]) => {
    console.error(...args);
  },
};
