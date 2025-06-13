import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import MainPage from './components/mainPage/MainPage.jsx'
import Profile from './components/profile/Profile.jsx'
import ChatPage from './components/chat/ChatPage.jsx'
import './styles/index.css'
import { BrowserRouter, Routes, Route, Navigate } from "react-router";

// Protected Route component to redirect unauthenticated users
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('authToken') !== null;
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <MainPage />
            </ProtectedRoute>
          } 
        />
        <Route path='/login' element={<App />} />
        <Route 
          path="/me" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        <Route
          path='/recommendations'
        />
        <Route 
          path="/chat" 
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
