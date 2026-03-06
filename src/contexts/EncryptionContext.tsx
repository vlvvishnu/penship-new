import { createContext, useContext, ReactNode } from 'react';

// Simplified encryption context - passphrase feature removed
// Now only provides stub functions for compatibility

interface EncryptionContextType {
  isUnlocked: boolean;
  isE2EE: boolean;
  needsPassphrase: boolean;
  encryptionKey: CryptoKey | null;
  saltLoading: boolean;
  hasPassphraseSet: boolean;
  setupEncryption: (passphrase: string) => Promise<void>;
  unlockWithPassphrase: (passphrase: string) => Promise<boolean>;
  encryptContent: (content: unknown) => Promise<null>;
  decryptContent: <T>(data: unknown) => Promise<T | null>;
  forgotPassphrase: () => void;
  salt: string | null;
}

const EncryptionContext = createContext<EncryptionContextType | undefined>(undefined);

export function EncryptionProvider({ children }: { children: ReactNode }) {
  // Passphrase feature removed - all values are stubs
  const value: EncryptionContextType = {
    isUnlocked: true,
    isE2EE: false,
    needsPassphrase: false,
    encryptionKey: null,
    saltLoading: false,
    hasPassphraseSet: false,
    setupEncryption: async () => {},
    unlockWithPassphrase: async () => true,
    encryptContent: async () => null,
    decryptContent: async () => null,
    forgotPassphrase: () => {},
    salt: null,
  };

  return (
    <EncryptionContext.Provider value={value}>
      {children}
    </EncryptionContext.Provider>
  );
}

export function useEncryption() {
  const context = useContext(EncryptionContext);
  if (!context) {
    throw new Error('useEncryption must be used within an EncryptionProvider');
  }
  return context;
}
