export interface Member {
  id: string;
  name: string;
  gender: 'male' | 'female';
  contact: string;
  role: 'chairperson' | 'treasurer' | 'secretary' | 'member';
  shares: number;
  totalSavings: number;
  loans: Loan[];
  fines: Fine[];
  socialFundContributions: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Loan {
  id: string;
  memberId: string;
  amount: number;
  interestRate: number;
  repaymentDueDate: Date;
  collateral?: string;
  status: 'active' | 'completed' | 'overdue';
  repayments: Repayment[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Repayment {
  id: string;
  loanId: string;
  amount: number;
  date: Date;
  notes?: string;
}

export interface Fine {
  id: string;
  memberId: string;
  amount: number;
  reason: string;
  date: Date;
  status: 'pending' | 'paid';
}

export interface Meeting {
  id: string;
  date: Date;
  location: string;
  agenda: string[];
  attendance: AttendanceRecord[];
  notes: string;
  createdAt: Date;
}

export interface AttendanceRecord {
  memberId: string;
  present: boolean;
  late: boolean;
  fine?: number;
}

export interface SocialFundTransaction {
  id: string;
  type: 'contribution' | 'withdrawal';
  amount: number;
  memberId?: string;
  reason: string;
  date: Date;
  notes?: string;
}

export interface GroupSettings {
  id: string;
  name: string;
  meetingDay: string;
  meetingTime: string;
  sharePrice: number;
  socialFundContribution: number;
  lateFine: number;
  absenceFine: number;
  interestRate: number;
  cycleDuration: number; // in months
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardStats {
  totalSavings: number;
  totalLoans: number;
  totalRepayments: number;
  socialFundBalance: number;
  activeMembers: number;
  overdueLoans: number;
}

export interface ShareOutCalculation {
  memberId: string;
  memberName: string;
  shares: number;
  totalSavings: number;
  shareOutAmount: number;
  percentage: number;
}
