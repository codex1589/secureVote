import AsyncStorage from '@react-native-async-storage/async-storage';

// For local development with physical device, replace with your local IP
// Otherwise 'localhost' or '10.0.2.2' (Android emulator) works.
const BASE_URL = 'http://10.142.155.204:5000/api';

let userToken: string | null = null;

export const setAuthToken = async (token: string | null) => {
  userToken = token;
  if (token) {
    await AsyncStorage.setItem('userToken', token);
  } else {
    await AsyncStorage.removeItem('userToken');
  }
};

export const loadStoredToken = async () => {
  userToken = await AsyncStorage.getItem('userToken');
  return userToken;
};

const request = async (endpoint: string, options: any = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(userToken ? { Authorization: `Bearer ${userToken}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    let data;
    try {
      const text = await response.text();
      data = text ? JSON.parse(text) : {};
    } catch (parseError) {
      throw new Error(`Server returned non-JSON response. Ensure backend is running the latest code. Status: ${response.status}`);
    }

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error: any) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
};

export const api = {
  auth: {
    registerCitizen: (data: any) => request('/auth/register/citizen', { method: 'POST', body: JSON.stringify(data) }),
    loginAdmin: (credentials: any) => request('/auth/login/admin', { method: 'POST', body: JSON.stringify(credentials) }),
    loginCitizen: (credentials: any) => request('/auth/login/citizen', { method: 'POST', body: JSON.stringify(credentials) }),
    getProfile: () => request('/auth/me'),
    updateFace: (data: { faceData: string }) => request('/auth/profile/face', { method: 'POST', body: JSON.stringify(data) }),
  },
  elections: {
    getAll: () => request('/elections'),
    getDetails: (id: string) => request(`/elections/${id}`),
    create: (data: any) => request('/elections', { method: 'POST', body: JSON.stringify(data) }),
    updateStatus: (id: string, status: string) => request(`/elections/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    getResults: () => request('/elections/getResults'),
  },
  candidates: {
    getByElection: (electionId: string) => request(`/candidates/election/${electionId}`),
    create: (data: any) => request('/candidates', { method: 'POST', body: JSON.stringify(data) }),
  },
  votes: {
    cast: (data: any) => request('/votes', { method: 'POST', body: JSON.stringify(data) }),
    castBatch: (data: any) => request('/votes/batch', { method: 'POST', body: JSON.stringify(data) }),
    checkVoted: (electionId: string) => request(`/votes/check/${electionId}`),
    getResults: (electionId: string) => request(`/votes/results/${electionId}`),
    getStats: () => request('/votes/stats'),
  },
};
