import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import api, { getFileUrl } from '../api';
import { useAuth } from '../AuthContext';

export default function ItemDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [answer, setAnswer] = useState('');
  const [message, setMessage] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/items/${id}`);
        setItem(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Item not found.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const onVerify = async (e) => {
    e.preventDefault();
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await api.post(`/items/${id}/verify`, { answer, message });
      setVerifyResult(res.data);
      if (res.data.success) {
        // refresh item (status may have changed to CLAIMED)
        const refreshed = await api.get(`/items/${id}`);
        setItem(refreshed.data);
      }
    } catch (err) {
      setVerifyResult({ success: false, message: err.response?.data?.message || 'Verification failed.' });
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" aria-label="Loading"></div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger">{error} <Link to="/browse" className="alert-link">Back to browse</Link></div>;
  }

  if (!item) return null;

  const imgSrc = getFileUrl(item.photoUrl);
  const isOwner = isAuthenticated && user && user.id === item.ownerId;
  const reported = location.state?.reported;

  return (
    <div>
      <div className="mb-3">
        <Link to="/browse" className="text-decoration-none">&larr; Back to browse</Link>
      </div>

      {reported && (
        <div className="alert alert-success">
          Your item was reported successfully. We will show possible matches on your dashboard when a matching {item.type === 'LOST' ? 'found' : 'lost'} item is posted.
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card shadow-sm">
            {imgSrc ? (
              <img src={imgSrc} alt={item.title} className="card-img-top" style={{ maxHeight: 420, objectFit: 'cover' }} />
            ) : (
              <div className="d-flex align-items-center justify-content-center bg-light text-muted" style={{ height: 280 }}>
                No photo provided
              </div>
            )}
            <div className="card-body">
              <div className="d-flex gap-2 mb-2">
                <span className={`badge ${item.type === 'LOST' ? 'badge-lost' : 'badge-found'}`}>{item.type}</span>
                <span className={`badge ${item.status === 'OPEN' ? 'bg-secondary' : item.status === 'CLAIMED' ? 'bg-warning text-dark' : 'bg-success'}`}>
                  {item.status}
                </span>
                {isOwner && <span className="badge bg-info text-dark">Your post</span>}
              </div>
              <h1 className="h4 mb-2">{item.title}</h1>
              <p className="mb-3">{item.description || <span className="text-muted">No description provided.</span>}</p>
              <dl className="row mb-0 small">
                <dt className="col-4 text-muted">Category</dt>
                <dd className="col-8">{item.category || '—'}</dd>
                <dt className="col-4 text-muted">Location</dt>
                <dd className="col-8">{item.location || '—'}</dd>
                <dt className="col-4 text-muted">Date</dt>
                <dd className="col-8">{item.eventDate || '—'}</dd>
                <dt className="col-4 text-muted">Posted by</dt>
                <dd className="col-8">{item.ownerName}</dd>
                <dt className="col-4 text-muted">Posted on</dt>
                <dd className="col-8">{new Date(item.createdAt).toLocaleString()}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card shadow-sm mb-4">
            <div className="card-body p-4">
              <h2 className="h5 mb-2">Claim this item / verify ownership</h2>
              <p className="text-muted">
                To protect privacy, the poster's contact details are hidden. Answer the secret verification question correctly to reveal them.
              </p>

              {isOwner ? (
                <div className="alert alert-info mb-0">
                  This is your post. Your contact details are shown to others only after they answer your verification question correctly.
                </div>
              ) : !isAuthenticated ? (
                <div className="alert alert-warning mb-0">
                  Please <Link to="/login" state={{ from: location }}>log in</Link> to answer the verification question and view contact details.
                </div>
              ) : (
                <>
                  <div className="mb-3 p-3 bg-light rounded border">
                    <div className="small text-muted mb-1">Secret verification question</div>
                    <div className="fw-semibold">{item.secretQuestion}</div>
                  </div>

                  <form onSubmit={onVerify}>
                    <div className="mb-3">
                      <label className="form-label">Your answer</label>
                      <input className="form-control" value={answer} onChange={(e) => setAnswer(e.target.value)}
                        required placeholder="Type your answer" />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Message to the poster (optional)</label>
                      <textarea className="form-control" rows="2" value={message} onChange={(e) => setMessage(e.target.value)}
                        placeholder="Add a note about where/when you can meet, etc." />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={verifying || !answer.trim()}>
                      {verifying ? 'Verifying…' : 'Verify & reveal contact'}
                    </button>
                  </form>

                  {verifyResult && (
                    <div className={`alert mt-3 mb-0 ${verifyResult.success ? 'alert-success' : 'alert-danger'}`}>
                      <div className="fw-semibold mb-1">{verifyResult.message}</div>
                      {verifyResult.success && verifyResult.contact && (
                        <div className="mt-2">
                          <div><strong>Name:</strong> {verifyResult.contact.name}</div>
                          <div><strong>Email:</strong> <a href={`mailto:${verifyResult.contact.email}`}>{verifyResult.contact.email}</a></div>
                          <div><strong>Phone:</strong> {verifyResult.contact.phone || 'Not provided'}</div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-body">
              <h3 className="h6 mb-2">Safety tips</h3>
              <ul className="small text-muted mb-0">
                <li>Meet in a public, well-lit campus location (e.g., the library front desk).</li>
                <li>Bring a friend if possible and verify the item details before handing it over.</li>
                <li>Do not share sensitive personal information beyond what is necessary.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
