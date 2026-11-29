import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Layout() {
  const { user, logout } = useAuth();
  return <div className="app-shell"><header className="topbar"><Link className="brand" to="/">✚ MediMate</Link><nav><NavLink to="/">Dashboard</NavLink><NavLink to="/schedule">Schedule</NavLink><NavLink to="/members">Family</NavLink><NavLink to="/reports">Reports</NavLink></nav><div className="profile"><span>{user?.name} · {user?.role}</span><button className="small secondary" onClick={logout}>Logout</button></div></header><main className="container"><Outlet /></main><footer>Made for better family care · Reminder tracker only, not medical advice</footer></div>;
}
