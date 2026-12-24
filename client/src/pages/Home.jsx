import { Link } from 'react-router-dom';
import { ArrowRight, Armchair, DoorOpen, Droplets, FlaskConical, Wifi, Zap } from 'lucide-react';
import aerial from '../assets/campus-aerial.jpg';
import library from '../assets/campus-library.jpg';
import { homeFor, useSession } from '../session.jsx';

const FACILITIES = [
  [DoorOpen, 'Classrooms', 'Projectors, whiteboards, doors and lighting.'],
  [FlaskConical, 'Laboratories', 'Lab computers, instruments and software.'],
  [Armchair, 'Furniture', 'Broken chairs, desks, tables and cupboards.'],
  [Zap, 'Electricity', 'Sockets, fans, lights and air conditioners.'],
  [Wifi, 'Internet', 'Weak Wi-Fi, slow speed and dead network points.'],
  [Droplets, 'Other', 'Water coolers, washrooms and cleanliness.'],
];

const STEPS = [
  ['Submit', 'Log in, choose the type of problem and write where it is.'],
  ['Review', 'The maintenance office reads the complaint and starts the work.'],
  ['Follow', 'Each change of status appears on your complaint with a remark.'],
];

export function Home() {
  const { user } = useSession();
  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="pill">COMSATS University Islamabad</p>
          <h1><span className="white">Sahiwal <em>Campus</em></span> Complaints, <b>Heard and Fixed.</b></h1>
          <p className="lead">
            Something broken in your classroom or lab? Report it here and see exactly
            what is being done about it.
          </p>
          <div className="hero-actions">
            {user ? (
              <Link className="button gold" to={homeFor(user)}>
                {user.role === 'admin' ? 'View all complaints' : 'View my complaints'}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link className="button gold" to="/new-complaint">
                  Submit a complaint <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link className="button glass" to="/register">Create an account</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="photo-pair">
            <img src={library} alt="Library reading hall at the Sahiwal Campus" />
            <img src={aerial} alt="Sahiwal Campus buildings seen from above" />
          </div>
          <div>
            <p className="eyebrow">How it works</p>
            <h2>From broken to fixed, <em>in three steps.</em></h2>
            <ol className="steps">
              {STEPS.map(([title, text]) => (
                <li key={title}><div><h3>{title}</h3><p>{text}</p></div></li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section tinted">
        <div className="container">
          <p className="eyebrow center">Campus facilities</p>
          <h2 className="center">What can you report?</h2>
          <div className="facility-grid">
            {FACILITIES.map(([Icon, title, text]) => (
              <article key={title} className="facility">
                <span><Icon size={22} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
