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
import { useLocalization } from '../context/LocalizationContext';
import { Loan, Member } from '../types';

const LoansScreen: React.FC = () => {
  const { loans, members, addLoan, addRepayment, settings } = useData() as any;
  const { isAdmin, isAccounts } = useAuth();
  const { t } = useLocalization();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRepaymentModal, setShowRepaymentModal] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'overdue'>('active');
  
  const [loanForm, setLoanForm] = useState({
    memberId: '',
    amount: '',
    interestRate: '',
    repaymentDueDate: '',
    collateral: '',
  });
  const [memberQuery, setMemberQuery] = useState('');

  const [repaymentForm, setRepaymentForm] = useState({
    amount: '',
    notes: '',
  });

  const filteredLoans = loans.filter(loan => {
    if (activeTab === 'active') return loan.status === 'active';
    if (activeTab === 'completed') return loan.status === 'completed';
    if (activeTab === 'overdue') return loan.status === 'overdue' || 
      (loan.status === 'active' && new Date(loan.repaymentDueDate) < new Date());
    return true;
  });

  const getMemberName = (memberId: string) => {
    const member = members.find(m => m.id === memberId);
    return member ? member.name : 'Unknown Member';
  };

  const calculateOutstandingBalance = (loan: Loan) => {
    const totalRepaid = loan.repayments.reduce((sum, repayment) => sum + repayment.amount, 0);
    return loan.amount - totalRepaid;
  };

  const formatDate = (date: Date | string) => {
    if (typeof date === 'string') {
      return new Date(date).toLocaleDateString();
    }
    return date.toLocaleDateString();
  };

  const handleAddLoan = async () => {
    if (!loanForm.memberId || !loanForm.amount || !loanForm.interestRate || !loanForm.repaymentDueDate) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      await addLoan({
        memberId: loanForm.memberId,
        amount: parseFloat(loanForm.amount),
        interestRate: parseFloat(loanForm.interestRate),
        repaymentDueDate: new Date(loanForm.repaymentDueDate),
        collateral: loanForm.collateral,
        status: 'active',
        repayments: [],
      });
      
      setShowAddModal(false);
      setLoanForm({ memberId: '', amount: '', interestRate: '', repaymentDueDate: '', collateral: '' });
      Alert.alert('Success', 'Loan issued successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to issue loan');
    }
  };

  const handleAddRepayment = async () => {
    if (!selectedLoan || !repaymentForm.amount) {
      Alert.alert('Error', 'Please enter repayment amount');
      return;
    }

    try {
      await addRepayment(selectedLoan.id, {
        amount: parseFloat(repaymentForm.amount),
        date: new Date(),
        notes: repaymentForm.notes,
      });
      
      setShowRepaymentModal(false);
      setSelectedLoan(null);
      setRepaymentForm({ amount: '', notes: '' });
      Alert.alert('Success', 'Repayment recorded successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to record repayment');
    }
  };

  const openRepaymentModal = (loan: Loan) => {
    setSelectedLoan(loan);
    setRepaymentForm({ amount: '', notes: '' });
    setShowRepaymentModal(true);
  };

  const LoanCard: React.FC<{ loan: Loan }> = ({ loan }) => {
    const outstandingBalance = calculateOutstandingBalance(loan);
    const dueDate = typeof loan.repaymentDueDate === 'string' ? new Date(loan.repaymentDueDate) : loan.repaymentDueDate;
    const isOverdue = dueDate < new Date() && outstandingBalance > 0;
    
    return (
      <View style={[styles.loanCard, isOverdue && styles.overdueCard]}>
        <View style={styles.loanHeader}>
          <View style={styles.loanInfo}>
            <Text style={styles.memberName}>{getMemberName(loan.memberId)}</Text>
            <Text style={styles.loanAmount}>MK {loan.amount.toLocaleString()}</Text>
          </View>
          <View style={styles.loanStatus}>
            <View style={[styles.statusBadge, styles[`${loan.status}Badge`]]}>
              <Text style={[styles.statusText, styles[`${loan.status}Text`]]}>
                {loan.status.toUpperCase()}
              </Text>
            </View>
            {isOverdue && (
              <View style={styles.overdueBadge}>
                <Text style={styles.overdueText}>OVERDUE</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.loanDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Interest Rate:</Text>
            <Text style={styles.detailValue}>{loan.interestRate}%</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Due Date:</Text>
            <Text style={styles.detailValue}>
              {formatDate(loan.repaymentDueDate)}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Outstanding:</Text>
            <Text style={[styles.detailValue, outstandingBalance > 0 && styles.outstandingAmount]}>
              MK {outstandingBalance.toLocaleString()}
            </Text>
          </View>
          {loan.collateral && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Collateral:</Text>
              <Text style={styles.detailValue}>{loan.collateral}</Text>
            </View>
          )}
        </View>

        <View style={styles.loanActions}>
          {loan.status === 'active' && outstandingBalance > 0 && (
            <TouchableOpacity
              style={styles.repaymentButton}
              onPress={() => openRepaymentModal(loan)}
            >
              <Ionicons name="card" size={16} color="white" />
              <Text style={styles.repaymentButtonText}>Record Repayment</Text>
            </TouchableOpacity>
          )}
        </View>

        {loan.repayments.length > 0 && (
          <View style={styles.repaymentsSection}>
            <Text style={styles.repaymentsTitle}>Repayments ({loan.repayments.length})</Text>
            {loan.repayments.slice(0, 2).map((repayment, index) => (
              <View key={index} style={styles.repaymentItem}>
                <Text style={styles.repaymentAmount}>
                  MK {repayment.amount.toLocaleString()}
                </Text>
                <Text style={styles.repaymentDate}>
                  {formatDate(repayment.date)}
                </Text>
              </View>
            ))}
            {loan.repayments.length > 2 && (
              <Text style={styles.moreRepayments}>
                +{loan.repayments.length - 2} more repayments
              </Text>
            )}
          </View>
        )}
      </View>
    );
  };

  const filteredMembers = members.filter(m => m.name.toLowerCase().includes(memberQuery.toLowerCase()));

  const autofillFromSettings = () => {
    if (settings) {
      const rate = settings.interestRate?.toString?.() || '';
      const months = Number(settings.cycleDuration || 0);
      let due = '';
      if (months > 0) {
        const d = new Date();
        d.setMonth(d.getMonth() + months);
        due = d.toISOString().slice(0, 10);
      }
      setLoanForm(prev => ({ ...prev, interestRate: rate, repaymentDueDate: due }));
    }
  };

  const AddLoanModal = () => (
    <Modal visible={showAddModal} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('loans')}</Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Select Member *</Text>
              <TextInput
                style={styles.input}
                placeholder="Search member..."
                value={memberQuery}
                onChangeText={setMemberQuery}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <View style={styles.memberSelector}>
                  {filteredMembers.map((member) => (
                    <TouchableOpacity
                      key={member.id}
                      style={[
                        styles.memberOption,
                        loanForm.memberId === member.id && styles.memberOptionSelected,
                      ]}
                      onPress={() => setLoanForm({ ...loanForm, memberId: member.id })}
                    >
                      <Text
                        style={[
                          styles.memberOptionText,
                          loanForm.memberId === member.id && styles.memberOptionTextSelected,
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
              <Text style={styles.inputLabel}>Loan Amount (MK) *</Text>
              <TextInput
                style={styles.input}
                value={loanForm.amount}
                onChangeText={(text) => setLoanForm({ ...loanForm, amount: text })}
                placeholder="Enter loan amount"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Interest Rate (%) *</Text>
              <TextInput
                style={styles.input}
                value={loanForm.interestRate}
                onChangeText={(text) => setLoanForm({ ...loanForm, interestRate: text })}
                placeholder="Enter interest rate"
                keyboardType="numeric"
                onFocus={autofillFromSettings}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Repayment Due Date *</Text>
              <TextInput
                style={styles.input}
                value={loanForm.repaymentDueDate}
                onChangeText={(text) => setLoanForm({ ...loanForm, repaymentDueDate: text })}
                placeholder="YYYY-MM-DD"
                onFocus={autofillFromSettings}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Collateral (Optional)</Text>
              <TextInput
                style={styles.input}
                value={loanForm.collateral}
                onChangeText={(text) => setLoanForm({ ...loanForm, collateral: text })}
                placeholder="Describe collateral if any"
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
            <TouchableOpacity style={styles.saveButton} onPress={handleAddLoan}>
              <Text style={styles.saveButtonText}>Issue Loan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const RepaymentModal = () => (
    <Modal visible={showRepaymentModal} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Record Repayment</Text>
            <TouchableOpacity onPress={() => setShowRepaymentModal(false)}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <View style={styles.form}>
            {selectedLoan && (
              <View style={styles.loanSummary}>
                <Text style={styles.loanSummaryTitle}>Loan Details</Text>
                <Text style={styles.loanSummaryText}>
                  Member: {getMemberName(selectedLoan.memberId)}
                </Text>
                <Text style={styles.loanSummaryText}>
                  Amount: MK {selectedLoan.amount.toLocaleString()}
                </Text>
                <Text style={styles.loanSummaryText}>
                  Outstanding: MK {calculateOutstandingBalance(selectedLoan).toLocaleString()}
                </Text>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Repayment Amount (MK) *</Text>
              <TextInput
                style={styles.input}
                value={repaymentForm.amount}
                onChangeText={(text) => setRepaymentForm({ ...repaymentForm, amount: text })}
                placeholder="Enter repayment amount"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes (Optional)</Text>
              <TextInput
                style={styles.input}
                value={repaymentForm.notes}
                onChangeText={(text) => setRepaymentForm({ ...repaymentForm, notes: text })}
                placeholder="Add any notes"
                multiline
              />
            </View>
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowRepaymentModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleAddRepayment}>
              <Text style={styles.saveButtonText}>Record Repayment</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Loans ({loans.length})</Text>
        {(isAdmin || isAccounts) && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'active' && styles.activeTab]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.activeTabText]}>
            Active
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'completed' && styles.activeTab]}
          onPress={() => setActiveTab('completed')}
        >
          <Text style={[styles.tabText, activeTab === 'completed' && styles.activeTabText]}>
            Completed
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'overdue' && styles.activeTab]}
          onPress={() => setActiveTab('overdue')}
        >
          <Text style={[styles.tabText, activeTab === 'overdue' && styles.activeTabText]}>
            Overdue
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredLoans.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="card-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyStateTitle}>No {activeTab} Loans</Text>
            <Text style={styles.emptyStateSubtitle}>
              {activeTab === 'active' 
                ? 'No active loans at the moment'
                : `No ${activeTab} loans found`
              }
            </Text>
          </View>
        ) : (
          filteredLoans.map((loan) => (
            <LoanCard key={loan.id} loan={loan} />
          ))
        )}
      </ScrollView>

      <AddLoanModal />
      <RepaymentModal />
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  activeTab: {
    backgroundColor: '#1e40af',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  activeTabText: {
    color: 'white',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loanCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  overdueCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
  },
  loanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  loanInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  loanAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e40af',
    marginTop: 4,
  },
  loanStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  activeBadge: {
    backgroundColor: '#dcfce7',
  },
  completedBadge: {
    backgroundColor: '#dbeafe',
  },
  overdueBadge: {
    backgroundColor: '#fee2e2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  activeText: {
    color: '#16a34a',
  },
  completedText: {
    color: '#2563eb',
  },
  overdueText: {
    color: '#dc2626',
  },
  overdueBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  loanDetails: {
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  outstandingAmount: {
    color: '#ef4444',
  },
  loanActions: {
    marginBottom: 15,
  },
  repaymentButton: {
    backgroundColor: '#1e40af',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  repaymentButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  repaymentsSection: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 15,
  },
  repaymentsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  repaymentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    marginBottom: 8,
  },
  repaymentAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  repaymentDate: {
    fontSize: 14,
    color: '#6b7280',
  },
  moreRepayments: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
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
  loanSummary: {
    backgroundColor: '#f8fafc',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  loanSummaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  loanSummaryText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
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
    backgroundColor: '#dcfce7',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    color: '#16a34a',
    fontWeight: '600',
  },
});

export default LoansScreen;
