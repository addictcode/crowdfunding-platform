import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <div className="card auth-card">
      <h1>Страница не найдена</h1>
      <p className="muted">Возможно, проект был удалён или ссылка указана с ошибкой.</p>
      <Link to="/" className="button primary">К проектам</Link>
    </div>
  );
}
