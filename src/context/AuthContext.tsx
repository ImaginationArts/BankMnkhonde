import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';

type UserRole = 'admin' | 'accounts' | 'user';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (passcode: string) => Promise<boolean>;
  logout: () => Promise<void>;
  enableBiometric: () => Promise<boolean>;
  biometricLogin: () => Promise<boolean>;
  isBiometricEnabled: boolean;
  role: UserRole | null;
  isAdmin: boolean;
  isAccounts: boolean;
  memberId: string | null;
  memberName: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [role, setRole] = useState<UserRole | null>(null);
  const [memberId, setMemberId] = useState<string | null>(null);
  const [memberName, setMemberName] = useState<string | null>(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      const biometricEnabled = await SecureStore.getItemAsync('biometric_enabled');
      const storedRole = await SecureStore.getItemAsync('auth_role');
      const storedMemberId = await SecureStore.getItemAsync('auth_member_id');
      const storedMemberName = await SecureStore.getItemAsync('auth_member_name');
      
      setIsAuthenticated(!!token);
      setIsBiometricEnabled(biometricEnabled === 'true');
      setRole((storedRole as UserRole) ?? null);
      setMemberId(storedMemberId ?? null);
      setMemberName(storedMemberName ?? null);
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (passcode: string): Promise<boolean> => {
    try {
      // Default passcode for demo purposes
      const userPasscode = '1234';
      const adminPasscode = '9999';
      const accountsPasscode = '5555';
      
      if (passcode === adminPasscode) {
        await SecureStore.setItemAsync('auth_token', 'authenticated');
        await SecureStore.setItemAsync('auth_role', 'admin');
        setIsAuthenticated(true);
        setRole('admin');
        return true;
      } else if (passcode === accountsPasscode) {
        await SecureStore.setItemAsync('auth_token', 'authenticated');
        await SecureStore.setItemAsync('auth_role', 'accounts');
        setIsAuthenticated(true);
        setRole('accounts');
        return true;
      } else if (passcode === userPasscode) {
        await SecureStore.setItemAsync('auth_token', 'authenticated');
        await SecureStore.setItemAsync('auth_role', 'user');
        setIsAuthenticated(true);
        setRole('user');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync('auth_token');
      await SecureStore.deleteItemAsync('auth_role');
      await SecureStore.deleteItemAsync('auth_member_id');
      await SecureStore.deleteItemAsync('auth_member_name');
      setIsAuthenticated(false);
      setRole(null);
      setMemberId(null);
      setMemberName(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const enableBiometric = async (): Promise<boolean> => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      
      if (hasHardware && isEnrolled) {
        await SecureStore.setItemAsync('biometric_enabled', 'true');
        setIsBiometricEnabled(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error enabling biometric:', error);
      return false;
    }
  };

  const biometricLogin = async (): Promise<boolean> => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to access Banki Nkhonde Manager',
        fallbackLabel: 'Use Passcode',
      });

      if (result.success) {
        await SecureStore.setItemAsync('auth_token', 'authenticated');
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Biometric login error:', error);
      return false;
    }
  };

  const value: AuthContextType = {
    isAuthenticated,
    isLoading,
    login,
    logout,
    enableBiometric,
    biometricLogin,
    isBiometricEnabled,
    role,
    isAdmin: role === 'admin',
    isAccounts: role === 'accounts',
    memberId,
    memberName,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
