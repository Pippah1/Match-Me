import { useAuth } from "../../contexts/AuthContext";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const LoginPage = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const { token, user, login, logout } = useAuth();

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        
        try {
            await login(email, password);
        } catch (err) {
            setError("Invalid email or password. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (token) {
            const timer = setTimeout(() => {
                navigate("/");
            }, 500);

            return () => clearTimeout(timer);
        }
    }, [token, navigate]);

    if (token) {
        return (
            <div className="app-container">
                <div className="main-content flex flex-center" style={{ minHeight: '100vh' }}>
                    <div className="page-container text-center">
                        <div className="spinner" style={{ margin: '0 auto 1rem' }}></div>
                        <h1 className="text-yellow">Logged in successfully!</h1>
                        <p className="text-gray">Redirecting to homepage...</p>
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
                        <h1 style={{ marginBottom: '0.5rem' }}>MatchMe</h1>
                        <p className="text-gray">Welcome back! Please sign in to your account.</p>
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
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password" className="form-label">Password</label>
                            <input 
                                onChange={e => setPassword(e.target.value)}
                                type="password" 
                                id="password" 
                                className="form-input"
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                                disabled={loading}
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
                            disabled={loading || !email || !password}
                        >
                            {loading ? (
                                <>
                                    <div className="spinner" style={{ width: '20px', height: '20px', margin: '0 8px 0 0' }}></div>
                                    Signing in...
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>

                        <div className="text-center">
                            <p className="text-gray">
                                Don't have an account?{' '}
                                <Link to="/register" className="text-yellow">
                                    Create one here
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
                        <p className="text-yellow mb-2"><strong>Demo Account</strong></p>
                        <p className="text-gray" style={{ fontSize: '0.9rem' }}>
                            Email: admin@gmail.com<br />
                            Password: admin
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default LoginPage;