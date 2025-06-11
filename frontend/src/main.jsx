import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import Me from './components/profile/Profile.jsx'
import './styles/index.css'
import { BrowserRouter, Routes, Route } from "react-router";
import AuthProvider from './context/AuthContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path='/login' element={<App />}></Route>
          <Route path='/register'></Route>
          <Route path="/me" element={<Me />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
