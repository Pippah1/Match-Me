const LoggedUserActions = ({ onAccountClick, onLogout }) => {
  return (
    <div className="account-button-container">
        <button 
          className="account-button" 
          onClick={onAccountClick}
        >
            {`My Profile`}
        </button>
        <button 
          className="account-button logout-button" 
          onClick={onLogout}
        >
          Logout
        </button>
    </div>
  );
};

export default LoggedUserActions;