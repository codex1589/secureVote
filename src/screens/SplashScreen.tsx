import React, { useEffect } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing } from '../styles/theme';

export default function SplashScreen({ navigation }: any) {
    const fadeAnim = new Animated.Value(0);
    const scaleAnim = new Animated.Value(0.5);

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 1500,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 4,
                useNativeDriver: true,
            }),
        ]).start();

        const timer = setTimeout(() => {
            navigation.replace('Onboarding');
        }, 3000);

        return () => clearTimeout(timer);
    }, []);

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
                <View style={styles.logoContainer}>
                    <Text style={styles.logoIcon}>🗳️</Text>
                </View>
                <Text style={styles.appName}>SecureVote</Text>
                <Text style={styles.tagline}>Secure Digital Voting Platform</Text>
            </Animated.View>
            <View style={styles.footer}>
                <Text style={styles.govText}>Ministry of Digital Governance</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
    },
    logoContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: Colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    logoIcon: {
        fontSize: 50,
    },
    appName: {
        fontSize: 32,
        fontWeight: 'bold',
        color: Colors.white,
        letterSpacing: 1,
    },
    tagline: {
        fontSize: 16,
        color: Colors.white + 'CC',
        marginTop: Spacing.sm,
    },
    footer: {
        position: 'absolute',
        bottom: 50,
    },
    govText: {
        fontSize: 12,
        color: Colors.white + '80',
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
});
