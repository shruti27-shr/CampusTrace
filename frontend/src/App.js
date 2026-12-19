import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BrowseItems from './pages/BrowseItems';
import ReportItem from './pages/ReportItem';
import ItemDetail from './pages/ItemDetail';

function Home() {
  return (
    <div>
      <div className="hero mb-4">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <p className="text-uppercase small mb-2" style={{ letterSpacing: 1, opacity: 0.9 }}>Campus community</p>
            <h1 className="display-6 fw-bold mb-3">Lost something? Found something? Let's reunite it.</h1>
            <p className="lead mb-4" style={{ maxWidth: 760, opacity: 0.95 }}>
              Report lost or found items, search by keyword, and securely verify ownership with a secret question before contact details are shared.
            </p>
            <div className="d-flex gap-2 flex-wrap">
              <a className="btn btn-light btn-lg" href="/browse">Browse items</a>
              <a className="btn btn-outline-light btn-lg" href="/report">Report an item</a>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h3 className="h5">Report with a photo</h3>
              <p className="text-muted mb-0">Post a lost or found item with details and a photo so others can recognize it quickly.</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h3 className="h5">Search &amp; filter</h3>
              <p className="text-muted mb-0">Find items by keyword, category, location, type, and status.</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h3 className="h5">Verify before contact</h3>
              <p className="text-muted mb-0">A secret question protects privacy. Contact info is revealed only after a correct answer.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-vh-100 d-flex flex-column">
          <Navbar />
          <main className="container py-4 flex-grow-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/browse" element={<BrowseItems />} />
              <Route path="/items/:id" element={<ItemDetail />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/report"
                element={
                  <ProtectedRoute>
                    <ReportItem />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="border-top py-3 bg-white">
            <div className="container small text-muted d-flex justify-content-between flex-wrap gap-2">
              <span>CampusTrace</span>
              <span>© CampusTrace • Campus Lost &amp; Found Portal</span>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}
