import React from 'react';
import './header.css'
import { Link } from "react-router";
import LoggedUserActions from '../user/LoggedUserActions';
import { logoutUser } from '../service/authService.js';
import { useNavigate } from 'react-router';

function Header() {
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
  <header className='header'>
    <h2>Match-me</h2>
    <nav>
      <Link to="/">Main page</Link>
      <Link to="/me">Profile</Link>
      <Link to="/chat">Chats</Link>
    </nav>

    <LoggedUserActions
      onLogout={handleLogout}
    />
  </header>
  );
}
export default Header;