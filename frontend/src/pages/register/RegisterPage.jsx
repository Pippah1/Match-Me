import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { createAccount } from "../../services/authService";

const RegisterPage = () => {
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const { token, user, login, logout } = useAuth();

    const navigate = useNavigate();

    const validateForm = () => {
        if (!email || !username || !password || !confirmPassword) {
            setError("All fields are required.");
            return false;
        }
        
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return false;
        }
        
        if (password.length < 6) {
            setError("Password must be at least 6 characters long.");
            return false;
        }
        
        if (username.length < 3) {
            setError("Username must be at least 3 characters long.");
            return false;
        }
        
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        
        if (!validateForm()) {
            return;
        }
        
        setLoading(true);
        
        try {
            await createAccount(email, username, password);
            setSuccess(true);
            setTimeout(() => {
                navigate("/login");
            }, 2000);
        } catch (err) {
            setError("Failed to create account. Email or username might already exist.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (token) {
            const timer = setTimeout(() => {
                navigate("/");
            }, 750);

            return () => clearTimeout(timer);
        }
    }, [token, navigate]);

    if (token) {
        return (
            <div className="app-container">
                <div className="main-content flex flex-center" style={{ minHeight: '100vh' }}>
                    <div className="page-container text-center">
                        <div className="spinner" style={{ margin: '0 auto 1rem' }}></div>
                        <h1 className="text-yellow">Already logged in!</h1>
                        <p className="text-gray">Redirecting to homepage...</p>
                    </div>
                </div>
            </div>
        )
    }

    if (success) {
        return (
            <div className="app-container">
                <div className="main-content flex flex-center" style={{ minHeight: '100vh' }}>
                    <div className="page-container text-center">
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
                        <h1 className="text-yellow">Account Created Successfully!</h1>
                        <p className="text-gray">Redirecting to login page...</p>
                        <div className="spinner" style={{ margin: '1rem auto' }}></div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="app-container">
            <div className="main-content flex flex-center" style={{ minHeight: '100vh' }}>
                <div className="page-container" style={{ maxWidth: '400px', width: '100%' }}>
                    <div className="text-center mb-4">
                        <h1 style={{ marginBottom: '0.5rem' }}>Join MatchMe</h1>
                        <p className="text-gray">Create your account and start connecting with amazing people.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email" className="form-label">Email address</label>
                            <input 
                                onChange={e => setEmail(e.target.value)}
                                type="email" 
                                id="email" 
                                className="form-input"
                                placeholder="Enter your email"
                                autoComplete="email"
                                required
                                disabled={loading}
                                value={email}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="username" className="form-label">Username</label>
                            <input 
                                onChange={e => setUsername(e.target.value)}
                                type="text" 
                                id="username" 
                                className="form-input"
                                placeholder="Choose a username"
                                autoComplete="username"
                                required
                                disabled={loading}
                                value={username}
                                minLength={3}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password" className="form-label">Password</label>
                            <input 
                                onChange={e => setPassword(e.target.value)}
                                type="password" 
                                id="password" 
                                className="form-input"
                                placeholder="Create a password"
                                autoComplete="new-password"
                                required
                                disabled={loading}
                                value={password}
                                minLength={6}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                            <input 
                                onChange={e => setConfirmPassword(e.target.value)}
                                type="password" 
                                id="confirmPassword" 
                                className="form-input"
                                placeholder="Confirm your password"
                                autoComplete="new-password"
                                required
                                disabled={loading}
                                value={confirmPassword}
                                minLength={6}
                            />
                        </div>

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <button 
                            type="submit" 
                            style={{ width: '100%', marginBottom: '1.5rem' }}
                            disabled={loading || !email || !username || !password || !confirmPassword}
                        >
                            {loading ? (
                                <>
                                    <div className="spinner" style={{ width: '20px', height: '20px', margin: '0 8px 0 0' }}></div>
                                    Creating Account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </button>

                        <div className="text-center">
                            <p className="text-gray">
                                Already have an account?{' '}
                                <Link to="/login" className="text-yellow">
                                    Sign in here
                                </Link>
                            </p>
                        </div>
                    </form>

                    <div className="text-center mt-4" style={{ 
                        padding: '1rem', 
                        background: 'var(--tertiary-black)', 
                        borderRadius: 'var(--border-radius)',
                        border: '1px solid var(--primary-yellow)'
                    }}>
                        <p className="text-yellow mb-2"><strong>Requirements</strong></p>
                        <p className="text-gray" style={{ fontSize: '0.9rem' }}>
                            • Username: At least 3 characters<br />
                            • Password: At least 6 characters<br />
                            • Valid email address
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default RegisterPage;