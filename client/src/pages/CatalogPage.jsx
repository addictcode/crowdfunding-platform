import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { errorMessage, fetchCampaigns, isCanceled } from '../api';
import CampaignCard from '../components/CampaignCard';
import { money, percentOf } from '../components/ProgressBar';
import { CATEGORIES } from '../data/categories';
import { useAuth } from '../context/AuthContext';

const SEARCH_DELAY = 400;
const SORTS = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  progress: (a, b) => percentOf(b) - percentOf(a),
  backers: (a, b) => b.backersCount - a.backersCount,
  deadline: (a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999')
};

export default function CatalogPage() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [reloadKey, setReloadKey] = useState(0);
  const firstLoad = useRef(true);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError('');
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (category !== 'all') params.category = category;
        if (status !== 'all') params.status = status;
        setCampaigns(await fetchCampaigns(params, controller.signal));
        firstLoad.current = false;
      } catch (err) {
        if (!isCanceled(err)) setError(errorMessage(err));
      }
      setIsLoading(false);
    }, firstLoad.current ? 0 : SEARCH_DELAY);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, status, reloadKey]);

  const visible = useMemo(() => [...campaigns].sort(SORTS[sort]), [campaigns, sort]);
  const totals = useMemo(() => ({
    raised: campaigns.reduce((s, c) => s + c.currentAmount, 0),
    backers: campaigns.reduce((s, c) => s + c.backersCount, 0),
    funded: campaigns.filter((c) => c.currentAmount >= c.goalAmount).length
  }), [campaigns]);

  return (
    <>
      <section className="hero">
        <div>
          <h1>Поддержите идеи, которые вам близки</h1>
          <p>Авторы собирают средства на игры, технику, кино и музыку, а спонсоры получают награды за поддержку.</p>
        </div>
        <Link to={user ? '/campaigns/new' : '/register'} className="button primary large">
          {user ? 'Запустить свой проект' : 'Присоединиться'}
        </Link>
      </section>

      <section className="stats">
        <div><b>{campaigns.length}</b><span>проектов</span></div>
        <div><b>{money(totals.raised)}</b><span>собрано</span></div>
        <div><b>{totals.backers}</b><span>поддержек</span></div>
        <div><b>{totals.funded}</b><span>достигли цели</span></div>
      </section>

      <section className="card filters">
        <input type="search" placeholder="Поиск по названию" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Поиск" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Категория">
          <option value="all">Все категории</option>
          {Object.entries(CATEGORIES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Статус">
          <option value="all">Любой статус</option>
          <option value="active">Идёт сбор</option>
          <option value="funded">Цель достигнута</option>
          <option value="closed">Сбор закрыт</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Сортировка">
          <option value="newest">Сначала новые</option>
          <option value="progress">По проценту сбора</option>
          <option value="backers">По числу спонсоров</option>
          <option value="deadline">Скоро завершатся</option>
        </select>
      </section>

      {error && (
        <div className="alert error-box">
          <span>{error}</span>
          <button onClick={() => setReloadKey((k) => k + 1)}>Повторить</button>
        </div>
      )}

      {isLoading && campaigns.length === 0 ? (
        <div className="loading"><div className="spinner" />Загружаем проекты...</div>
      ) : visible.length === 0 && !error ? (
        <p className="empty">Ничего не найдено. Измените условия поиска.</p>
      ) : (
        <ul className={`grid${isLoading ? ' dim' : ''}`}>
          {visible.map((c) => <CampaignCard key={c.id} campaign={c} />)}
        </ul>
      )}
    </>
  );
}
