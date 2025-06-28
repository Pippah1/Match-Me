import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Link, useNavigate } from "react-router";
import { createAccount } from "../../services/authService";

const RegisterPage = () => {
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const { token, user, login, logout } = useAuth();

    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        createAccount(email, username, password);
        navigate("/login");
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
            <div>
                <h1>Logged in</h1>
                <h1>Redirecting to homepage...</h1>
            </div>
        )
    }

    return (
        <div>
            <form onSubmit={handleSubmit}>
                <h2>Register</h2>
                <div>
                    <label htmlFor="email">Email address :</label>
                    <input onChange={e => {setEmail(e.target.value)}} type="email" id="email" autoComplete="on"/>
                </div>
                <div>
                    <label htmlFor="username">Username :</label>
                    <input onChange={e => {setUsername(e.target.value)}} type="text" id="username" autoComplete="on"/>
                </div>
                <div>
                    <label htmlFor="password">Password :</label>
                    <input onChange={e => {setPassword(e.target.value)}} type="password" id="password" autoComplete="on"/>
                </div>
                <button type="submit">Register</button>
                <p>Already have an account?<Link to={'/login'}>Login here!</Link></p>
            </form>
        </div>
    )
}

export default RegisterPage;