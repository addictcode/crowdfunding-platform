import { useState } from 'react';
import { errorMessage, login } from '../api';

export default function LoginForm({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSending(true);
    setError('');
    try {
      const { token, user } = await login(email, password);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      onLogin(user);
    } catch (err) {
      setError(errorMessage(err));
    }
    setIsSending(false);
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Вход</h2>
      <p className="sub">Просматривать проекты может любой, добавлять и изменять только после входа.</p>
      <div className="row two">
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
        </label>
        <label>
          Пароль
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                 autoComplete="current-password" />
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button type="submit" className="primary" disabled={isSending}>
          {isSending ? 'Вход...' : 'Войти'}
        </button>
      </div>
    </form>
  );
}
