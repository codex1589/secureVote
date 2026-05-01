import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { PrimaryButton } from '../components/PrimaryButton';
import { Colors, Spacing } from '../styles/theme';

export default function VoteSuccessScreen({ navigation }: any) {
    const route = useRoute<any>();
    const { transactionHash } = route.params || {};

    const scaleAnim = new Animated.Value(0);
    const opacityAnim = new Animated.Value(0);

    useEffect(() => {
        Animated.parallel([
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 5,
                tension: 40,
                useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Animated.View style={[styles.iconContainer, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>
                    <Ionicons name="checkmark-circle" size={120} color={Colors.secondary} />
                </Animated.View>

                <Animated.View style={{ opacity: opacityAnim, alignItems: 'center' }}>
                    <Text style={styles.title}>Vote Cast Successfully!</Text>
                    <Text style={styles.message}>
                        Your vote has been uniquely signed and recorded on the blockchain ledger.
                    </Text>

                    <View style={styles.receiptBox}>
                        <Text style={styles.receiptLabel}>Blockchain Transaction Hash</Text>
                        <Text style={styles.receiptValue}>{transactionHash || 'VOTE-TX-9928-AB31-0X82'}</Text>
                    </View>
                </Animated.View>
            </View>

            <View style={styles.footer}>
                <PrimaryButton
                    title="Return to Dashboard"
                    onPress={() => navigation.navigate('MainTabs')}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
        padding: Spacing.xl,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconContainer: {
        marginBottom: Spacing.xl,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.black,
        textAlign: 'center',
        marginBottom: Spacing.md,
    },
    message: {
        fontSize: 16,
        color: Colors.gray,
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: Spacing.md,
    },
    receiptBox: {
        marginTop: Spacing.xl * 2,
        padding: Spacing.md,
        backgroundColor: Colors.accent,
        borderRadius: 12,
        alignItems: 'center',
        width: '100%',
    },
    receiptLabel: {
        fontSize: 12,
        color: Colors.gray,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 4,
    },
    receiptValue: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.primary,
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    },
    footer: {
        marginBottom: Spacing.lg,
    },
});
