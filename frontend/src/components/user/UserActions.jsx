const UserActions = ({ isLoggedIn, user, onAccountClick, onLogout }) => {
  return (
    <div className="account-button-container">
      <button 
        className="account-button" 
        onClick={onAccountClick}
      >
        {isLoggedIn ? `My Profile (${user?.email})` : 'Login / Create Account'}
      </button>
      
      {isLoggedIn && (
        <button 
          className="account-button logout-button" 
          onClick={onLogout}
        >
          Logout
        </button>
      )}
    </div>
  );
};

export default UserActions;
