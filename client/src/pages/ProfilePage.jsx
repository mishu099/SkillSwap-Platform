import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';
import useProfileStore from '../store/profileStore.js';
import './ProfilePage.css';

function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuthStore();
  const {
    profile,
    skills,
    fetchSkills,
    updateProfile,
    addSkillToTeach,
    removeSkillToTeach,
    addSkillToLearn,
    removeSkillToLearn,
    isLoading
  } = useProfileStore();

  const [isEditing, setIsEditing] = useState(false);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'teach' or 'learn'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkill, setSelectedSkill] = useState(null);

  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    bio: user?.bio || '',
    city: user?.location?.city || '',
    country: user?.location?.country || ''
  });

  const [skillFormData, setSkillFormData] = useState({
    skillId: '',
    proficiencyLevel: 'intermediate',
    description: '',
    yearsOfExperience: 0,
    desiredLevel: 'intermediate',
    priority: 'medium',
    notes: ''
  });

  useEffect(() => {
    fetchSkills({ limit: 100 });
  }, [fetchSkills]);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        bio: user.bio || '',
        city: user.location?.city || '',
        country: user.location?.country || ''
      });
    }
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const updated = await updateProfile({
        firstName: formData.firstName,
        lastName: formData.lastName,
        bio: formData.bio,
        location: {
          city: formData.city,
          country: formData.country
        }
      });
      updateUser(updated);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const openSkillModal = (type) => {
    setModalType(type);
    setShowSkillModal(true);
    setSearchTerm('');
    setSelectedSkill(null);
    setSkillFormData({
      skillId: '',
      proficiencyLevel: 'intermediate',
      description: '',
      yearsOfExperience: 0,
      desiredLevel: 'intermediate',
      priority: 'medium',
      notes: ''
    });
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!selectedSkill) return;

    try {
      if (modalType === 'teach') {
        await addSkillToTeach({
          skillId: selectedSkill._id,
          proficiencyLevel: skillFormData.proficiencyLevel,
          description: skillFormData.description,
          yearsOfExperience: skillFormData.yearsOfExperience
        });
      } else {
        await addSkillToLearn({
          skillId: selectedSkill._id,
          desiredLevel: skillFormData.desiredLevel,
          priority: skillFormData.priority,
          notes: skillFormData.notes
        });
      }
      // Update auth store with new user data
      if (profile) {
        updateUser(profile);
      }
      setShowSkillModal(false);
    } catch (error) {
      console.error('Error adding skill:', error);
    }
  };

  const handleRemoveSkillToTeach = async (skillId) => {
    try {
      await removeSkillToTeach(skillId);
      if (profile) {
        updateUser(profile);
      }
    } catch (error) {
      console.error('Error removing skill:', error);
    }
  };

  const handleRemoveSkillToLearn = async (skillId) => {
    try {
      await removeSkillToLearn(skillId);
      if (profile) {
        updateUser(profile);
      }
    } catch (error) {
      console.error('Error removing skill:', error);
    }
  };

  const filteredSkills = skills.filter(skill =>
    skill.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    skill.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="profile-page">
      {/* Navigation */}
      <nav className="profile-nav">
        <div className="nav-brand">
          <h2 onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
            🎯 SkillSwap
          </h2>
        </div>
        <div className="nav-links">
          <button onClick={() => navigate('/dashboard')} className="nav-link">
            Dashboard
          </button>
          <button onClick={() => navigate('/matches')} className="nav-link">
            Matches
          </button>
          <button onClick={() => navigate('/requests')} className="nav-link">
            Requests
          </button>
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </nav>

      <div className="profile-container">
        {/* Profile Info Card */}
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div>
              <h1>{user?.firstName} {user?.lastName}</h1>
              <p className="profile-email">{user?.email}</p>
              {user?.location?.city && (
                <p className="profile-location">
                  📍 {user.location.city}{user.location.country && `, ${user.location.country}`}
                </p>
              )}
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="btn-edit"
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {isEditing ? (
            <form onSubmit={handleProfileUpdate} className="edit-form">
              <div className="form-row">
                <div className="form-group">
                  <label>First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell others about yourself..."
                  rows={4}
                  maxLength={500}
                />
                <span className="char-count">{formData.bio?.length || 0}/500</span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="New York"
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="USA"
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          ) : (
            <div className="profile-bio">
              {user?.bio || <em>No bio yet. Click "Edit Profile" to add one!</em>}
            </div>
          )}
        </div>

        {/* Skills to Teach */}
        <div className="skills-section">
          <div className="skills-header">
            <h2>🎓 Skills I Can Teach ({user?.skillsToTeach?.length || 0})</h2>
            <button
              onClick={() => openSkillModal('teach')}
              className="btn-add-skill"
            >
              + Add Skill
            </button>
          </div>
          <div className="skills-grid">
            {user?.skillsToTeach?.length > 0 ? (
              user.skillsToTeach.map((skill) => (
                <div key={skill._id} className="skill-card">
                  <div className="skill-info">
                    <h3>{skill.skillId?.displayName || skill.skillId?.name}</h3>
                    <span className="skill-category">{skill.skillId?.category}</span>
                    <p className="skill-level">Level: {skill.proficiencyLevel}</p>
                    {skill.yearsOfExperience > 0 && (
                      <p className="skill-exp">{skill.yearsOfExperience} years experience</p>
                    )}
                    {skill.description && <p className="skill-desc">{skill.description}</p>}
                  </div>
                  <button
                    onClick={() => handleRemoveSkillToTeach(skill.skillId._id)}
                    className="btn-remove"
                  >
                    ×
                  </button>
                </div>
              ))
            ) : (
              <p className="empty-state">No skills added yet. Click "+ Add Skill" to get started!</p>
            )}
          </div>
        </div>

        {/* Skills to Learn */}
        <div className="skills-section">
          <div className="skills-header">
            <h2>📚 Skills I Want to Learn ({user?.skillsToLearn?.length || 0})</h2>
            <button
              onClick={() => openSkillModal('learn')}
              className="btn-add-skill"
            >
              + Add Skill
            </button>
          </div>
          <div className="skills-grid">
            {user?.skillsToLearn?.length > 0 ? (
              user.skillsToLearn.map((skill) => (
                <div key={skill._id} className="skill-card">
                  <div className="skill-info">
                    <h3>{skill.skillId?.displayName || skill.skillId?.name}</h3>
                    <span className="skill-category">{skill.skillId?.category}</span>
                    <p className="skill-level">Desired Level: {skill.desiredLevel}</p>
                    <p className="skill-priority">Priority: {skill.priority}</p>
                    {skill.notes && <p className="skill-desc">{skill.notes}</p>}
                  </div>
                  <button
                    onClick={() => handleRemoveSkillToLearn(skill.skillId._id)}
                    className="btn-remove"
                  >
                    ×
                  </button>
                </div>
              ))
            ) : (
              <p className="empty-state">No skills added yet. Click "+ Add Skill" to get started!</p>
            )}
          </div>
        </div>
      </div>

      {/* Skill Modal */}
      {showSkillModal && (
        <div className="modal-overlay" onClick={() => setShowSkillModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Skill to {modalType === 'teach' ? 'Teach' : 'Learn'}</h2>
              <button onClick={() => setShowSkillModal(false)} className="modal-close">×</button>
            </div>

            <form onSubmit={handleAddSkill} className="skill-form">
              <div className="form-group">
                <label>Search Skills</label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Type to search skills..."
                  autoFocus
                />
              </div>

              <div className="skills-list">
                {filteredSkills.slice(0, 10).map((skill) => (
                  <div
                    key={skill._id}
                    className={`skill-option ${selectedSkill?._id === skill._id ? 'selected' : ''}`}
                    onClick={() => setSelectedSkill(skill)}
                  >
                    <strong>{skill.displayName}</strong>
                    <span className="skill-cat">{skill.category}</span>
                  </div>
                ))}
              </div>

              {selectedSkill && (
                <>
                  {modalType === 'teach' ? (
                    <>
                      <div className="form-group">
                        <label>Proficiency Level</label>
                        <select
                          value={skillFormData.proficiencyLevel}
                          onChange={(e) => setSkillFormData({...skillFormData, proficiencyLevel: e.target.value})}
                        >
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                          <option value="expert">Expert</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Years of Experience</label>
                        <input
                          type="number"
                          value={skillFormData.yearsOfExperience}
                          onChange={(e) => setSkillFormData({...skillFormData, yearsOfExperience: parseInt(e.target.value)})}
                          min="0"
                        />
                      </div>
                      <div className="form-group">
                        <label>Description (Optional)</label>
                        <textarea
                          value={skillFormData.description}
                          onChange={(e) => setSkillFormData({...skillFormData, description: e.target.value})}
                          placeholder="Describe your expertise..."
                          rows={3}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="form-group">
                        <label>Desired Level</label>
                        <select
                          value={skillFormData.desiredLevel}
                          onChange={(e) => setSkillFormData({...skillFormData, desiredLevel: e.target.value})}
                        >
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                          <option value="expert">Expert</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Priority</label>
                        <select
                          value={skillFormData.priority}
                          onChange={(e) => setSkillFormData({...skillFormData, priority: e.target.value})}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Notes (Optional)</label>
                        <textarea
                          value={skillFormData.notes}
                          onChange={(e) => setSkillFormData({...skillFormData, notes: e.target.value})}
                          placeholder="Why do you want to learn this?"
                          rows={3}
                        />
                      </div>
                    </>
                  )}

                  <button type="submit" className="btn-primary" disabled={isLoading}>
                    {isLoading ? 'Adding...' : 'Add Skill'}
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;
