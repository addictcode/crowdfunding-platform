import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <div className="shell">
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">В</span>
            <span>
              <b>Вместе</b>
              <small>краудфандинг с наградами</small>
            </span>
          </Link>
          <nav className="nav">
            <NavLink to="/" end>Проекты</NavLink>
            {user && <NavLink to="/campaigns/new">Создать проект</NavLink>}
            {user && <NavLink to="/profile">Кабинет</NavLink>}
          </nav>
          <div className="account">
            {user ? (
              <>
                <span className="account-name">
                  {user.name}
                  {user.role === 'admin' && <em>админ</em>}
                </span>
                <button className="ghost" onClick={handleLogout}>Выйти</button>
              </>
            ) : (
              <>
                <Link to="/login" className="button ghost">Войти</Link>
                <Link to="/register" className="button primary">Регистрация</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
      <footer className="footer">
        Курсовая работа по дисциплине «Интернет-технологии и веб-программирование», БГУИР, 2026
      </footer>
    </div>
  );
}
