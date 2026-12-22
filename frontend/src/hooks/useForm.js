import { useCallback, useMemo, useState } from 'react';
import { hasErrors } from '../api/validators.js';

// Small form helper: client-side validation (shown after a field is touched or
// after a submit attempt) plus server-side field errors from the API.
// `validate` must be a stable function (declare it outside the component).
export function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});

  const clientErrors = useMemo(() => validate(values), [validate, values]);

  const setValue = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setServerErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const handleChange = useCallback((e) => setValue(e.target.name, e.target.value), [setValue]);
  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }));
  }, []);

  const touchAll = useCallback(() => {
    setTouched(Object.keys(initialValues).reduce((acc, key) => ({ ...acc, [key]: true }), {}));
  }, [initialValues]);

  const errorFor = useCallback(
    (name) => serverErrors[name] || (touched[name] ? clientErrors[name] : undefined),
    [serverErrors, touched, clientErrors]
  );

  return {
    values,
    setValue,
    handleChange,
    handleBlur,
    touchAll,
    errorFor,
    setServerErrors,
    clientErrors,
    isValid: !hasErrors(clientErrors),
  };
}
