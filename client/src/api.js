import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const toCampaign = (c) => ({
  ...c,
  goalAmount: Number(c.goalAmount),
  currentAmount: Number(c.currentAmount)
});

const toPayload = (c) => ({
  title: c.title,
  description: c.description,
  category: c.category,
  creator: c.creator,
  goalAmount: Number(c.goalAmount),
  currentAmount: Number(c.currentAmount),
  deadline: c.deadline
});

export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function fetchCampaigns({ search, category }, signal) {
  const params = {};
  if (search) params.search = search;
  if (category !== 'all') params.category = category;
  const { data } = await api.get('/api/campaigns', { params, signal });
  return data.data.map(toCampaign);
}

export async function createCampaign(campaign) {
  const { data } = await api.post('/api/campaigns', toPayload(campaign));
  return toCampaign(data);
}

export async function updateCampaign(id, campaign) {
  const { data } = await api.put(`/api/campaigns/${id}`, toPayload(campaign));
  return toCampaign(data);
}

export async function deleteCampaign(id) {
  await api.delete(`/api/campaigns/${id}`);
}

export const isCanceled = (err) => axios.isCancel(err);

export function errorMessage(err) {
  if (err.response) {
    return err.response.data?.error || `Ошибка сервера (${err.response.status})`;
  }
  if (err.request) return 'Сервер недоступен. Проверьте, что он запущен';
  return err.message;
}
