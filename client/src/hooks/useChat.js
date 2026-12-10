import { useEffect, useRef, useState } from 'react';
import { socket } from '../socket';

const TYPING_DELAY = 1500;
const ACK_TIMEOUT = 5000;

const system = (text) => ({ kind: 'system', id: `${Date.now()}-${Math.random()}`, text });
const toMessage = (m) => ({ kind: 'message', id: m._id, author: m.author, text: m.text, createdAt: m.createdAt });

export function useChat(user, campaignId) {
  const [status, setStatus] = useState('offline');
  const [online, setOnline] = useState(0);
  const [presence, setPresence] = useState('');
  const [error, setError] = useState('');
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [typing, setTyping] = useState([]);
  const typingTimer = useRef(null);

  useEffect(() => {
    if (!user) return;

    const onConnect = () => {
      setStatus('connected');
      setError('');
    };
    const onDisconnect = (reason) => {
      setStatus(reason === 'io client disconnect' ? 'offline' : 'reconnecting');
    };
    const onConnectError = (err) => {
      setStatus('error');
      setError(err.message);
    };
    const onReconnectAttempt = () => setStatus('reconnecting');
    const onUserConnected = ({ name }) => setPresence(`${name} подключился`);
    const onUserDisconnected = ({ name }) => setPresence(`${name} отключился`);

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.io.on('reconnect_attempt', onReconnectAttempt);
    socket.on('online', setOnline);
    socket.on('user connected', onUserConnected);
    socket.on('user disconnected', onUserDisconnected);
    socket.connect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.io.off('reconnect_attempt', onReconnectAttempt);
      socket.off('online', setOnline);
      socket.off('user connected', onUserConnected);
      socket.off('user disconnected', onUserDisconnected);
      socket.disconnect();
      setStatus('offline');
    };
  }, [user]);

  useEffect(() => {
    if (!campaignId || status !== 'connected') return;

    const add = (item) => setItems((prev) => [...prev, item]);
    const onMessage = (m) => add(toMessage(m));
    const onJoined = ({ name }) => add(system(`${name} присоединился к обсуждению`));
    const onLeft = ({ name }) => {
      add(system(`${name} вышел из обсуждения`));
      setTyping((prev) => prev.filter((n) => n !== name));
    };
    const onTyping = ({ name, isTyping }) => {
      setTyping((prev) => (isTyping ? [...new Set([...prev, name])] : prev.filter((n) => n !== name)));
    };
    const onPrivate = (m) => add({ kind: 'private', id: `${Date.now()}`, from: m.from, fromId: m.fromId, text: m.text });

    socket.on('chat message', onMessage);
    socket.on('user joined', onJoined);
    socket.on('user left', onLeft);
    socket.on('room users', setUsers);
    socket.on('typing', onTyping);
    socket.on('private message', onPrivate);

    setItems([]);
    socket.emit('join', campaignId, (res) => {
      if (res.error) return setError(res.error);
      setItems(res.history.map(toMessage));
    });

    return () => {
      socket.off('chat message', onMessage);
      socket.off('user joined', onJoined);
      socket.off('user left', onLeft);
      socket.off('room users', setUsers);
      socket.off('typing', onTyping);
      socket.off('private message', onPrivate);
      socket.emit('leave');
      setUsers([]);
      setTyping([]);
    };
  }, [campaignId, status]);

  function emitWithAck(event, payload) {
    return new Promise((resolve, reject) => {
      socket.timeout(ACK_TIMEOUT).emit(event, payload, (err, res) => {
        if (err) return reject(new Error('Сервер не подтвердил получение'));
        if (res.error) return reject(new Error(res.error));
        resolve(res);
      });
    });
  }

  function stopTyping() {
    clearTimeout(typingTimer.current);
    if (typingTimer.current) socket.emit('typing', false);
    typingTimer.current = null;
  }

  function notifyTyping() {
    if (!typingTimer.current) socket.emit('typing', true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(stopTyping, TYPING_DELAY);
  }

  async function send(text) {
    stopTyping();
    await emitWithAck('chat message', text);
  }

  async function sendPrivate(to, text) {
    stopTyping();
    await emitWithAck('private message', { to: to.socketId, text });
    setItems((prev) => [...prev, { kind: 'private', id: `${Date.now()}`, to: to.name, text, own: true }]);
  }

  return {
    status, online, presence, error, items, users, typing, mySocketId: socket.id,
    send, sendPrivate, notifyTyping, clearPresence: () => setPresence(''), clearError: () => setError('')
  };
}
