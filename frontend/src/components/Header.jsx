import './header.css'
import { Link } from "react-router";
import { useAuth } from '../contexts/AuthContext.jsx';

function Header() {
  const { token, user, logout } = useAuth();

  return (
  <header className='header'>
    <h2>Match-me</h2>
    <nav>
      <Link to="/">Main page</Link>
      <Link to="/recommendations">Recommendations</Link>
      <Link to="/connections">Connections</Link>
    </nav>

    <button onClick={logout}>logout</button>
  </header>
  );
}
export default Header;