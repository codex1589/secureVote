import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';
import { Colors } from '../styles/theme';

// Screen Imports
import AdminLoginScreen from '../screens/AdminLoginScreen';
import BiometricScreen from '../screens/BiometricScreen';
import CitizenLoginScreen from '../screens/CitizenLoginScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import OTPScreen from '../screens/OTPScreen';
import SplashScreen from '../screens/SplashScreen';
import RegisterScreen from '../screens/RegisterScreen';

import CandidateListScreen from '../screens/CandidateListScreen';
import CitizenDashboard from '../screens/CitizenDashboard';
import ElectionListScreen from '../screens/ElectionListScreen';
import ElectionResultsScreen from '../screens/ElectionResultsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import VoteConfirmationScreen from '../screens/VoteConfirmationScreen';
import VoteSuccessScreen from '../screens/VoteSuccessScreen';

import AddCandidateScreen from '../screens/AddCandidateScreen';
import AdminDashboard from '../screens/AdminDashboard';
import CreateElectionScreen from '../screens/CreateElectionScreen';
import ManageElectionsScreen from '../screens/ManageElectionsScreen';
import VotingMonitorScreen from '../screens/VotingMonitorScreen';

// Auth Stack
const AuthStack = createStackNavigator();
const AuthNavigator = () => (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
        <AuthStack.Screen name="SplashScreen" component={SplashScreen} />
        <AuthStack.Screen name="Onboarding" component={OnboardingScreen} />
        <AuthStack.Screen name="CitizenLogin" component={CitizenLoginScreen} />
        <AuthStack.Screen name="Register" component={RegisterScreen} />
        <AuthStack.Screen name="OTP" component={OTPScreen} />
        <AuthStack.Screen name="Biometric" component={BiometricScreen} />
        <AuthStack.Screen name="AdminLogin" component={AdminLoginScreen} />
    </AuthStack.Navigator>
);

// Citizen Tabs
const Tab = createBottomTabNavigator();
const CitizenTabs = () => (
    <Tab.Navigator
        screenOptions={({ route }) => ({
            headerShown: false,
            tabBarIcon: ({ focused, color, size }) => {
                let iconName: keyof typeof Ionicons.glyphMap = 'help-circle';
                if (route.name === 'Dashboard') iconName = focused ? 'home' : 'home-outline';
                else if (route.name === 'Elections') iconName = focused ? 'list' : 'list-outline';
                else if (route.name === 'Results') iconName = focused ? 'stats-chart' : 'stats-chart-outline';
                else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
                return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: Colors.primary,
            tabBarInactiveTintColor: Colors.gray,
            tabBarStyle: { paddingBottom: 5, height: 60 },
        })}
    >
        <Tab.Screen name="Dashboard" component={CitizenDashboard} />
        <Tab.Screen name="Elections" component={ElectionListScreen} />
        <Tab.Screen name="Results" component={ElectionResultsScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
);

// Citizen Voting Stack
const CitizenStack = createStackNavigator();
const CitizenNavigator = () => (
    <CitizenStack.Navigator screenOptions={{ headerShown: false }}>
        <CitizenStack.Screen name="MainTabs" component={CitizenTabs} />
        <CitizenStack.Screen name="CandidateList" component={CandidateListScreen} />
        <CitizenStack.Screen name="VoteConfirmation" component={VoteConfirmationScreen} />
        <CitizenStack.Screen name="Biometric" component={BiometricScreen} />
        <CitizenStack.Screen name="VoteSuccess" component={VoteSuccessScreen} />
    </CitizenStack.Navigator>
);

// Admin Stack
const AdminStack = createStackNavigator();
const AdminNavigator = () => (
    <AdminStack.Navigator screenOptions={{ headerShown: false }}>
        <AdminStack.Screen name="AdminDashboard" component={AdminDashboard} />
        <AdminStack.Screen name="CreateElection" component={CreateElectionScreen} />
        <AdminStack.Screen name="AddCandidate" component={AddCandidateScreen} />
        <AdminStack.Screen name="VotingMonitor" component={VotingMonitorScreen} />
        <AdminStack.Screen name="ManageElections" component={ManageElectionsScreen} />
    </AdminStack.Navigator>
);

// Main Root Navigator
const RootStack = createStackNavigator();
export const AppNavigator = () => {
    return (
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
            <RootStack.Screen name="Auth" component={AuthNavigator} />
            <RootStack.Screen name="Citizen" component={CitizenNavigator} />
            <RootStack.Screen name="Admin" component={AdminNavigator} />
        </RootStack.Navigator>
    );
};
