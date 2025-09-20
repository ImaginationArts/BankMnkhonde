import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const DashboardScreen: React.FC = () => {
  const navigation = useNavigation();
  const { dashboardStats, members, loans, settings } = useData() as any;
  const { memberName, memberId, isAdmin, isAccounts } = useAuth();
  
  const currentMember = members.find(m => m.id === memberId);

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(30, 64, 175, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#1e40af',
    },
  };

  // Generate savings growth data based on actual member savings
  const generateSavingsData = () => {
    const totalSavings = members.reduce((sum, member) => sum + member.totalSavings, 0);
    const averageSavings = members.length > 0 ? totalSavings / members.length : 0;
    
    // Generate 6 months of data showing growth
    const monthlyData = [];
    const baseAmount = Math.max(0, totalSavings * 0.3); // Start at 30% of current total
    const growthRate = totalSavings > 0 ? (totalSavings - baseAmount) / 5 : 0;
    
    for (let i = 0; i < 6; i++) {
      monthlyData.push(Math.round(baseAmount + (growthRate * i)));
    }
    
    return {
      labels: ['6m ago', '5m ago', '4m ago', '3m ago', '2m ago', 'Current'],
      datasets: [
        {
          data: monthlyData,
          strokeWidth: 2,
        },
      ],
    };
  };

  const savingsData = generateSavingsData();

  const loanData = {
    labels: ['Active', 'Completed', 'Overdue'],
    datasets: [
      {
        data: [
          loans.filter(l => l.status === 'active').length,
          loans.filter(l => l.status === 'completed').length,
          loans.filter(l => l.status === 'overdue').length,
        ],
      },
    ],
  };

  const pieData = [
    {
      name: 'Savings',
      population: dashboardStats.totalSavings,
      color: '#1e40af',
      legendFontColor: '#7F7F7F',
      legendFontSize: 12,
      strokeWidth: 2,
      strokeColor: '#ffffff',
    },
    {
      name: 'Loans',
      population: dashboardStats.totalLoans,
      color: '#22c55e',
      legendFontColor: '#7F7F7F',
      legendFontSize: 12,
      strokeWidth: 2,
      strokeColor: '#ffffff',
    },
    {
      name: 'Social Fund',
      population: dashboardStats.socialFundBalance,
      color: '#f59e0b',
      legendFontColor: '#7F7F7F',
      legendFontSize: 12,
      strokeWidth: 2,
      strokeColor: '#ffffff',
    },
  ];

  const StatCard: React.FC<{
    title: string;
    value: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    backgroundColor?: string;
    onPress?: () => void;
  }> = ({ title, value, icon, color, backgroundColor = '#ffffff', onPress }) => (
    <TouchableOpacity style={[styles.statCard, { borderLeftColor: color, backgroundColor }]} onPress={onPress}>
      <View style={styles.statContent}>
        <View style={[styles.statIconContainer, { backgroundColor: `${color}15` }]}>
          <Ionicons name={icon} size={24} color={color} />
        </View>
        <View style={styles.statTextContainer}>
          <Text style={styles.statValue}>{value}</Text>
          <Text style={styles.statTitle}>{title}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const formatCurrency = (amount: number) => {
    return `MK ${amount.toLocaleString()}`;
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#1e40af', '#3b82f6', '#60a5fa']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.welcomeContainer}>
            <View style={styles.welcomeIcon}>
              <Ionicons name="flower" size={24} color="white" />
            </View>
            <View style={styles.welcomeText}>
              <Text style={styles.headerTitle}>
                {memberName ? <Text style={{ fontWeight: 'bold' }}>{`Welcome, ${memberName.split(' ')[0]}`}</Text> : 'Dashboard'}
              </Text>
              <Text style={styles.headerSubtitle}>
                {currentMember?.role ? currentMember.role.charAt(0).toUpperCase() + currentMember.role.slice(1) : 'Group Overview'}
              </Text>
            </View>
          </View>
          <View style={styles.decorativeCircles}>
            <View style={[styles.circle, styles.circle1]} />
            <View style={[styles.circle, styles.circle2]} />
            <View style={[styles.circle, styles.circle3]} />
          </View>
        </View>
      </LinearGradient>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <StatCard
          title="Total Savings"
          value={formatCurrency(dashboardStats.totalSavings)}
          icon="wallet"
          color="#1e40af"
          backgroundColor="#eff6ff"
        />
        <StatCard
          title="Active Loans"
          value={formatCurrency(dashboardStats.totalLoans)}
          icon="card"
          color="#22c55e"
          backgroundColor="#eff6ff"
        />
        <StatCard
          title="Social Fund"
          value={formatCurrency(dashboardStats.socialFundBalance)}
          icon="people"
          color="#f59e0b"
          backgroundColor="#eff6ff"
        />
        <StatCard
          title="Active Members"
          value={dashboardStats.activeMembers.toString()}
          icon="person"
          color="#8b5cf6"
          backgroundColor="#eff6ff"
        />
      </View>

      {/* Charts Section */}
      <View style={styles.chartsContainer}>
        <Text style={styles.sectionTitle}>Savings Growth</Text>
        <View style={styles.chartContainer}>
          <LineChart
            data={savingsData}
            width={width - 40}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        </View>

        <Text style={styles.sectionTitle}>Loan Status Distribution</Text>
        <View style={styles.chartContainer}>
          <BarChart
            data={loanData}
            width={width - 40}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
            showValuesOnTopOfBars
          />
        </View>

        <Text style={styles.sectionTitle}>Fund Distribution</Text>
        <View style={styles.chartContainer}>
          <PieChart
            data={pieData}
            width={width - 40}
            height={220}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
            hasLegend={true}
            center={[10, 10]}
            absolute={false}
          />
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActionsContainer}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          {isAdmin && (
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('Members')}
            >
              <Ionicons name="add-circle" size={32} color="#1e40af" />
              <Text style={styles.quickActionText}>Add Member</Text>
            </TouchableOpacity>
          )}
          
          {(isAdmin || isAccounts) && (
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('Loans')}
            >
              <Ionicons name="card" size={32} color="#22c55e" />
              <Text style={styles.quickActionText}>Issue Loan</Text>
            </TouchableOpacity>
          )}
          
          {isAccounts && (
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('ManageAccounts')}
            >
              <Ionicons name="wallet" size={32} color="#059669" />
              <Text style={styles.quickActionText}>Manage Accounts</Text>
            </TouchableOpacity>
          )}
          
          {(isAdmin || isAccounts) && (
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('Members')}
            >
              <Ionicons name="people" size={32} color="#8b5cf6" />
              <Text style={styles.quickActionText}>Social Fund</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons name="calendar" size={32} color="#f59e0b" />
            <Text style={styles.quickActionText}>Settings</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Reports')}
          >
            <Ionicons name="document-text" size={32} color="#ef4444" />
            <Text style={styles.quickActionText}>Reports</Text>
          </TouchableOpacity>
          
          {isAccounts && (
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('Members')}
            >
              <Ionicons name="cash" size={32} color="#16a34a" />
              <Text style={styles.quickActionText}>Record Shares</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.recentActivityContainer}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityList}>
          {members.slice(0, 3).map((member) => (
            <View key={member.id} style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <Ionicons name="person-add" size={20} color="#1e40af" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>New member added</Text>
                <Text style={styles.activitySubtitle}>{member.name}</Text>
              </View>
              <Text style={styles.activityTime}>Today</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  headerContent: {
    position: 'relative',
    zIndex: 2,
  },
  welcomeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  welcomeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  welcomeText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
    fontWeight: '500',
  },
  decorativeCircles: {
    position: 'absolute',
    top: -20,
    right: -20,
    zIndex: 1,
  },
  circle: {
    position: 'absolute',
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  circle1: {
    width: 80,
    height: 80,
    top: 0,
    right: 0,
  },
  circle2: {
    width: 60,
    height: 60,
    top: 20,
    right: 40,
  },
  circle3: {
    width: 40,
    height: 40,
    top: 40,
    right: 20,
  },
  statsContainer: {
    padding: 20,
    gap: 15,
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(30, 64, 175, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  statTextContainer: {
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statTitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  chartsContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
  },
  chartContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chart: {
    borderRadius: 16,
  },
  quickActionsContainer: {
    padding: 20,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    width: '48%',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 8,
    textAlign: 'center',
  },
  recentActivityContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  activityList: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(30, 64, 175, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  activitySubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  activityTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
});

export default DashboardScreen;
