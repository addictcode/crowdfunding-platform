import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { errorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', repeat: '' });
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.password !== form.repeat) {
      setError('Пароли не совпадают');
      return;
    }
    setIsSending(true);
    setError('');
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setIsSending(false);
    }
  }

  return (
    <form className="card auth-card" onSubmit={handleSubmit}>
      <h1>Регистрация</h1>
      <p className="muted">Аккаунт нужен, чтобы поддерживать проекты и запускать собственные сборы.</p>
      <label>Имя<input value={form.name} onChange={set('name')} maxLength={60} required /></label>
      <label>Email<input type="email" value={form.email} onChange={set('email')} autoComplete="username" required /></label>
      <label>Пароль<input type="password" value={form.password} onChange={set('password')} minLength={8} autoComplete="new-password" required /></label>
      <label>Повторите пароль<input type="password" value={form.repeat} onChange={set('repeat')} autoComplete="new-password" required /></label>
      {error && <p className="error">{error}</p>}
      <button className="primary large" disabled={isSending}>{isSending ? 'Создаём аккаунт...' : 'Зарегистрироваться'}</button>
      <p className="muted small">Уже есть аккаунт? <Link to="/login">Войдите</Link></p>
    </form>
  );
}
