import Header from "../header/Header";
import { useEffect, useState } from "react";
import useAuthCheck from '../auth/AuthChecker';
import { useNavigate } from "react-router";

const MainPage = () => {
    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    useAuthCheck({ setUser, setIsLoggedIn, setLoading });

    useEffect(() => {
        if (!loading && !isLoggedIn) {
            navigate('/login');
        }
    }, [navigate, loading, isLoggedIn])

    if (loading) {
        return <div className="loading-spinner">Loading...</div>;
    }

    return (
        <>
            <Header></Header>
            <h2>Main page</h2>
        </>
    );
}

export default MainPage;