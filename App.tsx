import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
// import './global.css';

// Import screens
import SplashScreen from './src/screens/SplashScreen';
import AuthScreen from './src/screens/AuthScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import MembersScreen from './src/screens/MembersScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LoansScreen from './src/screens/LoansScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import MeetingsScreen from './src/screens/MeetingsScreen';
import SocialFundScreen from './src/screens/SocialFundScreen';
import ManageAccountsScreen from './src/screens/ManageAccountsScreen';

// Import context providers
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { DataProvider } from './src/context/DataContext';
import { LocalizationProvider } from './src/context/LocalizationContext';
import { useLocalization } from './src/context/LocalizationContext';
import { useData } from './src/context/DataContext';
import { ThemeProvider } from './src/context/ThemeContext';

const Tab = createBottomTabNavigator();

const MainApp: React.FC = () => {
  const { isAuthenticated, isLoading, role } = useAuth();
  const { t } = useLocalization();
  const { settings } = useData();

  if (isLoading) {
    return <SplashScreen />;
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" backgroundColor="#1e40af" />
      <Tab.Navigator
              screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                  let iconName: keyof typeof Ionicons.glyphMap;

                  if (route.name === 'Dashboard') {
                    iconName = focused ? 'home' : 'home-outline';
                  } else if (route.name === 'Members') {
                    iconName = focused ? 'people' : 'people-outline';
                  } else if (route.name === 'Loans') {
                    iconName = focused ? 'card' : 'card-outline';
                  } else if (route.name === 'ManageAccounts') {
                    iconName = focused ? 'wallet' : 'wallet-outline';
                  } else if (route.name === 'Reports') {
                    iconName = focused ? 'stats-chart' : 'stats-chart-outline';
                  } else if (route.name === 'Settings') {
                    iconName = focused ? 'settings' : 'settings-outline';
                  } else {
                    iconName = 'help-outline';
                  }

                  return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#1e40af',
                tabBarInactiveTintColor: 'gray',
                tabBarStyle: {
                  backgroundColor: 'white',
                  borderTopWidth: 1,
                  borderTopColor: '#e5e7eb',
                  paddingBottom: 5,
                  paddingTop: 5,
                  height: 60,
                },
                headerStyle: {
                  backgroundColor: '#1e40af',
                },
                headerTintColor: 'white',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              })}
            >
              <Tab.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{ title: settings?.name || t('dashboard') }}
              />
              <Tab.Screen
                name={role === 'user' ? 'Profile' : 'Members'}
                component={role === 'user' ? ProfileScreen : MembersScreen}
                options={{ title: role === 'user' ? 'Profile' : t('members') }}
              />
              <Tab.Screen
                name="Loans"
                component={LoansScreen}
                options={{ title: t('loans') }}
              />
              {role === 'accounts' && (
                <Tab.Screen
                  name="ManageAccounts"
                  component={ManageAccountsScreen}
                  options={{ title: 'Manage Accounts' }}
                />
              )}
              <Tab.Screen
                name="Reports"
                component={ReportsScreen}
                options={{ title: t('reports') }}
              />
              <Tab.Screen
                name="Settings"
                component={SettingsScreen}
                options={{ title: t('settings') }}
              />
            </Tab.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider>
        <ThemeProvider>
          <AuthProvider>
            <DataProvider>
              <LocalizationProvider>
                <MainApp />
              </LocalizationProvider>
            </DataProvider>
          </AuthProvider>
        </ThemeProvider>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}
