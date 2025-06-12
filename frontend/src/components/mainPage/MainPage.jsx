import Header from "../header/Header";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router";

const MainPage = () => {
    const { user, isLoggedIn, loading } = useAuth();
    const navigate = useNavigate();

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
            <h1>{user?.username}</h1>
        </>
    );
}

export default MainPage;