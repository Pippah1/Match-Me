import { useAuth } from "../../contexts/AuthContext";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";

const LoginPage = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const { token, user, login, logout } = useAuth();

    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        login(email, password);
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
                <h2>Login</h2>
                <div>
                    <label htmlFor="email">Email address :</label>
                    <input onChange={e => {setEmail(e.target.value)}} type="email" id="email" autoComplete="on"/>
                </div>
                <div>
                    <label htmlFor="password">Password :</label>
                    <input onChange={e => {setPassword(e.target.value)}} type="password" id="password" autoComplete="on"/>
                </div>
                <button type="submit">LOG IN</button>
                <p>Don't have an account?<Link to={'/register'}>Create an account</Link></p>
            </form>
        </div>
    )
}

export default LoginPage;