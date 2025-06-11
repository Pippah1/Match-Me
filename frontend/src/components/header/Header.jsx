import React from 'react';
import './header.css'
import { Link } from "react-router";
import LoggedUserActions from '../user/LoggedUserActions';
import { logoutUser } from '../service/authService.js';
import { useNavigate } from 'react-router';

function Header({ user, onAccountClick }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
  <header className='header'>
    <nav>
      <Link to="/">Main page</Link> | 
      <Link to="/me"> Profile</Link> |
      <Link to="/chat"> Chats</Link>
    </nav>

    <LoggedUserActions
      onAccountClick={onAccountClick}
      onLogout={handleLogout}
    />
  </header>
  );
}
export default Header;