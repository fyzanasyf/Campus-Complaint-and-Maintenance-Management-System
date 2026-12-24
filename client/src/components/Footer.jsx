import { Mail, MapPin, Phone } from 'lucide-react';
import logo from '../assets/cui-logo.png';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <img src={logo} alt="" width="64" height="64" />
          <h2>Campus Complaint System</h2>
          <p className="footer-campus">Sahiwal Campus</p>
          <p>Report a problem in a classroom, lab or common area and follow it until it is fixed.</p>
        </div>
        <div>
          <h3>Contact Campus</h3>
          <ul>
            <li><MapPin size={16} aria-hidden="true" /> COMSATS Road, Off GT Road, Sahiwal</li>
            <li><Phone size={16} aria-hidden="true" /> +92-40-4305001</li>
            <li><Mail size={16} aria-hidden="true" /> admissions@cuisahiwal.edu.pk</li>
          </ul>
        </div>
        <div>
          <h3>About this website</h3>
          <p>
            A student project for Software Project Management (CSE-494). It is not an official website
            of COMSATS University Islamabad.
          </p>
        </div>
      </div>
    </footer>
  );
}
