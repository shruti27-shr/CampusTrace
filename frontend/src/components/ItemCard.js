import React from 'react';
import { Link } from 'react-router-dom';
import { getFileUrl } from '../api';

export default function ItemCard({ item }) {
  const imgSrc = getFileUrl(item.photoUrl);
  const typeBadge = item.type === 'LOST' ? 'badge-lost' : 'badge-found';

  return (
    <div className="card h-100 shadow-sm">
      {imgSrc ? (
        <img src={imgSrc} alt={item.title} className="card-img-top card-item-img" />
      ) : (
        <div className="card-img-top card-item-img d-flex align-items-center justify-content-center text-muted">
          <span>No photo</span>
        </div>
      )}
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <span className={`badge ${typeBadge}`}>{item.type}</span>
          <span className={`badge ${item.status === 'OPEN' ? 'bg-secondary' : item.status === 'CLAIMED' ? 'bg-warning text-dark' : 'bg-success'}`}>
            {item.status}
          </span>
        </div>
        <h5 className="card-title mb-1">{item.title}</h5>
        <p className="card-text small text-muted mb-2">
          {item.category && <span className="me-2"><strong>Category:</strong> {item.category}</span>}
          {item.location && <span><strong>Location:</strong> {item.location}</span>}
        </p>
        <p className="card-text flex-grow-1" style={{ minHeight: '2.5rem' }}>
          {item.description ? (item.description.length > 90 ? item.description.slice(0, 90) + '…' : item.description) : 'No description provided.'}
        </p>
        <div className="d-flex justify-content-between align-items-center mt-2">
          <small className="text-muted">By {item.ownerName || 'Unknown'}</small>
          <Link to={`/items/${item.id}`} className="btn btn-sm btn-outline-primary">View details</Link>
        </div>
      </div>
    </div>
  );
}
