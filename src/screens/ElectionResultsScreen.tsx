import { useFocusEffect } from '@react-navigation/native';
import React from 'react';
import { Dimensions, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header } from '../components/Header';
import { ResultSummaryCard } from '../components/ResultSummaryCard';
import { api } from '../services/api';
import { Colors, Spacing, Typography } from '../styles/theme';

const { width } = Dimensions.get('window');

export default function ElectionResultsScreen({ route, navigation }: any) {
    const electionId = route.params?.electionId;
    const [allElections, setAllElections] = React.useState<any[]>([]);
    const [selectedElectionResults, setSelectedElectionResults] = React.useState<any[]>([]);
    const [totalVotes, setTotalVotes] = React.useState(0);
    const [stats, setStats] = React.useState({ participationRate: 0, totalVoters: 0 });
    const [currentElection, setCurrentElection] = React.useState<any>(null);
    const [loading, setLoading] = React.useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const electionsResponse = await api.elections.getResults();
            const elections = electionsResponse.elections || [];
            
            // Format winners for each election
            const formattedElections = elections.map((e: any) => ({
                ...e,
                totalVotes: e.positions.reduce((acc: number, p: any) => 
                    acc + p.candidates.reduce((cAcc: number, c: any) => cAcc + c.votes, 0), 0
                ),
                winners: e.positions.map((p: any) => {
                    const sorted = [...p.candidates].sort((a: any, b: any) => b.votes - a.votes);
                    return sorted[0] ? {
                        position: p.title,
                        name: sorted[0].name,
                        party: sorted[0].party
                    } : null;
                }).filter(Boolean)
            }));
            
            setAllElections(formattedElections);

            if (electionId) {
                const [resultData, electionData, statData] = await Promise.all([
                    api.votes.getResults(electionId),
                    api.elections.getDetails(electionId),
                    api.votes.getStats()
                ]);
                
                setSelectedElectionResults(resultData.results);
                setTotalVotes(resultData.totalVotes);
                setCurrentElection(electionData);
                setStats(statData);
            }
        } catch (error) {
            console.error('Failed to fetch results:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchData();
        }, [electionId])
    );

    const colors = ['#1976D2', '#2E7D32', '#FBC02D', '#E64A19', '#7B1FA2'];

    if (!electionId) {
        return (
            <View style={styles.container}>
                <Header title="Completed Elections" />
                <ScrollView 
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
                >
                    <View style={styles.listHeader}>
                        <Text style={styles.listTitle}>Election Results Gallery</Text>
                        <Text style={styles.listSubtitle}>Browse finalized results from past elections.</Text>
                    </View>

                    {allElections.map((elec) => (
                        <ResultSummaryCard 
                            key={elec.id} 
                            election={elec} 
                            onPress={() => navigation.navigate('Results', { electionId: elec.id })}
                        />
                    ))}

                    {!loading && allElections.length === 0 && (
                        <View style={styles.emptyState}>
                            <Text style={styles.infoText}>No completed elections found.</Text>
                        </View>
                    )}
                </ScrollView>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header 
                title="Election Breakdown" 
                showBack={true}
                onBackPress={() => navigation.navigate('Results', { electionId: undefined })} 
            />
            <ScrollView 
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
            >
                <View style={styles.headerBox}>
                    <Text style={styles.electionName}>{currentElection?.title || 'Loading...'}</Text>
                    <Text style={styles.statusLabel}>{currentElection?.status === 'COMPLETED' ? 'FINAL RESULTS' : 'LIVE COUNT'}</Text>
                    <View style={styles.totalBox}>
                        <Text style={styles.totalValue}>{totalVotes}</Text>
                        <Text style={styles.totalLabel}>Total Votes Cast</Text>
                    </View>
                </View>

                {selectedElectionResults.map((position, posIndex) => (
                    <View key={posIndex}>
                        <Text style={styles.sectionTitle}>{position.positionTitle}</Text>
                        <View style={styles.resultsCard}>
                            {position.candidates.map((item: any, index: number) => {
                                const percentage = totalVotes > 0 ? ((item.votes / totalVotes) * 100).toFixed(1) : '0.0';
                                return (
                                    <View key={index} style={styles.resultItem}>
                                        <View style={styles.labelRow}>
                                            <Text style={styles.candidateName}>{item.name}</Text>
                                            <Text style={styles.voteCount}>{item.votes} votes</Text>
                                        </View>
                                        <View style={styles.barContainer}>
                                            <View
                                                style={[
                                                    styles.bar,
                                                    { width: `${percentage}%` as any, backgroundColor: colors[index % colors.length] }
                                                ]}
                                            />
                                            <Text style={styles.percentText}>{percentage}%</Text>
                                        </View>
                                    </View>
                                );
                            })}
                            {position.candidates.length === 0 && <Text style={styles.infoText}>No candidates for this position.</Text>}
                        </View>
                    </View>
                ))}

                <View style={styles.insightCard}>
                    <Text style={styles.insightTitle}>Voter Participation</Text>
                    <View style={styles.participationRow}>
                        <View style={styles.participationStat}>
                            <Text style={styles.statValue}>{stats.participationRate}%</Text>
                            <Text style={styles.statLabel}>Participation Rate</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.participationStat}>
                            <Text style={styles.statValue}>{stats.totalVoters}</Text>
                            <Text style={styles.statLabel}>Eligible Voters</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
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
    listHeader: {
        marginBottom: Spacing.lg,
        paddingHorizontal: 4,
    },
    listTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.black,
        marginBottom: 4,
    },
    listSubtitle: {
        fontSize: 14,
        color: Colors.gray,
        marginBottom: Spacing.md,
    },
    emptyState: {
        padding: Spacing.xl,
        alignItems: 'center',
    },
    headerBox: {
        backgroundColor: Colors.primary,
        padding: Spacing.xl,
        borderRadius: 20,
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    electionName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.white,
        marginBottom: 4,
    },
    statusLabel: {
        fontSize: 12,
        color: Colors.secondary,
        fontWeight: '800',
        letterSpacing: 2,
        marginBottom: Spacing.lg,
    },
    totalBox: {
        alignItems: 'center',
    },
    totalValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: Colors.white,
    },
    totalLabel: {
        fontSize: 12,
        color: Colors.white + '80',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.black,
        marginBottom: Spacing.md,
        marginLeft: 4,
    },
    resultsCard: {
        backgroundColor: Colors.white,
        padding: Spacing.lg,
        borderRadius: 16,
        marginBottom: Spacing.lg,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    resultItem: {
        marginBottom: Spacing.lg,
    },
    labelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 8,
    },
    candidateName: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.black,
    },
    voteCount: {
        fontSize: 12,
        color: Colors.gray,
    },
    barContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    bar: {
        height: 12,
        borderRadius: 6,
        marginRight: 8,
    },
    percentText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.primary,
        width: 50,
    },
    insightCard: {
        backgroundColor: Colors.white,
        padding: Spacing.lg,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        marginBottom: Spacing.xl,
    },
    insightTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.black,
        marginBottom: Spacing.md,
    },
    participationRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    participationStat: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.secondary,
    },
    statLabel: {
        fontSize: 12,
        color: Colors.gray,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 40,
        backgroundColor: Colors.lightGray,
    },
    infoText: {
        fontSize: 14,
        color: Colors.gray,
        textAlign: 'center',
        marginTop: Spacing.lg,
        fontStyle: 'italic',
    }
});
