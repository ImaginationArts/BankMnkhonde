import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { useLocalization } from '../context/LocalizationContext';
import { useData } from '../context/DataContext';

const AuthScreen: React.FC = () => {
  const { login, biometricLogin, isBiometricEnabled } = useAuth();
  const { t } = useLocalization();
  const { members } = useData();
  const [passcode, setPasscode] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!phone.trim() || !passcode.trim()) {
      Alert.alert('Error', 'Please enter your passcode');
      return;
    }

    setIsLoading(true);
    try {
      const normalized = phone.replace(/\D/g, '');
      const matched = members.find(m => (m.contact || '').replace(/\D/g, '') === normalized);
      if (!matched) {
        Alert.alert('Error', 'Phone number not found for any member');
        setIsLoading(false);
        return;
      }
      const success = await login(passcode);
      if (!success) {
        Alert.alert('Error', 'Invalid passcode. Please try again.');
        setPasscode('');
      }
      if (success) {
        // Persist identity
        try {
          const SecureStore = await import('expo-secure-store');
          await SecureStore.setItemAsync('auth_member_id', matched.id);
          await SecureStore.setItemAsync('auth_member_name', matched.name);
        } catch {}
      }
    } catch (error) {
      Alert.alert('Error', 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    setIsLoading(true);
    try {
      const success = await biometricLogin();
      if (!success) {
        Alert.alert('Error', 'Biometric authentication failed');
      }
    } catch (error) {
      Alert.alert('Error', 'Biometric authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#1e40af', '#3b82f6', '#60a5fa', '#93c5fd']}
      style={styles.container}
    >
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <View style={styles.content}>
          <View style={styles.logoContainer}>
            <View style={styles.logoWrapper}>
              <LinearGradient
                colors={['#ffffff', '#f8fafc']}
                style={styles.logo}
              >
                <View style={styles.logoInner}>
                  <Ionicons name="flower" size={32} color="#1e40af" />
                </View>
              </LinearGradient>
              <View style={styles.logoDecorative}>
                <View style={[styles.decorativeDot, styles.dot1]} />
                <View style={[styles.decorativeDot, styles.dot2]} />
                <View style={[styles.decorativeDot, styles.dot3]} />
              </View>
            </View>
            <Text style={styles.appName}>{t('app_name')}</Text>
            <Text style={styles.tagline}>{t('secure_access')}</Text>
          </View>

        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Enter Phone Number</Text>
          <TextInput
            style={styles.passcodeInput}
            value={phone}
            onChangeText={setPhone}
            placeholder="e.g. 0991234567"
            keyboardType="phone-pad"
            maxLength={15}
            autoFocus
          />

          <Text style={styles.formTitle}>{t('enter_passcode')}</Text>
          <TextInput
            style={styles.passcodeInput}
            value={passcode}
            onChangeText={setPasscode}
            placeholder="Enter 4-digit passcode"
            secureTextEntry
            keyboardType="numeric"
            maxLength={4}
          />
          
          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.loginButtonText}>
              {isLoading ? '...' : t('sign_in')}
            </Text>
          </TouchableOpacity>

          {isBiometricEnabled && (
            <TouchableOpacity
              style={styles.biometricButton}
              onPress={handleBiometricLogin}
              disabled={isLoading}
            >
              <Ionicons name="finger-print" size={24} color="#1e40af" />
              <Text style={styles.biometricButtonText}>{t('use_biometric')}</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>{t('default_user_passcode')}</Text>
          <Text style={styles.footerSubtext}>{t('accounts_passcode')}</Text>
          <Text style={styles.footerSubtext}>{t('admin_passcode')}</Text>
        </View>
      </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoWrapper: {
    position: 'relative',
    marginBottom: 20,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  logoInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f9ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoDecorative: {
    position: 'absolute',
    top: -10,
    right: -10,
  },
  decorativeDot: {
    position: 'absolute',
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  dot1: {
    width: 12,
    height: 12,
    top: 0,
    right: 0,
  },
  dot2: {
    width: 8,
    height: 8,
    top: 15,
    right: -5,
  },
  dot3: {
    width: 6,
    height: 6,
    top: -5,
    right: 15,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  tagline: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    fontWeight: '500',
  },
  formContainer: {
    width: '100%',
    marginBottom: 40,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
    marginBottom: 30,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  passcodeInput: {
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 16,
    padding: 18,
    fontSize: 18,
    textAlign: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    marginBottom: 20,
    letterSpacing: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  loginButtonDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  loginButtonText: {
    color: '#1e40af',
    fontSize: 18,
    fontWeight: 'bold',
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    gap: 8,
  },
  biometricButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 4,
    fontWeight: '500',
  },
  footerSubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    marginBottom: 2,
  },
});

export default AuthScreen;
