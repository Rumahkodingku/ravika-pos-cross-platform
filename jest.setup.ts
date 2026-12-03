import { jest } from '@jest/globals';

import '@testing-library/react-native/matchers';

jest.mock('uniwind', () => ({
  useCSSVariable: (variables: string | string[]) =>
    Array.isArray(variables) ? variables.map(() => '#000000') : '#000000',
}));
