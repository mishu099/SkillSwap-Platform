import { useState } from 'react';
import useRequestStore from '../../store/requestStore';

const SendRequestModal = ({ match, onClose, onSuccess }) => {
  const { createRequest } = useRequestStore();
  const [formData, setFormData] = useState({
    senderTeachSkill: '',
    senderLearnSkill: '',
    message: '',
    proposedDate: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.senderTeachSkill || !formData.senderLearnSkill) {
      setError('Please select skills for exchange');
      return;
    }

    setLoading(true);
    try {
      await createRequest({
        receiverId: match.user._id,
        senderTeachSkill: formData.senderTeachSkill,
        senderLearnSkill: formData.senderLearnSkill,
        message: formData.message,
        proposedDate: formData.proposedDate || undefined
      });

      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '32px',
          maxWidth: '500px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>
          Send Exchange Request
        </h2>
        <p style={{ color: '#6b7280', marginBottom: '24px' }}>
          to {match.user.firstName} {match.user.lastName}
        </p>

        {error && (
          <div style={{
            padding: '12px',
            backgroundColor: '#fee2e2',
            color: '#dc2626',
            borderRadius: '6px',
            marginBottom: '16px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Skill you'll teach */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontWeight: '600',
              marginBottom: '8px',
              fontSize: '14px',
              color: '#374151'
            }}>
              Skill You'll Teach *
            </label>
            <select
              value={formData.senderTeachSkill}
              onChange={(e) => setFormData({ ...formData, senderTeachSkill: e.target.value })}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #e5e7eb',
                fontSize: '14px'
              }}
              required
            >
              <option value="">Select a skill you can teach</option>
              {match.matchedSkills?.you_teach?.map((skill, index) => (
                <option key={index} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
            <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              Skills they want to learn: {match.matchedSkills?.you_teach?.join(', ')}
            </p>
          </div>

          {/* Skill you want to learn */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontWeight: '600',
              marginBottom: '8px',
              fontSize: '14px',
              color: '#374151'
            }}>
              Skill You Want to Learn *
            </label>
            <select
              value={formData.senderLearnSkill}
              onChange={(e) => setFormData({ ...formData, senderLearnSkill: e.target.value })}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #e5e7eb',
                fontSize: '14px'
              }}
              required
            >
              <option value="">Select a skill you want to learn</option>
              {match.matchedSkills?.they_teach?.map((skill, index) => (
                <option key={index} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
            <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              Skills they can teach: {match.matchedSkills?.they_teach?.join(', ')}
            </p>
          </div>

          {/* Message */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontWeight: '600',
              marginBottom: '8px',
              fontSize: '14px',
              color: '#374151'
            }}>
              Message (Optional)
            </label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Introduce yourself and explain what you're looking for..."
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #e5e7eb',
                fontSize: '14px',
                minHeight: '100px',
                resize: 'vertical'
              }}
              maxLength={500}
            />
            <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              {formData.message.length}/500 characters
            </p>
          </div>

          {/* Proposed Date */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              fontWeight: '600',
              marginBottom: '8px',
              fontSize: '14px',
              color: '#374151'
            }}>
              Proposed Meeting Date (Optional)
            </label>
            <input
              type="date"
              value={formData.proposedDate}
              onChange={(e) => setFormData({ ...formData, proposedDate: e.target.value })}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #e5e7eb',
                fontSize: '14px'
              }}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 20px',
                borderRadius: '6px',
                border: '1px solid #e5e7eb',
                backgroundColor: 'white',
                color: '#374151',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '10px 20px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: '#3b82f6',
                color: 'white',
                fontSize: '14px',
                fontWeight: '500',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SendRequestModal;
