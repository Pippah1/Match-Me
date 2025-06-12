import { useState } from 'react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import { loginUser, registerUser } from '../service/authService';

const AuthContainer = ({ onLoginSuccess, onCancelAuth }) => {
  const [authMode, setAuthMode] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const handleLogin = async (userData) => {
    try {
      setLoading(true);
      setError('');
      
      // Call the backend API for login
      const response = await loginUser(userData.email, userData.password);
      
      // Store the auth token in localStorage
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      console.log('Login successful, redirecting to main page...');
      
      // Notify the parent component of successful login
      if (typeof onLoginSuccess === 'function') {
        onLoginSuccess(response.user);
      } else {
        // Fallback if callback isn't provided
        window.location.href = '/';
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Login failed. Please try again.');
      // Don't call onLoginSuccess if login failed
    } finally {
      setLoading(false);
    }
  };
  const handleRegister = async (userData) => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Attempting to register user:', userData.username);
      
      // Call the backend API for registration
      const response = await registerUser(
        userData.username, 
        userData.email, 
        userData.password
      );
      
      console.log('Registration response:', response);
      
      if (!response || !response.token) {
        throw new Error('Invalid response from server');
      }
      
      // Store the auth token in localStorage
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      console.log('Registration successful, redirecting to main page...');
      
      // Notify the parent component of successful registration
      onLoginSuccess(response.user);
    } catch (err) {
      console.error('Registration error details:', err);
      const errorMessage = err.response?.data?.message || 
                          (err.message || 'Registration failed. Please try again.');
      setError(errorMessage);
      // Don't call onLoginSuccess if registration failed
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {error && <div className="auth-error global-error">{error}</div>}
      
      {authMode === 'login' ? (
        <LoginForm 
          onLogin={handleLogin}
          onCancel={onCancelAuth}
          onSwitchToRegister={() => setAuthMode('register')}
          loading={loading}
        />
      ) : (
        <RegisterForm
          onRegister={handleRegister}
          onCancel={onCancelAuth}
          onSwitchToLogin={() => setAuthMode('login')}
          loading={loading}
        />
      )}
    </div>
  );
};

export default AuthContainer;
