import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const initial = {
  type: 'LOST',
  title: '',
  description: '',
  category: '',
  location: '',
  eventDate: '',
  secretQuestion: '',
  secretAnswer: '',
};

export default function ReportItem() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onPhotoChange = (e) => {
    const file = e.target.files?.[0];
    setPhoto(file || null);
    if (file) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== null && v !== undefined) fd.append(k, v); });
      if (photo) fd.append('photo', photo);

      const res = await api.post('/items', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/items/${res.data.id}`, { state: { reported: true } });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to report item. Please try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h1 className="h4 mb-2">Report a lost or found item</h1>
            <p className="text-muted mb-4">
              Provide clear details and a secret verification question. The answer will be required before your contact details are shared.
            </p>
            {error && <div className="alert alert-danger py-2">{error}</div>}
            <form onSubmit={onSubmit}>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label">Type *</label>
                  <select className="form-select" name="type" value={form.type} onChange={onChange} required>
                    <option value="LOST">Lost (I lost something)</option>
                    <option value="FOUND">Found (I found something)</option>
                  </select>
                </div>
                <div className="col-md-8 mb-3">
                  <label className="form-label">Title *</label>
                  <input className="form-control" name="title" value={form.title} onChange={onChange}
                    required placeholder="e.g. Black leather wallet" />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea className="form-control" name="description" rows="3" value={form.description}
                  onChange={onChange} placeholder="Color, brand, distinguishing marks..." />
              </div>

              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label">Category</label>
                  <input className="form-control" name="category" value={form.category} onChange={onChange}
                    placeholder="e.g. Electronics, ID, Bag" />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Location</label>
                  <input className="form-control" name="location" value={form.location} onChange={onChange}
                    placeholder="e.g. Main Library, 2nd floor" />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Date</label>
                  <input type="date" className="form-control" name="eventDate" value={form.eventDate} onChange={onChange} />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Photo (optional)</label>
                <input type="file" className="form-control" accept="image/*" onChange={onPhotoChange} />
                <div className="form-text">A clear photo helps others identify the item.</div>
                {preview && (
                  <div className="mt-2">
                    <img src={preview} alt="Preview" className="photo-preview" />
                  </div>
                )}
              </div>

              <hr className="my-4" />
              <h2 className="h6 mb-2">Secret verification question *</h2>
              <p className="small text-muted mb-3">
                Ask something only the real owner would know (e.g., "What sticker is on the laptop?" or "What is the wallet's brand?").
                The answer is stored securely and used to verify claims before revealing your contact details.
              </p>

              <div className="mb-3">
                <label className="form-label">Verification question *</label>
                <input className="form-control" name="secretQuestion" value={form.secretQuestion}
                  onChange={onChange} required placeholder="e.g. What color is the keychain attached?" />
              </div>
              <div className="mb-4">
                <label className="form-label">Verification answer *</label>
                <input className="form-control" name="secretAnswer" value={form.secretAnswer}
                  onChange={onChange} required placeholder="Answer (kept private)" />
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit report'}
                </button>
                <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
