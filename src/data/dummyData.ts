export const ELECTION_DATA = [
    {
        id: '1',
        title: 'General Election 2026',
        startDate: '2026-05-10',
        endDate: '2026-05-12',
        status: 'Active',
        description: 'National general election to elect the new government members.',
    },
    {
        id: '2',
        title: 'State Assembly Election',
        startDate: '2026-06-15',
        endDate: '2026-06-17',
        status: 'Upcoming',
        description: 'State-wide election for assembly representatives.',
    },
    {
        id: '3',
        title: 'Municipal Council Polls',
        startDate: '2026-02-20',
        endDate: '2026-02-21',
        status: 'Completed',
        description: 'Local municipal body elections.',
    },
];

export const CANDIDATE_DATA = [
    {
        id: 'c1',
        electionId: '1',
        name: 'Robert J. Wilson',
        party: 'Progressive Party',
        symbol: 'https://cdn-icons-ng.flaticon.com/512/3233/3233508.png',
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
        description: 'Committed to economic growth and educational reform.',
    },
    {
        id: 'c2',
        electionId: '1',
        name: 'Sarah Miller',
        party: 'Unity Alliance',
        symbol: 'https://cdn-icons-ng.flaticon.com/512/3233/3233513.png',
        photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
        description: 'Advocating for healthcare accessibility and environmental protection.',
    },
    {
        id: 'c3',
        electionId: '1',
        name: 'David Chen',
        party: 'Innovation Front',
        symbol: 'https://cdn-icons-ng.flaticon.com/512/3233/3233497.png',
        photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
        description: 'Focusing on technology integration and digital infrastructure.',
    },
];

export const VOTER_STATS = {
    totalVoters: 154200,
    votesCast: 92520,
    participationRate: 60.1,
};

export const USER_ROLES = {
    CITIZEN: 'citizen',
    ADMIN: 'admin',
};

export const CURRENT_USER = {
    name: 'John Doe',
    phone: '+1 234 567 8900',
    voterId: 'VOTE-8829-112',
    address: '123 Democracy Ave, Capital City, State 45678',
    role: USER_ROLES.CITIZEN,
};
