import { AlertCircle, CheckCircle2, Clock, Loader2, Wrench, XCircle } from 'lucide-react';

const STATUS_LOOK = {
  Pending: ['pending', Clock],
  'In Progress': ['progress', Wrench],
  Resolved: ['resolved', CheckCircle2],
  Rejected: ['rejected', XCircle],
};

export function StatusBadge({ status }) {
  const [look, Icon] = STATUS_LOOK[status];
  return <span className={`badge ${look}`}><Icon size={14} aria-hidden="true" />{status}</span>;
}

export const Priority = ({ value }) => (
  <span className={`priority ${value.toLowerCase()}`}>{value}</span>
);

export function Alert({ children }) {
  if (!children) return null;
  return <p className="alert" role="alert"><AlertCircle size={18} aria-hidden="true" />{children}</p>;
}

export const Loading = () => (
  <p className="loading" role="status"><Loader2 size={20} aria-hidden="true" /> Loading…</p>
);

export function PageHead({ eyebrow, title, text, children }) {
  return (
    <div className="page-head">
      <div className="container">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          {text && <p>{text}</p>}
        </div>
        {children && <div className="page-actions">{children}</div>}
      </div>
    </div>
  );
}

/** A label, one input and its message. The input is passed as a function. */
export function Field({ id, label, hint, error, children }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={`field ${error ? 'invalid' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children({ id, name: id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })}
      {error ? <small id={`${id}-error`} className="field-error">{error}</small>
        : hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}
