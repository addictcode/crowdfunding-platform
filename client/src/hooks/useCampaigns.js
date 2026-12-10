import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createCampaign, deleteCampaign, errorMessage, fetchCampaigns, isCanceled, updateCampaign
} from '../api';

const SEARCH_DELAY = 400;

export function useCampaigns({ search, category }) {
  const [campaigns, setCampaigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [hasData, setHasData] = useState(false);
  const loadedOnce = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const delay = loadedOnce.current ? SEARCH_DELAY : 0;

    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await fetchCampaigns({ search: search.trim(), category }, controller.signal);
        setCampaigns(data);
        setHasData(true);
        loadedOnce.current = true;
      } catch (err) {
        if (isCanceled(err)) return;
        setError(errorMessage(err));
      }
      setIsLoading(false);
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);
  const clearNotice = useCallback(() => setNotice(''), []);

  async function add(data) {
    const tempId = Date.now();
    const temp = { ...data, id: tempId, createdAt: new Date().toISOString(), pending: true };
    setCampaigns((prev) => [temp, ...prev]);

    try {
      const saved = await createCampaign(data);
      setCampaigns((prev) => prev.map((c) => (c.id === tempId ? saved : c)));
    } catch (err) {
      setCampaigns((prev) => prev.filter((c) => c.id !== tempId));
      setNotice(`Проект не добавлен: ${errorMessage(err)}`);
    }
  }

  async function update(id, data) {
    const original = campaigns.find((c) => c.id === id);
    const changed = { ...original, ...data };
    setCampaigns((prev) => prev.map((c) => (c.id === id ? { ...changed, pending: true } : c)));

    try {
      const saved = await updateCampaign(id, changed);
      setCampaigns((prev) => prev.map((c) => (c.id === id ? saved : c)));
    } catch (err) {
      setCampaigns((prev) => prev.map((c) => (c.id === id ? original : c)));
      setNotice(`Изменения отменены: ${errorMessage(err)}`);
    }
  }

  async function remove(id) {
    const index = campaigns.findIndex((c) => c.id === id);
    const removed = campaigns[index];
    setCampaigns((prev) => prev.filter((c) => c.id !== id));

    try {
      await deleteCampaign(id);
    } catch (err) {
      setCampaigns((prev) => {
        const next = [...prev];
        next.splice(index, 0, removed);
        return next;
      });
      setNotice(`Проект не удалён: ${errorMessage(err)}`);
    }
  }

  return { campaigns, isLoading, error, notice, hasData, reload, add, update, remove, clearNotice };
}
