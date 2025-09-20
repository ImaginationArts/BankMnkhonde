import { Member, Loan, DashboardStats } from '../types';

export const formatCurrency = (amount: number): string => {
  return `MK ${amount.toLocaleString()}`;
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatDateTime = (date: Date): string => {
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const calculateLoanOutstanding = (loan: Loan): number => {
  const totalRepaid = loan.repayments.reduce((sum, repayment) => sum + repayment.amount, 0);
  return loan.amount - totalRepaid;
};

export const isLoanOverdue = (loan: Loan): boolean => {
  const outstanding = calculateLoanOutstanding(loan);
  return outstanding > 0 && new Date(loan.repaymentDueDate) < new Date();
};

export const calculateDashboardStats = (members: Member[], loans: Loan[]): DashboardStats => {
  const totalSavings = members.reduce((sum, member) => sum + member.totalSavings, 0);
  const totalLoans = loans.reduce((sum, loan) => sum + loan.amount, 0);
  const totalRepayments = loans.reduce((sum, loan) => 
    sum + loan.repayments.reduce((repSum, rep) => repSum + rep.amount, 0), 0);
  
  const overdueLoans = loans.filter(loan => isLoanOverdue(loan)).length;
  
  return {
    totalSavings,
    totalLoans,
    totalRepayments,
    socialFundBalance: 0, // This would be calculated from social fund transactions
    activeMembers: members.length,
    overdueLoans,
  };
};

export const generateMemberId = (): string => {
  return `M${Date.now()}${Math.random().toString(36).substr(2, 5)}`;
};

export const generateLoanId = (): string => {
  return `L${Date.now()}${Math.random().toString(36).substr(2, 5)}`;
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^(\+265|0)[0-9]{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

export const calculateInterest = (principal: number, rate: number, timeInMonths: number): number => {
  return (principal * rate * timeInMonths) / 100;
};

export const calculateMonthlyPayment = (principal: number, rate: number, timeInMonths: number): number => {
  const monthlyRate = rate / 100 / 12;
  const numerator = principal * monthlyRate * Math.pow(1 + monthlyRate, timeInMonths);
  const denominator = Math.pow(1 + monthlyRate, timeInMonths) - 1;
  return numerator / denominator;
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

export const getRandomColor = (): string => {
  const colors = [
    '#1e40af', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6',
    '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

export const exportToCSV = (data: any[], filename: string): string => {
  if (data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => 
        typeof row[header] === 'string' && row[header].includes(',') 
          ? `"${row[header]}"` 
          : row[header]
      ).join(',')
    )
  ].join('\n');
  
  return csvContent;
};

export const exportToJSON = (data: any): string => {
  return JSON.stringify(data, null, 2);
};

export const parseCSV = (csvContent: string): any[] => {
  const lines = csvContent.split('\n');
  const headers = lines[0].split(',');
  
  return lines.slice(1).map(line => {
    const values = line.split(',');
    const obj: any = {};
    headers.forEach((header, index) => {
      obj[header.trim()] = values[index]?.trim();
    });
    return obj;
  });
};

export const calculateAge = (birthDate: Date): number => {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

export const getDaysUntilDue = (dueDate: Date): number => {
  const today = new Date();
  const diffTime = dueDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const isWithinDays = (date: Date, days: number): boolean => {
  const today = new Date();
  const diffTime = date.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= days;
};

export const groupBy = <T>(array: T[], key: keyof T): Record<string, T[]> => {
  return array.reduce((groups, item) => {
    const group = String(item[key]);
    groups[group] = groups[group] || [];
    groups[group].push(item);
    return groups;
  }, {} as Record<string, T[]>);
};

export const sortBy = <T>(array: T[], key: keyof T, direction: 'asc' | 'desc' = 'asc'): T[] => {
  return [...array].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];
    
    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });
};
