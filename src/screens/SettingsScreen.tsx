import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useLocalization } from '../context/LocalizationContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';

const SettingsScreen: React.FC = () => {
  const { logout, enableBiometric, biometricLogin, isBiometricEnabled } = useAuth();
  const { language, setLanguage, t } = useLocalization();
  const { settings, updateSettings } = useData();
  const { isDark, toggleTheme, colors } = useTheme();
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  
  const [groupForm, setGroupForm] = useState({
    name: settings?.name || '',
    meetingDay: settings?.meetingDay || '',
    meetingTime: settings?.meetingTime || '',
    sharePrice: settings?.sharePrice?.toString() || '',
    socialFundContribution: settings?.socialFundContribution?.toString() || '',
    lateFine: settings?.lateFine?.toString() || '',
    absenceFine: settings?.absenceFine?.toString() || '',
    interestRate: settings?.interestRate?.toString() || '',
    cycleDuration: settings?.cycleDuration?.toString() || '',
  });

  const handleUpdateGroupSettings = async () => {
    try {
      await updateSettings({
        name: groupForm.name,
        meetingDay: groupForm.meetingDay,
        meetingTime: groupForm.meetingTime,
        sharePrice: parseFloat(groupForm.sharePrice),
        socialFundContribution: parseFloat(groupForm.socialFundContribution),
        lateFine: parseFloat(groupForm.lateFine),
        absenceFine: parseFloat(groupForm.absenceFine),
        interestRate: parseFloat(groupForm.interestRate),
        cycleDuration: parseInt(groupForm.cycleDuration),
      });
      
      setShowGroupModal(false);
      Alert.alert('Success', 'Group settings updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update settings');
    }
  };

  const handleEnableBiometric = async () => {
    const success = await enableBiometric();
    if (success) {
      Alert.alert('Success', 'Biometric authentication enabled');
    } else {
      Alert.alert('Error', 'Failed to enable biometric authentication');
    }
  };

  const handleBiometricLogin = async () => {
    const success = await biometricLogin();
    if (success) {
      Alert.alert('Success', 'Biometric authentication successful');
    } else {
      Alert.alert('Error', 'Biometric authentication failed');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  const SettingItem: React.FC<{
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress: () => void;
    rightElement?: React.ReactNode;
  }> = ({ icon, title, subtitle, onPress, rightElement }) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <View style={styles.settingIcon}>
          <Ionicons name={icon} size={24} color="#1e40af" />
        </View>
        <View style={styles.settingContent}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement || <Ionicons name="chevron-forward" size={20} color="#9ca3af" />}
    </TouchableOpacity>
  );

  const GroupSettingsModal = () => (
    <Modal visible={showGroupModal} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Group Settings</Text>
            <TouchableOpacity onPress={() => setShowGroupModal(false)}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Group Name</Text>
              <TextInput
                style={styles.input}
                value={groupForm.name}
                onChangeText={(text) => setGroupForm({ ...groupForm, name: text })}
                placeholder="Enter group name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Meeting Day</Text>
              <TextInput
                style={styles.input}
                value={groupForm.meetingDay}
                onChangeText={(text) => setGroupForm({ ...groupForm, meetingDay: text })}
                placeholder="e.g., Saturday"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Meeting Time</Text>
              <TextInput
                style={styles.input}
                value={groupForm.meetingTime}
                onChangeText={(text) => setGroupForm({ ...groupForm, meetingTime: text })}
                placeholder="e.g., 14:00"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Share Price (MK)</Text>
              <TextInput
                style={styles.input}
                value={groupForm.sharePrice}
                onChangeText={(text) => setGroupForm({ ...groupForm, sharePrice: text })}
                placeholder="Enter share price"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Social Fund Contribution (MK)</Text>
              <TextInput
                style={styles.input}
                value={groupForm.socialFundContribution}
                onChangeText={(text) => setGroupForm({ ...groupForm, socialFundContribution: text })}
                placeholder="Enter contribution amount"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Late Fine (MK)</Text>
              <TextInput
                style={styles.input}
                value={groupForm.lateFine}
                onChangeText={(text) => setGroupForm({ ...groupForm, lateFine: text })}
                placeholder="Enter late fine amount"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Absence Fine (MK)</Text>
              <TextInput
                style={styles.input}
                value={groupForm.absenceFine}
                onChangeText={(text) => setGroupForm({ ...groupForm, absenceFine: text })}
                placeholder="Enter absence fine amount"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Interest Rate (%)</Text>
              <TextInput
                style={styles.input}
                value={groupForm.interestRate}
                onChangeText={(text) => setGroupForm({ ...groupForm, interestRate: text })}
                placeholder="Enter interest rate"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Cycle Duration (Months)</Text>
              <TextInput
                style={styles.input}
                value={groupForm.cycleDuration}
                onChangeText={(text) => setGroupForm({ ...groupForm, cycleDuration: text })}
                placeholder="Enter cycle duration"
                keyboardType="numeric"
              />
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowGroupModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleUpdateGroupSettings}>
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('settings')}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Language */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings')}</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Ionicons name="language" size={24} color="#1e40af" />
              </View>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Language</Text>
                <Text style={styles.settingSubtitle}>{language === 'en' ? 'English' : 'Chichewa'}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity onPress={() => setLanguage('en')} style={[styles.langBtn, language === 'en' && styles.langBtnActive]}>
                <Text style={[styles.langBtnText, language === 'en' && styles.langBtnTextActive]}>EN</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setLanguage('ny')} style={[styles.langBtn, language === 'ny' && styles.langBtnActive]}>
                <Text style={[styles.langBtnText, language === 'ny' && styles.langBtnTextActive]}>NY</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Appearance */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <SettingItem
            icon="moon"
            title="Dark Mode"
            subtitle={isDark ? 'Enabled' : 'Disabled'}
            onPress={toggleTheme}
            rightElement={
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: '#d1d5db', true: '#1e40af' }}
                thumbColor={isDark ? '#ffffff' : '#ffffff'}
              />
            }
          />
        </View>

        {/* Group Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('group_settings')}</Text>
          <SettingItem
            icon="people"
            title="Group Information"
            subtitle={settings?.name || 'Not set'}
            onPress={() => setShowGroupModal(true)}
          />
          <SettingItem
            icon="calendar"
            title="Meeting Schedule"
            subtitle={`${settings?.meetingDay || 'Not set'} at ${settings?.meetingTime || 'Not set'}`}
            onPress={() => setShowGroupModal(true)}
          />
          <SettingItem
            icon="cash"
            title="Financial Settings"
            subtitle={`Share: MK${settings?.sharePrice || 0}, Interest: ${settings?.interestRate || 0}%`}
            onPress={() => setShowGroupModal(true)}
          />
        </View>

        {/* Security Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('security')}</Text>
          <SettingItem
            icon="shield-checkmark"
            title="Biometric Authentication"
            subtitle={isBiometricEnabled ? 'Enabled' : 'Disabled'}
            onPress={() => setShowSecurityModal(true)}
            rightElement={
              <Switch
                value={isBiometricEnabled}
                onValueChange={isBiometricEnabled ? undefined : handleEnableBiometric}
                trackColor={{ false: '#d1d5db', true: '#1e40af' }}
                thumbColor={isBiometricEnabled ? '#ffffff' : '#ffffff'}
              />
            }
          />
          <SettingItem
            icon="key"
            title="Change Passcode"
            subtitle="Update your security passcode"
            onPress={() => Alert.alert('Info', 'Passcode change feature coming soon')}
          />
        </View>

        {/* Data & Backup */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('data_backup')}</Text>
          <SettingItem
            icon="cloud-upload"
            title="Backup Data"
            subtitle="Sync data to cloud storage"
            onPress={() => Alert.alert('Info', 'Cloud backup feature coming soon')}
          />
          <SettingItem
            icon="download"
            title="Export Data"
            subtitle="Download group data"
            onPress={() => Alert.alert('Info', 'Data export feature coming soon')}
          />
          <SettingItem
            icon="refresh"
            title="Sync Data"
            subtitle="Sync with other devices"
            onPress={() => Alert.alert('Info', 'Data sync feature coming soon')}
          />
        </View>

        {/* App Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('app_information')}</Text>
          <SettingItem
            icon="information-circle"
            title="About"
            subtitle="Version 1.0.0"
            onPress={() => Alert.alert('About', 'Banki Nkhonde Manager v1.0.0\n\nEmpowering Village Savings Groups in Malawi')}
          />
          <SettingItem
            icon="help-circle"
            title="Help & Support"
            subtitle="Get help and support"
            onPress={() => Alert.alert('Help', 'For support, please contact your group administrator or visit our help center.')}
          />
          <SettingItem
            icon="document-text"
            title="Terms & Privacy"
            subtitle="View terms and privacy policy"
            onPress={() => Alert.alert('Terms', 'Terms and privacy policy coming soon')}
          />
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out" size={24} color="#ef4444" />
            <Text style={styles.logoutText}>{t('logout')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <GroupSettingsModal />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
  },
  settingItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(30, 64, 175, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  logoutButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    gap: 10,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#1e40af',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
});

export default SettingsScreen;
