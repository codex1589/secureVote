import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Spacing, Typography } from '../styles/theme';

interface ResultSummaryCardProps {
    election: {
        id: string;
        title: string;
        description: string;
        status: 'UPCOMING' | 'ACTIVE' | 'COMPLETED';
        totalVotes: number;
        winners: Array<{
            position: string;
            name: string;
            party: string;
        }>;
    };
    onPress: () => void;
}

export const ResultSummaryCard: React.FC<ResultSummaryCardProps> = ({ election, onPress }) => {
    const isCompleted = election.status === 'COMPLETED';
    const isActive = election.status === 'ACTIVE';
    const isUpcoming = election.status === 'UPCOMING';

    const getStatusText = () => {
        if (isActive) return 'LIVE NOW';
        if (isUpcoming) return 'COMING SOON';
        return 'COMPLETED';
    };

    const getStatusColor = () => {
        if (isActive) return Colors.secondary;
        if (isUpcoming) return Colors.blue;
        return Colors.gray;
    };

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>{election.title}</Text>
                    <View style={[styles.statusRow, { backgroundColor: getStatusColor() + '15' }]}>
                        <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
                        <Text style={[styles.date, { color: getStatusColor(), fontWeight: 'bold' }]}>{getStatusText()}</Text>
                    </View>
                </View>
                <View style={styles.voteBadge}>
                    <Ionicons name="people-outline" size={14} color={Colors.white} />
                    <Text style={styles.voteCount}>{election.totalVotes}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.winnersSection}>
                <Text style={styles.sectionLabel}>{isCompleted ? 'WINNERS' : 'CURRENT LEADERS'}</Text>
                {election.winners.length > 0 ? election.winners.map((winner, index) => (
                    <View key={index} style={styles.winnerRow}>
                        <View style={styles.positionIcon}>
                            <Ionicons name={isCompleted ? "trophy" : "stats-chart"} size={16} color={isCompleted ? Colors.warning : Colors.blue} />
                        </View>
                        <View style={styles.winnerDetails}>
                            <Text style={styles.positionTitle}>{winner.position}</Text>
                            <Text style={styles.winnerName}>{winner.name}</Text>
                            <Text style={styles.winnerParty}>{winner.party}</Text>
                        </View>
                    </View>
                )) : (
                    <Text style={styles.infoText}>Voting has not started yet.</Text>
                )}
            </View>

            <View style={styles.footer}>
                <Text style={styles.viewDetailsText}>{isActive ? 'Monitor Live Count' : 'View Full Statistics'}</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
        borderWidth: 1,
        borderColor: Colors.lightGray + '50',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.black,
        marginBottom: 2,
    },
    date: {
        fontSize: 12,
        color: Colors.gray,
        letterSpacing: 0.5,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginTop: 4,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    infoText: {
        fontSize: 14,
        color: Colors.gray,
        fontStyle: 'italic',
        marginBottom: Spacing.md,
    },
    voteBadge: {
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
    },
    voteCount: {
        color: Colors.white,
        fontSize: 12,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.lightGray,
        marginVertical: Spacing.md,
    },
    winnersSection: {
        marginBottom: Spacing.md,
    },
    sectionLabel: {
        fontSize: 10,
        fontWeight: '900',
        color: Colors.gray,
        letterSpacing: 2,
        marginBottom: Spacing.md,
    },
    winnerRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: Spacing.md,
    },
    positionIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.warning + '15',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
        marginTop: 2,
    },
    winnerDetails: {
        flex: 1,
    },
    positionTitle: {
        fontSize: 12,
        color: Colors.gray,
        fontWeight: '600',
    },
    winnerName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.black,
    },
    winnerParty: {
        fontSize: 12,
        color: Colors.secondary,
        fontWeight: '600',
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: Spacing.sm,
    },
    viewDetailsText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.primary,
        marginRight: 4,
    },
});
