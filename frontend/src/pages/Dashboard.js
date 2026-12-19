import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import ItemCard from '../components/ItemCard';
import { useAuth } from '../AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [myItems, setMyItems] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [itemsRes, alertsRes] = await Promise.all([
          api.get('/items/mine'),
          api.get('/alerts'),
        ]);
        setMyItems(itemsRes.data);
        setAlerts(alertsRes.data);
      } catch (err) {
        setError('Could not load your dashboard. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      <div className="hero mb-4">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
          <div>
            <h1 className="h3 mb-2">Welcome back, {user?.name}</h1>
            <p className="mb-0" style={{ maxWidth: 700, opacity: 0.95 }}>
              Manage your lost and found reports. When someone posts an item that matches yours, you'll see an alert here.
            </p>
          </div>
          <Link to="/report" className="btn btn-light">+ Report an item</Link>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" aria-label="Loading"></div>
        </div>
      ) : (
        <>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="h5 mb-0">Match alerts</h2>
            <span className="badge bg-primary">{alerts.length}</span>
          </div>

          {alerts.length === 0 ? (
            <div className="alert alert-light border mb-4">
              <strong>No matches yet.</strong> <span className="text-muted">When a potential match is found for one of your open items, it will appear here.</span>
            </div>
          ) : (
            <div className="mb-4">
              {alerts.map((m, idx) => (
                <div className="card match-card shadow-sm mb-3" key={`${m.myItem.id}-${m.matchedItem.id}-${idx}`}>
                  <div className="card-body">
                    <div className="d-flex justify-content-between flex-wrap gap-2 mb-2">
                      <div>
                        <span className="badge bg-primary me-2">Possible match</span>
                        <span className="small-muted">Reason: {m.reason} (score {m.score})</span>
                      </div>
                    </div>
                    <div className="row g-3 align-items-center">
                      <div className="col-md-5">
                        <div className="small text-muted mb-1">Your item</div>
                        <div className="fw-semibold">{m.myItem.title}</div>
                        <div className="small text-muted">{m.myItem.type} • {m.myItem.category || 'No category'} • {m.myItem.location || 'No location'}</div>
                      </div>
                      <div className="col-md-1 text-center text-muted d-none d-md-block">
                        &harr;
                      </div>
                      <div className="col-md-4">
                        <div className="small text-muted mb-1">Possible match</div>
                        <div className="fw-semibold">{m.matchedItem.title}</div>
                        <div className="small text-muted">{m.matchedItem.type} • {m.matchedItem.category || 'No category'} • {m.matchedItem.location || 'No location'}</div>
                      </div>
                      <div className="col-md-2 text-md-end">
                        <Link to={`/items/${m.matchedItem.id}`} className="btn btn-sm btn-outline-primary">View match</Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="d-flex align-items-center justify-content-between mb-3 mt-4">
            <h2 className="h5 mb-0">My reported items</h2>
            <Link to="/report" className="btn btn-sm btn-outline-primary">Report new</Link>
          </div>

          {myItems.length === 0 ? (
            <div className="empty-state card">
              <h5>You haven't reported any items yet</h5>
              <p className="mb-3">Report a lost or found item to get started.</p>
              <div><Link to="/report" className="btn btn-primary">Report an item</Link></div>
            </div>
          ) : (
            <div className="row g-3">
              {myItems.map((item) => (
                <div className="col-sm-6 col-lg-4" key={item.id}>
                  <ItemCard item={item} />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
