import { useCallback, useMemo, useState } from 'react';

export const useAuthForm = (initialValues) => {
  const [values, setValues] = useState(initialValues);

  const handleChange = useCallback((event) => {
    const { name, value } = event.target;

    setValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
  }, [initialValues]);

  return useMemo(() => ({
    handleChange,
    reset,
    values,
  }), [handleChange, reset, values]);
};
