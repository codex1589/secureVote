import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header } from '../components/Header';
import { StatsCard } from '../components/StatsCard';
import { Colors, Spacing } from '../styles/theme';

export default function VotingMonitorScreen() {
    return (
        <View style={styles.container}>
            <Header title="Voting Live Monitor" showBack />
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.liveIndicatorBox}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveText}>SYSTEM LIVE AND MONITORING</Text>
                </View>

                <View style={styles.mainStats}>
                    <Text style={styles.mainValue}>92,520</Text>
                    <Text style={styles.mainLabel}>Total Votes Successfully Recorded</Text>
                </View>

                <View style={styles.statsGrid}>
                    <StatsCard
                        label="Integrity Check"
                        value="100%"
                        icon={<Ionicons name="shield-checkmark" size={20} color={Colors.secondary} />}
                        color={Colors.secondary}
                    />
                    <StatsCard
                        label="Avg. Sync Time"
                        value="1.2s"
                        icon={<Ionicons name="timer" size={20} color={Colors.blue} />}
                        color={Colors.blue}
                    />
                    <StatsCard
                        label="Active Nodes"
                        value="24 / 24"
                        icon={<Ionicons name="server" size={20} color={Colors.primary} />}
                    />
                    <StatsCard
                        label="Pending Confirm"
                        value="0"
                        icon={<Ionicons name="sync" size={20} color={Colors.warning} />}
                        color={Colors.warning}
                    />
                </View>

                <View style={styles.activityCard}>
                    <Text style={styles.sectionTitle}>Real-time Network Activity</Text>
                    {[1, 2, 3, 4, 5].map(i => (
                        <View key={i} style={styles.activityItem}>
                            <View style={styles.txIcon}>
                                <Ionicons name="link" size={16} color={Colors.gray} />
                            </View>
                            <View style={styles.txInfo}>
                                <Text style={styles.txId}>TX-BLOCK-0x{Math.floor(Math.random() * 1000000).toString(16)}</Text>
                                <Text style={styles.txStatus}>Block Confirmed • Encrypted</Text>
                            </View>
                            <Text style={styles.txTime}>{i * 2}s ago</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.securityBox}>
                    <Ionicons name="lock-closed" size={20} color={Colors.white} />
                    <Text style={styles.securityText}>Enhanced Encryption Standard AES-256 Active</Text>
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
    liveIndicatorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.white,
        paddingVertical: 10,
        borderRadius: 20,
        marginBottom: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.secondary + '40',
    },
    liveDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: Colors.secondary,
        marginRight: 8,
    },
    liveText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: Colors.secondary,
        letterSpacing: 1,
    },
    mainStats: {
        backgroundColor: Colors.white,
        padding: Spacing.xl,
        borderRadius: 20,
        alignItems: 'center',
        marginBottom: Spacing.lg,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 8,
    },
    mainValue: {
        fontSize: 48,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    mainLabel: {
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
    activityCard: {
        backgroundColor: Colors.white,
        padding: Spacing.lg,
        borderRadius: 16,
        marginBottom: Spacing.lg,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.black,
        marginBottom: Spacing.md,
    },
    activityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.accent,
    },
    txIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.accent,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    txInfo: {
        flex: 1,
    },
    txId: {
        fontSize: 13,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    txStatus: {
        fontSize: 11,
        color: Colors.secondary,
        marginTop: 2,
    },
    txTime: {
        fontSize: 11,
        color: Colors.gray,
    },
    securityBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.primary,
        padding: Spacing.md,
        borderRadius: 12,
        marginBottom: Spacing.xl,
    },
    securityText: {
        color: Colors.white,
        fontSize: 11,
        marginLeft: 8,
        letterSpacing: 0.5,
    },
});
