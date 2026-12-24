import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Search } from 'lucide-react';
import { Alert, Loading, PageHead, Priority, StatusBadge } from '../components/ui.jsx';
import { formatDate, useApi } from '../api.js';

const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

export function AdminComplaints() {
  const [filters, setFilters] = useState({ status: '', category: '', search: '' });
  const [typed, setTyped] = useState('');
  const categories = useApi('/complaints/categories');
  const { data, error, loading } = useApi(`/admin/complaints?${new URLSearchParams(filters)}`);
  const filtered = Object.values(filters).some(Boolean);

  // Wait until typing stops before asking the server.
  useEffect(() => {
    const timer = setTimeout(() => setFilters((old) => (old.search === typed ? old : { ...old, search: typed })), 300);
    return () => clearTimeout(timer);
  }, [typed]);

  const clear = () => { setTyped(''); setFilters({ status: '', category: '', search: '' }); };
  const pick = (name) => (event) => setFilters({ ...filters, [name]: event.target.value });

  return (
    <>
      <PageHead eyebrow="Administrator" title="All complaints" text="Pending complaints come first, with the highest priority on top.">
        <Link className="button gold" to="/admin/summary"><BarChart3 size={18} aria-hidden="true" /> View summary</Link>
      </PageHead>
      <div className="container page">
        <div className="filters">
          <label className="search">
            <span className="sr-only">Search complaints</span>
            <Search size={18} aria-hidden="true" />
            <input type="search" value={typed} onChange={(event) => setTyped(event.target.value)}
              placeholder="Search number, title, location or student" />
          </label>
          <select aria-label="Status" value={filters.status} onChange={pick('status')}>
            <option value="">All statuses</option>
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
          <select aria-label="Category" value={filters.category} onChange={pick('category')}>
            <option value="">All categories</option>
            {categories.data?.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          {filtered && <button type="button" className="button ghost small" onClick={clear}>Clear</button>}
        </div>
        <Alert>{error}</Alert>
        {!data && loading && <Loading />}
        {data?.length === 0 && (
          <div className="empty">
            <h2>{filtered ? 'No complaint matches these filters' : 'There are no complaints yet'}</h2>
            {filtered && <button type="button" className="button dark" onClick={clear}>Show all complaints</button>}
          </div>
        )}
        {data?.length > 0 && (
          <div className="table-card">
            <table className="complaints-table">
              <caption>{data.length} {data.length === 1 ? 'complaint' : 'complaints'}</caption>
              <thead>
                <tr><th>No.</th><th>Complaint</th><th>Category</th><th>Student</th><th>Priority</th><th>Status</th><th>Submitted</th></tr>
              </thead>
              <tbody>
                {data.map((item) => (
                  <tr key={item.id}>
                    <td data-label="No." className="number">{item.number}</td>
                    <td data-label="Complaint">
                      <Link to={`/complaints/${item.id}`}>{item.title}</Link>
                      <small>{item.location}</small>
                    </td>
                    <td data-label="Category">{item.category}</td>
                    <td data-label="Student">{item.student.name}<small>{item.student.loginId}</small></td>
                    <td data-label="Priority"><Priority value={item.priority} /></td>
                    <td data-label="Status"><StatusBadge status={item.status} /></td>
                    <td data-label="Submitted" className="number">{formatDate(item.createdAt, false)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
