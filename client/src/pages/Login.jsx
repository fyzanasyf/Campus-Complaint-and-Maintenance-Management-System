import { Link } from 'react-router-dom';
import { Alert, Field } from '../components/ui.jsx';
import { useSession } from '../session.jsx';
import { useForm } from '../useForm.js';

export function Login() {
  const { login } = useSession();
  // After login the <Guest> wrapper in App.jsx sends the user to the right page.
  const form = useForm({ loginId: '', password: '' }, login);

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-photo"><p>Your campus works better when problems are reported.</p></div>
        <form onSubmit={form.submit} noValidate>
          <p className="eyebrow">Welcome back</p>
          <h1>Log in</h1>
          <Alert>{form.message}</Alert>
          <Field id="loginId" label="Login ID" hint="Students use the registration number, e.g. FA23-BSE-001">
            {(props) => <input {...props} {...form.bind('loginId')} autoComplete="username" autoFocus />}
          </Field>
          <Field id="password" label="Password">
            {(props) => <input {...props} {...form.bind('password')} type="password" autoComplete="current-password" />}
          </Field>
          <button className="button dark wide" disabled={form.busy}>{form.busy ? 'Checking…' : 'Log in'}</button>
          <p className="form-note">New student? <Link to="/register">Create an account</Link></p>
        </form>
      </div>
    </section>
  );
}
