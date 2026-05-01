import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { ElectionCard } from '../components/ElectionCard';
import { Header } from '../components/Header';
import { Colors, Spacing } from '../styles/theme';
import { api } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';

export default function ElectionListScreen({ navigation }: any) {
    const [elections, setElections] = React.useState<any[]>([]);
    const [votedIds, setVotedIds] = React.useState<Set<string>>(new Set());
    const [loading, setLoading] = React.useState(true);

    const fetchElections = async () => {
        setLoading(true);
        try {
            const data = await api.elections.getAll();
            setElections(data);

            // For active elections, check if user has already voted
            const activeElections = data.filter((e: any) => e.status === 'ACTIVE');
            const votedChecks = await Promise.all(
                activeElections.map((e: any) =>
                    api.votes.checkVoted(e.id)
                        .then((res: any) => res.isFullyCompleted ? e.id : null)
                        .catch(() => null)
                )
            );
            setVotedIds(new Set(votedChecks.filter(Boolean)));
        } catch (error) {
            console.error('Failed to fetch elections:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchElections();
        }, [])
    );

    const handleVotePress = (election: any) => {
        if (election.status?.toUpperCase() === 'ACTIVE') {
            navigation.navigate('CandidateList', { electionId: election.id, electionTitle: election.title });
        }
    };

    return (
        <View style={styles.container}>
            <Header title="All Elections" />
            <FlatList
                data={elections}
                refreshing={loading}
                onRefresh={fetchElections}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <ElectionCard
                        title={item.title}
                        startDate={item.startDate}
                        endDate={item.endDate}
                        status={item.status}
                        hasVoted={votedIds.has(item.id)}
                        onPress={() => handleVotePress(item)}
                    />
                )}
                ListHeaderComponent={
                    <View style={styles.headerInfo}>
                        <Text style={styles.infoTitle}>Election Schedule</Text>
                        <Text style={styles.infoDesc}>
                            Stay updated with current and upcoming national and regional elections.
                        </Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.accent,
    },
    listContent: {
        padding: Spacing.md,
    },
    headerInfo: {
        marginBottom: Spacing.lg,
    },
    infoTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.primary,
        marginBottom: Spacing.xs,
    },
    infoDesc: {
        fontSize: 14,
        color: Colors.gray,
        lineHeight: 20,
    },
});
