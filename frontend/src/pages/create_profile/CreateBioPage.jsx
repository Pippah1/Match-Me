import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Link, useNavigate } from "react-router";

export const CreateBioPage = () => {
    const { token, user, login, logout } = useAuth();

    return (
        <div>
            <h1>Create bio</h1>
            <button onClick={logout}>logout</button>
        </div>
    )
}

export default CreateBioPage;