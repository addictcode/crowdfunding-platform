import { useEffect, useRef, useState } from 'react';

const STATUS = {
  connected: 'на связи',
  reconnecting: 'переподключение...',
  offline: 'не подключено',
  error: 'ошибка подключения'
};

const time = (date) => new Date(date).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

export default function CampaignChat({ campaign, user, chat, onClose, inline = false }) {
  const [text, setText] = useState('');
  const [privateTo, setPrivateTo] = useState(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const feedRef = useRef(null);

  useEffect(() => {
    feedRef.current?.scrollTo(0, feedRef.current.scrollHeight);
  }, [chat.items]);

  useEffect(() => {
    if (privateTo && !chat.users.some((u) => u.socketId === privateTo.socketId)) setPrivateTo(null);
  }, [chat.users, privateTo]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setSendError('');
    try {
      if (privateTo) await chat.sendPrivate(privateTo, text.trim());
      else await chat.send(text.trim());
      setText('');
    } catch (err) {
      setSendError(err.message);
    }
    setSending(false);
  }

  function handleChange(e) {
    setText(e.target.value);
    chat.notifyTyping();
  }

  const others = chat.users.filter((u) => u.socketId !== chat.mySocketId);
  const isOnline = chat.status === 'connected';

  return (
    <aside className={`chat card${inline ? ' inline' : ''}`}>
      <div className="chat-head">
        <div>
          <h2>{inline ? 'Обсуждение' : 'Обсуждение проекта'}</h2>
          <p className="sub">{inline ? 'Вопросы автору и спонсорам в реальном времени' : campaign.title}</p>
        </div>
        {onClose && <button onClick={onClose} aria-label="Закрыть обсуждение">×</button>}
      </div>

      <div className="chat-meta">
        <span className={`dot ${chat.status}`} />
        {STATUS[chat.status]}
        <span className="chat-users">
          Здесь: {chat.users.length === 0 ? 'никого' : chat.users.map((u) => (
            u.socketId === chat.mySocketId
              ? <b key={u.socketId}>{u.name} (вы)</b>
              : (
                <button key={u.socketId} className="link" onClick={() => setPrivateTo(u)}
                        title="Написать лично">{u.name}</button>
              )
          ))}
        </span>
      </div>

      {chat.error && <p className="error">{chat.error}</p>}

      <ul className="feed" ref={feedRef}>
        {chat.items.length === 0 && <li className="system">Сообщений пока нет. Начните обсуждение.</li>}
        {chat.items.map((item) => {
          if (item.kind === 'system') return <li key={item.id} className="system">{item.text}</li>;
          if (item.kind === 'private') {
            return (
              <li key={item.id} className={`msg private${item.own ? ' own' : ''}`}>
                <span className="who">{item.own ? `Лично для ${item.to}` : `Лично от ${item.from}`}</span>
                {item.text}
              </li>
            );
          }
          const own = item.author.id === user.id;
          return (
            <li key={item.id} className={`msg${own ? ' own' : ''}`}>
              <span className="who">{own ? 'Вы' : item.author.name} · {time(item.createdAt)}</span>
              {item.text}
            </li>
          );
        })}
      </ul>

      <p className="typing">
        {chat.typing.length > 0 && `${chat.typing.join(', ')} ${chat.typing.length > 1 ? 'печатают' : 'печатает'}...`}
      </p>

      <form className="chat-form" onSubmit={handleSubmit}>
        {privateTo && (
          <span className="tag private-to">
            Лично для {privateTo.name}
            <button type="button" onClick={() => setPrivateTo(null)} aria-label="Отменить личное сообщение">×</button>
          </span>
        )}
        <div className="chat-input">
          <input value={text} onChange={handleChange} maxLength={500} disabled={!isOnline}
                 placeholder={isOnline ? 'Сообщение' : 'Нет соединения с сервером'} />
          <button className="primary" disabled={!isOnline || sending || !text.trim()}>Отправить</button>
        </div>
        {sendError && <p className="error">{sendError}</p>}
        {others.length > 0 && !privateTo && <p className="hint">Нажмите на имя, чтобы написать лично</p>}
      </form>
    </aside>
  );
}
