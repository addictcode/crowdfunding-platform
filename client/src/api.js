import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/',
  timeout: 10000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('token')) {
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

export const toNumber = (c) => ({
  ...c,
  goalAmount: Number(c.goalAmount),
  currentAmount: Number(c.currentAmount),
  backersCount: Number(c.backersCount || 0)
});

export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function register(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data;
}

export async function fetchCampaigns(params, signal) {
  const { data } = await api.get('/api/campaigns', { params, signal });
  return data.data.map(toNumber);
}

export async function fetchCampaign(id) {
  const { data } = await api.get(`/api/campaigns/${id}`);
  return toNumber(data);
}

export async function saveCampaign(id, payload) {
  const { data } = id
    ? await api.put(`/api/campaigns/${id}`, payload)
    : await api.post('/api/campaigns', payload);
  return toNumber(data);
}

export async function deleteCampaign(id) {
  await api.delete(`/api/campaigns/${id}`);
}

export async function saveReward(campaignId, reward) {
  const { data } = reward.id
    ? await api.put(`/api/rewards/${reward.id}`, reward)
    : await api.post(`/api/campaigns/${campaignId}/rewards`, reward);
  return data;
}

export async function deleteReward(id) {
  await api.delete(`/api/rewards/${id}`);
}

export async function fetchPledges(all = false) {
  const { data } = await api.get('/api/pledges', { params: all ? { all: true } : {} });
  return data.data;
}

export async function fetchCampaignPledges(campaignId) {
  const { data } = await api.get(`/api/campaigns/${campaignId}/pledges`);
  return data.data;
}

export async function createPledge(campaignId, payload) {
  const { data } = await api.post(`/api/campaigns/${campaignId}/pledges`, payload);
  return data;
}

export async function updatePledge(id, payload) {
  const { data } = await api.put(`/api/pledges/${id}`, payload);
  return data;
}

export async function deletePledge(id) {
  await api.delete(`/api/pledges/${id}`);
}

export const isCanceled = (err) => axios.isCancel(err);

export function errorMessage(err) {
  if (err.response) {
    const { error, details } = err.response.data || {};
    if (details?.length) return `${error}: ${details.join('; ')}`;
    return error || `Ошибка сервера (${err.response.status})`;
  }
  if (err.request) return 'Сервер недоступен. Проверьте, что он запущен';
  return err.message;
}
