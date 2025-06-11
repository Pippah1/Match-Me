import React from 'react';
import './styles/header.css'
import { Link } from "react-router";

function Header() {
    return (
    <nav>
      <Link to="/">Hot Singles</Link> | 
      <Link to="/test"> Chats</Link> | 
      <Link to="/somewhere"> Account</Link>
    </nav>
  );
}
export default Header;