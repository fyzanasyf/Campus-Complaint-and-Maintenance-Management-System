import { Link } from 'react-router-dom';
import { ChevronRight, MapPin, Plus } from 'lucide-react';
import { Alert, Loading, PageHead, StatusBadge } from '../components/ui.jsx';
import { formatDate, useApi } from '../api.js';

const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

export function MyComplaints() {
  const { data, error } = useApi('/complaints/mine');
  return (
    <>
      <PageHead eyebrow="Student" title="My complaints" text="Open a complaint to read the remarks of the maintenance office.">
        <Link className="button gold" to="/new-complaint"><Plus size={18} aria-hidden="true" /> New complaint</Link>
      </PageHead>
      <div className="container page">
        <Alert>{error}</Alert>
        {!data && !error && <Loading />}
        {data?.length === 0 && (
          <div className="empty">
            <h2>You have not submitted a complaint yet</h2>
            <p>When something on campus needs repair, report it and it will appear here.</p>
            <Link className="button dark" to="/new-complaint">Submit your first complaint</Link>
          </div>
        )}
        {data?.length > 0 && (
          <>
            <dl className="tiles">
              {STATUSES.map((status) => (
                <div key={status} className="tile">
                  <dt>{status}</dt>
                  <dd>{data.filter((item) => item.status === status).length}</dd>
                </div>
              ))}
            </dl>
            <ul className="complaint-list">
              {data.map((item) => (
                <li key={item.id}>
                  <Link to={`/complaints/${item.id}`}>
                    <div>
                      <p className="meta">{item.number} · {item.category} · {formatDate(item.createdAt, false)}</p>
                      <h2>{item.title}</h2>
                      <p className="place"><MapPin size={15} aria-hidden="true" /> {item.location}</p>
                    </div>
                    <StatusBadge status={item.status} />
                    <ChevronRight size={20} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
