import './styles/App.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { useLocation } from "react-router";
import LoginPage from "./pages/login/LoginPage";
import RegisterPage from "./pages/register/RegisterPage";
import HomePage from "./pages/homepage/HomePage";
import CreateUser from "./pages/create_profile/CreateUser";
import CreatePreferences from './pages/create_profile/CreatePreferences';
import RecommendationsPage from './pages/recommendations/RecommendationsPage';
import ConnectionsPage from './pages/connections/ConnectionsPage';

function PrivateRoute({ children }) {
  const { token, userBio, loading } = useAuth();

  const location = useLocation(); 

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (!userBio && location.pathname !== "/complete-user") {
    return <Navigate to="/complete-user" />;
  }

  return children;
}

function CompleteProfileRoute({ children }) {
  const { userBio } = useAuth();
  return userBio ? children : <Navigate to="/complete-user" />;
}

function App() {

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

            <Route path="/" element={            
              <PrivateRoute>
                <CompleteProfileRoute>
                  <HomePage />
                </CompleteProfileRoute>
              </PrivateRoute>           
            } />

            <Route path="/recommendations" element={            
              <PrivateRoute>
                <CompleteProfileRoute>
                  <RecommendationsPage />
                </CompleteProfileRoute>
              </PrivateRoute>           
            } />

            <Route path="/connections" element={            
              <PrivateRoute>
                <CompleteProfileRoute>
                  <ConnectionsPage />
                </CompleteProfileRoute>
              </PrivateRoute>           
            } />
            
            <Route path="/complete-user" element={
              <PrivateRoute>
                <CreateUser/>
              </PrivateRoute>
            } />

            <Route path="/complete-preferences" element={
              <PrivateRoute>
                <CreatePreferences/>
              </PrivateRoute>
            } />

        </Routes> 
      </Router>
    </AuthProvider>
  )
}

export default App;