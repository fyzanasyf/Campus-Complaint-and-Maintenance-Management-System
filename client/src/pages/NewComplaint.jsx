import { Link, useNavigate } from 'react-router-dom';
import { Alert, Field, PageHead } from '../components/ui.jsx';
import { api, useApi } from '../api.js';
import { useForm } from '../useForm.js';

const PRIORITIES = [
  ['Low', 'Inconvenient, but work can continue'],
  ['Medium', 'Makes teaching or study difficult'],
  ['High', 'Unsafe, or stops a class completely'],
];

export function NewComplaint() {
  const navigate = useNavigate();
  const categories = useApi('/complaints/categories');
  const form = useForm(
    { categoryId: '', title: '', location: '', description: '', priority: 'Medium' },
    async (values) => {
      const { id } = await api('/complaints', { method: 'POST', body: values });
      navigate(`/complaints/${id}`, { state: { submitted: true } });
    },
  );
  const { errors, bind, values } = form;
  const category = categories.data?.find((item) => String(item.id) === values.categoryId);

  return (
    <>
      <PageHead eyebrow="Student" title="New complaint" text="One complaint for one problem. This helps the right person fix it." />
      <div className="container page">
        <form className="card narrow" onSubmit={form.submit} noValidate>
          <Alert>{form.message || categories.error}</Alert>
          <div className="field-row">
            <Field id="categoryId" label="Category" hint={category?.description} error={errors.categoryId}>
              {(props) => (
                <select {...props} {...bind('categoryId')}>
                  <option value="">Select a category</option>
                  {categories.data?.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              )}
            </Field>
            <Field id="location" label="Location" hint="Building and room, e.g. CS Block, Lab 2" error={errors.location}>
              {(props) => <input {...props} {...bind('location')} maxLength={120} />}
            </Field>
          </div>
          <Field id="title" label="Title" hint="The problem in a few words" error={errors.title}>
            {(props) => <input {...props} {...bind('title')} maxLength={120} />}
          </Field>
          <Field id="description" label="Description" error={errors.description}
            hint={`What is wrong, and since when? ${values.description.length} of 1000 characters`}>
            {(props) => <textarea {...props} {...bind('description')} rows={5} maxLength={1000} />}
          </Field>
          <fieldset className="choices">
            <legend>Priority</legend>
            {PRIORITIES.map(([value, text]) => (
              <label key={value}>
                <input type="radio" name="priority" {...bind('priority')} value={value} checked={values.priority === value} />
                <span><b>{value}</b><small>{text}</small></span>
              </label>
            ))}
          </fieldset>
          <div className="form-actions">
            <button className="button dark" disabled={form.busy}>{form.busy ? 'Submitting…' : 'Submit complaint'}</button>
            <Link className="button ghost" to="/my-complaints">Cancel</Link>
          </div>
        </form>
      </div>
    </>
  );
}
