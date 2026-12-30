import { lazy } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import { FullPageError, FullPageLoader } from './components/FullPageState.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Careers from './pages/Careers.jsx';
import Chat from './pages/Chat.jsx';
import Home from './pages/Home.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import Profile from './pages/Profile.jsx';
import Register from './pages/Register.jsx';
import Roadmap from './pages/Roadmap.jsx';

// The chart library is large, so it is downloaded only when this page opens.
const Insights = lazy(() => import('./pages/Insights.jsx'));

/** Waits for the login check. The landing page does not need it, so it shows at once. */
function SessionGate() {
  const { status, error, retry } = useAuth();
  if (status === 'loading') return <FullPageLoader />;
  if (status === 'error') return <FullPageError message={error.message} onRetry={retry} />;
  return <Outlet />;
}

function RequireUser() {
  const { user } = useAuth();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

function GuestOnly() {
  const { user } = useAuth();
  const location = useLocation();
  return user ? <Navigate to={location.state?.from ?? '/home'} replace /> : <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<SessionGate />}>
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route element={<RequireUser />}>
          <Route element={<AppShell />}>
            <Route path="/home" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/chat" element={<Chat />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
