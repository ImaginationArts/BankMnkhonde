import React, { createContext, useContext, useMemo, useState, ReactNode } from 'react';

type LanguageCode = 'en' | 'ny'; // ny: Chichewa

type TranslationDict = Record<string, string>;

const en: TranslationDict = {
  app_name: 'Banki Nkhonde Manager',
  dashboard: 'Dashboard',
  members: 'Members',
  loans: 'Loans',
  reports: 'Reports',
  settings: 'Settings',
  secure_access: 'Secure Access',
  enter_passcode: 'Enter Passcode',
  sign_in: 'Sign In',
  use_biometric: 'Use Biometric',
  default_user_passcode: 'User passcode: 1234',
  accounts_passcode: 'Accounts passcode: 5555',
  admin_passcode: 'Admin passcode: 9999',
  group_settings: 'Group Settings',
  security: 'Security',
  data_backup: 'Data & Backup',
  app_information: 'App Information',
  logout: 'Logout',
};

const ny: TranslationDict = {
  app_name: 'Woyang’anira Banki Nkhonde',
  dashboard: 'Bwalo Lolamulira',
  members: 'Mamembala',
  loans: 'Ngongole',
  reports: 'Malipoti',
  settings: 'Zikhazikiko',
  secure_access: 'Kulowa Kotetezeka',
  enter_passcode: 'Lowetsani nambala yachinsinsi',
  sign_in: 'Lowani',
  use_biometric: 'Gwiritsani ntchito biometric',
  default_user_passcode: 'Nambala ya wogwiritsa: 1234',
  accounts_passcode: 'Nambala ya accounts: 5555',
  admin_passcode: 'Nambala ya admin: 9999',
  group_settings: 'Zikhazikiko za gulu',
  security: 'Chitetezo',
  data_backup: 'Deta & Kusunga',
  app_information: 'Za pulogalamuyi',
  logout: 'Tuluka',
};

const dictionaries: Record<LanguageCode, TranslationDict> = { en, ny };

interface LocalizationContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
}

const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);

export const useLocalization = () => {
  const ctx = useContext(LocalizationContext);
  if (!ctx) throw new Error('useLocalization must be used within LocalizationProvider');
  return ctx;
};

export const LocalizationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<LanguageCode>('en');

  const t = useMemo(() => {
    const dict = dictionaries[language] || en;
    return (key: string) => dict[key] ?? key;
  }, [language]);

  const value: LocalizationContextType = {
    language,
    setLanguage,
    t,
  };

  return (
    <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>
  );
};


