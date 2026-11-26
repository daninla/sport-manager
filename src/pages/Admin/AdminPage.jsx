import { Link, useSearchParams } from 'react-router-dom';
import AdminGroupsSection from './AdminGroupsSection';
import AdminTable from './AdminTable';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import { Box, Button, Container, Tab, Tabs, Typography } from '@mui/material';

import { useGetMatchesQuery } from '@/entities/match';
import { getPlayerDisplayName } from '@/entities/player/model/getPlayerDisplayName';
import { useGetTournamentsQuery } from '@/entities/tournament';
import { useGetUserDirectoryQuery } from '@/entities/user/api/userApi';

const sections = [
  { id: 'users', label: 'Пользователи', Icon: PeopleOutlineIcon },
  { id: 'matches', label: 'Матчи', Icon: FactCheckOutlinedIcon },
  { id: 'tournaments', label: 'Турниры', Icon: EmojiEventsOutlinedIcon },
  { id: 'groups', label: 'Группы', Icon: GroupsOutlinedIcon },
];

const formatDate = (input) => {
  if (!input) return '';
  const date = new Date(input);
  return Number.isNaN(date.getTime())
    ? input
    : new Intl.DateTimeFormat('ru', {
        dateStyle: 'medium',
        timeZone: 'Europe/Kyiv',
      }).format(date);
};

const userColumns = [
  { title: 'Имя', value: getPlayerDisplayName },
  { title: 'Город', value: (user) => user.city },
  { title: 'Статус', value: (user) => user.status },
];

const tournamentColumns = [
  { title: 'Турнир', value: (tournament) => tournament.name },
  {
    title: 'Дата',
    value: (tournament) => formatDate(tournament.date ?? tournament.startsAt),
  },
  { title: 'Место', value: (tournament) => tournament.location },
  {
    title: 'Участники',
    value: (tournament) =>
      tournament.currentParticipants ?? tournament.players?.length,
  },
  { title: 'Статус', value: (tournament) => tournament.status },
];

function UsersSection() {
  const query = useGetUserDirectoryQuery();
  return (
    <AdminTable
      label="Пользователи"
      columns={userColumns}
      query={query}
      emptyMessage="Пользователей пока нет."
    />
  );
}

function TournamentsSection() {
  const query = useGetTournamentsQuery();
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          component={Link}
          to="/admin/tournaments/add"
          variant="contained"
        >
          Создать турнир
        </Button>
      </Box>
      <AdminTable
        label="Турниры"
        columns={tournamentColumns}
        query={query}
        emptyMessage="Турниров пока нет."
        renderActions={(tournament) => (
          <Button
            component={Link}
            to={`/admin/tournaments/${tournament.id}/edit`}
            size="small"
            aria-label={`Изменить турнир «${tournament.name}»`}
          >
            Изменить
          </Button>
        )}
      />
    </Box>
  );
}

function MatchesSection() {
  const query = useGetMatchesQuery();
  const { data: tournaments = [] } = useGetTournamentsQuery();
  const names = new Map(tournaments.map(({ id, name }) => [String(id), name]));
  const columns = [
    {
      title: 'Матч',
      value: ({ player1, player2, id }) => {
        const first = getPlayerDisplayName(player1 ?? undefined);
        const second = getPlayerDisplayName(player2 ?? undefined);
        return first || second
          ? `${first || '—'} — ${second || '—'}`
          : `Матч №${id}`;
      },
    },
    {
      title: 'Турнир',
      value: ({ tournamentId }) =>
        names.get(String(tournamentId)) ?? tournamentId,
    },
    {
      title: 'Счёт',
      value: ({ score }) =>
        Number.isFinite(score?.player1) && Number.isFinite(score?.player2)
          ? `${score.player1} : ${score.player2}`
          : '',
    },
    { title: 'Статус', value: ({ status }) => status },
  ];
  return (
    <AdminTable
      label="Матчи"
      columns={columns}
      query={query}
      emptyMessage="Матчей пока нет."
    />
  );
}

export default function AdminPage() {
  const [params, setParams] = useSearchParams();
  const section =
    sections.find(({ id }) => id === params.get('section')) ?? sections[0];
  const tournamentId = params.get('tournament') ?? '';

  function selectTournament(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('tournament', id);
    else next.delete('tournament');
    setParams(next);
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box component="header" sx={{ bgcolor: '#081627', color: 'white' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 4 } }}>
          <Button
            component={Link}
            to="/dashboard"
            startIcon={<ArrowBackIcon />}
            sx={{ color: 'white', px: 0, mb: 1 }}
          >
            На главную
          </Button>
          <Typography component="h1" variant="h4" fontWeight={700}>
            Панель клуба
          </Typography>
        </Container>
      </Box>
      <Container component="main" maxWidth="lg" sx={{ py: { xs: 2, md: 3 } }}>
        <Tabs
          value={section.id}
          onChange={(_, id) => setParams(id === 'users' ? {} : { section: id })}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Разделы панели клуба"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          {sections.map(({ id, label, Icon }) => (
            <Tab
              key={id}
              id={`admin-tab-${id}`}
              aria-controls={`admin-section-${id}`}
              value={id}
              label={label}
              icon={<Icon />}
              iconPosition="start"
            />
          ))}
        </Tabs>
        <Box
          role="tabpanel"
          id={`admin-section-${section.id}`}
          aria-labelledby={`admin-tab-${section.id}`}
          sx={{ pt: 3 }}
        >
          {section.id === 'users' && <UsersSection />}
          {section.id === 'matches' && <MatchesSection />}
          {section.id === 'tournaments' && <TournamentsSection />}
          {section.id === 'groups' && (
            <AdminGroupsSection
              tournamentId={tournamentId}
              onSelect={selectTournament}
            />
          )}
        </Box>
      </Container>
    </Box>
  );
}
