import React, { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { api, setAuthToken } from '../services/api';
import { Colors, Spacing } from '../styles/theme';

export default function OTPScreen({ navigation, route }: any) {
    const { phoneNumber } = route.params || { phoneNumber: '9876543210' };
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const inputRefs = useRef<Array<TextInput | null>>([]);

    const handleChange = (text: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);

        if (text.length > 0 && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && index > 0 && otp[index] === '') {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async () => {
        const otpString = otp.join('');
        if (otpString.length < 6) return;
        setLoading(true);
        try {
            const response = await api.auth.loginCitizen({ phone: phoneNumber, otp: otpString });
            setAuthToken(response.token);
            setLoading(false);
            // Biometrics only needed as 2FA when casting a vote, not on every login
            navigation.replace('Citizen', { screen: 'MainTabs' });
        } catch (error: any) {
            setLoading(false);
            Alert.alert('Verification Failed', error.message || 'Invalid OTP. Please try again.');
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <Header title="OTP Verification" showBack onBackPress={() => navigation.goBack()} />
            <View style={styles.content}>
                <View style={styles.headerSection}>
                    <Text style={styles.title}>Verification Code</Text>
                    <Text style={styles.subtitle}>
                        We have sent a 6-digit code to +91 {phoneNumber}
                    </Text>
                </View>

                <View style={styles.otpContainer}>
                    {otp.map((digit, index) => (
                        <TextInput
                            key={index}
                            ref={(ref) => { inputRefs.current[index] = ref; }}
                            style={styles.otpInput}
                            keyboardType="number-pad"
                            maxLength={1}
                            value={digit}
                            onChangeText={(text) => handleChange(text, index)}
                            onKeyPress={(e) => handleKeyPress(e, index)}
                        />
                    ))}
                </View>

                <PrimaryButton
                    title="Verify & Proceed"
                    onPress={handleVerify}
                    loading={loading}
                    disabled={otp.join('').length < 6}
                    style={styles.button}
                />

                <TouchableOpacity style={styles.resendContainer}>
                    <Text style={styles.resendText}>Didn't receive the code? </Text>
                    <Text style={styles.resendLink}>Resend OTP</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    content: {
        flex: 1,
        padding: Spacing.xl,
    },
    headerSection: {
        marginTop: Spacing.xl,
        marginBottom: Spacing.xl * 2,
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.primary,
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: 16,
        color: Colors.gray,
        textAlign: 'center',
        lineHeight: 22,
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: Spacing.xl * 2,
    },
    otpInput: {
        width: 45,
        height: 55,
        borderWidth: 1,
        borderColor: Colors.lightGray,
        borderRadius: 10,
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        backgroundColor: Colors.accent,
        color: Colors.primary,
    },
    button: {
        marginTop: Spacing.md,
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: Spacing.xl,
    },
    resendText: {
        color: Colors.gray,
    },
    resendLink: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
});
