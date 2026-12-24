import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@context/AuthContext';
import { ChatProvider } from '@context/ChatContext';
import { ThemeProvider as UIProvider } from '@context/ThemeContext';
import { useAuth } from '@hooks/useAuth';
import Layout from '@components/layout/Layout';
import ProtectedRoute from '@components/auth/ProtectedRoute';
import { LoadingSpinner } from '@components/common/LoadingSpinner';

// Pages
import Dashboard from '@pages/dashboard/Dashboard';
import Chat from '@pages/chat/Chat';
import Auth from '@pages/auth/Auth';
import Settings from '@pages/settings/Settings';
import NotFound from '@pages/NotFound';
import Search from '@pages/Search';
import History from '@pages/History';

function App() {
  return (
    <UIProvider>
      <AuthProvider>
       <ChatProvider>
        <div className="min-h-screen flex flex-col">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--surface)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
                borderRadius: '0.5rem',
              },
              success: {
                background: 'var(--success)',
                color: 'white',
              },
              error: {
                background: 'var(--error)',
                color: 'white',
              },
              loading: {
                background: 'var(--primary)',
                color: 'white',
              },
            }}
          />
          <Routes>
            <Route path="/auth/:mode?" element={<Auth />} />
            <Route path="/search" element={<ProtectedRoute><Layout><Search /></Layout></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><Layout><History /></Layout></ProtectedRoute>} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/chat/:assistantId/:conversationId?"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Chat />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
       </ChatProvider>
      </AuthProvider>
    </UIProvider>
  );
}

export default App;
