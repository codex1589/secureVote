import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useState, useRef } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert, Modal } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { api, setAuthToken } from '../services/api';
import { Colors, Spacing } from '../styles/theme';

export default function ProfileScreen({ navigation }: any) {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [permission, requestPermission] = useCameraPermissions();
    const cameraRef = useRef<any>(null);
    const [isCapturingFace, setIsCapturingFace] = useState(false);
    const [uploadingFace, setUploadingFace] = useState(false);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const profile = await api.auth.getProfile();
            setUser(profile);
        } catch (error) {
            console.error('Profile fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchProfile();
        }, [])
    );

    const handleLogout = async () => {
        await setAuthToken(null);
        navigation.replace('Auth', { screen: 'CitizenLogin' });
    };

    const handleAddFace = async () => {
        if (!permission?.granted) {
            const { status } = await requestPermission();
            if (status !== 'granted') {
                Alert.alert("Permission Required", "Camera access is needed to capture face data.");
                return;
            }
        }
        setIsCapturingFace(true);
    };

    const captureAndUploadFace = async () => {
        if (!cameraRef.current) return;
        setUploadingFace(true);
        try {
            const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.3 });
            if (photo.base64) {
                const dataString = `data:image/jpeg;base64,${photo.base64}`;
                await api.auth.updateFace({ faceData: dataString });
                Alert.alert("Success", "Face data added successfully");
                setIsCapturingFace(false);
                fetchProfile();
            }
        } catch (error: any) {
            console.error('Face upload error:', error);
            Alert.alert("Error", error.message || "Could not capture or upload face data");
        } finally {
            setUploadingFace(false);
        }
    };

    const getInitials = (name: string) => {
        if (!name) return '??';
        const parts = name.split(' ');
        if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
        return name.slice(0, 2).toUpperCase();
    };

    const InfoItem = ({ icon, label, value }: { icon: any, label: string, value: string }) => (
        <View style={styles.infoItem}>
            <View style={styles.iconBox}>
                <Ionicons name={icon} size={20} color={Colors.primary} />
            </View>
            <View style={styles.infoText}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value || 'Not provided'}</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <Header title="My Profile" rightIcon="settings-outline" />
            <ScrollView 
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchProfile} />}
            >
                <View style={styles.profileHeader}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatarInitials}>{user ? getInitials(user.name) : '--'}</Text>
                    </View>
                    <Text style={styles.name}>{user?.name || '...'}</Text>
                    <View style={styles.voterIdBadge}>
                        <Text style={styles.voterIdText}>{user?.voterId || 'PENDING'}</Text>
                    </View>
                </View>

                <View style={styles.infoCard}>
                    <Text style={styles.sectionTitle}>Personal Details</Text>
                    <InfoItem icon="call-outline" label="Phone Number" value={user?.phone} />
                    <InfoItem icon="home-outline" label="Address" value={user?.address} />
                    <InfoItem icon="calendar-outline" label="Member Since" value={user ? new Date(user.createdAt).toLocaleDateString() : '...'} />
                    <InfoItem icon="shield-outline" label="Account Type" value={user?.role} />
                    {user?.walletAddress && (
                        <InfoItem icon="wallet-outline" label="Ethereum Wallet" value={user.walletAddress.substring(0, 8) + '...' + user.walletAddress.substring(user.walletAddress.length - 6)} />
                    )}

                    {user && !user.hasFaceData && (
                        <View style={styles.missingDataContainer}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                                <Ionicons name="warning" size={20} color={Colors.error} style={{ marginRight: 8 }} />
                                <Text style={styles.missingDataText}>Biometric face data is missing.</Text>
                            </View>
                            <PrimaryButton title="Add Face Data" onPress={handleAddFace} />
                        </View>
                    )}
                </View>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={24} color={Colors.error} />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>

                <View style={styles.versionInfo}>
                    <Text style={styles.versionText}>SecureVote v1.0.0 (MTech Project)</Text>
                    <Text style={styles.copyrightText}>© 2026 Digital Election Committee</Text>
                </View>
            </ScrollView>

            <Modal visible={isCapturingFace} animationType="slide">
                <View style={styles.cameraContainer}>
                    <CameraView
                        ref={cameraRef}
                        style={styles.camera}
                        facing="front"
                        mode="picture"
                    />
                    <View style={styles.cameraOverlay}>
                        <View style={styles.faceFinderOutline} />
                    </View>
                    <View style={styles.cameraControls}>
                        <TouchableOpacity style={styles.closeCamera} onPress={() => setIsCapturingFace(false)} disabled={uploadingFace}>
                            <Ionicons name="close" size={32} color="white" />
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[styles.captureButton, uploadingFace && { opacity: 0.5 }]} 
                            onPress={captureAndUploadFace} 
                            disabled={uploadingFace}
                        >
                            <Text style={styles.captureText}>{uploadingFace ? "Uploading..." : "CAPTURE"}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.accent,
    },
    scrollContent: {
        padding: Spacing.md,
    },
    profileHeader: {
        alignItems: 'center',
        marginTop: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    avatarInitials: {
        fontSize: 36,
        fontWeight: 'bold',
        color: Colors.white,
    },
    name: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.black,
        marginBottom: 8,
    },
    voterIdBadge: {
        backgroundColor: Colors.white,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.lightGray,
    },
    voterIdText: {
        fontSize: 12,
        color: Colors.primary,
        fontWeight: 'bold',
    },
    infoCard: {
        backgroundColor: Colors.white,
        padding: Spacing.lg,
        borderRadius: 16,
        marginBottom: Spacing.xl,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.black,
        marginBottom: Spacing.lg,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.accent,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    infoText: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 12,
        color: Colors.gray,
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 15,
        color: Colors.black,
        fontWeight: '500',
    },
    missingDataContainer: {
        marginTop: Spacing.md,
        padding: Spacing.md,
        backgroundColor: '#fff0f0',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ffcccc',
    },
    missingDataText: {
        color: Colors.error,
        fontWeight: '600',
        fontSize: 14,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: Spacing.md,
        backgroundColor: Colors.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.error + '30',
    },
    logoutText: {
        marginLeft: 8,
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.error,
    },
    versionInfo: {
        marginTop: Spacing.xl * 2,
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    versionText: {
        fontSize: 12,
        color: Colors.gray,
    },
    copyrightText: {
        fontSize: 10,
        color: Colors.gray,
        marginTop: 4,
    },
    cameraContainer: {
        flex: 1,
        backgroundColor: 'black',
    },
    camera: {
        flex: 1,
    },
    cameraOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 120, // Leave space for controls
        justifyContent: 'center',
        alignItems: 'center',
    },
    faceFinderOutline: {
        width: 280,
        height: 380,
        borderWidth: 3,
        borderColor: 'rgba(255, 255, 255, 0.5)',
        borderRadius: 140,
    },
    cameraControls: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 120,
        backgroundColor: 'rgba(0,0,0,0.8)',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: Spacing.xl,
    },
    closeCamera: {
        position: 'absolute',
        left: Spacing.xl,
    },
    captureButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.white,
        borderWidth: 5,
        borderColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    captureText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: Colors.primary,
    }
});
