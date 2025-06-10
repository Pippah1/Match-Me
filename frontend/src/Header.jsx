import React from 'react';
import './styles/header.css'

function Header() {
    return (
    <header className="header-buttons">
      <button className="hbutton">
        Hot singles
      </button>
      <button className="hbutton">
        Chats
      </button>
      <button className="hbutton">
        Account
      </button>
    </header>

    );
}
export default Header;