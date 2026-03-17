import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useRequestStore from '../store/requestStore';
import useAuthStore from '../store/authStore';
import RequestCard from '../components/requests/RequestCard';

const RequestsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { sentRequests, receivedRequests, fetchSentRequests, fetchReceivedRequests, loading } = useRequestStore();
  const [activeTab, setActiveTab] = useState('received');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (user) {
      if (activeTab === 'sent') {
        fetchSentRequests(statusFilter === 'all' ? null : statusFilter);
      } else {
        fetchReceivedRequests(statusFilter === 'all' ? null : statusFilter);
      }
    }
  }, [user, activeTab, statusFilter]);

  const currentRequests = activeTab === 'sent' ? sentRequests : receivedRequests;

  const pendingCount = receivedRequests.filter(r => r.status === 'pending').length;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      {/* Navigation */}
      <nav style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '16px 20px',
        marginBottom: '20px'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '700', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
            🎯 SkillSwap
          </h2>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={() => navigate('/dashboard')} style={{
              padding: '8px 16px',
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151'
            }}>
              Dashboard
            </button>
            <button onClick={() => navigate('/profile')} style={{
              padding: '8px 16px',
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151'
            }}>
              Profile
            </button>
            <button onClick={() => navigate('/matches')} style={{
              padding: '8px 16px',
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151'
            }}>
              Matches
            </button>
          </div>
        </div>
      </nav>

      <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px' }}>
            Skill Exchange Requests
          </h1>
          <p style={{ color: '#6b7280', fontSize: '16px' }}>
            Manage your skill exchange requests and collaborations
          </p>
        </div>

      {/* Tabs */}
      <div style={{ borderBottom: '2px solid #e5e7eb', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '32px' }}>
          <button
            onClick={() => setActiveTab('received')}
            style={{
              padding: '12px 0',
              background: 'none',
              border: 'none',
              fontSize: '16px',
              fontWeight: '600',
              color: activeTab === 'received' ? '#3b82f6' : '#6b7280',
              borderBottom: activeTab === 'received' ? '2px solid #3b82f6' : '2px solid transparent',
              cursor: 'pointer',
              marginBottom: '-2px',
              position: 'relative'
            }}
          >
            Received Requests
            {pendingCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '6px',
                right: '-20px',
                backgroundColor: '#ef4444',
                color: 'white',
                borderRadius: '10px',
                padding: '2px 6px',
                fontSize: '11px',
                fontWeight: '700'
              }}>
                {pendingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            style={{
              padding: '12px 0',
              background: 'none',
              border: 'none',
              fontSize: '16px',
              fontWeight: '600',
              color: activeTab === 'sent' ? '#3b82f6' : '#6b7280',
              borderBottom: activeTab === 'sent' ? '2px solid #3b82f6' : '2px solid transparent',
              cursor: 'pointer',
              marginBottom: '-2px'
            }}
          >
            Sent Requests
          </button>
        </div>
      </div>

      {/* Status Filter */}
      <div style={{ marginBottom: '24px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {['all', 'pending', 'accepted', 'completed', 'rejected', 'cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: 'none',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              backgroundColor: statusFilter === status ? '#3b82f6' : '#e5e7eb',
              color: statusFilter === status ? 'white' : '#374151',
              textTransform: 'capitalize'
            }}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          Loading requests...
        </div>
      )}

      {/* Requests List */}
      {!loading && currentRequests.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: '#f9fafb',
          borderRadius: '8px'
        }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>
            No requests found
          </h3>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>
            {activeTab === 'sent'
              ? "You haven't sent any requests yet. Find matches and start exchanging skills!"
              : "You haven't received any requests yet."}
          </p>
          {activeTab === 'sent' && (
            <Link
              to="/matches"
              style={{
                display: 'inline-block',
                padding: '10px 20px',
                backgroundColor: '#3b82f6',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: '500'
              }}
            >
              Find Matches
            </Link>
          )}
        </div>
      )}

      {!loading && currentRequests.length > 0 && (
        <div>
          {currentRequests.map((request) => (
            <RequestCard
              key={request._id}
              request={request}
              type={activeTab}
            />
          ))}
        </div>
      )}

      {/* Quick Stats */}
      <div style={{
        marginTop: '32px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px'
      }}>
        <div style={{
          padding: '20px',
          backgroundColor: '#f0f9ff',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#3b82f6' }}>
            {sentRequests.length}
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>
            Sent Requests
          </div>
        </div>
        <div style={{
          padding: '20px',
          backgroundColor: '#f0fdf4',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#10b981' }}>
            {receivedRequests.length}
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>
            Received Requests
          </div>
        </div>
        <div style={{
          padding: '20px',
          backgroundColor: '#fef3c7',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#f59e0b' }}>
            {pendingCount}
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>
            Pending Responses
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default RequestsPage;
