import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing } from '../styles/theme';

interface StatsCardProps {
    label: string;
    value: string | number;
    subValue?: string;
    icon?: React.ReactNode;
    color?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
    label,
    value,
    subValue,
    icon,
    color = Colors.primary,
}) => {
    return (
        <View style={styles.card}>
            <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
                {icon}
            </View>
            <View style={styles.content}>
                <Text style={styles.label}>{label}</Text>
                <Text style={[styles.value, { color: color }]}>{value}</Text>
                {subValue && <Text style={styles.subValue}>{subValue}</Text>}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: Spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
        width: '48%', // For grid layout
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.sm,
    },
    content: {
        flex: 1,
    },
    label: {
        fontSize: 12,
        color: Colors.gray,
        marginBottom: 2,
    },
    value: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    subValue: {
        fontSize: 10,
        color: Colors.gray,
        marginTop: 2,
    },
});
