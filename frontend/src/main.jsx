import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import Hello from './components/test/test.jsx'
import './styles/index.css'
import { BrowserRouter, Routes, Route } from "react-router";
import AuthProvider from './context/AuthContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/test" element={<Hello />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
