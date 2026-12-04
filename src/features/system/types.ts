export type BusinessProfile = {
  id: number;
  name: string;
  businessType: 'retail' | 'warung_kelontong' | 'fnb' | 'jasa' | 'grosir' | 'lainnya';
  address: string | null;
  phone: string | null;
  receiptFooter: string;
  createdAt: string;
  updatedAt: string;
};

export type BootstrapState = {
  onboardingCompleted: boolean;
  onboardingStep: 1 | 2 | 3;
  pinEnabled: boolean;
  checklistDismissed: boolean;
  profileName: string | null;
  profileBusinessType: BusinessProfile['businessType'] | null;
};

export type PinState = {
  enabled: boolean;
  hash: string | null;
  salt: string | null;
  iterations: number;
  algoVersion: number;
  failedAttempts: number;
  lockUntil: string | null;
};
