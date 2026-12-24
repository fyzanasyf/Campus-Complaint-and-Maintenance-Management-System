import { useState } from 'react';

/** Keeps the typed values, the field errors and the "sending" state of a form. */
export function useForm(initial, send) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const bind = (name) => ({
    value: values[name],
    onChange: (event) => {
      setValues({ ...values, [name]: event.target.value });
      setErrors({ ...errors, [name]: undefined });
      setMessage('');
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setErrors({});
    try {
      await send(values);
    } catch (error) {
      setErrors(error.fields ?? {});
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  return { values, errors, message, busy, bind, submit };
}
