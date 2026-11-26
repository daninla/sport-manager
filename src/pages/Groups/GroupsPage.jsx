import { useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Grid,
  Paper,
  Typography,
} from '@mui/material';

import { useGetGroupsByTournamentIdQuery } from '@/entities/group';

import { GroupCard } from '@/entities/group/ui/GroupCard';

export default function GroupsPage() {
  const { id: tournamentId } = useParams();
  const {
    currentData: groups = [],
    isLoading,
    isFetching,
    isError,
    currentData,
  } = useGetGroupsByTournamentIdQuery(tournamentId);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 3 }}>
        Группы турнира
      </Typography>
      {isLoading || (isFetching && !currentData) ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress aria-label="Загрузка групп" />
        </Box>
      ) : isError ? (
        <Alert severity="error">Не удалось загрузить группы турнира.</Alert>
      ) : groups.length ? (
        <Grid container spacing={2}>
          {groups.map((group) => (
            <Grid key={group.id} size={{ xs: 12, sm: 6, lg: 4 }}>
              <GroupCard title={group.name} players={group.players ?? []} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography color="text.secondary">
            В этом турнире пока нет групп.
          </Typography>
        </Paper>
      )}
    </Container>
  );
}
