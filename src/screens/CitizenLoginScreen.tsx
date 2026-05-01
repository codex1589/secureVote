import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { Colors, Spacing } from '../styles/theme';

export default function CitizenLoginScreen({ navigation }: any) {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSendOTP = () => {
        if (phoneNumber.length < 10) return;
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            navigation.navigate('OTP', { phoneNumber });
        }, 1500);
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <Header title="Citizen Login" />
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.headerSection}>
                    <Text style={styles.welcomeText}>Welcome to SecureVote</Text>
                    <Text style={styles.subtitle}>Enter your registered mobile number to receive an OTP.</Text>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.label}>Phone Number</Text>
                    <View style={styles.inputContainer}>
                        <Text style={styles.countryCode}>+91</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter mobile number"
                            keyboardType="phone-pad"
                            maxLength={10}
                            value={phoneNumber}
                            onChangeText={setPhoneNumber}
                        />
                    </View>

                    <PrimaryButton
                        title="Send OTP"
                        onPress={handleSendOTP}
                        loading={loading}
                        disabled={phoneNumber.length < 10}
                        style={styles.button}
                    />

                    <View style={styles.adminLinkContainer}>
                        <Text style={styles.footerText}>New voter? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                            <Text style={styles.adminLink}>Register for SecureVote</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.adminLinkContainer}>
                        <Text style={styles.footerText}>Are you an administrator? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('AdminLogin')}>
                            <Text style={styles.adminLink}>Admin Login</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.disclaimerSection}>
                    <Text style={styles.disclaimerText}>
                        By continuing, you agree to the Terms of Service and Privacy Policy. Your data is protected by government security standards.
                    </Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    scrollContent: {
        flexGrow: 1,
        padding: Spacing.xl,
    },
    headerSection: {
        marginTop: Spacing.xl,
        marginBottom: Spacing.xl * 2,
    },
    welcomeText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.primary,
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: 16,
        color: Colors.gray,
        lineHeight: 22,
    },
    formSection: {
        flex: 1,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.black,
        marginBottom: Spacing.sm,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.lightGray,
        borderRadius: 12,
        paddingHorizontal: Spacing.md,
        backgroundColor: Colors.accent,
        marginBottom: Spacing.xl,
        height: 56,
    },
    countryCode: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.black,
        marginRight: Spacing.sm,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: Colors.black,
    },
    button: {
        marginTop: Spacing.md,
    },
    adminLinkContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: Spacing.xl,
    },
    footerText: {
        color: Colors.gray,
    },
    adminLink: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
    disclaimerSection: {
        marginTop: Spacing.xl,
        borderTopWidth: 1,
        borderTopColor: Colors.lightGray,
        paddingTop: Spacing.lg,
    },
    disclaimerText: {
        fontSize: 12,
        color: Colors.gray,
        textAlign: 'center',
        lineHeight: 18,
    },
});
