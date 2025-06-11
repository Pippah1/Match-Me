import { Link } from "react-router";

function NavBar() {
  return (
    <nav>
      <Link to="/">Home</Link> | 
      <Link to="/test">About</Link>
    </nav>
  );
}