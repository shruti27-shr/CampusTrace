import React, { useEffect, useState } from 'react';
import api from '../api';
import ItemCard from '../components/ItemCard';

const emptyFilters = { keyword: '', type: '', category: '', location: '', status: '' };

export default function BrowseItems() {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchItems = async (f = filters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      Object.entries(f).forEach(([k, v]) => { if (v) params[k] = v; });
      const res = await api.get('/items', { params });
      setItems(res.data);
    } catch (err) {
      setError('Could not load items. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(emptyFilters); /* eslint-disable-next-line */ }, []);

  const onChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const onSearch = (e) => {
    e.preventDefault();
    fetchItems(filters);
  };

  const onReset = () => {
    setFilters(emptyFilters);
    fetchItems(emptyFilters);
  };

  return (
    <div>
      <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <h1 className="h3 mb-1">Browse items</h1>
          <p className="text-muted mb-0">Search lost and found reports across campus.</p>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={onSearch}>
            <div className="row g-2 align-items-end">
              <div className="col-md-4">
                <label className="form-label">Keyword</label>
                <input className="form-control" name="keyword" value={filters.keyword}
                  onChange={onChange} placeholder="e.g. wallet, blue backpack" />
              </div>
              <div className="col-md-2">
                <label className="form-label">Type</label>
                <select className="form-select" name="type" value={filters.type} onChange={onChange}>
                  <option value="">All</option>
                  <option value="LOST">Lost</option>
                  <option value="FOUND">Found</option>
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label">Category</label>
                <input className="form-control" name="category" value={filters.category}
                  onChange={onChange} placeholder="Electronics" />
              </div>
              <div className="col-md-2">
                <label className="form-label">Location</label>
                <input className="form-control" name="location" value={filters.location}
                  onChange={onChange} placeholder="Library" />
              </div>
              <div className="col-md-2">
                <label className="form-label">Status</label>
                <select className="form-select" name="status" value={filters.status} onChange={onChange}>
                  <option value="">All</option>
                  <option value="OPEN">Open</option>
                  <option value="CLAIMED">Claimed</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>
            </div>
            <div className="mt-3 d-flex gap-2">
              <button type="submit" className="btn btn-primary">Search</button>
              <button type="button" className="btn btn-outline-secondary" onClick={onReset}>Reset</button>
            </div>
          </form>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" aria-label="Loading"></div>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state card">
          <h5>No items found</h5>
          <p className="mb-0">Try adjusting your filters or report a new item.</p>
        </div>
      ) : (
        <div className="row g-3">
          {items.map((item) => (
            <div className="col-sm-6 col-lg-4" key={item.id}>
              <ItemCard item={item} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
