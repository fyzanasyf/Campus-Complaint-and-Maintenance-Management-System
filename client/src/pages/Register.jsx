import { Link } from 'react-router-dom';
import { Alert, Field } from '../components/ui.jsx';
import { useApi } from '../api.js';
import { useSession } from '../session.jsx';
import { useForm } from '../useForm.js';

export function Register() {
  const { register } = useSession();
  const departments = useApi('/auth/departments');
  const form = useForm({ fullName: '', loginId: '', email: '', department: '', password: '' }, register);
  const { errors, bind } = form;

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-photo"><p>One account for every complaint you submit.</p></div>
        <form onSubmit={form.submit} noValidate>
          <p className="eyebrow">For students</p>
          <h1>Create an account</h1>
          <Alert>{form.message || departments.error}</Alert>
          <Field id="fullName" label="Full name" error={errors.fullName}>
            {(props) => <input {...props} {...bind('fullName')} autoComplete="name" />}
          </Field>
          <div className="field-row">
            <Field id="loginId" label="Registration number" hint="Example: FA23-BSE-001" error={errors.loginId}>
              {(props) => <input {...props} {...bind('loginId')} autoComplete="username" />}
            </Field>
            <Field id="department" label="Department" error={errors.department}>
              {(props) => (
                <select {...props} {...bind('department')}>
                  <option value="">Select</option>
                  {departments.data?.map((name) => <option key={name}>{name}</option>)}
                </select>
              )}
            </Field>
          </div>
          <Field id="email" label="Email" error={errors.email}>
            {(props) => <input {...props} {...bind('email')} type="email" autoComplete="email" />}
          </Field>
          <Field id="password" label="Password" hint="8 or more characters, with a letter and a number" error={errors.password}>
            {(props) => <input {...props} {...bind('password')} type="password" autoComplete="new-password" />}
          </Field>
          <button className="button dark wide" disabled={form.busy}>{form.busy ? 'Creating…' : 'Create account'}</button>
          <p className="form-note">Already registered? <Link to="/login">Log in</Link></p>
        </form>
      </div>
    </section>
  );
}
