export const validateFormData = (schema, values) => {
  const result = schema.safeParse(values);

  if (result.success) {
    return {
      data: result.data,
      error: '',
    };
  }

  return {
    data: null,
    error: result.error.issues.map((issue) => issue.message).join(' '),
  };
};
