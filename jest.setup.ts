import { jest } from '@jest/globals';

import '@testing-library/react-native/matchers';

jest.mock('react-native-safe-area-context', () => {
  const mockModule = jest.requireActual('react-native-safe-area-context/jest/mock') as {
    default?: Record<string, unknown>;
  };
  return mockModule.default ?? mockModule;
});

jest.mock('uniwind', () => ({
  useCSSVariable: (variables: string | string[]) =>
    Array.isArray(variables) ? variables.map(() => '#000000') : '#000000',
}));
