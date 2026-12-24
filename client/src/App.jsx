import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { homeFor, useSession } from './session.jsx';
import { Header } from './components/Header.jsx';
import { Footer } from './components/Footer.jsx';
import { Home } from './pages/Home.jsx';
import { Login } from './pages/Login.jsx';
import { Register } from './pages/Register.jsx';
import { MyComplaints } from './pages/MyComplaints.jsx';
import { NewComplaint } from './pages/NewComplaint.jsx';
import { ComplaintDetail } from './pages/ComplaintDetail.jsx';
import { AdminComplaints } from './pages/AdminComplaints.jsx';
import { AdminSummary } from './pages/AdminSummary.jsx';

/** Shows a page only to the right role. The server checks the role again. */
function Only({ role, children }) {
  const { user, ready } = useSession();
  const location = useLocation();
  if (!ready) return null;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return children;
}

/** Login and registration make no sense for somebody who is already logged in. */
function Guest({ children }) {
  const { user, ready } = useSession();
  const { state } = useLocation();
  if (!ready) return null;
  return user ? <Navigate to={state?.from ?? homeFor(user)} replace /> : children;
}

export function App() {
  const { pathname } = useLocation();
  // The braces matter: newer browsers return a value from scrollTo, and React
  // would try to use that value as a clean-up function.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Guest><Login /></Guest>} />
          <Route path="/register" element={<Guest><Register /></Guest>} />
          <Route path="/my-complaints" element={<Only role="student"><MyComplaints /></Only>} />
          <Route path="/new-complaint" element={<Only role="student"><NewComplaint /></Only>} />
          <Route path="/complaints/:id" element={<Only><ComplaintDetail /></Only>} />
          <Route path="/admin" element={<Only role="admin"><AdminComplaints /></Only>} />
          <Route path="/admin/summary" element={<Only role="admin"><AdminSummary /></Only>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
