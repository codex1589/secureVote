import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import { Alert, Animated, Easing, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { api, setAuthToken } from '../services/api';
import { Colors, Spacing } from '../styles/theme';

export default function RegisterScreen({ navigation }: any) {
    const [step, setStep] = useState(1);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [dob, setDob] = useState('');
    const [address, setAddress] = useState('');

    const [scanning, setScanning] = useState(false);
    const [faceCapturedBase64, setFaceCapturedBase64] = useState<string | null>(null);
    const [irisCapturedBase64, setIrisCapturedBase64] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const [permission, requestPermission] = useCameraPermissions();
    const cameraRef = useRef<any>(null);

    const scanAnim = new Animated.Value(0);

    const handleNext = async () => {
        if (step === 1) {
            if (!name || !phone || !dob || !address) {
                Alert.alert("Required Fields", "Please complete all demographic fields.");
                return;
            }
            if (!permission?.granted) {
                const result = await requestPermission();
                if (!result.granted) {
                    Alert.alert("Permission Denied", "Camera permission is required for biometric registration.");
                    return;
                }
            }
            setStep(2);
        } else if (step === 2) {
            if (!faceCapturedBase64) {
                Alert.alert("Face Data Required", "Complete Face ID to proceed.");
                return;
            }
            setStep(3);
        }
    };

    const triggerScan = () => {
        setScanning(true);
    };

    const capturePhoto = async (type: 'face' | 'iris') => {
        if (!cameraRef.current) return;
        setLoading(true);
        try {
            const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.3 });
            const base64String = `data:image/jpeg;base64,${photo.base64}`;
            if (type === 'face') setFaceCapturedBase64(base64String);
            else setIrisCapturedBase64(base64String);
            setScanning(false);
        } catch (error: any) {
            console.error(error);
            Alert.alert("Capture Failed", "Could not capture image. Try again.");
        } finally {
            setLoading(false);
        }
    };

    const translateY = scanAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 180],
    });

    const handleRegister = async () => {
        if (!irisCapturedBase64 || !faceCapturedBase64) {
            Alert.alert("Biometrics Required", "Please complete all biometric steps.");
            return;
        }

        setLoading(true);
        try {
            const response = await api.auth.registerCitizen({
                name, phone, dob, address,
                faceData: faceCapturedBase64,
                irisData: irisCapturedBase64
            });

            await setAuthToken(response.token);
            setLoading(false);
            Alert.alert("Registration Complete", "Identity secured. Welcome to SecureVote!", [
                { text: "Continue", onPress: () => navigation.replace('Citizen', { screen: 'MainTabs' }) }
            ]);
        } catch (error: any) {
            setLoading(false);
            Alert.alert("Registration Error", error.message || "Failed to register.");
        }
    };

    const goBack = () => {
        if (step > 1) {
            setStep(step - 1);
            setScanning(false);
        } else {
            navigation.goBack();
        }
    };

    return (
        <View style={styles.container}>
            <Header title="Citizen Registration" showBack onBackPress={goBack} />
            <KeyboardAvoidingView 
                style={styles.keyboardView} 
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Stepper Header */}
                    <View style={styles.stepperContainer}>
                        <View style={[styles.stepDot, step >= 1 && styles.activeStep]} />
                        <View style={[styles.stepLine, step >= 2 && styles.activeStepLine]} />
                        <View style={[styles.stepDot, step >= 2 && styles.activeStep]} />
                        <View style={[styles.stepLine, step >= 3 && styles.activeStepLine]} />
                        <View style={[styles.stepDot, step >= 3 && styles.activeStep]} />
                    </View>
                    <View style={styles.stepLabels}>
                        <Text style={[styles.stepText, step >= 1 && styles.activeStepText]}>Personal</Text>
                        <Text style={[styles.stepText, step >= 2 && styles.activeStepText]}>Face ID</Text>
                        <Text style={[styles.stepText, step >= 3 && styles.activeStepText]}>Iris Scan</Text>
                    </View>

                    {step === 1 && (
                        <View style={styles.formContainer}>
                            <View style={styles.infoBox}>
                                <Ionicons name="shield-checkmark" size={24} color={Colors.primary} />
                                <Text style={styles.infoText}>Data encrypted for eligibility check.</Text>
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Legal Name</Text>
                                <TextInput style={styles.input} placeholder="Gov ID Name" value={name} onChangeText={setName} />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Phone Number</Text>
                                <TextInput style={styles.input} placeholder="+1..." keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Date of Birth</Text>
                                <TextInput style={styles.input} placeholder="YYYY-MM-DD" value={dob} onChangeText={setDob} />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Address</Text>
                                <TextInput style={[styles.input, styles.textArea]} multiline placeholder="Address..." value={address} onChangeText={setAddress} />
                            </View>
                            <PrimaryButton title="Next: Face ID" onPress={handleNext} style={styles.buttonSpacing} />
                        </View>
                    )}

                    {step === 2 && (
                        <View style={styles.faceSetupContainer}>
                            <Text style={styles.instructions}>Frame your face inside the overlay.</Text>
                            <View style={styles.scanContainer}>
                                {scanning ? (
                                    <View style={styles.cameraWrapper}>
                                        <CameraView ref={cameraRef} style={styles.camera} facing="front" />
                                        <View style={styles.cameraOverlayFace} />
                                    </View>
                                ) : (
                                    <View style={styles.scanFrame}>
                                        <Ionicons name="scan-outline" size={220} color={Colors.gray} style={styles.scanIcon} />
                                        <Ionicons name="person-outline" size={120} color={faceCapturedBase64 ? Colors.secondary : Colors.lightGray} />
                                        {faceCapturedBase64 && <View style={styles.completeOverlay}><Ionicons name="checkmark-circle" size={40} color={Colors.secondary} /></View>}
                                    </View>
                                )}
                                <Text style={[styles.statusText, faceCapturedBase64 && { color: Colors.secondary }]}>
                                    {scanning ? "Mapping Face..." : faceCapturedBase64 ? "Face Captured" : "Ready"}
                                </Text>
                            </View>
                            {!faceCapturedBase64 || scanning ? (
                                <TouchableOpacity style={[styles.secondaryButton, loading && styles.disabledButton]} onPress={() => scanning ? capturePhoto('face') : triggerScan()} disabled={loading}>
                                    <Ionicons name="camera" size={24} color={Colors.primary} />
                                    <Text style={styles.secondaryButtonText}>{scanning ? "Capture Photo" : "Start Setup"}</Text>
                                </TouchableOpacity>
                            ) : (
                                <View style={{ width: '100%' }}>
                                    <TouchableOpacity style={styles.retakeButton} onPress={() => setFaceCapturedBase64(null)}>
                                        <Text style={styles.retakeText}>Retake Photo</Text>
                                    </TouchableOpacity>
                                    <PrimaryButton title="Next: Iris Scan" onPress={handleNext} style={styles.finalizeButton} />
                                </View>
                            )}
                        </View>
                    )}

                    {step === 3 && (
                        <View style={styles.faceSetupContainer}>
                            <Text style={styles.instructions}>Align your eyes for Iris mapping.</Text>
                            <View style={styles.scanContainer}>
                                {scanning ? (
                                    <View style={styles.cameraWrapper}>
                                        <CameraView ref={cameraRef} style={styles.camera} facing="front" mode="picture" zoom={0.5} />
                                        <View style={styles.cameraOverlayIris} />
                                    </View>
                                ) : (
                                    <View style={styles.scanFrame}>
                                        <Ionicons name="scan-outline" size={220} color={Colors.gray} style={styles.scanIcon} />
                                        <Ionicons name="eye-outline" size={120} color={irisCapturedBase64 ? Colors.secondary : Colors.lightGray} />
                                        {irisCapturedBase64 && <View style={styles.completeOverlay}><Ionicons name="checkmark-circle" size={40} color={Colors.secondary} /></View>}
                                    </View>
                                )}
                                <Text style={[styles.statusText, irisCapturedBase64 && { color: Colors.secondary }]}>
                                    {scanning ? "Mapping Iris Patterns..." : irisCapturedBase64 ? "Iris Captured" : "Ready to Scan"}
                                </Text>
                            </View>
                            {!irisCapturedBase64 || scanning ? (
                                <TouchableOpacity style={[styles.secondaryButton, loading && styles.disabledButton]} onPress={() => scanning ? capturePhoto('iris') : triggerScan()} disabled={loading}>
                                    <Ionicons name="eye" size={24} color={Colors.primary} />
                                    <Text style={styles.secondaryButtonText}>{scanning ? "Capture Iris" : "Start Iris Scan"}</Text>
                                </TouchableOpacity>
                            ) : (
                                <View style={{ width: '100%' }}>
                                    <TouchableOpacity style={styles.retakeButton} onPress={() => setIrisCapturedBase64(null)}>
                                        <Text style={styles.retakeText}>Retake Iris</Text>
                                    </TouchableOpacity>
                                    <PrimaryButton title="Complete Registration" onPress={handleRegister} loading={loading} style={styles.finalizeButton} />
                                </View>
                            )}
                        </View>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.white },
    keyboardView: { flex: 1 },
    scrollContent: { padding: Spacing.xl, flexGrow: 1 },
    stepperContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    stepDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: Colors.lightGray, borderWidth: 3, borderColor: Colors.white, elevation: 2 },
    activeStep: { backgroundColor: Colors.primary },
    stepLine: { width: 80, height: 3, backgroundColor: Colors.lightGray, marginHorizontal: 4 },
    activeStepLine: { backgroundColor: Colors.primary },
    stepLabels: { flexDirection: 'row', justifyContent: 'center', marginBottom: Spacing.xl },
    stepText: { fontSize: 12, color: Colors.gray, fontWeight: '600', width: 100, textAlign: 'center' },
    activeStepText: { color: Colors.primary },
    formContainer: { flex: 1 },
    infoBox: { flexDirection: 'row', backgroundColor: Colors.primary + '10', padding: Spacing.md, borderRadius: 12, marginBottom: Spacing.lg, alignItems: 'center' },
    infoText: { flex: 1, marginLeft: Spacing.md, fontSize: 12, color: Colors.primary, lineHeight: 18 },
    inputGroup: { marginBottom: Spacing.lg },
    label: { fontSize: 14, fontWeight: '600', color: Colors.black, marginBottom: Spacing.sm },
    input: { height: 56, borderWidth: 1, borderColor: Colors.lightGray, borderRadius: 12, paddingHorizontal: Spacing.md, backgroundColor: Colors.accent, fontSize: 16, color: Colors.black },
    textArea: { height: 100, paddingTop: Spacing.md, textAlignVertical: 'top' },
    buttonSpacing: { marginTop: Spacing.md, marginBottom: Spacing.xl },
    faceSetupContainer: { flex: 1, alignItems: 'center' },
    instructions: { fontSize: 14, color: Colors.gray, textAlign: 'center', lineHeight: 22, marginBottom: Spacing.xl },
    scanContainer: { alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl, position: 'relative' },
    scanFrame: { width: 200, height: 200, borderRadius: 20, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', backgroundColor: Colors.accent, borderWidth: 2, borderColor: Colors.lightGray },
    cameraWrapper: { width: 220, height: 220, borderRadius: 110, overflow: 'hidden', borderWidth: 4, borderColor: Colors.primary },
    camera: { flex: 1 },
    cameraOverlayFace: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)', borderRadius: 110 },
    cameraOverlayIris: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 40, borderColor: 'rgba(0,0,0,0.6)', borderRadius: 110 },
    scanIcon: { position: 'absolute' },
    completeOverlay: { position: 'absolute', bottom: 15, right: 15, backgroundColor: Colors.white, borderRadius: 20 },
    statusText: { marginTop: Spacing.lg, fontSize: 16, fontWeight: '600', color: Colors.gray },
    secondaryButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, paddingHorizontal: Spacing.xl, borderWidth: 1, borderColor: Colors.primary, borderRadius: 12, marginBottom: Spacing.xl },
    disabledButton: { opacity: 0.5 },
    secondaryButtonText: { marginLeft: Spacing.sm, fontSize: 16, fontWeight: 'bold', color: Colors.primary },
    retakeButton: { alignItems: 'center', padding: 10, marginBottom: 10 },
    retakeText: { color: Colors.gray, fontSize: 14, textDecorationLine: 'underline' },
    finalizeButton: { width: '100%', marginTop: 'auto', marginBottom: Spacing.xl }
});
