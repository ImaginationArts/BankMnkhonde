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
import { Member } from '../types';

const MembersScreen: React.FC = () => {
  const { members, addMember, updateMember, deleteMember, recordShareContribution } = useData();
  const { isAdmin, isAccounts, role } = useAuth();

  // Filter members based on search query
  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.contact.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.role.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showContributionModal, setShowContributionModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [menuMember, setMenuMember] = useState<Member | null>(null);
  const [contributionType, setContributionType] = useState<'shares' | 'socialFund'>('shares');
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    gender: 'male' as 'male' | 'female',
    contact: '',
    role: 'member' as 'chairperson' | 'treasurer' | 'secretary' | 'member',
  });

  const handleAddMember = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter member name');
      return;
    }

    try {
      await addMember({
        ...formData,
        shares: 0,
        totalSavings: 0,
        loans: [],
        fines: [],
        socialFundContributions: 0,
      });
      setShowAddModal(false);
      setFormData({ name: '', gender: 'male', contact: '', role: 'member' });
      Alert.alert('Success', 'Member added successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to add member');
    }
  };

  const handleEditMember = async () => {
    if (!selectedMember || !formData.name.trim()) {
      Alert.alert('Error', 'Please enter member name');
      return;
    }

    try {
      await updateMember(selectedMember.id, formData);
      setShowEditModal(false);
      setSelectedMember(null);
      setFormData({ name: '', gender: 'male', contact: '', role: 'member' });
      Alert.alert('Success', 'Member updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update member');
    }
  };

  const handleDeleteMember = (member: Member) => {
    Alert.alert(
      'Delete Member',
      `Are you sure you want to delete ${member.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMember(member.id);
              Alert.alert('Success', 'Member deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete member');
            }
          },
        },
      ]
    );
  };

  const openMenuModal = (member: Member) => {
    setMenuMember(member);
    setShowMenuModal(true);
  };

  const openEditModal = (member: Member) => {
    setSelectedMember(member);
    setFormData({
      name: member.name,
      gender: member.gender,
      contact: member.contact,
      role: member.role,
    });
    setShowEditModal(true);
    setShowMenuModal(false);
  };

  const openContributionModal = (member: Member) => {
    setSelectedMember(member);
    setContributionType('shares');
    setShowContributionModal(true);
    setShowMenuModal(false);
  };

  const openSocialFundModal = (member: Member) => {
    setSelectedMember(member);
    setContributionType('socialFund');
    setShowContributionModal(true);
    setShowMenuModal(false);
  };

  const openMemberDetails = (member: Member) => {
    setSelectedMember(member);
    setShowDetailsModal(true);
  };

  const getAvatarColor = (name: string) => {
    const colors = ['#1e40af', '#dc2626', '#059669', '#7c3aed', '#ea580c', '#be123c', '#0891b2', '#65a30d'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const getRoleColor = (role: string) => {
    const roleColors = {
      chairperson: '#dc2626',
      treasurer: '#059669',
      secretary: '#7c3aed',
      member: '#6b7280'
    };
    return roleColors[role as keyof typeof roleColors] || '#6b7280';
  };

  const MemberCard: React.FC<{ member: Member }> = ({ member }) => (
    <View style={styles.memberCard}>
      <View style={styles.memberHeader}>
        <View style={styles.memberInfo}>
          <View style={[styles.memberAvatar, { backgroundColor: getAvatarColor(member.name) }]}>
            <Text style={styles.memberInitial}>
              {member.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.memberDetails}>
            <Text style={styles.memberName}>{member.name}</Text>
            <View style={styles.memberRoleContainer}>
              <View style={[styles.roleBadge, { backgroundColor: getRoleColor(member.role) }]}>
                <Text style={styles.roleBadgeText}>
                  {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                </Text>
              </View>
            </View>
            <View style={styles.contactInfo}>
              <Ionicons name="call" size={14} color="#6b7280" />
              <Text style={styles.memberContact}>{member.contact}</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => openMenuModal(member)}
        >
          <Ionicons name="ellipsis-horizontal" size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.memberSummary}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Ionicons name="trending-up" size={16} color="#16a34a" />
            <Text style={styles.summaryLabel}>Shares</Text>
            <Text style={styles.summaryValue}>{member.shares}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="wallet" size={16} color="#1e40af" />
            <Text style={styles.summaryLabel}>Savings</Text>
            <Text style={styles.summaryValue}>MK {member.totalSavings.toLocaleString()}</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Ionicons name="card" size={16} color="#f59e0b" />
            <Text style={styles.summaryLabel}>Loans</Text>
            <Text style={styles.summaryValue}>{member.loans.length}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="people" size={16} color="#8b5cf6" />
            <Text style={styles.summaryLabel}>Social Fund</Text>
            <Text style={styles.summaryValue}>MK {member.socialFundContributions.toLocaleString()}</Text>
          </View>
        </View>
      </View>
      
      <TouchableOpacity style={styles.detailsButton} onPress={() => openMemberDetails(member)}>
        <Text style={styles.detailsButtonText}>View Details</Text>
        <Ionicons name="chevron-forward" size={16} color="#1e40af" />
      </TouchableOpacity>
    </View>
  );

  const AddMemberModal = () => (
    <Modal visible={showAddModal} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Member</Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Enter full name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Gender</Text>
              <View style={styles.radioGroup}>
                <TouchableOpacity
                  style={[
                    styles.radioOption,
                    formData.gender === 'male' && styles.radioOptionSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, gender: 'male' })}
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.gender === 'male' && styles.radioTextSelected,
                    ]}
                  >
                    Male
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.radioOption,
                    formData.gender === 'female' && styles.radioOptionSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, gender: 'female' })}
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.gender === 'female' && styles.radioTextSelected,
                    ]}
                  >
                    Female
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Contact</Text>
              <TextInput
                style={styles.input}
                value={formData.contact}
                onChangeText={(text) => setFormData({ ...formData, contact: text })}
                placeholder="Phone number"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Role</Text>
              <View style={styles.roleSelector}>
                {(['chairperson', 'treasurer', 'secretary', 'member'] as const).map((role) => (
                  <TouchableOpacity
                    key={role}
                    style={[
                      styles.roleOption,
                      formData.role === role && styles.roleOptionSelected,
                    ]}
                    onPress={() => setFormData({ ...formData, role })}
                  >
                    <Text
                      style={[
                        styles.roleText,
                        formData.role === role && styles.roleTextSelected,
                      ]}
                    >
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowAddModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleAddMember}>
              <Text style={styles.saveButtonText}>Add Member</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const EditMemberModal = () => (
    <Modal visible={showEditModal} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Member</Text>
            <TouchableOpacity onPress={() => setShowEditModal(false)}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Enter full name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Gender</Text>
              <View style={styles.radioGroup}>
                <TouchableOpacity
                  style={[
                    styles.radioOption,
                    formData.gender === 'male' && styles.radioOptionSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, gender: 'male' })}
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.gender === 'male' && styles.radioTextSelected,
                    ]}
                  >
                    Male
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.radioOption,
                    formData.gender === 'female' && styles.radioOptionSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, gender: 'female' })}
                >
                  <Text
                    style={[
                      styles.radioText,
                      formData.gender === 'female' && styles.radioTextSelected,
                    ]}
                  >
                    Female
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Contact</Text>
              <TextInput
                style={styles.input}
                value={formData.contact}
                onChangeText={(text) => setFormData({ ...formData, contact: text })}
                placeholder="Phone number"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Role</Text>
              <View style={styles.roleSelector}>
                {(['chairperson', 'treasurer', 'secretary', 'member'] as const).map((role) => (
                  <TouchableOpacity
                    key={role}
                    style={[
                      styles.roleOption,
                      formData.role === role && styles.roleOptionSelected,
                    ]}
                    onPress={() => setFormData({ ...formData, role })}
                  >
                    <Text
                      style={[
                        styles.roleText,
                        formData.role === role && styles.roleTextSelected,
                      ]}
                    >
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowEditModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleEditMember}>
              <Text style={styles.saveButtonText}>Update Member</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const ContributionModal = () => {
    const [sharesText, setSharesText] = useState('');
    const onSave = async () => {
      const amount = parseInt(sharesText, 10);
      if (!selectedMember) return;
      if (isNaN(amount) || amount <= 0) {
        Alert.alert('Error', `Enter a valid ${contributionType === 'shares' ? 'number of shares' : 'amount'}`);
        return;
      }
      try {
        if (contributionType === 'shares') {
          await recordShareContribution(selectedMember.id, amount);
          Alert.alert('Success', 'Share contribution recorded');
        } else {
          // For social fund, we'll add it to the member's totalSavings
          const updatedMember = {
            ...selectedMember,
            totalSavings: selectedMember.totalSavings + amount,
          };
          await updateMember(updatedMember);
          Alert.alert('Success', 'Social fund added');
        }
        setShowContributionModal(false);
        setSelectedMember(null);
        setSharesText('');
      } catch (e) {
        Alert.alert('Error', `Failed to record ${contributionType === 'shares' ? 'contribution' : 'social fund'}`);
      }
    };

    return (
      <Modal visible={showContributionModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {contributionType === 'shares' ? 'Record Share Contribution' : 'Add Social Fund'}
              </Text>
              <TouchableOpacity onPress={() => setShowContributionModal(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {contributionType === 'shares' ? 'Number of Shares' : 'Social Fund Amount (MK)'}
                </Text>
                <TextInput
                  style={styles.input}
                  value={sharesText}
                  onChangeText={setSharesText}
                  placeholder={contributionType === 'shares' ? 'e.g. 5' : 'e.g. 5000'}
                  keyboardType="numeric"
                />
              </View>
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowContributionModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={onSave}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const MemberDetailsModal = () => {
    if (!selectedMember) return null;

    return (
      <Modal visible={showDetailsModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Member Details</Text>
              <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.detailsContent}>
              <View style={styles.detailsHeader}>
                <View style={[styles.detailsAvatar, { backgroundColor: getAvatarColor(selectedMember.name) }]}>
                  <Text style={styles.detailsAvatarText}>
                    {selectedMember.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.detailsInfo}>
                  <Text style={styles.detailsName}>{selectedMember.name}</Text>
                  <View style={[styles.detailsRoleBadge, { backgroundColor: getRoleColor(selectedMember.role) }]}>
                    <Text style={styles.detailsRoleText}>
                      {selectedMember.role.charAt(0).toUpperCase() + selectedMember.role.slice(1)}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.detailsSection}>
                <Text style={styles.sectionTitle}>Personal Information</Text>
                <View style={styles.detailRow}>
                  <Ionicons name="person" size={20} color="#6b7280" />
                  <Text style={styles.detailLabel}>Name:</Text>
                  <Text style={styles.detailValue}>{selectedMember.name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="transgender" size={20} color="#6b7280" />
                  <Text style={styles.detailLabel}>Gender:</Text>
                  <Text style={styles.detailValue}>{selectedMember.gender.charAt(0).toUpperCase() + selectedMember.gender.slice(1)}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="call" size={20} color="#6b7280" />
                  <Text style={styles.detailLabel}>Contact:</Text>
                  <Text style={styles.detailValue}>{selectedMember.contact}</Text>
                </View>
              </View>

              <View style={styles.detailsSection}>
                <Text style={styles.sectionTitle}>Financial Summary</Text>
                <View style={styles.financialGrid}>
                  <View style={styles.financialCard}>
                    <Ionicons name="trending-up" size={24} color="#16a34a" />
                    <Text style={styles.financialValue}>{selectedMember.shares}</Text>
                    <Text style={styles.financialLabel}>Shares</Text>
                  </View>
                  <View style={styles.financialCard}>
                    <Ionicons name="wallet" size={24} color="#1e40af" />
                    <Text style={styles.financialValue}>MK {selectedMember.totalSavings.toLocaleString()}</Text>
                    <Text style={styles.financialLabel}>Total Savings</Text>
                  </View>
                  <View style={styles.financialCard}>
                    <Ionicons name="card" size={24} color="#f59e0b" />
                    <Text style={styles.financialValue}>{selectedMember.loans.length}</Text>
                    <Text style={styles.financialLabel}>Active Loans</Text>
                  </View>
                  <View style={styles.financialCard}>
                    <Ionicons name="people" size={24} color="#8b5cf6" />
                    <Text style={styles.financialValue}>MK {selectedMember.socialFundContributions.toLocaleString()}</Text>
                    <Text style={styles.financialLabel}>Social Fund</Text>
                  </View>
                </View>
              </View>

              {selectedMember.loans.length > 0 && (
                <View style={styles.detailsSection}>
                  <Text style={styles.sectionTitle}>Loan History</Text>
                  {selectedMember.loans.map((loan, index) => (
                    <View key={index} style={styles.loanItem}>
                      <View style={styles.loanInfo}>
                        <Text style={styles.loanAmount}>MK {loan.amount.toLocaleString()}</Text>
                        <Text style={styles.loanDate}>
                          {new Date(loan.date).toLocaleDateString()}
                        </Text>
                      </View>
                      <View style={styles.loanStatus}>
                        <Text style={styles.loanStatusText}>
                          {loan.status === 'active' ? 'Active' : 'Completed'}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowDetailsModal(false)}
              >
                <Text style={styles.cancelButtonText}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={() => {
                  setShowDetailsModal(false);
                  openEditModal(selectedMember);
                }}
              >
                <Text style={styles.saveButtonText}>Edit Member</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const MenuModal = () => {
    if (!menuMember) return null;

    return (
      <Modal visible={showMenuModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackground}
            onPress={() => setShowMenuModal(false)}
          />
          <View style={styles.menuModal}>
            <View style={styles.menuHeader}>
              <Text style={styles.menuTitle}>{menuMember.name}</Text>
              <TouchableOpacity
                style={styles.menuCloseButton}
                onPress={() => setShowMenuModal(false)}
              >
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.menuItems}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => openEditModal(menuMember)}
              >
                <Ionicons name="pencil" size={24} color="#1e40af" />
                <Text style={styles.menuItemText}>Edit Member</Text>
              </TouchableOpacity>
              
              {(isAdmin || isAccounts) && (
                <>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => openContributionModal(menuMember)}
                  >
                    <Ionicons name="trending-up" size={24} color="#16a34a" />
                    <Text style={styles.menuItemText}>Record Shares</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => openSocialFundModal(menuMember)}
                  >
                    <Ionicons name="cash" size={24} color="#8b5cf6" />
                    <Text style={styles.menuItemText}>Social Fund</Text>
                  </TouchableOpacity>
                </>
              )}
              
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleDeleteMember(menuMember)}
              >
                <Ionicons name="trash" size={24} color="#ef4444" />
                <Text style={[styles.menuItemText, { color: '#ef4444' }]}>Delete Member</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Members ({filteredMembers.length})</Text>
        {isAdmin && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        )}
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#9ca3af" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search members by name, contact, or role..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9ca3af"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setSearchQuery('')}
            >
              <Ionicons name="close-circle" size={20} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {filteredMembers.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyStateTitle}>
              {searchQuery ? 'No Members Found' : 'No Members Yet'}
            </Text>
            <Text style={styles.emptyStateSubtitle}>
              {searchQuery 
                ? 'Try adjusting your search terms'
                : 'Add your first group member to get started'
              }
            </Text>
            {!searchQuery && (
              <TouchableOpacity
                style={styles.emptyStateButton}
                onPress={() => setShowAddModal(true)}
              >
                <Text style={styles.emptyStateButtonText}>Add First Member</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredMembers.map((member) => (
            <MemberCard key={member.id} member={member} />
          ))
        )}
      </ScrollView>

      <AddMemberModal />
      <EditMemberModal />
      {(isAdmin || isAccounts) && <ContributionModal />}
      <MemberDetailsModal />
      <MenuModal />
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
  content: {
    flex: 1,
    padding: 20,
  },
  memberCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  memberAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  memberInitial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  memberDetails: {
    flex: 1,
    minWidth: 0,
  },
  memberName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  memberRole: {
    fontSize: 14,
    color: '#6b7280',
    textTransform: 'capitalize',
    marginTop: 2,
  },
  memberContact: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  memberRoleContainer: {
    marginTop: 4,
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  roleBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  memberActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  memberSummary: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 4,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6b7280',
    flex: 1,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    paddingVertical: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 8,
  },
  detailsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e40af',
  },
  gradientLine: {
    height: 4,
    marginTop: 12,
    borderRadius: 2,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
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
  radioGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  radioOption: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  radioOptionSelected: {
    backgroundColor: '#1e40af',
    borderColor: '#1e40af',
  },
  radioText: {
    fontSize: 16,
    color: '#6b7280',
  },
  radioTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
  roleSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  roleOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  roleOptionSelected: {
    backgroundColor: '#1e40af',
    borderColor: '#1e40af',
  },
  roleText: {
    fontSize: 14,
    color: '#6b7280',
  },
  roleTextSelected: {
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
  // Member Details Modal Styles
  detailsContent: {
    maxHeight: 400,
  },
  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  detailsAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  detailsAvatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  detailsInfo: {
    flex: 1,
  },
  detailsName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  detailsRoleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  detailsRoleText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  detailsSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  detailLabel: {
    fontSize: 16,
    color: '#6b7280',
    minWidth: 80,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
    flex: 1,
  },
  financialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  financialCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  financialValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 8,
    marginBottom: 4,
  },
  financialLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  loanItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    marginBottom: 8,
  },
  loanInfo: {
    flex: 1,
  },
  loanAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  loanDate: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  loanStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#dcfce7',
  },
  loanStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16a34a',
  },
  menuButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  menuModal: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  menuCloseButton: {
    padding: 4,
  },
  menuItems: {
    gap: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    gap: 16,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  searchContainer: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1f2937',
  },
  clearButton: {
    marginLeft: 10,
    padding: 2,
  },
});

export default MembersScreen;
