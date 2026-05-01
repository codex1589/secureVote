import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Header } from '../components/Header';
import { StatsCard } from '../components/StatsCard';
import { Colors, Spacing } from '../styles/theme';
import { api } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';

export default function AdminDashboard({ navigation }: any) {
    const [stats, setStats] = React.useState({
        totalVoters: 0,
        votesCast: 0,
        participationRate: 0,
    });
    const [loading, setLoading] = React.useState(true);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const data = await api.votes.getStats();
            setStats(data);
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchStats();
        }, [])
    );

    const handleLogout = () => {
        navigation.replace('Auth', { screen: 'AdminLogin' });
    };

    return (
        <View style={styles.container}>
            <Header
                title="Admin Dashboard"
                rightIcon="log-out-outline"
                onRightPress={handleLogout}
            />
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.headerSection}>
                    <Text style={styles.welcomeText}>System Overview</Text>
                    <Text style={styles.dateText}>Monday, 9 March 2026</Text>
                </View>

                <View style={styles.statsGrid}>
                    <StatsCard
                        label="Total Voters"
                        value={stats.totalVoters.toLocaleString()}
                        icon={<Ionicons name="people" size={20} color={Colors.primary} />}
                    />
                    <StatsCard
                        label="Votes Cast"
                        value={stats.votesCast.toLocaleString()}
                        icon={<Ionicons name="checkbox" size={20} color={Colors.secondary} />}
                        color={Colors.secondary}
                    />
                    <StatsCard
                        label="Particip. Rate"
                        value={stats.participationRate + '%'}
                        icon={<Ionicons name="stats-chart" size={20} color={Colors.blue} />}
                        color={Colors.blue}
                    />
                    <StatsCard
                        label="System Health"
                        value="Stable"
                        icon={<Ionicons name="pulse" size={20} color={Colors.success} />}
                        color={Colors.success}
                    />
                </View>

                <Text style={styles.sectionTitle}>Management Actions</Text>

                <View style={styles.actionGrid}>
                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => {
                            console.log('Navigating to CreateElection');
                            navigation.navigate('CreateElection');
                        }}
                    >
                        <View style={[styles.iconBox, { backgroundColor: Colors.primary + '15' }]}>
                            <Ionicons name="add-circle" size={32} color={Colors.primary} />
                        </View>
                        <Text style={styles.actionLabel}>Create Election</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => navigation.navigate('AddCandidate')}
                    >
                        <View style={[styles.iconBox, { backgroundColor: Colors.secondary + '15' }]}>
                            <Ionicons name="person-add" size={32} color={Colors.secondary} />
                        </View>
                        <Text style={styles.actionLabel}>Manage Candidates</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => navigation.navigate('VotingMonitor')}
                    >
                        <View style={[styles.iconBox, { backgroundColor: Colors.blue + '15' }]}>
                            <Ionicons name="analytics" size={32} color={Colors.blue} />
                        </View>
                        <Text style={styles.actionLabel}>Monitor Voting</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => navigation.navigate('Citizen', { screen: 'Results' })}
                    >
                        <View style={[styles.iconBox, { backgroundColor: Colors.warning + '15' }]}>
                            <Ionicons name="pie-chart" size={32} color={Colors.warning} />
                        </View>
                        <Text style={styles.actionLabel}>View Results</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionCard, { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }]}
                        onPress={() => navigation.navigate('ManageElections')}
                    >
                        <View style={[styles.iconBox, { backgroundColor: '#6200EA' + '15', marginBottom: 0 }]}>
                            <Ionicons name="settings" size={32} color="#6200EA" />
                        </View>
                        <Text style={styles.actionLabel}>Manage Elections (Set Active)</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.recentActivity}>
                    <Text style={styles.sectionTitle}>Recent Logs</Text>
                    <View style={styles.logItem}>
                        <View style={styles.logDot} />
                        <Text style={styles.logText}>New candidate 'Sarah Miller' added to General Election.</Text>
                        <Text style={styles.logTime}>2m ago</Text>
                    </View>
                    <View style={styles.logItem}>
                        <View style={[styles.logDot, { backgroundColor: Colors.blue }]} />
                        <Text style={styles.logText}>System backup completed successfully.</Text>
                        <Text style={styles.logTime}>15m ago</Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.accent,
    },
    scrollContent: {
        padding: Spacing.md,
    },
    headerSection: {
        marginBottom: Spacing.lg,
    },
    welcomeText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.black,
    },
    dateText: {
        fontSize: 14,
        color: Colors.gray,
        marginTop: 4,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: Spacing.lg,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.black,
        marginBottom: Spacing.md,
    },
    actionGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: Spacing.lg,
    },
    actionCard: {
        backgroundColor: Colors.white,
        width: '48%',
        padding: Spacing.lg,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: Spacing.md,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    iconBox: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    actionLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.black,
    },
    recentActivity: {
        backgroundColor: Colors.white,
        padding: Spacing.lg,
        borderRadius: 16,
        marginBottom: Spacing.xl,
    },
    logItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: Colors.accent,
    },
    logDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.secondary,
        marginRight: 10,
    },
    logText: {
        flex: 1,
        fontSize: 12,
        color: Colors.black,
    },
    logTime: {
        fontSize: 10,
        color: Colors.gray,
    },
});
