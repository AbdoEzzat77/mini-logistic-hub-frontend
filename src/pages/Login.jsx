import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthCard } from '../components/auth/AuthCard';
import { AuthStatus } from '../components/auth/AuthStatus';
import { Button } from '../components/universal/Button';
import { FormField } from '../components/universal/FormField';
import { useAuthForm } from '../hooks/useAuthForm';
import { useAuth } from '../hooks/useAuth';

const INITIAL_VALUES = { email: '', password: '' };

const LOGIN_FIELDS = [
  { autoComplete: 'email', label: 'Email', name: 'email', placeholder: 'driver@hub.com', required: true, type: 'email' },
  { autoComplete: 'current-password', label: 'Password', name: 'password', placeholder: 'Enter your password', required: true, type: 'password' },
];

export function Login() {
  const navigate = useNavigate();
  const { authError, isLoading, login } = useAuth();
  const { handleChange, values } = useAuthForm(INITIAL_VALUES);

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();
    await login(values);
    navigate('/dashboard');
  }, [login, navigate, values]);

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to manage active routes, drivers, and hub operations."
      footer={<span>New here? <Link to="/register">Create an account</Link></span>}
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {LOGIN_FIELDS.map((field) => (
          <FormField key={field.name} field={field} onChange={handleChange} value={values[field.name]} />
        ))}
        <AuthStatus message={authError} />
        <Button disabled={isLoading} label={isLoading ? 'Signing in...' : 'Sign in'} type="submit" />
      </form>
    </AuthCard>
  );
}
