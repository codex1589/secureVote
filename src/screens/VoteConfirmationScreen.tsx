import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { Colors, Spacing } from '../styles/theme';

export default function VoteConfirmationScreen({ navigation, route }: any) {
    const { selections, electionTitle, electionId } = route.params;
    const [loading, setLoading] = useState(false);

    const handleConfirm = () => {
        setLoading(true);
        // Navigate to Biometric for final 2FA and batch vote submission
        setTimeout(() => {
            setLoading(false);
            navigation.navigate('Biometric', {
                is2FA: true,
                completionRoute: 'VoteSuccess',
                completionParams: { 
                    selections,
                    electionTitle, 
                    electionId
                }
            });
        }, 800);
    };

    return (
        <View style={styles.container}>
            <Header title="Finalize Selection" showBack onBackPress={() => navigation.goBack()} />
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.summaryTitle}>Review Your Ballot</Text>
                <Text style={styles.summarySubtitle}>You are voting in {electionTitle}</Text>

                {selections.map((sel: any, index: number) => (
                    <View key={sel.positionId} style={styles.selectionCard}>
                        <View style={styles.positionBadge}>
                            <Text style={styles.positionBadgeText}>{sel.positionTitle}</Text>
                        </View>
                        <View style={styles.candidateRow}>
                            <Image source={{ uri: sel.candidate.photo }} style={styles.thumb} />
                            <View style={styles.candInfo}>
                                <Text style={styles.candName}>{sel.candidate.name}</Text>
                                <Text style={styles.candParty}>{sel.candidate.party}</Text>
                            </View>
                            <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
                        </View>
                    </View>
                ))}

                <View style={styles.warningBox}>
                    <Ionicons name="shield-checkmark" size={24} color={Colors.primary} />
                    <View style={styles.warningTextContainer}>
                        <Text style={styles.warningTitle}>Secure Verification</Text>
                        <Text style={styles.warningDesc}>
                            Confirm your identity once using Face/Iris scan to securely record all your choices on the blockchain.
                        </Text>
                    </View>
                </View>

                <View style={styles.buttonContainer}>
                    <PrimaryButton
                        title="Proceed to Verify"
                        onPress={handleConfirm}
                        loading={loading}
                        style={styles.confirmButton}
                    />
                    <PrimaryButton
                        title="Change Selections"
                        onPress={() => navigation.goBack()}
                        type="outline"
                        disabled={loading}
                    />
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
        padding: Spacing.xl,
    },
    summaryTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.primary,
        marginBottom: 4,
    },
    summarySubtitle: {
        fontSize: 14,
        color: Colors.gray,
        marginBottom: Spacing.xl,
    },
    selectionCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: Spacing.md,
        marginBottom: Spacing.md,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    positionBadge: {
        alignSelf: 'flex-start',
        backgroundColor: Colors.accent,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginBottom: Spacing.sm,
    },
    positionBadgeText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    candidateRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    thumb: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: Spacing.md,
    },
    candInfo: {
        flex: 1,
    },
    candName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.black,
    },
    candParty: {
        fontSize: 12,
        color: Colors.gray,
    },
    divider: {
        width: '100%',
        height: 1,
        backgroundColor: Colors.lightGray,
        marginVertical: Spacing.lg,
    },
    electionRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    label: {
        fontSize: 14,
        color: Colors.gray,
        marginRight: 8,
    },
    value: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.black,
    },
    warningBox: {
        flexDirection: 'row',
        backgroundColor: Colors.error + '10',
        padding: Spacing.md,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.error + '30',
        marginBottom: Spacing.xl,
    },
    warningTextContainer: {
        flex: 1,
        marginLeft: Spacing.sm,
    },
    warningTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.error,
        marginBottom: 2,
    },
    warningDesc: {
        fontSize: 12,
        color: Colors.error,
        lineHeight: 18,
    },
    buttonContainer: {
        marginTop: Spacing.lg,
    },
    confirmButton: {
        marginBottom: Spacing.md,
    },
});
