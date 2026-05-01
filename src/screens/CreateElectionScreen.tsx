import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { Colors, Spacing } from '../styles/theme';
import { api } from '../services/api';

export default function CreateElectionScreen({ navigation }: any) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [positions, setPositions] = useState('President, Vice President');
    const [loading, setLoading] = useState(false);

    React.useEffect(() => {
        console.log('CreateElectionScreen mounted');
    }, []);

    const handleCreate = async () => {
        if (!name || !description || !startDate || !endDate || !positions) {
            Alert.alert("Missing Fields", "Please fill in all election details including positions.");
            return;
        }
        setLoading(true);
        try {
            const posArray = positions.split(',').map(p => p.trim()).filter(p => p !== '');
            const election = await api.elections.create({
                title: name,
                description,
                startDate,
                endDate,
                status: 'UPCOMING',
                positions: posArray
            });
            setLoading(false);
            Alert.alert("Election Created!", "Would you like to add candidates now?", [
                { text: "Later", onPress: () => navigation.goBack() },
                { text: "Add Candidates", onPress: () => navigation.replace('AddCandidate', { electionId: election.id, electionTitle: name }) }
            ]);
        } catch (error: any) {
            setLoading(false);
            Alert.alert("Error", error.message || "Failed to create election.");
        }
    };

    return (
        <View style={styles.container}>
            <Header title="Create New Election" showBack onBackPress={() => navigation.goBack()} />
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.infoBox}>
                    <Text style={styles.infoText}>
                        Provide details for the new national or regional election. Once created, candidates can be assigned to different positions.
                    </Text>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Election Name</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g., General Election 2026"
                        value={name}
                        onChangeText={setName}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Description</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Election purpose and scope..."
                        multiline
                        numberOfLines={4}
                        value={description}
                        onChangeText={setDescription}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Voting Positions (Comma separated)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. President, Vice President, Secretary"
                        value={positions}
                        onChangeText={setPositions}
                    />
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1, marginRight: Spacing.sm }]}>
                        <Text style={styles.label}>Start Date</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="YYYY-MM-DD"
                            value={startDate}
                            onChangeText={setStartDate}
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1, marginLeft: Spacing.sm }]}>
                        <Text style={styles.label}>End Date</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="YYYY-MM-DD"
                            value={endDate}
                            onChangeText={setEndDate}
                        />
                    </View>
                </View>

                <PrimaryButton
                    title="Create Election"
                    onPress={handleCreate}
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
    infoBox: {
        backgroundColor: Colors.primary + '10',
        padding: Spacing.md,
        borderRadius: 12,
        marginBottom: Spacing.xl,
    },
    infoText: {
        fontSize: 14,
        color: Colors.primary,
        lineHeight: 20,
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
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    button: {
        marginTop: Spacing.lg,
    },
});
