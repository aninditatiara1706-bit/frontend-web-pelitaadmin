
import LoginForm from './components/form_login';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; reason?: string }>;
}) {
  const { role: requestedRole, reason } = await searchParams;

  const role: 'ADMIN' | 'SUPER_ADMIN' =
    requestedRole === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'ADMIN';

  return (
    <LoginForm
      role={role}
      sessionExpired={reason === 'session'}
    />
  );
}
