import { AuthForm } from '@components/auth/AuthForm';
import { useParams, useSearchParams } from 'react-router-dom';

const Auth = () => {
  const [searchParams] = useSearchParams();
  const { mode: pathMode } = useParams();
  const mode = searchParams.get('mode') || (pathMode === 'register' ? 'register' : 'login');

  return <AuthForm mode={mode} />;
};

export default Auth;
