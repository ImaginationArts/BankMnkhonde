import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Member } from '../types';

const ProfileScreen: React.FC = () => {
  const { memberId } = useAuth();
  const { members, updateMember } = useData();
  const member = useMemo<Member | undefined>(() => members.find(m => m.id === memberId || ''), [members, memberId]);
  const [name, setName] = useState(member?.name || '');
  const [contact, setContact] = useState(member?.contact || '');

  const save = async () => {
    if (!member) return;
    try {
      await updateMember(member.id, { name, contact });
      Alert.alert('Success', 'Profile updated');
    } catch {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  if (!member) {
    return (
      <View style={styles.container}> 
        <Text style={styles.info}>No profile found. Please ensure your phone number matches a member record.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Full name" />

        <Text style={styles.label}>Phone</Text>
        <TextInput style={styles.input} value={contact} onChangeText={setContact} placeholder="Phone" keyboardType="phone-pad" />

        <Text style={styles.label}>Gender</Text>
        <Text style={styles.value}>{member.gender}</Text>

        <Text style={styles.label}>Role</Text>
        <Text style={styles.value}>{member.role}</Text>

        <Text style={styles.label}>Shares</Text>
        <Text style={styles.value}>{member.shares}</Text>

        <Text style={styles.label}>Total Savings</Text>
        <Text style={styles.value}>MK {member.totalSavings.toLocaleString()}</Text>

        <TouchableOpacity style={styles.saveButton} onPress={save}>
          <Text style={styles.saveButtonText}>Save</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  info: { padding: 20, color: '#6b7280' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1f2937', marginBottom: 16 },
  card: { backgroundColor: 'white', borderRadius: 12, padding: 16 },
  label: { fontSize: 14, color: '#6b7280', marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: 'white' },
  value: { fontSize: 16, fontWeight: '600', color: '#1f2937', marginTop: 4 },
  saveButton: { marginTop: 20, backgroundColor: '#1e40af', padding: 14, borderRadius: 8, alignItems: 'center' },
  saveButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
});

export default ProfileScreen;


