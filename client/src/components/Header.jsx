import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import logo from '../assets/cui-logo.png';
import { useSession } from '../session.jsx';

const LINKS = {
  guest: [['/', 'Home']],
  student: [['/', 'Home'], ['/my-complaints', 'My Complaints'], ['/new-complaint', 'New Complaint']],
  admin: [['/', 'Home'], ['/admin', 'All Complaints'], ['/admin/summary', 'Summary']],
};

export function Header() {
  const { user, ready, logout } = useSession();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className={`site-header ${pathname === '/' ? 'over-hero' : ''}`}>
      <div className="navbar">
        <Link to="/" className="brand">
          <img src={logo} alt="COMSATS University Islamabad logo" width="46" height="46" />
          <span>
            <strong>COMSATS</strong>
            <small>Sahiwal Campus</small>
          </span>
        </Link>
        <button type="button" className="menu-button" aria-expanded={open} aria-controls="menu"
          aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <div id="menu" className={`menu ${open ? 'open' : ''}`}>
          <nav aria-label="Main">
            {LINKS[user?.role ?? 'guest'].map(([to, label]) => (
              <NavLink key={to} to={to} end>{label}</NavLink>
            ))}
          </nav>
          {ready && (user ? (
            <div className="account">
              <span className="who"><b>{user.fullName}</b><small>{user.loginId}</small></span>
              <button type="button" className="button dark small"
                onClick={async () => { await logout(); navigate('/'); }}>
                <LogOut size={16} aria-hidden="true" /> Log out
              </button>
            </div>
          ) : (
            <div className="account">
              <Link className="button ghost small" to="/register">Register</Link>
              <Link className="button dark small" to="/login">Log in</Link>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
