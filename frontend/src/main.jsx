import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import MainPage from './components/mainPage/MainPage.jsx'
import Profile from './components/profile/Profile.jsx'
import './styles/index.css'
import { BrowserRouter, Routes, Route } from "react-router";
import AuthProvider from './context/AuthContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>    
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path='/login' element={<App />}></Route>
          <Route path='/register'></Route>
          <Route path="/me" element={<Profile />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
