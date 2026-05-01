import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { Colors, Spacing } from '../styles/theme';
import { api, setAuthToken } from '../services/api';
import { Alert } from 'react-native';

export default function AdminLoginScreen({ navigation }: any) {
    const [adminId, setAdminId] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!adminId || !password) return;
        setLoading(true);
        try {
            const response = await api.auth.loginAdmin({ adminId, password });
            setAuthToken(response.token);
            setLoading(false);
            navigation.navigate('Admin', { screen: 'AdminDashboard' });
        } catch (error: any) {
            setLoading(false);
            Alert.alert('Login Failed', error.message || 'Unable to authenticate as admin.');
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <Header title="Admin Portal" showBack onBackPress={() => navigation.goBack()} />
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.headerSection}>
                    <Text style={styles.title}>Administrator Access</Text>
                    <Text style={styles.subtitle}>Enter your administrative credentials to manage elections.</Text>
                </View>

                <View style={styles.formSection}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Admin ID</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter Admin ID"
                            value={adminId}
                            onChangeText={setAdminId}
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter Password"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />
                    </View>

                    <PrimaryButton
                        title="Login as Admin"
                        onPress={handleLogin}
                        loading={loading}
                        style={styles.button}
                    />
                </View>

                <View style={styles.disclaimerSection}>
                    <Text style={styles.disclaimerText}>
                        Access restricted to authorized personnel. All administrative actions are logged and subject to audit.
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
        marginBottom: Spacing.xl,
    },
    title: {
        fontSize: 26,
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
    inputGroup: {
        marginBottom: Spacing.lg,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.black,
        marginBottom: Spacing.sm,
    },
    input: {
        height: 56,
        borderWidth: 1,
        borderColor: Colors.lightGray,
        borderRadius: 12,
        paddingHorizontal: Spacing.md,
        backgroundColor: Colors.accent,
        fontSize: 16,
        color: Colors.black,
    },
    button: {
        marginTop: Spacing.md,
    },
    disclaimerSection: {
        marginTop: Spacing.xl,
        paddingTop: Spacing.lg,
    },
    disclaimerText: {
        fontSize: 12,
        color: Colors.error,
        textAlign: 'center',
        lineHeight: 18,
        fontStyle: 'italic',
    },
});
