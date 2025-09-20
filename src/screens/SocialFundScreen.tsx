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
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { SocialFundTransaction, Member } from '../types';

const SocialFundScreen: React.FC = () => {
  const { socialFundTransactions, members, addSocialFundTransaction } = useData();
  const { isAdmin, isAccounts } = useAuth();
  const [memberQuery, setMemberQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [transactionType, setTransactionType] = useState<'contribution' | 'withdrawal'>('contribution');
  const [transactionForm, setTransactionForm] = useState({
    amount: '',
    memberId: '',
    reason: '',
    notes: '',
  });

  const totalContributions = socialFundTransactions
    .filter(t => t.type === 'contribution')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalWithdrawals = socialFundTransactions
    .filter(t => t.type === 'withdrawal')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const currentBalance = totalContributions - totalWithdrawals;

  const handleAddTransaction = async () => {
    if (!transactionForm.amount || !transactionForm.reason) {
      Alert.alert('Error', 'Please fill in amount and reason');
      return;
    }

    try {
      await addSocialFundTransaction({
        type: transactionType,
        amount: parseFloat(transactionForm.amount),
        memberId: transactionForm.memberId || undefined,
        reason: transactionForm.reason,
        notes: transactionForm.notes,
        date: new Date(),
      });
      
      setShowAddModal(false);
      setTransactionForm({ amount: '', memberId: '', reason: '', notes: '' });
      Alert.alert('Success', 'Transaction recorded successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to record transaction');
    }
  };

  const getMemberName = (memberId?: string) => {
    if (!memberId) return 'Group';
    const member = members.find(m => m.id === memberId);
    return member ? member.name : 'Unknown Member';
  };

  const TransactionCard: React.FC<{ transaction: SocialFundTransaction }> = ({ transaction }) => (
    <View style={styles.transactionCard}>
      <View style={styles.transactionHeader}>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionType}>
            {transaction.type === 'contribution' ? 'Contribution' : 'Withdrawal'}
          </Text>
          <Text style={styles.transactionMember}>
            {getMemberName(transaction.memberId)}
          </Text>
          <Text style={styles.transactionDate}>
            {transaction.date.toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.transactionAmount}>
          <Text style={[
            styles.amountText,
            transaction.type === 'contribution' ? styles.contributionAmount : styles.withdrawalAmount
          ]}>
            {transaction.type === 'contribution' ? '+' : '-'}MK {transaction.amount.toLocaleString()}
          </Text>
        </View>
      </View>

      <View style={styles.transactionDetails}>
        <Text style={styles.reasonText}>{transaction.reason}</Text>
        {transaction.notes && (
          <Text style={styles.notesText}>{transaction.notes}</Text>
        )}
      </View>
    </View>
  );

  const AddTransactionModal = () => (
    <Modal visible={showAddModal} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Transaction</Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Transaction Type</Text>
              <View style={styles.typeSelector}>
                <TouchableOpacity
                  style={[
                    styles.typeOption,
                    transactionType === 'contribution' && styles.typeOptionSelected,
                  ]}
                  onPress={() => setTransactionType('contribution')}
                >
                  <Ionicons 
                    name="add-circle" 
                    size={20} 
                    color={transactionType === 'contribution' ? 'white' : '#1e40af'} 
                  />
                  <Text
                    style={[
                      styles.typeText,
                      transactionType === 'contribution' && styles.typeTextSelected,
                    ]}
                  >
                    Contribution
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.typeOption,
                    transactionType === 'withdrawal' && styles.typeOptionSelected,
                  ]}
                  onPress={() => setTransactionType('withdrawal')}
                >
                  <Ionicons 
                    name="remove-circle" 
                    size={20} 
                    color={transactionType === 'withdrawal' ? 'white' : '#ef4444'} 
                  />
                  <Text
                    style={[
                      styles.typeText,
                      transactionType === 'withdrawal' && styles.typeTextSelected,
                    ]}
                  >
                    Withdrawal
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Amount (MK) *</Text>
              <TextInput
                style={styles.input}
                value={transactionForm.amount}
                onChangeText={(text) => setTransactionForm({ ...transactionForm, amount: text })}
                placeholder="Enter amount"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Member (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Search member..."
                value={memberQuery}
                onChangeText={setMemberQuery}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <View style={styles.memberSelector}>
                  <TouchableOpacity
                    style={[
                      styles.memberOption,
                      !transactionForm.memberId && styles.memberOptionSelected,
                    ]}
                    onPress={() => setTransactionForm({ ...transactionForm, memberId: '' })}
                  >
                    <Text
                      style={[
                        styles.memberOptionText,
                        !transactionForm.memberId && styles.memberOptionTextSelected,
                      ]}
                    >
                      Group
                    </Text>
                  </TouchableOpacity>
                  {members.filter(m => m.name.toLowerCase().includes(memberQuery.toLowerCase())).map((member) => (
                    <TouchableOpacity
                      key={member.id}
                      style={[
                        styles.memberOption,
                        transactionForm.memberId === member.id && styles.memberOptionSelected,
                      ]}
                      onPress={() => setTransactionForm({ ...transactionForm, memberId: member.id })}
                    >
                      <Text
                        style={[
                          styles.memberOptionText,
                          transactionForm.memberId === member.id && styles.memberOptionTextSelected,
                        ]}
                      >
                        {member.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Reason *</Text>
              <TextInput
                style={styles.input}
                value={transactionForm.reason}
                onChangeText={(text) => setTransactionForm({ ...transactionForm, reason: text })}
                placeholder="Enter reason for transaction"
                multiline
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes (Optional)</Text>
              <TextInput
                style={styles.input}
                value={transactionForm.notes}
                onChangeText={(text) => setTransactionForm({ ...transactionForm, notes: text })}
                placeholder="Additional notes"
                multiline
              />
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowAddModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleAddTransaction}>
              <Text style={styles.saveButtonText}>Record Transaction</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Social Fund</Text>
        {(isAdmin || isAccounts) && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceTitle}>Current Balance</Text>
        <Text style={styles.balanceAmount}>MK {currentBalance.toLocaleString()}</Text>
        <View style={styles.balanceDetails}>
          <View style={styles.balanceItem}>
            <Text style={styles.balanceLabel}>Contributions:</Text>
            <Text style={styles.balanceValue}>MK {totalContributions.toLocaleString()}</Text>
          </View>
          <View style={styles.balanceItem}>
            <Text style={styles.balanceLabel}>Withdrawals:</Text>
            <Text style={styles.balanceValue}>MK {totalWithdrawals.toLocaleString()}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {socialFundTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyStateTitle}>No Transactions Yet</Text>
            <Text style={styles.emptyStateSubtitle}>
              Record your first social fund transaction
            </Text>
            <TouchableOpacity
              style={styles.emptyStateButton}
              onPress={() => setShowAddModal(true)}
            >
              <Text style={styles.emptyStateButtonText}>Add Transaction</Text>
            </TouchableOpacity>
          </View>
        ) : (
          socialFundTransactions
            .sort((a, b) => b.date.getTime() - a.date.getTime())
            .map((transaction) => (
              <TransactionCard key={transaction.id} transaction={transaction} />
            ))
        )}
      </ScrollView>

      <AddTransactionModal />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  addButton: {
    backgroundColor: '#1e40af',
    borderRadius: 25,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceCard: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  balanceTitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1e40af',
    textAlign: 'center',
    marginBottom: 20,
  },
  balanceDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  balanceItem: {
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  balanceValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
  },
  transactionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  transactionMember: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  transactionDate: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  contributionAmount: {
    color: '#22c55e',
  },
  withdrawalAmount: {
    color: '#ef4444',
  },
  transactionDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 12,
  },
  reasonText: {
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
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
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  emptyStateButton: {
    backgroundColor: '#1e40af',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyStateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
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
  typeSelector: {
    flexDirection: 'row',
    gap: 10,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    gap: 8,
  },
  typeOptionSelected: {
    backgroundColor: '#1e40af',
    borderColor: '#1e40af',
  },
  typeText: {
    fontSize: 16,
    color: '#6b7280',
  },
  typeTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
  memberSelector: {
    flexDirection: 'row',
    gap: 10,
  },
  memberOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  memberOptionSelected: {
    backgroundColor: '#1e40af',
    borderColor: '#1e40af',
  },
  memberOptionText: {
    fontSize: 14,
    color: '#6b7280',
  },
  memberOptionTextSelected: {
    color: 'white',
    fontWeight: '600',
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

export default SocialFundScreen;
