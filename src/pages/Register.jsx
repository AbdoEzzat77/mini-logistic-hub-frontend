import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthCard } from '../components/auth/AuthCard';
import { AuthStatus } from '../components/auth/AuthStatus';
import { Button } from '../components/universal/Button';
import { FormField } from '../components/universal/FormField';
import { useAuthForm } from '../hooks/useAuthForm';
import { useAuth } from '../hooks/useAuth';
import { validateFormData } from '../utils/validateFormData';
import { registerSchema } from '../validations/authValidation';

const INITIAL_VALUES = { email: '', password: '', username: '' };

const REGISTER_FIELDS = [
  { autoComplete: 'username', label: 'Username', name: 'username', placeholder: 'fleet_lead', required: true, type: 'text' },
  { autoComplete: 'email', label: 'Email', name: 'email', placeholder: 'lead@hub.com', required: true, type: 'email' },
  { autoComplete: 'new-password', label: 'Password', name: 'password', placeholder: 'Create a strong password', required: true, type: 'password' },
];

export function Register() {
  const navigate = useNavigate();
  const { authError, isLoading, register } = useAuth();
  const { handleChange, values } = useAuthForm(INITIAL_VALUES);
  const [validationError, setValidationError] = useState('');

  const handleFieldChange = useCallback((event) => {
    setValidationError('');
    handleChange(event);
  }, [handleChange]);

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();

    const validation = validateFormData(registerSchema, values);
    if (validation.error) {
      setValidationError(validation.error);
      return;
    }

    try {
      await register(validation.data);
      navigate('/dashboard');
    } catch {
      // AuthContext exposes the server error through authError.
    }
  }, [navigate, register, values]);

  return (
    <AuthCard
      title="Create your hub account"
      subtitle="Register a user profile and continue into the operations workspace."
      footer={<span>Already have access? <Link to="/login">Sign in</Link></span>}
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {REGISTER_FIELDS.map((field) => (
          <FormField key={field.name} field={field} onChange={handleFieldChange} value={values[field.name]} />
        ))}
        <AuthStatus message={validationError || authError} />
        <Button disabled={isLoading} label={isLoading ? 'Creating account...' : 'Create account'} type="submit" />
      </form>
    </AuthCard>
  );
}
