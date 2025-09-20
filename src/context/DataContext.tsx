import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Member, Loan, Meeting, SocialFundTransaction, GroupSettings, DashboardStats, Repayment } from '../types';

interface DataContextType {
  members: Member[];
  loans: Loan[];
  meetings: Meeting[];
  socialFundTransactions: SocialFundTransaction[];
  settings: GroupSettings | null;
  dashboardStats: DashboardStats;
  isLoading: boolean;
  
  // Member operations
  addMember: (member: Omit<Member, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateMember: (id: string, updates: Partial<Member>) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  recordShareContribution: (memberId: string, sharesBought: number) => Promise<void>;
  
  // Loan operations
  addLoan: (loan: Omit<Loan, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateLoan: (id: string, updates: Partial<Loan>) => Promise<void>;
  addRepayment: (loanId: string, repayment: Omit<Repayment, 'id'>) => Promise<void>;
  
  // Meeting operations
  addMeeting: (meeting: Omit<Meeting, 'id' | 'createdAt'>) => Promise<void>;
  updateMeeting: (id: string, updates: Partial<Meeting>) => Promise<void>;
  
  // Social fund operations
  addSocialFundTransaction: (transaction: Omit<SocialFundTransaction, 'id'>) => Promise<void>;
  
  // Settings operations
  updateSettings: (settings: Partial<GroupSettings>) => Promise<void>;
  
  // Data operations
  loadData: () => Promise<void>;
  saveData: () => Promise<void>;
  exportData: () => Promise<string>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

interface DataProviderProps {
  children: ReactNode;
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [socialFundTransactions, setSocialFundTransactions] = useState<SocialFundTransaction[]>([]);
  const [settings, setSettings] = useState<GroupSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const dashboardStats: DashboardStats = {
    totalSavings: members.reduce((sum, member) => sum + member.totalSavings, 0),
    totalLoans: loans.reduce((sum, loan) => sum + loan.amount, 0),
    totalRepayments: loans.reduce((sum, loan) => 
      sum + loan.repayments.reduce((repSum, rep) => repSum + rep.amount, 0), 0),
    socialFundBalance: socialFundTransactions.reduce((sum, trans) => 
      trans.type === 'contribution' ? sum + trans.amount : sum - trans.amount, 0),
    activeMembers: members.length,
    overdueLoans: loans.filter(loan => 
      loan.status === 'overdue' || 
      (loan.status === 'active' && new Date(loan.repaymentDueDate) < new Date())
    ).length,
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      saveData();
    }
  }, [members, loans, meetings, socialFundTransactions, settings]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      const [membersData, loansData, meetingsData, socialFundData, settingsData] = await Promise.all([
        AsyncStorage.getItem('members'),
        AsyncStorage.getItem('loans'),
        AsyncStorage.getItem('meetings'),
        AsyncStorage.getItem('socialFundTransactions'),
        AsyncStorage.getItem('settings'),
      ]);

      if (membersData) setMembers(JSON.parse(membersData));
      if (loansData) setLoans(JSON.parse(loansData));
      if (meetingsData) setMeetings(JSON.parse(meetingsData));
      if (socialFundData) setSocialFundTransactions(JSON.parse(socialFundData));
      if (settingsData) setSettings(JSON.parse(settingsData));
      
      // Initialize default settings if none exist
      if (!settingsData) {
        const defaultSettings: GroupSettings = {
          id: 'default',
          name: 'Banki Nkhonde Group',
          meetingDay: 'Saturday',
          meetingTime: '14:00',
          sharePrice: 100,
          socialFundContribution: 100,
          lateFine: 50,
          absenceFine: 100,
          interestRate: 10,
          cycleDuration: 12,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        setSettings(defaultSettings);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveData = async () => {
    try {
      await Promise.all([
        AsyncStorage.setItem('members', JSON.stringify(members)),
        AsyncStorage.setItem('loans', JSON.stringify(loans)),
        AsyncStorage.setItem('meetings', JSON.stringify(meetings)),
        AsyncStorage.setItem('socialFundTransactions', JSON.stringify(socialFundTransactions)),
        AsyncStorage.setItem('settings', JSON.stringify(settings)),
      ]);
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const addMember = async (memberData: Omit<Member, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newMember: Member = {
      ...memberData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setMembers(prev => [...prev, newMember]);
  };

  const updateMember = async (id: string, updates: Partial<Member>) => {
    setMembers(prev => prev.map(member => 
      member.id === id 
        ? { ...member, ...updates, updatedAt: new Date() }
        : member
    ));
  };

  const recordShareContribution = async (memberId: string, sharesBought: number) => {
    setMembers(prev => prev.map(member => {
      if (member.id !== memberId) return member;
      const updatedShares = (member.shares || 0) + sharesBought;
      const sharePrice = settings?.sharePrice ?? 0;
      const addedSavings = sharesBought * sharePrice;
      return {
        ...member,
        shares: updatedShares,
        totalSavings: (member.totalSavings || 0) + addedSavings,
        updatedAt: new Date(),
      };
    }));
  };

  const deleteMember = async (id: string) => {
    setMembers(prev => prev.filter(member => member.id !== id));
    setLoans(prev => prev.filter(loan => loan.memberId !== id));
  };

  const addLoan = async (loanData: Omit<Loan, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newLoan: Loan = {
      ...loanData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setLoans(prev => [...prev, newLoan]);
  };

  const updateLoan = async (id: string, updates: Partial<Loan>) => {
    setLoans(prev => prev.map(loan => 
      loan.id === id 
        ? { ...loan, ...updates, updatedAt: new Date() }
        : loan
    ));
  };

  const addRepayment = async (loanId: string, repaymentData: Omit<Repayment, 'id'>) => {
    const newRepayment: Repayment = {
      ...repaymentData,
      id: Date.now().toString(),
    };
    
    setLoans(prev => prev.map(loan => 
      loan.id === loanId 
        ? { ...loan, repayments: [...loan.repayments, newRepayment] }
        : loan
    ));
  };

  const addMeeting = async (meetingData: Omit<Meeting, 'id' | 'createdAt'>) => {
    const newMeeting: Meeting = {
      ...meetingData,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    setMeetings(prev => [...prev, newMeeting]);
  };

  const updateMeeting = async (id: string, updates: Partial<Meeting>) => {
    setMeetings(prev => prev.map(meeting => 
      meeting.id === id ? { ...meeting, ...updates } : meeting
    ));
  };

  const addSocialFundTransaction = async (transactionData: Omit<SocialFundTransaction, 'id'>) => {
    const newTransaction: SocialFundTransaction = {
      ...transactionData,
      id: Date.now().toString(),
    };
    setSocialFundTransactions(prev => [...prev, newTransaction]);
  };

  const updateSettings = async (updates: Partial<GroupSettings>) => {
    if (settings) {
      setSettings({ ...settings, ...updates, updatedAt: new Date() });
    }
  };

  const exportData = async (): Promise<string> => {
    const exportData = {
      members,
      loans,
      meetings,
      socialFundTransactions,
      settings,
      exportDate: new Date().toISOString(),
    };
    return JSON.stringify(exportData, null, 2);
  };

  const value: DataContextType = {
    members,
    loans,
    meetings,
    socialFundTransactions,
    settings,
    dashboardStats,
    isLoading,
    addMember,
    updateMember,
    deleteMember,
    recordShareContribution,
    addLoan,
    updateLoan,
    addRepayment,
    addMeeting,
    updateMeeting,
    addSocialFundTransaction,
    updateSettings,
    loadData,
    saveData,
    exportData,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
