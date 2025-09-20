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
import { Meeting, Member } from '../types';

const MeetingsScreen: React.FC = () => {
  const { meetings, members, addMeeting } = useData();
  const [showAddModal, setShowAddModal] = useState(false);
  const [meetingForm, setMeetingForm] = useState({
    date: '',
    location: '',
    agenda: '',
    notes: '',
  });

  const handleAddMeeting = async () => {
    if (!meetingForm.date || !meetingForm.location) {
      Alert.alert('Error', 'Please fill in date and location');
      return;
    }

    try {
      await addMeeting({
        date: new Date(meetingForm.date),
        location: meetingForm.location,
        agenda: meetingForm.agenda.split(',').map(item => item.trim()),
        notes: meetingForm.notes,
        attendance: members.map(member => ({
          memberId: member.id,
          present: false,
          late: false,
        })),
      });
      
      setShowAddModal(false);
      setMeetingForm({ date: '', location: '', agenda: '', notes: '' });
      Alert.alert('Success', 'Meeting scheduled successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to schedule meeting');
    }
  };

  const MeetingCard: React.FC<{ meeting: Meeting }> = ({ meeting }) => {
    const presentCount = meeting.attendance.filter(a => a.present).length;
    const totalMembers = meeting.attendance.length;
    
    return (
      <View style={styles.meetingCard}>
        <View style={styles.meetingHeader}>
          <View style={styles.meetingInfo}>
            <Text style={styles.meetingDate}>
              {meeting.date.toLocaleDateString()}
            </Text>
            <Text style={styles.meetingLocation}>{meeting.location}</Text>
          </View>
          <View style={styles.attendanceBadge}>
            <Text style={styles.attendanceText}>
              {presentCount}/{totalMembers}
            </Text>
          </View>
        </View>

        {meeting.agenda.length > 0 && (
          <View style={styles.agendaSection}>
            <Text style={styles.agendaTitle}>Agenda:</Text>
            {meeting.agenda.map((item, index) => (
              <Text key={index} style={styles.agendaItem}>
                • {item}
              </Text>
            ))}
          </View>
        )}

        {meeting.notes && (
          <View style={styles.notesSection}>
            <Text style={styles.notesTitle}>Notes:</Text>
            <Text style={styles.notesText}>{meeting.notes}</Text>
          </View>
        )}
      </View>
    );
  };

  const AddMeetingModal = () => (
    <Modal visible={showAddModal} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Schedule Meeting</Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Date *</Text>
              <TextInput
                style={styles.input}
                value={meetingForm.date}
                onChangeText={(text) => setMeetingForm({ ...meetingForm, date: text })}
                placeholder="YYYY-MM-DD"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Location *</Text>
              <TextInput
                style={styles.input}
                value={meetingForm.location}
                onChangeText={(text) => setMeetingForm({ ...meetingForm, location: text })}
                placeholder="Meeting location"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Agenda (comma-separated)</Text>
              <TextInput
                style={styles.input}
                value={meetingForm.agenda}
                onChangeText={(text) => setMeetingForm({ ...meetingForm, agenda: text })}
                placeholder="Item 1, Item 2, Item 3"
                multiline
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes</Text>
              <TextInput
                style={styles.input}
                value={meetingForm.notes}
                onChangeText={(text) => setMeetingForm({ ...meetingForm, notes: text })}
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
            <TouchableOpacity style={styles.saveButton} onPress={handleAddMeeting}>
              <Text style={styles.saveButtonText}>Schedule Meeting</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Meetings ({meetings.length})</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {meetings.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyStateTitle}>No Meetings Scheduled</Text>
            <Text style={styles.emptyStateSubtitle}>
              Schedule your first group meeting to get started
            </Text>
            <TouchableOpacity
              style={styles.emptyStateButton}
              onPress={() => setShowAddModal(true)}
            >
              <Text style={styles.emptyStateButtonText}>Schedule Meeting</Text>
            </TouchableOpacity>
          </View>
        ) : (
          meetings.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))
        )}
      </ScrollView>

      <AddMeetingModal />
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
  meetingCard: {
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
  meetingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  meetingInfo: {
    flex: 1,
  },
  meetingDate: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  meetingLocation: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  attendanceBadge: {
    backgroundColor: '#f0f9ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  attendanceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e40af',
  },
  agendaSection: {
    marginBottom: 15,
  },
  agendaTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  agendaItem: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  notesSection: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 15,
  },
  notesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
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

export default MeetingsScreen;
