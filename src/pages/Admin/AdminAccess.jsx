import { Link } from 'react-router-dom';
import { useGetAdminAccessQuery } from './adminAccessApi';
import AdminPage from './AdminPage';
import {
  Alert,
  Button,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from '@mui/material';

export default function AdminAccess({ children }) {
  const { data, error, isFetching, isLoading, refetch } =
    useGetAdminAccessQuery(undefined, { refetchOnMountOrArgChange: true });

  if (isLoading || isFetching) {
    return (
      <Container maxWidth="sm" sx={{ py: 5 }}>
        <CircularProgress size={28} aria-label="Проверка доступа" />
      </Container>
    );
  }

  if (!error && data?.allowed === true) return children ?? <AdminPage />;

  const signInRequired = error?.status === 401;
  const forbidden = error?.status === 403;

  return (
    <Container component="main" maxWidth="sm" sx={{ py: 5 }}>
      <Stack alignItems="flex-start" spacing={2}>
        <Typography component="h1" variant="h4">
          Панель клуба
        </Typography>
        <Alert severity={signInRequired || forbidden ? 'info' : 'error'}>
          {signInRequired
            ? 'Для доступа к панели нужен вход, подтверждённый сервером.'
            : forbidden
              ? 'У вашей учётной записи нет доступа к панели клуба.'
              : 'Не удалось проверить доступ к панели клуба.'}
        </Alert>
        <Stack direction="row" spacing={1}>
          <Button component={Link} to="/dashboard">
            На главную
          </Button>
          {!forbidden && <Button onClick={refetch}>Проверить снова</Button>}
        </Stack>
      </Stack>
    </Container>
  );
}
