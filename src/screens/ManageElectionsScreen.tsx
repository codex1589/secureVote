import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Header } from '../components/Header';
import { api } from '../services/api';
import { Colors, Spacing } from '../styles/theme';

const STATUS_COLORS: Record<string, string> = {
    UPCOMING: Colors.warning,
    ACTIVE: Colors.secondary,
    COMPLETED: Colors.gray,
};

const NEXT_STATUS: Record<string, string> = {
    UPCOMING: 'ACTIVE',
    ACTIVE: 'COMPLETED',
    COMPLETED: 'UPCOMING',
};

const NEXT_STATUS_LABEL: Record<string, string> = {
    UPCOMING: 'Set ACTIVE',
    ACTIVE: 'Mark COMPLETED',
    COMPLETED: 'Reopen (UPCOMING)',
};

export default function ManageElectionsScreen({ navigation }: any) {
    const [elections, setElections] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchElections = async () => {
        setLoading(true);
        try {
            const data = await api.elections.getAll();
            setElections(data);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to load elections');
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchElections();
        }, [])
    );

    const handleChangeStatus = (election: any) => {
        const next = NEXT_STATUS[election.status];
        Alert.alert(
            'Change Status',
            `Change "${election.title}" from ${election.status} → ${next}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Confirm',
                    onPress: async () => {
                        try {
                            await api.elections.updateStatus(election.id, next);
                            fetchElections();
                        } catch (error: any) {
                            Alert.alert('Error', error.message || 'Could not update status');
                        }
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <Header title="Manage Elections" showBack onBackPress={() => navigation.goBack()} />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchElections} />}
            >
                <Text style={styles.hint}>
                    <Ionicons name="information-circle-outline" size={14} color={Colors.primary} />
                    {'  '}Set an election to ACTIVE so citizens can cast their votes.
                </Text>

                {elections.map(election => (
                    <View key={election.id} style={styles.card}>
                        <View style={styles.cardHeader}>
                            <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[election.status] + '22' }]}>
                                <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[election.status] }]} />
                                <Text style={[styles.statusText, { color: STATUS_COLORS[election.status] }]}>
                                    {election.status}
                                </Text>
                            </View>
                        </View>

                        <Text style={styles.title}>{election.title}</Text>

                        {election.description ? (
                            <Text style={styles.description} numberOfLines={2}>{election.description}</Text>
                        ) : null}

                        <View style={styles.dateRow}>
                            <Ionicons name="calendar-outline" size={14} color={Colors.gray} />
                            <Text style={styles.dateText}>
                                {new Date(election.startDate).toDateString()} → {new Date(election.endDate).toDateString()}
                            </Text>
                        </View>

                        <TouchableOpacity
                            style={[styles.actionButton, { backgroundColor: STATUS_COLORS[election.status] }]}
                            onPress={() => handleChangeStatus(election)}
                        >
                            <Ionicons name="swap-horizontal" size={16} color={Colors.white} />
                            <Text style={styles.actionButtonText}>{NEXT_STATUS_LABEL[election.status]}</Text>
                        </TouchableOpacity>
                    </View>
                ))}

                {elections.length === 0 && !loading && (
                    <View style={styles.emptyState}>
                        <Ionicons name="folder-open-outline" size={48} color={Colors.lightGray} />
                        <Text style={styles.emptyText}>No elections found.</Text>
                        <Text style={styles.emptySubText}>Create one from the Admin Dashboard.</Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.accent },
    scrollContent: { padding: Spacing.md },
    hint: { fontSize: 13, color: Colors.primary, backgroundColor: Colors.primary + '12', padding: Spacing.md, borderRadius: 10, marginBottom: Spacing.lg, lineHeight: 20 },
    card: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.lg, marginBottom: Spacing.md, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
    cardHeader: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 8 },
    statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    statusDot: { width: 7, height: 7, borderRadius: 4, marginRight: 5 },
    statusText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
    title: { fontSize: 17, fontWeight: 'bold', color: Colors.black, marginBottom: 4 },
    description: { fontSize: 13, color: Colors.gray, marginBottom: 8, lineHeight: 18 },
    dateRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
    dateText: { fontSize: 12, color: Colors.gray, marginLeft: 6 },
    actionButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 10, gap: 6 },
    actionButtonText: { color: Colors.white, fontWeight: '700', fontSize: 14 },
    emptyState: { alignItems: 'center', paddingVertical: Spacing.xl * 2 },
    emptyText: { fontSize: 18, fontWeight: 'bold', color: Colors.gray, marginTop: Spacing.md },
    emptySubText: { fontSize: 13, color: Colors.lightGray, marginTop: 4 },
});
