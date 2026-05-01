import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing, Typography } from '../styles/theme';
import { PrimaryButton } from './PrimaryButton';

interface ElectionCardProps {
    title: string;
    startDate: string;
    endDate: string;
    status: string;
    hasVoted?: boolean;
    onPress: () => void;
}

export const ElectionCard: React.FC<ElectionCardProps> = ({
    title,
    startDate,
    endDate,
    status,
    hasVoted = false,
    onPress,
}) => {
    const normalizedStatus = status?.toUpperCase();

    const getStatusColor = () => {
        switch (normalizedStatus) {
            case 'ACTIVE': return Colors.success;
            case 'UPCOMING': return Colors.blue;
            case 'COMPLETED': return Colors.gray;
            default: return Colors.black;
        }
    };

    const getStatusLabel = () => {
        switch (normalizedStatus) {
            case 'ACTIVE': return 'Active';
            case 'UPCOMING': return 'Upcoming';
            case 'COMPLETED': return 'Completed';
            default: return status;
        }
    };

    const isActive = normalizedStatus === 'ACTIVE';

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Text style={Typography.subheader}>{title}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor() + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor() }]}>{getStatusLabel()}</Text>
                </View>
            </View>

            <View style={styles.details}>
                <View style={styles.dateRow}>
                    <Text style={styles.label}>Starts:</Text>
                    <Text style={styles.value}>{new Date(startDate).toDateString()}</Text>
                </View>
                <View style={styles.dateRow}>
                    <Text style={styles.label}>Ends:</Text>
                    <Text style={styles.value}>{new Date(endDate).toDateString()}</Text>
                </View>
            </View>

            <PrimaryButton
                title={hasVoted ? "✓ Already Voted" : isActive ? "Vote Now" : "View Details"}
                onPress={onPress}
                type={isActive && !hasVoted ? 'primary' : 'outline'}
                disabled={hasVoted}
                style={hasVoted ? { ...styles.button, borderColor: Colors.secondary } : styles.button}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: Spacing.lg,
        marginBottom: Spacing.md,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    details: {
        marginBottom: Spacing.lg,
    },
    dateRow: {
        flexDirection: 'row',
        marginBottom: 4,
    },
    label: {
        width: 60,
        fontSize: 14,
        color: Colors.gray,
    },
    value: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.black,
    },
    button: {
        marginTop: Spacing.sm,
    },
});
