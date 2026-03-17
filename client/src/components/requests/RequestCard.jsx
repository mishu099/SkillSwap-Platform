import { useState } from 'react';
import useRequestStore from '../../store/requestStore';
import useAuthStore from '../../store/authStore';

const RequestCard = ({ request, type }) => {
  const { user } = useAuthStore();
  const { acceptRequest, rejectRequest, completeRequest, cancelRequest } = useRequestStore();
  const [responseMessage, setResponseMessage] = useState('');
  const [showResponseInput, setShowResponseInput] = useState(false);
  const [actionType, setActionType] = useState(null);
  const [loading, setLoading] = useState(false);

  const isSent = type === 'sent';
  const otherUser = isSent ? request.receiver : request.sender;

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      accepted: '#10b981',
      rejected: '#ef4444',
      completed: '#8b5cf6',
      cancelled: '#6b7280'
    };
    return colors[status] || '#6b7280';
  };

  const handleAccept = async () => {
    setLoading(true);
    try {
      await acceptRequest(request._id, responseMessage);
      setShowResponseInput(false);
      setResponseMessage('');
    } catch (error) {
      console.error('Failed to accept request:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      await rejectRequest(request._id, responseMessage);
      setShowResponseInput(false);
      setResponseMessage('');
    } catch (error) {
      console.error('Failed to reject request:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (window.confirm('Mark this exchange as completed? You can then rate your experience!')) {
      setLoading(true);
      try {
        await completeRequest(request._id);
      } catch (error) {
        console.error('Failed to complete request:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCancel = async () => {
    if (window.confirm('Are you sure you want to cancel this request?')) {
      setLoading(true);
      try {
        await cancelRequest(request._id);
      } catch (error) {
        console.error('Failed to cancel request:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const prepareAction = (type) => {
    setActionType(type);
    setShowResponseInput(true);
  };

  const executeAction = () => {
    if (actionType === 'accept') {
      handleAccept();
    } else if (actionType === 'reject') {
      handleReject();
    }
  };

  return (
    <div style={{
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '20px',
      marginBottom: '16px',
      backgroundColor: '#ffffff'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '600' }}>
            {otherUser?.firstName} {otherUser?.lastName}
          </h3>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
            {otherUser?.location?.city && otherUser?.location?.country
              ? `${otherUser.location.city}, ${otherUser.location.country}`
              : 'Location not specified'}
          </p>
        </div>
        <span style={{
          padding: '4px 12px',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: '600',
          backgroundColor: `${getStatusColor(request.status)}20`,
          color: getStatusColor(request.status),
          textTransform: 'capitalize'
        }}>
          {request.status}
        </span>
      </div>

      <div style={{ backgroundColor: '#f9fafb', padding: '12px', borderRadius: '6px', marginBottom: '16px' }}>
        <div style={{ marginBottom: '8px' }}>
          <strong style={{ fontSize: '14px', color: '#374151' }}>
            {isSent ? 'You teach' : 'They teach'}:
          </strong>
          <span style={{ marginLeft: '8px', color: '#10b981', fontWeight: '500' }}>
            {isSent ? request.senderTeachSkill : request.senderLearnSkill}
          </span>
        </div>
        <div>
          <strong style={{ fontSize: '14px', color: '#374151' }}>
            {isSent ? 'You learn' : 'They learn'}:
          </strong>
          <span style={{ marginLeft: '8px', color: '#3b82f6', fontWeight: '500' }}>
            {isSent ? request.senderLearnSkill : request.senderTeachSkill}
          </span>
        </div>
      </div>

      {request.message && (
        <div style={{ marginBottom: '16px' }}>
          <strong style={{ fontSize: '14px', color: '#374151', display: 'block', marginBottom: '4px' }}>
            Message:
          </strong>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '14px', fontStyle: 'italic' }}>
            "{request.message}"
          </p>
        </div>
      )}

      {request.responseMessage && (
        <div style={{ marginBottom: '16px' }}>
          <strong style={{ fontSize: '14px', color: '#374151', display: 'block', marginBottom: '4px' }}>
            Response:
          </strong>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '14px', fontStyle: 'italic' }}>
            "{request.responseMessage}"
          </p>
        </div>
      )}

      {request.proposedDate && (
        <div style={{ marginBottom: '16px' }}>
          <strong style={{ fontSize: '14px', color: '#374151' }}>Proposed Date: </strong>
          <span style={{ color: '#6b7280', fontSize: '14px' }}>
            {new Date(request.proposedDate).toLocaleDateString()}
          </span>
        </div>
      )}

      {showResponseInput && (
        <div style={{ marginTop: '12px', marginBottom: '12px' }}>
          <textarea
            placeholder="Add a message (optional)"
            value={responseMessage}
            onChange={(e) => setResponseMessage(e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: '6px',
              border: '1px solid #e5e7eb',
              fontSize: '14px',
              resize: 'vertical',
              minHeight: '60px'
            }}
          />
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
        {!isSent && request.status === 'pending' && (
          <>
            {showResponseInput && actionType === 'accept' ? (
              <>
                <button
                  onClick={executeAction}
                  disabled={loading}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  {loading ? 'Accepting...' : 'Confirm Accept'}
                </button>
                <button
                  onClick={() => {
                    setShowResponseInput(false);
                    setResponseMessage('');
                    setActionType(null);
                  }}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#e5e7eb',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  Cancel
                </button>
              </>
            ) : showResponseInput && actionType === 'reject' ? (
              <>
                <button
                  onClick={executeAction}
                  disabled={loading}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  {loading ? 'Rejecting...' : 'Confirm Reject'}
                </button>
                <button
                  onClick={() => {
                    setShowResponseInput(false);
                    setResponseMessage('');
                    setActionType(null);
                  }}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#e5e7eb',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => prepareAction('accept')}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  Accept
                </button>
                <button
                  onClick={() => prepareAction('reject')}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  Reject
                </button>
              </>
            )}
          </>
        )}

        {request.status === 'accepted' && (
          <button
            onClick={handleComplete}
            disabled={loading}
            style={{
              padding: '8px 16px',
              backgroundColor: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            {loading ? 'Completing...' : 'Mark as Completed'}
          </button>
        )}

        {isSent && ['pending', 'accepted'].includes(request.status) && (
          <button
            onClick={handleCancel}
            disabled={loading}
            style={{
              padding: '8px 16px',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            {loading ? 'Cancelling...' : 'Cancel Request'}
          </button>
        )}

        {request.status === 'completed' && (
          <a
            href={`/rate/${request._id}`}
            style={{
              padding: '8px 16px',
              backgroundColor: '#f59e0b',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              textDecoration: 'none',
              fontSize: '14px',
              fontWeight: '500',
              display: 'inline-block'
            }}
          >
            Rate Exchange
          </a>
        )}
      </div>

      <div style={{ marginTop: '12px', fontSize: '12px', color: '#9ca3af' }}>
        Created {new Date(request.createdAt).toLocaleDateString()}
      </div>
    </div>
  );
};

export default RequestCard;
