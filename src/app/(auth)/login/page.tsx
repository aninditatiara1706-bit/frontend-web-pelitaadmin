import LoginForm from './components/form_login';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; reason?: string }>;
}) {
  const { role: requestedRole, reason } = await searchParams;
  const role = requestedRole === 'ADMIN' ? 'ADMIN' : 'KADER';

  return <LoginForm role={role} sessionExpired={reason === 'session'} />;
}
