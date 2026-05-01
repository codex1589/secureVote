import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ElectionCard } from '../components/ElectionCard';
import { Header } from '../components/Header';
import { StatsCard } from '../components/StatsCard';
import { api } from '../services/api';
import { Colors, Spacing, Typography } from '../styles/theme';

export default function CitizenDashboard({ navigation }: any) {
    const [user, setUser] = useState<any>(null);
    const [elections, setElections] = useState<any[]>([]);
    const [votedIds, setVotedIds] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [profile, allElections] = await Promise.all([
                api.auth.getProfile(),
                api.elections.getAll()
            ]);
            setUser(profile);
            setElections(allElections);

            // Check voted status for all active elections
            const active = allElections.filter((e: any) => e.status === 'ACTIVE');
            const checks = await Promise.all(
                active.map((e: any) =>
                    api.votes.checkVoted(e.id)
                        .then((res: any) => res.isFullyCompleted ? e.id : null)
                        .catch(() => null)
                )
            );
            setVotedIds(new Set(checks.filter(Boolean)));
        } catch (error) {
            console.error('Dashboard fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchData();
        }, [])
    );

    const activeElections = elections.filter(e => e.status === 'ACTIVE');

    const handleElectionPress = (election: any) => {
        if (election.status === 'ACTIVE') {
            navigation.navigate('CandidateList', { electionId: election.id, electionTitle: election.title });
        } else {
            navigation.navigate('Elections');
        }
    };

    return (
        <View style={styles.container}>
            <Header title="SecureVote" rightIcon="notifications-outline" />
            <ScrollView 
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
            >
                <View style={styles.welcomeSection}>
                    <Text style={styles.greeting}>Hello,</Text>
                    <Text style={styles.userName}>{user?.name || '...'}</Text>
                    <View style={styles.notificationBanner}>
                        <Ionicons name="information-circle" size={20} color={Colors.primary} />
                        <Text style={styles.notificationText}>
                            {activeElections.length > 0 
                                ? `${activeElections.length} elections are currently active and ready for your vote.` 
                                : 'No active elections at the moment.'}
                        </Text>
                    </View>
                </View>

                <View style={styles.statsGrid}>
                    <StatsCard
                        label="Active"
                        value={activeElections.length}
                        icon={<Ionicons name="megaphone-outline" size={20} color={Colors.primary} />}
                    />
                    <StatsCard
                        label="Voter ID"
                        value={user?.voterId || 'N/A'}
                        icon={<Ionicons name="shield-checkmark-outline" size={20} color={Colors.blue} />}
                        color={Colors.blue}
                    />
                    <StatsCard
                        label="Member Since"
                        value={user ? new Date(user.createdAt).getFullYear() : '...'}
                        icon={<Ionicons name="calendar-outline" size={20} color={Colors.secondary} />}
                        color={Colors.secondary}
                    />
                    <StatsCard
                        label="Role"
                        value={user?.role || '...'}
                        icon={<Ionicons name="star-outline" size={20} color={Colors.warning} />}
                        color={Colors.warning}
                    />
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={[Typography.subheader as any, { marginBottom: 0 }]}>
                        {activeElections.length > 0 ? 'Featured Election' : 'All Elections'}
                    </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Elections')}>
                        <Text style={styles.viewAll}>View All</Text>
                    </TouchableOpacity>
                </View>

                {activeElections.slice(0, 2).map(election => (
                    <ElectionCard
                        key={election.id}
                        title={election.title}
                        startDate={election.startDate}
                        endDate={election.endDate}
                        status={election.status as any}
                        hasVoted={votedIds.has(election.id)}
                        onPress={() => handleElectionPress(election)}
                    />
                ))}

                {activeElections.length === 0 && elections.slice(0, 1).map(election => (
                     <ElectionCard
                        key={election.id}
                        title={election.title}
                        startDate={election.startDate}
                        endDate={election.endDate}
                        status={election.status as any}
                        hasVoted={votedIds.has(election.id)}
                        onPress={() => handleElectionPress(election)}
                    />
                ))}

                <View style={[styles.sectionHeader, { marginTop: Spacing.lg }]}>
                    <Text style={Typography.subheader as any}>Quick Links</Text>
                </View>

                <View style={styles.quickLinks}>
                    <TouchableOpacity style={styles.linkCard} onPress={() => navigation.navigate('Results')}>
                        <Ionicons name="bar-chart-outline" size={24} color={Colors.primary} />
                        <Text style={styles.linkText}>Results</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.linkCard} onPress={() => navigation.navigate('Profile')}>
                        <Ionicons name="person-outline" size={24} color={Colors.primary} />
                        <Text style={styles.linkText}>Profile</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.linkCard}>
                        <Ionicons name="help-buoy-outline" size={24} color={Colors.primary} />
                        <Text style={styles.linkText}>Support</Text>
                    </TouchableOpacity>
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
    welcomeSection: {
        marginBottom: Spacing.lg,
    },
    greeting: {
        fontSize: 16,
        color: Colors.gray,
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.black,
        marginBottom: Spacing.md,
    },
    notificationBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.blue + '10',
        padding: Spacing.md,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: Colors.blue,
    },
    notificationText: {
        marginLeft: Spacing.sm,
        fontSize: 14,
        color: Colors.primary,
        flex: 1,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: Spacing.lg,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    viewAll: {
        color: Colors.primary,
        fontWeight: '600',
    },
    quickLinks: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    linkCard: {
        backgroundColor: Colors.white,
        width: '31%',
        padding: Spacing.md,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    linkText: {
        marginTop: 8,
        fontSize: 12,
        fontWeight: '600',
        color: Colors.black,
    },
});
