import { useEffect, useMemo, useState } from 'react';
import { useCampaigns } from './hooks/useCampaigns';
import { useChat } from './hooks/useChat';
import CampaignChat from './components/CampaignChat';
import CampaignForm from './components/CampaignForm';
import CampaignItem from './components/CampaignItem';
import Filters from './components/Filters';
import LoginForm from './components/LoginForm';
import Notice from './components/Notice';
import Stats from './components/Stats';

const progress = (c) => c.currentAmount / c.goalAmount;

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(readUser);
  const [editing, setEditing] = useState(null);
  const [chatCampaign, setChatCampaign] = useState(null);
  const [filters, setFilters] = useState({ search: '', category: 'all', status: 'all', sort: 'newest' });

  const {
    campaigns, isLoading, error, notice, hasData, reload, add, update, remove, clearNotice
  } = useCampaigns({ search: filters.search, category: filters.category });

  const chat = useChat(user, chatCampaign?.id);
  const isSyncing = campaigns.some((c) => c.pending);

  useEffect(() => {
    document.title = hasData ? `Проекты (${campaigns.length}) · Краудфандинг` : 'Загрузка...';
  }, [campaigns.length, hasData]);

  function handleSave(data) {
    if (editing) {
      update(editing.id, data);
      setEditing(null);
    } else {
      add(data);
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setEditing(null);
    setChatCampaign(null);
  }

  const visible = useMemo(() => {
    const result = campaigns.filter((c) =>
      filters.status === 'all' ||
      (filters.status === 'funded') === (c.currentAmount >= c.goalAmount)
    );
    const sorters = {
      newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
      progress: (a, b) => progress(b) - progress(a),
      goal: (a, b) => b.goalAmount - a.goalAmount,
      title: (a, b) => a.title.localeCompare(b.title, 'ru')
    };
    return [...result].sort(sorters[filters.sort]);
  }, [campaigns, filters.status, filters.sort]);

  if (!hasData && isLoading) {
    return (
      <main className="page">
        <div className="loading"><div className="spinner" />Загружаем проекты с сервера...</div>
      </main>
    );
  }

  if (!hasData && error) {
    return (
      <main className="page">
        <div className="card failure">
          <h2>Не удалось загрузить проекты</h2>
          <p>{error}</p>
          <button className="primary" onClick={reload}>Повторить</button>
        </div>
      </main>
    );
  }

  return (
    <main className={`page${user && chatCampaign ? ' with-chat' : ''}`}>
      <header className="top">
        <div>
          <h1>Краудфандинговая платформа</h1>
          <p className="sub">Проекты, на которые идёт сбор средств</p>
        </div>
        <div className="status-area">
          {isSyncing && <span className="saved sync">Сохранение на сервере...</span>}
          {isLoading && <span className="saved sync">Обновление...</span>}
          {user && chat.status === 'connected' && <span className="online">В сети: {chat.online}</span>}
          {user && (
            <span className="user">
              {user.email} · {user.role === 'admin' ? 'администратор' : 'пользователь'}
              <button onClick={handleLogout}>Выйти</button>
            </span>
          )}
        </div>
      </header>

      <Notice text={notice} onClose={clearNotice} />
      {!notice && <Notice text={chat.presence} onClose={chat.clearPresence} kind="info" />}

      {error && (
        <div className="card failure inline">
          <span>{error}</span>
          <button onClick={reload}>Повторить</button>
        </div>
      )}

      <Stats campaigns={campaigns} />

      {user
        ? (
          <CampaignForm
            key={editing ? editing.id : 'new'}
            editing={editing}
            onSave={handleSave}
            onCancel={() => setEditing(null)}
          />
        )
        : <LoginForm onLogin={setUser} />}

      <Filters filters={filters} onChange={setFilters} />

      <p className="count">Найдено {visible.length}</p>
      {visible.length === 0
        ? <p className="empty">Ничего не найдено. Измените условия поиска.</p>
        : (
          <ul className="list">
            {visible.map((c) => (
              <CampaignItem
                key={c.id}
                campaign={c}
                canEdit={Boolean(user)}
                canDelete={user?.role === 'admin'}
                onEdit={setEditing}
                onDelete={remove}
                onChat={user ? setChatCampaign : null}
              />
            ))}
          </ul>
        )}

      {user && chatCampaign && (
        <CampaignChat
          key={chatCampaign.id}
          campaign={chatCampaign}
          user={user}
          chat={chat}
          onClose={() => setChatCampaign(null)}
        />
      )}
    </main>
  );
}
