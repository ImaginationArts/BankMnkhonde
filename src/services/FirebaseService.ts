import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, getDocs, getDoc, query, where, orderBy } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { Member, Loan, Meeting, SocialFundTransaction, GroupSettings } from '../types';

// Firebase configuration - replace with your actual config
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

export class FirebaseService {
  // Authentication methods
  static async signIn(email: string, password: string) {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (error) {
      throw error;
    }
  }

  static async signUp(email: string, password: string) {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (error) {
      throw error;
    }
  }

  static async signOut() {
    try {
      await signOut(auth);
    } catch (error) {
      throw error;
    }
  }

  // Member operations
  static async addMember(member: Omit<Member, 'id'>) {
    try {
      const docRef = await addDoc(collection(db, 'members'), {
        ...member,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      throw error;
    }
  }

  static async updateMember(id: string, updates: Partial<Member>) {
    try {
      const memberRef = doc(db, 'members', id);
      await updateDoc(memberRef, {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      throw error;
    }
  }

  static async deleteMember(id: string) {
    try {
      await deleteDoc(doc(db, 'members', id));
    } catch (error) {
      throw error;
    }
  }

  static async getMembers(): Promise<Member[]> {
    try {
      const querySnapshot = await getDocs(collection(db, 'members'));
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Member[];
    } catch (error) {
      throw error;
    }
  }

  // Loan operations
  static async addLoan(loan: Omit<Loan, 'id'>) {
    try {
      const docRef = await addDoc(collection(db, 'loans'), {
        ...loan,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      throw error;
    }
  }

  static async updateLoan(id: string, updates: Partial<Loan>) {
    try {
      const loanRef = doc(db, 'loans', id);
      await updateDoc(loanRef, {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      throw error;
    }
  }

  static async getLoans(): Promise<Loan[]> {
    try {
      const querySnapshot = await getDocs(collection(db, 'loans'));
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        repaymentDueDate: doc.data().repaymentDueDate?.toDate() || new Date(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        repayments: doc.data().repayments?.map((rep: any) => ({
          ...rep,
          date: rep.date?.toDate() || new Date(),
        })) || [],
      })) as Loan[];
    } catch (error) {
      throw error;
    }
  }

  // Meeting operations
  static async addMeeting(meeting: Omit<Meeting, 'id'>) {
    try {
      const docRef = await addDoc(collection(db, 'meetings'), {
        ...meeting,
        date: meeting.date,
        createdAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      throw error;
    }
  }

  static async getMeetings(): Promise<Meeting[]> {
    try {
      const querySnapshot = await getDocs(collection(db, 'meetings'));
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Meeting[];
    } catch (error) {
      throw error;
    }
  }

  // Social Fund operations
  static async addSocialFundTransaction(transaction: Omit<SocialFundTransaction, 'id'>) {
    try {
      const docRef = await addDoc(collection(db, 'socialFundTransactions'), {
        ...transaction,
        date: transaction.date,
      });
      return docRef.id;
    } catch (error) {
      throw error;
    }
  }

  static async getSocialFundTransactions(): Promise<SocialFundTransaction[]> {
    try {
      const querySnapshot = await getDocs(collection(db, 'socialFundTransactions'));
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date(),
      })) as SocialFundTransaction[];
    } catch (error) {
      throw error;
    }
  }

  // Settings operations
  static async updateSettings(settings: Partial<GroupSettings>) {
    try {
      const settingsRef = doc(db, 'settings', 'group');
      await updateDoc(settingsRef, {
        ...settings,
        updatedAt: new Date(),
      });
    } catch (error) {
      throw error;
    }
  }

  static async getSettings(): Promise<GroupSettings | null> {
    try {
      const settingsDoc = await getDoc(doc(db, 'settings', 'group'));
      if (settingsDoc.exists()) {
        return {
          id: settingsDoc.id,
          ...settingsDoc.data(),
          createdAt: settingsDoc.data().createdAt?.toDate() || new Date(),
          updatedAt: settingsDoc.data().updatedAt?.toDate() || new Date(),
        } as GroupSettings;
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  // Data sync methods
  static async syncDataToCloud(data: any) {
    try {
      const docRef = await addDoc(collection(db, 'backups'), {
        data,
        timestamp: new Date(),
        userId: auth.currentUser?.uid,
      });
      return docRef.id;
    } catch (error) {
      throw error;
    }
  }

  static async getBackups() {
    try {
      const q = query(
        collection(db, 'backups'),
        where('userId', '==', auth.currentUser?.uid),
        orderBy('timestamp', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate() || new Date(),
      }));
    } catch (error) {
      throw error;
    }
  }
}
