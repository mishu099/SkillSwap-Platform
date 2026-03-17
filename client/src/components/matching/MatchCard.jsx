import './MatchCard.css';

function MatchCard({ match, onSendRequest }) {
  const { user, matchScore, theyTeach, theyWantToLearn } = match;

  return (
    <div className="match-card">
      <div className="match-header">
        <div className="match-avatar">
          {user.firstName?.[0]}{user.lastName?.[0]}
        </div>
        <div className="match-info">
          <h3>{user.fullName || `${user.firstName} ${user.lastName}`}</h3>
          {user.location?.city && (
            <p className="match-location">
              📍 {user.location.city}{user.location.country && `, ${user.location.country}`}
            </p>
          )}
          <div className="match-stats">
            <span className="stat">
              ⭐ {user.averageRating?.toFixed(1) || '0.0'} ({user.totalRatings || 0})
            </span>
            <span className="stat">
              🤝 {user.completedExchanges || 0} exchanges
            </span>
          </div>
        </div>
        <div className="match-score-badge">
          <div className="score">{matchScore}</div>
          <div className="score-label">Match</div>
        </div>
      </div>

      {user.bio && (
        <p className="match-bio">{user.bio}</p>
      )}

      <div className="match-skills">
        {/* Skills they can teach you */}
        <div className="skill-section">
          <h4>🎓 They can teach you:</h4>
          <div className="skill-tags">
            {theyTeach.map((skill) => (
              <span key={skill._id} className="skill-tag teach">
                {skill.displayName || skill.name}
              </span>
            ))}
          </div>
        </div>

        {/* Skills they want to learn from you */}
        <div className="skill-section">
          <h4>📚 They want to learn from you:</h4>
          <div className="skill-tags">
            {theyWantToLearn.map((skill) => (
              <span key={skill._id} className="skill-tag learn">
                {skill.displayName || skill.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <button
        className="btn-send-request"
        onClick={() => onSendRequest(match)}
      >
        Send Exchange Request
      </button>
    </div>
  );
}

export default MatchCard;
