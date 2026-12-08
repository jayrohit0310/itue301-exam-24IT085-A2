import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, logout } = useAuth();

  return (
    <header className="topbar">
      <Link className="brand" to="/">SwiftParcel<span>.</span></Link>
      <nav aria-label="Main navigation">
        {customer && (
          <>
            <Link to="/book">Book parcel</Link>
            <Link to="/my-parcels">My parcels</Link>
            {role === 'agent' && <Link to="/agent">Agent panel</Link>}
            <button className="nav-logout" onClick={logout} type="button">Sign out</button>
          </>
        )}
      </nav>
    </header>
  );
}
