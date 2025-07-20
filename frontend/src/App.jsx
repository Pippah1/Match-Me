import './styles/App.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import LoginPage from "./pages/login/LoginPage";
import RegisterPage from "./pages/register/RegisterPage";
import HomePage from "./pages/homepage/HomePage";
import CreateUser from "./pages/create_profile/CreateUser";
import CreatePreferences from './pages/create_profile/CreatePreferences';
import RecommendationsPage from './pages/recommendations/RecommendationsPage';
import ConnectionsPage from './pages/connections/ConnectionsPage';
import CreateBotsPage from './pages/botPage/botPage';
import ChatPage from './pages/chat/ChatPage';

function PrivateRoute({ children }) {
  const { token } = useAuth();

  if (!token) {
    return <Navigate to="/login" />;
  }

  return children;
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
                  <HomePage />
              </PrivateRoute>           
            } />

            <Route path="/recommendations" element={            
              <PrivateRoute> 
                <RecommendationsPage />
              </PrivateRoute>           
            } />

            <Route path="/connections" element={            
              <PrivateRoute>
                  <ConnectionsPage />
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

            <Route path="/create-bots" element={
              <PrivateRoute>
                <CreateBotsPage/>
              </PrivateRoute>
            } />

            <Route path="/chat/:userId" element={
              <PrivateRoute>
                <ChatPage/>
              </PrivateRoute>
            } />

        </Routes> 
      </Router>
    </AuthProvider>
  )
}

export default App;