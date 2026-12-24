import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Alert, Loading, PageHead } from '../components/ui.jsx';
import { formatDate, useApi } from '../api.js';

const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

/** 30.4 -> "1 day 6 hours" */
function duration(hours) {
  if (hours === null) return '–';
  if (hours < 1) return 'under 1 hour';
  const whole = Math.round(hours);
  const days = Math.floor(whole / 24);
  const rest = whole % 24;
  const part = (count, word) => (count ? `${count} ${word}${count === 1 ? '' : 's'}` : '');
  return [part(days, 'day'), part(rest, 'hour')].filter(Boolean).join(' ');
}

/** Horizontal bars that share one scale. The number is always written beside the bar. */
function Bars({ title, rows }) {
  const largest = Math.max(1, ...rows.map(([, value]) => value));
  return (
    <section className="card">
      <h2>{title}</h2>
      <dl className="bars">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd><span className="bar" style={{ width: `${(value / largest) * 85}%` }} /><b>{value}</b></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function AdminSummary() {
  const [period, setPeriod] = useState({ from: '', to: '' });
  const params = new URLSearchParams(period);
  const { data, error } = useApi(`/admin/summary?${params}`);
  const open = data ? data.byStatus.Pending + data.byStatus['In Progress'] : 0;
  const pick = (name) => (event) => setPeriod({ ...period, [name]: event.target.value });
  const periodText = period.from || period.to
    ? `Submitted ${period.from ? `from ${formatDate(`${period.from} 00:00:00`, false)} ` : ''}${period.to ? `up to ${formatDate(`${period.to} 00:00:00`, false)}` : ''}`
    : 'All complaints since the system started';

  return (
    <>
      <PageHead eyebrow="Administrator" title="Complaint summary" text={periodText}>
        <a className="button gold" href={`/api/admin/summary.csv?${params}`}><Download size={18} aria-hidden="true" /> Download CSV</a>
        <button type="button" className="button glass" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> Print</button>
      </PageHead>
      <div className="container page">
        <div className="filters">
          <label>From <input type="date" value={period.from} max={period.to || undefined} onChange={pick('from')} /></label>
          <label>To <input type="date" value={period.to} min={period.from || undefined} onChange={pick('to')} /></label>
          {(period.from || period.to) && (
            <button type="button" className="button ghost small" onClick={() => setPeriod({ from: '', to: '' })}>Clear</button>
          )}
        </div>
        <Alert>{error}</Alert>
        {!data && !error && <Loading />}
        {data?.total === 0 && <div className="empty"><h2>No complaints were submitted in this period</h2></div>}
        {data?.total > 0 && (
          <>
            <dl className="tiles">
              <div className="tile"><dt>Total complaints</dt><dd>{data.total}</dd></div>
              <div className="tile"><dt>Still open</dt><dd>{open}</dd></div>
              <div className="tile"><dt>Resolved</dt><dd>{data.byStatus.Resolved}</dd></div>
              <div className="tile"><dt>Average time to resolve</dt><dd className="words">{duration(data.averageHoursToResolve)}</dd></div>
            </dl>
            <div className="two-columns">
              <Bars title="Complaints by status" rows={STATUSES.map((status) => [status, data.byStatus[status]])} />
              <Bars title="Complaints by category" rows={data.byCategory.map((item) => [item.category, item.total])} />
            </div>
            <div className="table-card">
              <table className="summary-table">
                <caption>Status of each category</caption>
                <thead><tr><th>Category</th>{STATUSES.map((status) => <th key={status}>{status}</th>)}<th>Total</th></tr></thead>
                <tbody>
                  {data.byCategory.map((item) => (
                    <tr key={item.category}>
                      <th scope="row">{item.category}</th>
                      {STATUSES.map((status) => <td key={status}>{item[status]}</td>)}
                      <td><b>{item.total}</b></td>
                    </tr>
                  ))}
                </tbody>
                <tfoot><tr><th scope="row">Total</th>{STATUSES.map((status) => <td key={status}>{data.byStatus[status]}</td>)}<td>{data.total}</td></tr></tfoot>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}
