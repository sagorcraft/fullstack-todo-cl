import { useAuth } from './AuthContext';
import AuthForm from './components/AuthForm';
import TodoPage from './components/TodoPage';
import Layout from './components/Layout';

export default function App() {
  const { user, checking } = useAuth();

  return (
    <Layout>
      {checking ? <p className="hint">Loading…</p> : user ? <TodoPage /> : <AuthForm />}
    </Layout>
  );
}
