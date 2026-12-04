import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import RequireAuth, { HomeRoute, PublicOnly } from './components/RequireAuth';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import LandingPage from './pages/LandingPage';
import NotFoundPage from './pages/NotFoundPage';
import OwnerDashboardPage from './pages/OwnerDashboardPage';
import RestaurantDetailPage from './pages/RestaurantDetailPage';
import RestaurantFormPage from './pages/RestaurantFormPage';
import RestaurantListPage from './pages/RestaurantListPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomeRoute fallback={<LandingPage />} />} />
        <Route path="login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route path="register" element={<PublicOnly><RegisterPage /></PublicOnly>} />
        <Route path="restaurants" element={<RequireAuth roles={['reviewer']}><RestaurantListPage /></RequireAuth>} />
        <Route path="restaurants/:id" element={<RequireAuth><RestaurantDetailPage /></RequireAuth>} />
        <Route path="owner" element={<RequireAuth roles={['owner']}><OwnerDashboardPage /></RequireAuth>} />
        <Route path="owner/new" element={<RequireAuth roles={['owner']}><RestaurantFormPage key="new" /></RequireAuth>} />
        <Route path="owner/restaurants/:id/edit" element={<RequireAuth roles={['owner']}><RestaurantFormPage /></RequireAuth>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
