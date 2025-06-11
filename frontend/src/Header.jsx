import React from 'react';
import './styles/header.css'
import { Link } from "react-router";

function Header() {
    return (
    <nav>
      <Link to="/">Home</Link> | 
      <Link to="/test">Test</Link>
    </nav>
  );
}
export default Header;