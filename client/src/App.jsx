import { Navigate, Route, Routes, useLocation } from 'react-router';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import CatalogPage from './pages/CatalogPage';
import CampaignPage from './pages/CampaignPage';
import CampaignFormPage from './pages/CampaignFormPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<CatalogPage />} />
        <Route path="campaigns/:id" element={<CampaignPage />} />
        <Route path="campaigns/new" element={<RequireAuth><CampaignFormPage /></RequireAuth>} />
        <Route path="campaigns/:id/edit" element={<RequireAuth><CampaignFormPage /></RequireAuth>} />
        <Route path="profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
