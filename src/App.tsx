import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import ClientDetails from './pages/ClientDetails';
import BetaTesters from './pages/BetaTesters';
import BetaApplications from './pages/BetaApplications';
import BetaApplicationDetails from './pages/BetaApplicationDetails';
import Billing from './pages/Billing';
import Settings from './pages/Settings';
import BetaSetup from './pages/BetaSetup';
import ProtectedRoute from './components/layout/ProtectedRoute';
import './index.css';

import { UIProvider } from './contexts/UIContext';
import { AddClientModal } from './components/clients/AddClientModal';

function App() {
  return (
    <UIProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <AddClientModal />
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />

          <Route path="/clients" element={
            <ProtectedRoute>
              <Clients />
            </ProtectedRoute>
          } />

          <Route path="/beta" element={
            <ProtectedRoute>
              <BetaTesters />
            </ProtectedRoute>
          } />

          <Route path="/beta/applications" element={
            <ProtectedRoute>
              <BetaApplications />
            </ProtectedRoute>
          } />

          <Route path="/beta/applications/:id" element={
            <ProtectedRoute>
              <BetaApplicationDetails />
            </ProtectedRoute>
          } />

          <Route path="/billing" element={
            <ProtectedRoute>
              <Billing />
            </ProtectedRoute>
          } />

          <Route path="/settings" element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } />

          <Route path="/clients/:id" element={
            <ProtectedRoute>
              <ClientDetails />
            </ProtectedRoute>
          } />

          <Route path="/analytics" element={
            <ProtectedRoute>
              <div className="text-center py-12">
                <h1 className="text-2xl font-bold">Analytics</h1>
                <p className="text-gray-600 mt-2">Page en construction</p>
              </div>
            </ProtectedRoute>
          } />

          <Route path="/setup" element={<BetaSetup />} />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </UIProvider>
  );
}

export default App;
