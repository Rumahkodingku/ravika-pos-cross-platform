import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';

import { OnboardingScreen } from './onboarding-screen';

const mockSaveStep = jest.fn(async () => undefined);
const mockComplete = jest.fn(async () => undefined);

jest.mock('../hooks/use-settings', () => ({
  useBootstrap: () => ({
    data: {
      onboardingStep: 1,
      profileName: 'Toko Lama',
      profileBusinessType: 'retail',
      checklistDismissed: false,
    },
  }),
  useSaveOnboardingStep: () => ({ mutateAsync: mockSaveStep, isPending: false }),
  useCompleteOnboarding: () => ({ mutateAsync: mockComplete, isPending: false }),
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
  Redirect: () => null,
}));

async function press(element: Parameters<typeof fireEvent.press>[0]) {
  await act(async () => {
    fireEvent.press(element);
  });
}

async function changeText(
  element: Parameters<typeof fireEvent.changeText>[0],
  value: string,
) {
  await act(async () => {
    fireEvent.changeText(element, value);
  });
}

describe('OnboardingScreen', () => {
  beforeEach(() => {
    mockSaveStep.mockClear();
    mockComplete.mockClear();
  });

  it('validates the business name before moving on', async () => {
    const view = await render(<OnboardingScreen />);

    await changeText(view.getByTestId('onboarding.name.input'), '   ');
    await press(view.getByTestId('onboarding.next.button'));

    expect(mockSaveStep).not.toHaveBeenCalled();
    expect(view.getByText('Nama usaha wajib diisi.')).toBeTruthy();
  });

  it('saves step 2 after a valid name', async () => {
    const view = await render(<OnboardingScreen />);

    await changeText(view.getByTestId('onboarding.name.input'), 'Toko RAVIKA');
    await press(view.getByTestId('onboarding.next.button'));

    expect(mockSaveStep).toHaveBeenCalledWith({ step: 2, draft: { name: 'Toko RAVIKA' } });
    await waitFor(() => expect(view.getByText('Langkah 2 dari 3')).toBeTruthy());
  });
});
