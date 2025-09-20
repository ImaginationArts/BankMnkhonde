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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Member } from '../types';

const ManageAccountsScreen: React.FC = () => {
  const { members, updateMember } = useData();
  const { isAccounts } = useAuth();
  const { colors, isDark } = useTheme();
  const [showAddTransactionModal, setShowAddTransactionModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [transactionData, setTransactionData] = useState({
    amount: '',
    description: '',
    type: 'contribution' as 'contribution' | 'withdrawal',
  });

  const handleAddTransaction = async () => {
    const amount = parseFloat(transactionData.amount);
    if (!selectedMember || isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    try {
      const updatedMember = {
        ...selectedMember,
        totalSavings: transactionData.type === 'contribution' 
          ? selectedMember.totalSavings + amount
          : selectedMember.totalSavings - amount,
      };
      await updateMember(updatedMember);
      setShowAddTransactionModal(false);
      setSelectedMember(null);
      setTransactionData({ amount: '', description: '', type: 'contribution' });
      Alert.alert('Success', 'Transaction recorded successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to record transaction');
    }
  };

  const openTransactionModal = (member: Member) => {
    setSelectedMember(member);
    setShowAddTransactionModal(true);
  };

  if (!isAccounts) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Access Denied</Text>
        </View>
        <View style={styles.content}>
          <View style={styles.emptyState}>
            <Ionicons name="lock-closed" size={64} color="#9ca3af" />
            <Text style={styles.emptyStateTitle}>Access Restricted</Text>
            <Text style={styles.emptyStateSubtitle}>
              This section is only available to Accounts role members
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={['#1e40af', '#3b82f6', '#60a5fa']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <View style={styles.iconContainer}>
              <Ionicons name="wallet" size={24} color="white" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Manage Accounts</Text>
              <Text style={styles.headerSubtitle}>Social Fund Transactions</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddTransactionModal(true)}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>Account Summary</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Total Members</Text>
              <Text style={[styles.summaryValue, { color: colors.primary }]}>{members.length}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Total Savings</Text>
              <Text style={[styles.summaryValue, { color: colors.primary }]}>
                MK {members.reduce((sum, member) => sum + member.totalSavings, 0).toLocaleString()}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.membersList}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Member Accounts</Text>
          {members.map((member) => (
            <View key={member.id} style={[styles.memberCard, { backgroundColor: colors.surface }]}>
              <View style={styles.memberInfo}>
                <View style={[styles.avatar, { backgroundColor: getAvatarColor(member.name) }]}>
                  <Text style={styles.avatarText}>{member.name.charAt(0)}</Text>
                </View>
                <View style={styles.memberDetails}>
                  <Text style={[styles.memberName, { color: colors.text }]}>{member.name}</Text>
                  <Text style={[styles.memberRole, { color: colors.textSecondary }]}>{member.role}</Text>
                  <Text style={[styles.memberSavings, { color: colors.primary }]}>
                    MK {member.totalSavings.toLocaleString()}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={[styles.transactionButton, { backgroundColor: isDark ? '#1e293b' : '#f0fdf4', borderColor: isDark ? '#334155' : '#bbf7d0' }]}
                onPress={() => openTransactionModal(member)}
              >
                <Ionicons name="add-circle" size={24} color={colors.primary} />
                <Text style={[styles.transactionButtonText, { color: colors.primary }]}>Transaction</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Add Transaction Modal */}
      <Modal visible={showAddTransactionModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Add Transaction</Text>
              <TouchableOpacity onPress={() => setShowAddTransactionModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            {selectedMember && (
              <View style={[styles.memberInfoSection, { backgroundColor: colors.background }]}>
                <Text style={[styles.memberInfoText, { color: colors.text }]}>Member: {selectedMember.name}</Text>
                <Text style={[styles.memberInfoText, { color: colors.text }]}>
                  Current Balance: MK {selectedMember.totalSavings.toLocaleString()}
                </Text>
              </View>
            )}

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Transaction Type</Text>
                <View style={styles.typeSelector}>
                  <TouchableOpacity
                    style={[
                      styles.typeButton,
                      { backgroundColor: colors.background, borderColor: colors.border },
                      transactionData.type === 'contribution' && { backgroundColor: colors.primary, borderColor: colors.primary }
                    ]}
                    onPress={() => setTransactionData({ ...transactionData, type: 'contribution' })}
                  >
                    <Text style={[
                      styles.typeButtonText,
                      { color: colors.textSecondary },
                      transactionData.type === 'contribution' && { color: 'white' }
                    ]}>
                      Contribution
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.typeButton,
                      { backgroundColor: colors.background, borderColor: colors.border },
                      transactionData.type === 'withdrawal' && { backgroundColor: colors.primary, borderColor: colors.primary }
                    ]}
                    onPress={() => setTransactionData({ ...transactionData, type: 'withdrawal' })}
                  >
                    <Text style={[
                      styles.typeButtonText,
                      { color: colors.textSecondary },
                      transactionData.type === 'withdrawal' && { color: 'white' }
                    ]}>
                      Withdrawal
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Amount (MK)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  value={transactionData.amount}
                  onChangeText={(text) => setTransactionData({ ...transactionData, amount: text })}
                  placeholder="e.g. 5000"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Description (Optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  value={transactionData.description}
                  onChangeText={(text) => setTransactionData({ ...transactionData, description: text })}
                  placeholder="e.g. Social fund contribution"
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  numberOfLines={3}
                />
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.cancelButton, { backgroundColor: colors.background, borderColor: colors.border }]}
                onPress={() => setShowAddTransactionModal(false)}
              >
                <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: colors.primary }]}
                onPress={handleAddTransaction}
              >
                <Text style={styles.saveButtonText}>Record Transaction</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const getAvatarColor = (name: string): string => {
  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899'];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 20,
  },
  summaryItem: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#059669',
  },
  membersList: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  memberCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  memberDetails: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  memberRole: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  memberSavings: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#059669',
  },
  transactionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  transactionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#059669',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    width: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  memberInfoSection: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  memberInfoText: {
    fontSize: 16,
    color: '#1f2937',
    marginBottom: 4,
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  typeButtonTextActive: {
    color: 'white',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: 'white',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#059669',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default ManageAccountsScreen;
