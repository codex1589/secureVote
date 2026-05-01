import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { api } from '../services/api';
import { Colors, Spacing } from '../styles/theme';

export default function BiometricScreen({ navigation }: any) {
    const route = useRoute<any>();
    const { is2FA, completionRoute, completionParams } = route.params || {};

    const [scanning, setScanning] = useState(false);
    const [faceVerified, setFaceVerified] = useState(false);
    const [irisVerified, setIrisVerified] = useState(false);
    const [liveFaceData, setLiveFaceData] = useState<string | null>(null);
    const [liveEyeData, setLiveEyeData] = useState<string | null>(null);
    const [type, setType] = useState<'Face' | 'Iris'>('Face');
    const [loading, setLoading] = useState(false);

    const [permission, requestPermission] = useCameraPermissions();
    const cameraRef = useRef<any>(null);

    useEffect(() => {
        if (!permission?.granted) {
            requestPermission();
        }
    }, [permission]);

    const startScan = (scanType: 'Face' | 'Iris') => {
        if (!permission?.granted) {
            Alert.alert("Permission Required", "Camera access is needed to verify identity.");
            return;
        }
        setType(scanType);
        setScanning(true);
    };

    const captureToVerify = async () => {
        if (!cameraRef.current) return;
        setLoading(true);
        try {
            const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.3 });
            if (photo.base64 && type === 'Face') {
                setLiveFaceData(`data:image/jpeg;base64,${photo.base64}`);
            }
            if (photo.base64 && type === 'Iris') {
                setLiveEyeData(`data:image/jpeg;base64,${photo.base64}`);
            }
            // For now, we simulate successful verification immediately after capture.
            setTimeout(() => {
                setLoading(false);
                setScanning(false);
                if (type === 'Face') setFaceVerified(true);
                else setIrisVerified(true);
            }, 500); // simulate API delay
        } catch (error: any) {
            console.error(error);
            setLoading(false);
            Alert.alert("Capture Failed", "Could not capture image. Try again.");
        }
    };

    const handleVerify = async () => {
        if (is2FA && completionRoute) {
            setLoading(true); // Show a briefly "processing" state
            try {
                let voteResult;
                if (completionParams.selections) {
                    voteResult = await api.votes.castBatch({
                        electionId: completionParams.electionId,
                        votes: completionParams.selections.map((s: any) => ({
                            positionId: s.positionId,
                            candidateId: s.candidate.id
                        })),
                        liveFaceData: liveFaceData,
                        liveEyeData: liveEyeData
                    });
                } else {
                    // Fallback for single vote if still used
                    voteResult = await api.votes.cast({
                        electionId: completionParams.electionId,
                        positionId: completionParams.positionId,
                        candidateId: completionParams.candidateId,
                        liveFaceData: liveFaceData,
                        liveEyeData: liveEyeData
                    });
                }
                setLoading(false);
                navigation.navigate(completionRoute, { ...completionParams, transactionHash: voteResult.transactionHash });
            } catch (error: any) {
                setLoading(false);
                Alert.alert('Voting Error', error.message || 'Unable to record your vote. Please try again.');
            }
        } else {
            navigation.navigate('Citizen', { screen: 'MainTabs' });
        }
    };

    const isComplete = is2FA ? (faceVerified && irisVerified) : (faceVerified || irisVerified);
    const currentVerified = type === 'Face' ? faceVerified : irisVerified;

    return (
        <View style={styles.container}>
            <Header title="Biometric Security" showBack onBackPress={() => navigation.goBack()} />

            <View style={styles.content}>
                <View style={styles.headerSection}>
                    <Text style={styles.title}>{is2FA ? "Two-Factor Verification" : "Identity Verification"}</Text>
                    <Text style={styles.subtitle}>
                        {is2FA
                            ? "For maximum security, please verify both Face and Iris to cast your vote."
                            : "Please verify your identity using biometric sensors for secure access."}
                    </Text>
                </View>

                <View style={styles.scanContainer}>
                    {scanning ? (
                        <View style={styles.cameraWrapper}>
                            <CameraView
                                ref={cameraRef}
                                style={styles.camera}
                                facing="front"
                                mode="picture"
                                zoom={type === 'Iris' ? 0.6 : 0}
                            />
                            <View style={type === 'Iris' ? styles.cameraOverlayIris : styles.cameraOverlayFace} />
                        </View>
                    ) : (
                        <View style={styles.scanFrame}>
                            <Ionicons
                                name={type === 'Face' ? "person-outline" : "eye-outline"}
                                size={120}
                                color={currentVerified ? Colors.secondary : Colors.lightGray}
                            />
                            {currentVerified && (
                                <View style={styles.completeOverlay}>
                                    <Ionicons name="checkmark-circle" size={40} color={Colors.secondary} />
                                </View>
                            )}
                        </View>
                    )}

                    {/* <Text style={[styles.statusText, currentVerified && { color: Colors.secondary }]}>
                        {scanning ? `Aim at your ${type}...` : currentVerified ? `${type} Verified` : `Ready to Scan`}
                    </Text> */}

                    {scanning && (
                        <TouchableOpacity
                            style={[styles.captureButton, loading && styles.disabledButton]}
                            onPress={captureToVerify}
                            disabled={loading}
                        >
                            <Text style={styles.captureButtonText}>{loading ? "Verifying..." : "Capture to Verify"}</Text>
                        </TouchableOpacity>
                    )}

                    {is2FA && (
                        <View style={styles.progressTracker}>
                            <View style={styles.progressItem}>
                                <Ionicons
                                    name={faceVerified ? "checkmark-circle" : "ellipse-outline"}
                                    size={16}
                                    color={faceVerified ? Colors.secondary : Colors.gray}
                                />
                                <Text style={[styles.progressText, faceVerified && { color: Colors.secondary }]}>Face</Text>
                            </View>
                            <View style={styles.progressItem}>
                                <Ionicons
                                    name={irisVerified ? "checkmark-circle" : "ellipse-outline"}
                                    size={16}
                                    color={irisVerified ? Colors.secondary : Colors.gray}
                                />
                                <Text style={[styles.progressText, irisVerified && { color: Colors.secondary }]}>Iris</Text>
                            </View>
                        </View>
                    )}
                </View>

                {!scanning && (
                    <View style={styles.optionsRow}>
                        <TouchableOpacity
                            style={[styles.option, type === 'Face' && styles.activeOption]}
                            onPress={() => startScan('Face')}
                            disabled={scanning}
                        >
                            <Ionicons name="videocam" size={24} color={type === 'Face' ? Colors.white : Colors.primary} />
                            <Text style={[styles.optionText, type === 'Face' && styles.activeOptionText]}>Face Scan</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.option, type === 'Iris' && styles.activeOption]}
                            onPress={() => startScan('Iris')}
                            disabled={scanning}
                        >
                            <Ionicons name="eye" size={24} color={type === 'Iris' ? Colors.white : Colors.primary} />
                            <Text style={[styles.optionText, type === 'Iris' && styles.activeOptionText]}>Iris Scan</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {!scanning && (
                    <PrimaryButton
                        title={is2FA ? "Finalize Vote" : "Verify Identity"}
                        onPress={handleVerify}
                        disabled={!isComplete || loading}
                        loading={loading}
                        style={styles.button}
                    />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.white },
    content: { flex: 1, padding: Spacing.xl },
    headerSection: { marginTop: Spacing.xl, marginBottom: Spacing.xl, alignItems: 'center' },
    title: { fontSize: 24, fontWeight: 'bold', color: Colors.primary, marginBottom: Spacing.sm },
    subtitle: { fontSize: 16, color: Colors.gray, textAlign: 'center', lineHeight: 22 },
    scanContainer: { alignItems: 'center', justifyContent: 'flex-start', minHeight: 340 },
    scanFrame: { width: 200, height: 200, borderWidth: 2, borderColor: Colors.lightGray, borderRadius: 20, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', backgroundColor: Colors.accent },
    cameraWrapper: { width: 220, height: 220, borderRadius: 110, overflow: 'hidden', borderWidth: 4, borderColor: Colors.primary },
    camera: { flex: 1 },
    cameraOverlayFace: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)', borderRadius: 110 },
    cameraOverlayIris: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 40, borderColor: 'rgba(0,0,0,0.6)', borderRadius: 110 },
    completeOverlay: { position: 'absolute', bottom: 10, right: 10 },
    statusText: { marginTop: Spacing.md, fontSize: 18, fontWeight: '600', color: Colors.gray, marginBottom: Spacing.md },
    captureButton: { backgroundColor: Colors.primary, paddingVertical: 12, paddingHorizontal: 24, borderRadius: 24, marginTop: 10, elevation: 3 },
    captureButtonText: { color: Colors.white, fontWeight: 'bold', fontSize: 16 },
    disabledButton: { opacity: 0.6 },
    optionsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xl },
    option: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: Spacing.md, borderWidth: 1, borderColor: Colors.primary, borderRadius: 12, marginHorizontal: 5 },
    activeOption: { backgroundColor: Colors.primary },
    optionText: { marginLeft: 8, color: Colors.primary, fontWeight: 'bold' },
    activeOptionText: { color: Colors.white },
    button: { marginTop: 'auto', marginBottom: Spacing.md },
    progressTracker: { flexDirection: 'row', marginTop: Spacing.md },
    progressItem: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.md },
    progressText: { marginLeft: 4, fontSize: 14, color: Colors.gray, fontWeight: '600' }
});
