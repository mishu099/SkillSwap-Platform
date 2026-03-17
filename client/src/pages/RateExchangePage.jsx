import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useRatingStore from '../store/ratingStore';
import useRequestStore from '../store/requestStore';

const RateExchangePage = () => {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const { createRating, canRateRequest, loading: ratingLoading } = useRatingStore();
  const { fetchRequest, currentRequest, loading: requestLoading } = useRequestStore();

  const [canRate, setCanRate] = useState(null);
  const [rateeId, setRateeId] = useState(null);
  const [formData, setFormData] = useState({
    rating: 5,
    review: '',
    skillTaught: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const checkEligibility = async () => {
      try {
        const response = await canRateRequest(requestId);
        setCanRate(response.canRate);

        if (!response.canRate) {
          setError(response.reason || 'You cannot rate this exchange');
        } else {
          setRateeId(response.rateeId);
          await fetchRequest(requestId);
        }
      } catch (err) {
        setError('Failed to load exchange details');
      }
    };

    checkEligibility();
  }, [requestId]);

  // Set skillTaught when request is loaded
  useEffect(() => {
    if (currentRequest && rateeId && !formData.skillTaught) {
      // Determine which skill the ratee taught
      const isSender = currentRequest.sender._id === rateeId;
      const skillTaught = isSender ? currentRequest.senderTeachSkill : currentRequest.senderLearnSkill;
      setFormData(prev => ({ ...prev, skillTaught }));
    }
  }, [currentRequest, rateeId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await createRating({
        requestId,
        rateeId,
        rating: formData.rating,
        review: formData.review,
        skillTaught: formData.skillTaught
      });

      alert('Rating submitted successfully!');
      navigate('/requests');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  };

  if (requestLoading || ratingLoading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
        Loading...
      </div>
    );
  }

  if (!canRate || error) {
    return (
      <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <div style={{
          padding: '20px',
          backgroundColor: '#fee2e2',
          borderRadius: '8px',
          color: '#dc2626',
          marginBottom: '20px'
        }}>
          {error}
        </div>
        <button
          onClick={() => navigate('/requests')}
          style={{
            padding: '10px 20px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500'
          }}
        >
          Back to Requests
        </button>
      </div>
    );
  }

  const otherUser = currentRequest?.sender._id === rateeId
    ? currentRequest.sender
    : currentRequest?.receiver;

  return (
    <div style={{ padding: '20px', maxWidth: '700px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px' }}>
        Rate Your Exchange
      </h1>
      <p style={{ color: '#6b7280', fontSize: '16px', marginBottom: '32px' }}>
        Share your experience with{' '}
        {otherUser?.firstName} {otherUser?.lastName}
      </p>

      {currentRequest && (
        <div style={{
          backgroundColor: '#f9fafb',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '32px'
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>
            Exchange Summary
          </h3>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            <p style={{ marginBottom: '8px' }}>
              <strong>You learned:</strong> {formData.skillTaught}
            </p>
            <p>
              <strong>You taught:</strong>{' '}
              {currentRequest.sender._id === rateeId
                ? currentRequest.senderLearnSkill
                : currentRequest.senderTeachSkill}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ backgroundColor: 'white', padding: '32px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
        {error && (
          <div style={{
            padding: '12px',
            backgroundColor: '#fee2e2',
            color: '#dc2626',
            borderRadius: '6px',
            marginBottom: '20px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        {/* Rating Stars */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontWeight: '600',
            marginBottom: '12px',
            fontSize: '16px',
            color: '#374151'
          }}>
            How would you rate this exchange? *
          </label>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setFormData({ ...formData, rating: star })}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '36px',
                  padding: '0',
                  color: star <= formData.rating ? '#f59e0b' : '#e5e7eb',
                  transition: 'color 0.2s'
                }}
              >
                ★
              </button>
            ))}
            <span style={{ marginLeft: '12px', fontSize: '18px', fontWeight: '600', color: '#374151' }}>
              {formData.rating} / 5
            </span>
          </div>
          <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px' }}>
            {formData.rating === 5 && 'Excellent! 🎉'}
            {formData.rating === 4 && 'Great! 👍'}
            {formData.rating === 3 && 'Good 👌'}
            {formData.rating === 2 && 'Could be better'}
            {formData.rating === 1 && 'Needs improvement'}
          </p>
        </div>

        {/* Review */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontWeight: '600',
            marginBottom: '8px',
            fontSize: '14px',
            color: '#374151'
          }}>
            Your Review (Optional)
          </label>
          <textarea
            value={formData.review}
            onChange={(e) => setFormData({ ...formData, review: e.target.value })}
            placeholder="Share your thoughts about the exchange, teaching style, communication, etc."
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '6px',
              border: '1px solid #e5e7eb',
              fontSize: '14px',
              minHeight: '120px',
              resize: 'vertical',
              fontFamily: 'inherit'
            }}
            maxLength={1000}
          />
          <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
            {formData.review.length}/1000 characters
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '32px' }}>
          <button
            type="button"
            onClick={() => navigate('/requests')}
            style={{
              padding: '12px 24px',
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
            disabled={submitting}
            style={{
              padding: '12px 24px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: '#3b82f6',
              color: 'white',
              fontSize: '14px',
              fontWeight: '500',
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.7 : 1
            }}
          >
            {submitting ? 'Submitting...' : 'Submit Rating'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RateExchangePage;
