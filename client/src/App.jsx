import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import MatchesPage from './pages/MatchesPage.jsx';
import RequestsPage from './pages/RequestsPage.jsx';
import RateExchangePage from './pages/RateExchangePage.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';

// Home Page
function HomePage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div style={{
        background: 'white',
        padding: '3rem',
        borderRadius: '12px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        textAlign: 'center',
        maxWidth: '600px'
      }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎯 SkillSwap</h1>
        <p style={{ fontSize: '1.2rem', color: '#6b7280', marginBottom: '2rem' }}>
          Exchange skills without money
        </p>
        <p style={{ marginBottom: '2rem', lineHeight: '1.6' }}>
          Connect with others to teach what you know and learn what you want!
          Build your skills through mutual exchange.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/login" style={{
            padding: '0.75rem 2rem',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: '600'
          }}>
            Login
          </Link>
          <Link to="/register" style={{
            padding: '0.75rem 2rem',
            background: 'white',
            color: '#667eea',
            border: '2px solid #667eea',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: '600'
          }}>
            Register
          </Link>
        </div>
        <div style={{
          marginTop: '3rem',
          padding: '1.5rem',
          background: '#f3f4f6',
          borderRadius: '8px'
        }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>✅ Features</h3>
          <ul style={{
            listStyle: 'none',
            padding: 0,
            display: 'grid',
            gap: '0.5rem',
            textAlign: 'left'
          }}>
            <li>✅ User Authentication (Phase 2 Complete!)</li>
            <li>✅ Profile Management (Phase 3 Complete!)</li>
            <li>✅ Smart Skill Matching (Phase 4 Complete!)</li>
            <li>✅ Exchange Requests (Phase 5 Complete!)</li>
            <li>✅ Ratings & Feedback (Phase 6 Complete!)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// 404 Page
function NotFoundPage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: '1rem'
    }}>
      <h1 style={{ fontSize: '4rem', margin: 0 }}>404</h1>
      <p style={{ fontSize: '1.2rem', color: '#6b7280' }}>Page Not Found</p>
      <Link to="/" style={{
        padding: '0.75rem 2rem',
        background: '#667eea',
        color: 'white',
        borderRadius: '8px',
        textDecoration: 'none',
        fontWeight: '600'
      }}>
        Go Home
      </Link>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/matches" element={<MatchesPage />} />
            <Route path="/requests" element={<RequestsPage />} />
            <Route path="/rate/:requestId" element={<RateExchangePage />} />
          </Route>

          {/* 404 route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
