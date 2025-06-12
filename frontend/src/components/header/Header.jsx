import React from 'react';
import './header.css'
import { Link } from "react-router";
import LoggedUserActions from '../user/LoggedUserActions';
import { useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';

function Header() {
  const navigate = useNavigate();
   const { logout } = useAuth();

  const handleLogout = () => {
    logout();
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
      onLogout={handleLogout}
    />
  </header>
  );
}
export default Header;