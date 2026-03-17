import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';
import useRequestStore from '../store/requestStore.js';
import './DashboardPage.css';

function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { receivedRequests, fetchReceivedRequests } = useRequestStore();

  useEffect(() => {
    if (user) {
      fetchReceivedRequests('pending');
    }
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const pendingCount = receivedRequests.filter(r => r.status === 'pending').length;

  return (
    <div className="dashboard">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <h2>🎯 SkillSwap</h2>
        </div>
        <div className="nav-user">
          <span>Welcome, {user?.firstName}!</span>
          <button onClick={() => navigate('/profile')} className="btn-profile">
            My Profile
          </button>
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="welcome-card">
          <h1>Welcome to Your Dashboard!</h1>
          <p>Hello {user?.fullName || `${user?.firstName} ${user?.lastName}`}</p>
          <p className="email">Email: {user?.email}</p>

          <div className="info-grid">
            <div className="info-card" onClick={() => navigate('/profile')} style={{ cursor: 'pointer' }}>
              <h3>🎓 Skills to Teach</h3>
              <p className="count">{user?.skillsToTeach?.length || 0}</p>
              <p className="subtitle">Click to manage</p>
            </div>

            <div className="info-card" onClick={() => navigate('/profile')} style={{ cursor: 'pointer' }}>
              <h3>📚 Skills to Learn</h3>
              <p className="count">{user?.skillsToLearn?.length || 0}</p>
              <p className="subtitle">Click to manage</p>
            </div>

            <div className="info-card" onClick={() => navigate('/matches')} style={{ cursor: 'pointer' }}>
              <h3>🤝 Find Matches</h3>
              <p className="count">New!</p>
              <p className="subtitle">Click to explore</p>
            </div>

            <div className="info-card" onClick={() => navigate('/requests')} style={{ cursor: 'pointer', position: 'relative' }}>
              <h3>📨 Requests</h3>
              <p className="count">{pendingCount}</p>
              <p className="subtitle">Pending responses</p>
              {pendingCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  borderRadius: '50%',
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {pendingCount}
                </span>
              )}
            </div>

            <div className="info-card">
              <h3>⭐ Rating</h3>
              <p className="count">{user?.averageRating?.toFixed(1) || '0.0'}</p>
              <p className="subtitle">{user?.totalRatings || 0} reviews</p>
            </div>
          </div>

          <div className="quick-actions">
            <h3>Quick Actions</h3>
            <div className="action-buttons">
              <button onClick={() => navigate('/profile')} className="action-btn">
                📝 Edit Profile
              </button>
              <button onClick={() => navigate('/matches')} className="action-btn primary">
                🔍 Find Skill Swap Partners
              </button>
              <button onClick={() => navigate('/requests')} className="action-btn">
                📨 Manage Requests {pendingCount > 0 && `(${pendingCount})`}
              </button>
            </div>
          </div>

          <div className="phase-status">
            <h3>Development Progress</h3>
            <ul>
              <li className="completed">✅ Phase 1: Foundation</li>
              <li className="completed">✅ Phase 2: Authentication</li>
              <li className="completed">✅ Phase 3: Profiles & Skills</li>
              <li className="completed">✅ Phase 4: Matching Algorithm</li>
              <li className="completed">✅ Phase 5: Exchange Requests</li>
              <li className="completed">✅ Phase 6: Ratings & Feedback</li>
              <li className="in-progress">🔄 Phase 7: UI/UX Polish</li>
              <li className="pending">⏳ Phase 8: Testing & Security</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
