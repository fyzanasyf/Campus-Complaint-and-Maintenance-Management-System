import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Alert, Field, Loading, PageHead, Priority, StatusBadge } from '../components/ui.jsx';
import { api, formatDate, useApi } from '../api.js';
import { homeFor, useSession } from '../session.jsx';
import { useForm } from '../useForm.js';

function StatusForm({ complaint, onSaved }) {
  const form = useForm({ status: '', remark: '' }, async (values) => {
    await api(`/admin/complaints/${complaint.id}/status`, { method: 'PATCH', body: values });
    onSaved(values.status);
  });
  return (
    <form className="card" onSubmit={form.submit}>
      <h2>Update status</h2>
      <Alert>{form.message}</Alert>
      <Field id="status" label="New status">
        {(props) => (
          <select {...props} {...form.bind('status')} required>
            <option value="">Select</option>
            {complaint.nextStatuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        )}
      </Field>
      <Field id="remark" label="Remark for the student" hint="Required when you reject or reopen a complaint">
        {(props) => <textarea {...props} {...form.bind('remark')} rows={3} maxLength={500} />}
      </Field>
      <button className="button dark wide" disabled={form.busy}>{form.busy ? 'Saving…' : 'Save status'}</button>
    </form>
  );
}

export function ComplaintDetail() {
  const { id } = useParams();
  const { user } = useSession();
  const { state } = useLocation();
  const { data, error, reload } = useApi(`/complaints/${id}`);
  const [saved, setSaved] = useState('');
  const notice = saved ? `Status changed to "${saved}". The student can see it now.`
    : state?.submitted && data ? `Your complaint was submitted. Its number is ${data.number}.` : '';

  return (
    <>
      <PageHead eyebrow={data ? `Complaint ${data.number}` : 'Complaint'} title={data?.title ?? ' '}>
        <Link className="button glass" to={homeFor(user)}><ArrowLeft size={18} aria-hidden="true" /> All complaints</Link>
      </PageHead>
      <div className="container page">
        <Alert>{error}</Alert>
        {!data && !error && <Loading />}
        {notice && <p className="success" role="status"><CheckCircle2 size={18} aria-hidden="true" />{notice}</p>}
        {data && (
          <div className="detail-grid">
            <div>
              <section className="card">
                <div className="card-title"><h2>Details</h2><StatusBadge status={data.status} /></div>
                <p className="description">{data.description}</p>
                <dl className="facts">
                  <div><dt>Category</dt><dd>{data.category}</dd></div>
                  <div><dt>Location</dt><dd>{data.location}</dd></div>
                  <div><dt>Priority</dt><dd><Priority value={data.priority} /></dd></div>
                  <div><dt>Submitted</dt><dd>{formatDate(data.createdAt)}</dd></div>
                  {user.role === 'admin' && (
                    <div className="full">
                      <dt>Student</dt>
                      <dd>{data.student.name} ({data.student.loginId}), {data.student.department}</dd>
                    </div>
                  )}
                </dl>
              </section>
            </div>
            <aside>
              {user.role === 'admin' && data.nextStatuses.length > 0 && (
                // The key gives an empty form again after each saved change.
                <StatusForm key={data.history.length} complaint={data} onSaved={(status) => { setSaved(status); reload(); }} />
              )}
              <section className="card">
                <h2>Progress</h2>
                <ol className="timeline">
                  {data.history.map((entry) => (
                    <li key={entry.id}>
                      <StatusBadge status={entry.status} />
                      {entry.remark && <p>{entry.remark}</p>}
                      <small>{formatDate(entry.changedAt)} · {entry.changedBy}</small>
                    </li>
                  ))}
                </ol>
              </section>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
