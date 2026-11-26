import { useState } from 'react';
import AdminTable from './AdminTable';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import {
  useDeleteGroupMutation,
  useGetAvailablePlayersForGroupQuery,
  useGetGroupsByTournamentIdQuery,
} from '@/entities/group';
import { getPlayerDisplayName } from '@/entities/player/model/getPlayerDisplayName';
import {
  useGetTournamentByIdQuery,
  useGetTournamentsQuery,
} from '@/entities/tournament';
import { GroupCreationForm } from '@/features/draw';

const columns = [
  { title: 'Группа', value: (group) => group.name },
  {
    title: 'Состав',
    value: (group) =>
      group.players
        ?.filter(Boolean)
        .map(getPlayerDisplayName)
        .filter(Boolean)
        .join(', '),
  },
  { title: 'Мест', value: (group) => group.capacity },
];

function TournamentGroupsEditor({ tournamentId }) {
  const [editingGroup, setEditingGroup] = useState(null);
  const [groupToDelete, setGroupToDelete] = useState(null);
  const [
    deleteGroup,
    { isLoading: isDeleting, isError: deleteFailed, reset: resetDelete },
  ] = useDeleteGroupMutation();
  const groups = useGetGroupsByTournamentIdQuery(tournamentId);
  const { currentData: tournament } = useGetTournamentByIdQuery(tournamentId);
  const available = useGetAvailablePlayersForGroupQuery({
    tournamentId,
    groupId: editingGroup?.id,
  });

  async function confirmDelete() {
    try {
      await deleteGroup({ id: groupToDelete.id, tournamentId }).unwrap();
      if (editingGroup?.id === groupToDelete.id) setEditingGroup(null);
      setGroupToDelete(null);
    } catch {
      // Keep the dialog open so the administrator can retry.
    }
  }

  function closeDelete() {
    if (isDeleting) return;
    setGroupToDelete(null);
    resetDelete();
  }

  return (
    <>
      <Grid container spacing={2} alignItems="flex-start">
        <Grid size={{ xs: 12, lg: 8 }} sx={{ minWidth: 0 }}>
          <AdminTable
            label="Группы"
            columns={columns}
            query={groups}
            emptyMessage="В этом турнире пока нет групп."
            renderActions={(group) => (
              <Stack direction="row" justifyContent="flex-end" gap={1}>
                <Button size="small" onClick={() => setEditingGroup(group)}>
                  Изменить
                </Button>
                <Button
                  color="error"
                  size="small"
                  onClick={() => setGroupToDelete(group)}
                >
                  Удалить
                </Button>
              </Stack>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={1.5}>
            {available.isError && (
              <Alert
                severity="error"
                action={
                  <Button color="inherit" onClick={available.refetch}>
                    Повторить
                  </Button>
                }
              >
                Не удалось загрузить список доступных игроков.
              </Alert>
            )}
            <GroupCreationForm
              key={editingGroup?.id ?? 'create'}
              tournamentId={tournamentId}
              tournamentPlayers={tournament?.players ?? []}
              availablePlayers={available.currentData ?? []}
              editingGroup={editingGroup}
              onCancelEdit={() => setEditingGroup(null)}
            />
          </Stack>
        </Grid>
      </Grid>
      <Dialog
        open={Boolean(groupToDelete)}
        onClose={closeDelete}
        aria-labelledby="delete-group-title"
      >
        <DialogTitle id="delete-group-title">
          Удалить группу «{groupToDelete?.name}»?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Игроки этой группы снова станут доступны для распределения.
          </DialogContentText>
          {deleteFailed && (
            <Alert severity="error" sx={{ mt: 2 }}>
              Не удалось удалить группу.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDelete} disabled={isDeleting}>
            Отмена
          </Button>
          <Button color="error" onClick={confirmDelete} disabled={isDeleting}>
            Удалить группу
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default function AdminGroupsSection({ tournamentId, onSelect }) {
  const tournaments = useGetTournamentsQuery();
  const options = tournaments.currentData ?? [];
  const selected = options.some(({ id }) => String(id) === tournamentId);

  if (tournaments.isLoading)
    return <CircularProgress size={26} aria-label="Загрузка турниров" />;
  if (tournaments.isError) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" onClick={tournaments.refetch}>
            Повторить
          </Button>
        }
      >
        Не удалось загрузить турниры.
      </Alert>
    );
  }
  if (!options.length)
    return <Typography color="text.secondary">Турниров пока нет.</Typography>;

  return (
    <Stack spacing={2}>
      <TextField
        select
        label="Турнир"
        value={selected ? tournamentId : ''}
        onChange={(event) => onSelect(event.target.value)}
        sx={{ maxWidth: 420, width: '100%' }}
      >
        <MenuItem value="">Выберите турнир</MenuItem>
        {options.map(({ id, name }) => (
          <MenuItem key={id} value={String(id)}>
            {name} · #{id}
          </MenuItem>
        ))}
      </TextField>
      {selected && (
        <TournamentGroupsEditor
          key={tournamentId}
          tournamentId={tournamentId}
        />
      )}
    </Stack>
  );
}
