import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CandidateCard } from '../components/CandidateCard';
import { Header } from '../components/Header';
import { CANDIDATE_DATA } from '../data/dummyData';
import { Colors, Spacing } from '../styles/theme';
import { api } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';

export default function CandidateListScreen({ navigation, route }: any) {
    const { electionId, electionTitle } = route.params || { electionId: '1', electionTitle: 'General Election' };
    const [positions, setPositions] = useState<any[]>([]);
    const [votedPositionIds, setVotedPositionIds] = useState<string[]>([]);
    const [selections, setSelections] = useState<Record<string, any>>({}); // positionId -> candidate
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [details, voteStatus] = await Promise.all([
                api.elections.getDetails(electionId),
                api.votes.checkVoted(electionId)
            ]);
            setPositions(details.positions || []);
            setVotedPositionIds(voteStatus.votedPositionIds || []);
        } catch (error) {
            console.error('Failed to fetch details:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchData();
        }, [electionId])
    );

    const handleSelect = (candidate: any, position: any) => {
        if (votedPositionIds.includes(position.id)) return;
        
        setSelections(prev => ({
            ...prev,
            [position.id]: candidate
        }));
    };

    const handleContinue = () => {
        const selectedList = Object.entries(selections).map(([posId, cand]) => {
            const pos = positions.find(p => p.id === posId);
            return {
                positionId: posId,
                positionTitle: pos?.title,
                candidate: cand
            };
        });

        navigation.navigate('VoteConfirmation', { 
            selections: selectedList,
            electionTitle, 
            electionId
        });
    };

    const remainingPositions = positions.filter(p => !votedPositionIds.includes(p.id));
    const selectionCount = Object.keys(selections).length;

    return (
        <View style={styles.container}>
            <Header title="Cast Your Ballot" showBack onBackPress={() => navigation.goBack()} />
            <ScrollView contentContainerStyle={styles.listContent}>
                <View style={styles.header}>
                    <Text style={styles.electionTitle}>{electionTitle}</Text>
                    <Text style={styles.instruction}>Select the candidate you'd like to vote for in each position.</Text>
                </View>

                {positions.map((pos) => {
                    const isVoted = votedPositionIds.includes(pos.id);
                    const selectedCandidate = selections[pos.id];

                    return (
                        <View key={pos.id} style={[styles.positionSection, isVoted && { opacity: 0.6 }]}>
                            <View style={[styles.positionHeader, isVoted && { borderBottomColor: Colors.gray }]}>
                                <Text style={[styles.positionTitle, isVoted && { color: Colors.gray }]}>{pos.title}</Text>
                                {isVoted ? (
                                    <View style={styles.votedBadge}>
                                        <Text style={styles.votedBadgeText}>ALREADY VOTED</Text>
                                    </View>
                                ) : selectedCandidate ? (
                                    <View style={[styles.votedBadge, { backgroundColor: Colors.success }]}>
                                        <Text style={styles.votedBadgeText}>SELECTED</Text>
                                    </View>
                                ) : null}
                            </View>
                            {pos.candidates.map((candidate: any) => (
                                <CandidateCard
                                    key={candidate.id}
                                    name={candidate.name}
                                    party={candidate.party}
                                    symbol={candidate.symbol}
                                    photo={candidate.photo}
                                    description={candidate.description}
                                    isSelected={selectedCandidate?.id === candidate.id}
                                    onSelect={() => handleSelect(candidate, pos)}
                                />
                            ))}
                            {pos.candidates.length === 0 && (
                                <Text style={styles.noCandidates}>No candidates registered for this position yet.</Text>
                            )}
                        </View>
                    );
                })}
            </ScrollView>

            {selectionCount > 0 && (
                <View style={styles.footer}>
                    <TouchableOpacity 
                        style={styles.submitButton} 
                        onPress={handleContinue}
                    >
                        <Text style={styles.submitButtonText}>
                            Review & Confirm ({selectionCount})
                        </Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.accent,
    },
    header: {
        padding: Spacing.md,
        backgroundColor: Colors.white,
        borderBottomWidth: 1,
        borderBottomColor: Colors.lightGray,
    },
    electionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    instruction: {
        fontSize: 14,
        color: Colors.gray,
        marginTop: 4,
    },
    listContent: {
        padding: Spacing.md,
        paddingBottom: 100, // Space for footer
    },
    positionSection: {
        marginBottom: Spacing.xl,
    },
    positionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
        borderBottomWidth: 2,
        borderBottomColor: Colors.primary,
        marginBottom: Spacing.md,
    },
    positionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.black,
    },
    votedBadge: {
        backgroundColor: Colors.secondary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    votedBadgeText: {
        color: Colors.white,
        fontSize: 10,
        fontWeight: 'bold',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.white,
        padding: Spacing.lg,
        borderTopWidth: 1,
        borderTopColor: Colors.lightGray,
        elevation: 10,
    },
    submitButton: {
        backgroundColor: Colors.primary,
        padding: Spacing.md,
        borderRadius: 12,
        alignItems: 'center',
    },
    submitButtonText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
    noCandidates: {
        fontSize: 14,
        color: Colors.gray,
        fontStyle: 'italic',
        textAlign: 'center',
        padding: Spacing.md,
    },
});
