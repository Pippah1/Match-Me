import { useAuth } from "../../contexts/AuthContext";
import { useState } from "react";
import { Link } from "react-router";

const LoginPage = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const { token, user, login, logout } = useAuth();

    const handleSubmit = (e) => {
        e.preventDefault();
        login(email, password);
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