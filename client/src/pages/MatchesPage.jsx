import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';
import useMatchStore from '../store/matchStore.js';
import MatchCard from '../components/matching/MatchCard.jsx';
import SendRequestModal from '../components/requests/SendRequestModal.jsx';
import './MatchesPage.css';

function MatchesPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { matches, filters, isLoading, error, fetchMatches, setFilters, clearFilters } = useMatchStore();

  const [showFilters, setShowFilters] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    city: '',
    country: ''
  });
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleApplyFilters = async () => {
    await setFilters(localFilters, true);
    setShowFilters(false);
  };

  const handleClearFilters = async () => {
    setLocalFilters({ city: '', country: '' });
    await clearFilters(true);
  };

  const handleSendRequest = (match) => {
    setSelectedMatch(match);
    setShowRequestModal(true);
  };

  const handleRequestSuccess = () => {
    setShowRequestModal(false);
    setSelectedMatch(null);
    // Optionally refresh matches or show success message
    alert('Request sent successfully!');
  };

  const hasSkills = user?.skillsToTeach?.length > 0 && user?.skillsToLearn?.length > 0;

  return (
    <div className="matches-page">
      {/* Navigation */}
      <nav className="matches-nav">
        <div className="nav-brand">
          <h2 onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
            🎯 SkillSwap
          </h2>
        </div>
        <div className="nav-links">
          <button onClick={() => navigate('/dashboard')} className="nav-link">
            Dashboard
          </button>
          <button onClick={() => navigate('/profile')} className="nav-link">
            Profile
          </button>
          <button onClick={() => navigate('/requests')} className="nav-link">
            Requests
          </button>
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </nav>

      <div className="matches-container">
        {/* Header */}
        <div className="matches-header">
          <div>
            <h1>🤝 Find Your Skill Swap Partners</h1>
            <p className="subtitle">
              These users teach what you want to learn AND want to learn what you teach!
            </p>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-filter"
          >
            🔍 {showFilters ? 'Hide' : 'Show'} Filters
          </button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="filters-panel">
            <div className="filter-group">
              <label>City</label>
              <input
                type="text"
                value={localFilters.city}
                onChange={(e) => setLocalFilters({ ...localFilters, city: e.target.value })}
                placeholder="e.g., New York"
              />
            </div>
            <div className="filter-group">
              <label>Country</label>
              <input
                type="text"
                value={localFilters.country}
                onChange={(e) => setLocalFilters({ ...localFilters, country: e.target.value })}
                placeholder="e.g., USA"
              />
            </div>
            <div className="filter-actions">
              <button onClick={handleApplyFilters} className="btn-apply">
                Apply Filters
              </button>
              <button onClick={handleClearFilters} className="btn-clear">
                Clear All
              </button>
            </div>
          </div>
        )}

        {/* No Skills Warning */}
        {!hasSkills && (
          <div className="warning-box">
            <h3>⚠️ Add Skills to Find Matches</h3>
            <p>
              To find skill swap partners, you need to add:
            </p>
            <ul>
              <li>At least one skill you can teach</li>
              <li>At least one skill you want to learn</li>
            </ul>
            <button
              onClick={() => navigate('/profile')}
              className="btn-add-skills"
            >
              Go to Profile & Add Skills
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Finding your perfect matches...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="error-box">
            <p>{error}</p>
            <button onClick={() => fetchMatches()} className="btn-retry">
              Try Again
            </button>
          </div>
        )}

        {/* Matches Grid */}
        {!isLoading && !error && hasSkills && (
          <>
            {matches.length > 0 ? (
              <>
                <div className="matches-count">
                  Found <strong>{matches.length}</strong> potential skill swap partner{matches.length !== 1 ? 's' : ''}!
                </div>
                <div className="matches-grid">
                  {matches.map((match) => (
                    <MatchCard
                      key={match.user._id}
                      match={match}
                      onSendRequest={handleSendRequest}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>No Matches Found</h3>
                <p>
                  We couldn't find any users with complementary skills right now.
                </p>
                <div className="suggestions">
                  <h4>Try:</h4>
                  <ul>
                    <li>Adding more skills to your profile</li>
                    <li>Clearing your location filters</li>
                    <li>Checking back later as more users join</li>
                  </ul>
                </div>
                <button
                  onClick={() => navigate('/profile')}
                  className="btn-add-more-skills"
                >
                  Add More Skills
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Send Request Modal */}
      {showRequestModal && selectedMatch && (
        <SendRequestModal
          match={selectedMatch}
          onClose={() => {
            setShowRequestModal(false);
            setSelectedMatch(null);
          }}
          onSuccess={handleRequestSuccess}
        />
      )}
    </div>
  );
}

export default MatchesPage;
