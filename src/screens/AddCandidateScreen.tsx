import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { Colors, Spacing } from '../styles/theme';
import { api } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';

export default function AddCandidateScreen({ navigation, route }: any) {
    const [name, setName] = useState('');
    const [party, setParty] = useState('');
    const [description, setDescription] = useState('');
    const [eleId, setEleId] = useState(route.params?.electionId || '');
    const [posId, setPosId] = useState('');
    const [elections, setElections] = useState<any[]>([]);
    const [positions, setPositions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchElections = async () => {
        try {
            const data = await api.elections.getAll();
            setElections(data);
            
            let selectedId = eleId;
            if (data.length > 0 && !eleId) {
                selectedId = data[0].id;
                setEleId(selectedId);
            }

            if (selectedId) {
                fetchPositions(selectedId);
            }
        } catch (error) {
            console.error('Failed to fetch elections:', error);
        }
    };

    const fetchPositions = async (electionId: string) => {
        try {
            const data = await api.elections.getDetails(electionId);
            setPositions(data.positions || []);
            if (data.positions?.length > 0) {
                setPosId(data.positions[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch positions:', error);
        }
    };

    const handleElectionSelect = (id: string) => {
        setEleId(id);
        fetchPositions(id);
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchElections();
        }, [])
    );

    const handleAdd = async () => {
        if (!name || !party || !eleId || !posId) {
            Alert.alert("Error", "Please fill name, party and select an election & position.");
            return;
        }
        setLoading(true);
        try {
            await api.candidates.create({
                name,
                party,
                description,
                positionId: posId,
                symbol: 'https://cdn-icons-png.flaticon.com/512/3233/3233508.png',
                photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200'
            });
            setLoading(false);
            Alert.alert("Candidate Added!", `"${name}" has been registered successfully.`, [
                { text: "Add Another", onPress: () => { setName(''); setParty(''); setDescription(''); } },
                { text: "Done", onPress: () => navigation.goBack() }
            ]);
        } catch (error: any) {
            setLoading(false);
            Alert.alert("Error", error.message || "Failed to register candidate.");
        }
    };

    return (
        <View style={styles.container}>
            <Header title="Add Candidate" showBack onBackPress={() => navigation.goBack()} />
            <ScrollView contentContainerStyle={styles.scrollContent}>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Target Election</Text>
                    <View style={styles.pickerSubstitute}>
                        {elections.map((ele) => (
                            <TouchableOpacity 
                                key={ele.id} 
                                style={[styles.eleOption, eleId === ele.id && styles.activeEleOption]}
                                onPress={() => handleElectionSelect(ele.id)}
                            >
                                <Text style={[styles.eleOptionText, eleId === ele.id && styles.activeEleOptionText]}>
                                    {ele.title}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Target Position</Text>
                    <View style={styles.pickerSubstitute}>
                        {positions.map((pos) => (
                            <TouchableOpacity 
                                key={pos.id} 
                                style={[styles.eleOption, posId === pos.id && { backgroundColor: Colors.secondary, borderColor: Colors.secondary }]}
                                onPress={() => setPosId(pos.id)}
                            >
                                <Text style={[styles.eleOptionText, posId === pos.id && styles.activeEleOptionText]}>
                                    {pos.title}
                                </Text>
                            </TouchableOpacity>
                        ))}
                        {positions.length === 0 && <Text style={styles.infoText}>No positions found for this election.</Text>}
                    </View>
                </View>

                <View style={styles.photoUploadSection}>
                    <TouchableOpacity style={styles.photoUploadBox}>
                        <Ionicons name="camera" size={32} color={Colors.primary} />
                        <Text style={styles.uploadText}>Upload Photo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.photoUploadBox}>
                        <Ionicons name="image" size={32} color={Colors.secondary} />
                        <Text style={styles.uploadText}>Party Symbol</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Full Name</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Candidate's legal name"
                        value={name}
                        onChangeText={setName}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Political Party / Alliance</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Name of the party"
                        value={party}
                        onChangeText={setParty}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Candidate Bio / Description</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Brief overview of candidate..."
                        multiline
                        numberOfLines={4}
                        value={description}
                        onChangeText={setDescription}
                    />
                </View>

                <PrimaryButton
                    title="Register Candidate"
                    onPress={handleAdd}
                    loading={loading}
                    style={styles.button}
                />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    scrollContent: {
        padding: Spacing.xl,
    },
    photoUploadSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: Spacing.xl,
    },
    photoUploadBox: {
        width: '48%',
        height: 120,
        backgroundColor: Colors.accent,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.lightGray,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },
    uploadText: {
        fontSize: 12,
        color: Colors.gray,
        marginTop: 8,
        fontWeight: '600',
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
    textArea: {
        height: 120,
        paddingTop: Spacing.md,
        textAlignVertical: 'top',
    },
    button: {
        marginTop: Spacing.lg,
    },
    pickerSubstitute: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: Spacing.sm,
    },
    eleOption: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.lightGray,
        marginRight: 8,
        marginBottom: 8,
        backgroundColor: Colors.accent,
    },
    activeEleOption: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    eleOptionText: {
        fontSize: 12,
        color: Colors.gray,
    },
    activeEleOptionText: {
        color: Colors.white,
        fontWeight: 'bold',
    },
    infoText: {
        fontSize: 14,
        color: Colors.primary,
        fontStyle: 'italic',
    }
});
