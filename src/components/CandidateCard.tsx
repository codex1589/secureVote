import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Spacing } from '../styles/theme';
import { PrimaryButton } from './PrimaryButton';

interface CandidateCardProps {
    name: string;
    party: string;
    symbol: string;
    photo: string;
    description: string;
    onSelect: () => void;
    isSelected?: boolean;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({
    name,
    party,
    symbol,
    photo,
    description,
    onSelect,
    isSelected = false,
}) => {
    return (
        <TouchableOpacity
            style={[styles.card, isSelected && styles.selectedCard]}
            onPress={onSelect}
            activeOpacity={0.9}
        >
            <View style={styles.topSection}>
                <Image source={{ uri: photo }} style={styles.photo} />
                <View style={styles.info}>
                    <Text style={styles.name}>{name}</Text>
                    <Text style={styles.party}>{party}</Text>
                </View>
                <Image source={{ uri: symbol }} style={styles.symbol} resizeMode="contain" />
            </View>

            <Text style={styles.description} numberOfLines={2}>
                {description}
            </Text>

            <PrimaryButton
                title={isSelected ? "Selected" : "Select Candidate"}
                onPress={onSelect}
                type={isSelected ? 'secondary' : 'outline'}
                style={styles.button}
            />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: Spacing.md,
        marginBottom: Spacing.md,
        borderWidth: 2,
        borderColor: 'transparent',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    selectedCard: {
        borderColor: Colors.secondary,
    },
    topSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    photo: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: Colors.lightGray,
    },
    info: {
        flex: 1,
        marginLeft: Spacing.md,
    },
    name: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.black,
    },
    party: {
        fontSize: 14,
        color: Colors.primary,
        fontWeight: '600',
    },
    symbol: {
        width: 40,
        height: 40,
    },
    description: {
        fontSize: 14,
        color: Colors.gray,
        marginBottom: Spacing.md,
        lineHeight: 20,
    },
    button: {
        marginTop: 4,
    },
});
