import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CancelIcon from '@mui/icons-material/Cancel';
import SaveIcon from '@mui/icons-material/Save';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Field, Form, Formik } from 'formik';

import { useGetPlayersQuery } from '@/entities/player/api/playerApi';
import { getPlayerDisplayName } from '@/entities/player/model/getPlayerDisplayName';
import {
  useCreateTournamentMutation,
  useGetTournamentByIdQuery,
  useUpdateTournamentMutation,
} from '@/entities/tournament';

import styles from './TournamentForm.module.css';

const initialValues = {
  name: '',
  players: [],
  playersLimit: 16,
  ageCategory: '',
  date: '',
  timeStart: '',
  timeEnd: '',
  location: '',
  tournamentType: 'single',
  format: 'single_elimination',
  gamesToWin: 3,
  pointsPerGame: 11,
  isRated: 'false',
  ratingCoefficient: 0,
  status: 'Upcoming',
  tablesCount: 1,
  ratingLimit: 0,
  gender: '',
};

function TournamentForm({ returnTo = '/tournaments' }) {
  const { id } = useParams();
  const { t } = useTranslation('tournamentForm');
  const query = useGetTournamentByIdQuery(id, { skip: !id });

  if (id && (query.isLoading || (query.isFetching && !query.currentData))) {
    return <CircularProgress aria-label={t('loading')} sx={{ m: 4 }} />;
  }
  if (id && (query.isError || !query.currentData)) {
    return (
      <Alert severity="error" sx={{ m: 3 }}>
        {t('loadError')}
      </Alert>
    );
  }
  return (
    <TournamentEditor
      key={id ?? 'create'}
      tournament={id ? query.currentData : undefined}
      returnTo={returnTo}
    />
  );
}

function toLocalDateTime(value) {
  if (!value) return { date: '', time: '' };
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { date: '', time: '' };
  const pad = (number) => String(number).padStart(2, '0');
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

function getInitialValues(tournament) {
  if (!tournament) return initialValues;
  const start = toLocalDateTime(tournament.startsAt);
  const end = toLocalDateTime(tournament.endsAt);
  const competitionTypes = { Single: 'single', Double: 'double', Team: 'team' };
  const formats = {
    'Single Elimination': 'single_elimination',
    'Double Elimination': 'double_elimination',
    'Round Robin': 'round_robin',
    'Swiss System': 'swiss_system',
    'Mixed System': 'mixed_system',
  };
  return {
    ...initialValues,
    ...tournament,
    date: start.date || tournament.date || '',
    timeStart: start.time || tournament.timeStart || '',
    timeEnd: end.time || tournament.timeEnd || '',
    playersLimit: tournament.maxParticipants ?? initialValues.playersLimit,
    tournamentType:
      competitionTypes[tournament.competitionType] ??
      tournament.competitionType ??
      'single',
    format:
      formats[tournament.bracketFormat] ??
      tournament.bracketFormat ??
      'single_elimination',
    gamesToWin:
      tournament.bestOf ??
      Number(String(tournament.matchFormat ?? '').match(/\d+/)?.[0] ?? 3),
    isRated: String(tournament.isRated === true),
    ratingCoefficient: tournament.ratingCoefficient ?? 0,
    ratingLimit: tournament.ratingLimit ?? 0,
    gender: tournament.gender ?? '',
    tablesCount: tournament.tablesCount ?? tournament.tables ?? 1,
    ageCategory: tournament.ageCategory ?? '',
    location: tournament.location ?? '',
  };
}

function TournamentEditor({ tournament, returnTo }) {
  const navigate = useNavigate();
  const { t } = useTranslation('tournamentForm');
  const { data: players = [], isLoading: isPlayersLoading } =
    useGetPlayersQuery();
  const [selectedPlayers, setSelectedPlayers] = useState(
    () => tournament?.players ?? [],
  );
  const [searchValue, setSearchValue] = useState('');
  const [createTournament, { isLoading: isTournamentCreating }] =
    useCreateTournamentMutation();
  const [updateTournament, { isLoading: isTournamentUpdating }] =
    useUpdateTournamentMutation();
  const isSaving = isTournamentCreating || isTournamentUpdating;

  const ageCategories = t('ageCategories', { returnObjects: true });
  const competitionTypes = t('competitionTypes', { returnObjects: true });
  const tournamentFormats = t('tournamentFormats', { returnObjects: true });
  const gamesFormats = t('gamesFormats', { returnObjects: true });

  const handleAddPlayer = (value) => {
    if (!value) return;

    const playerName =
      typeof value === 'string' ? value.trim() : getPlayerDisplayName(value);

    if (!playerName) return;

    const matchedPlayer = players.find(
      (player) =>
        getPlayerDisplayName(player).toLowerCase() === playerName.toLowerCase(),
    );

    if (!matchedPlayer) return;

    const alreadyAdded = selectedPlayers.some(
      (player) => player.id === matchedPlayer.id,
    );

    if (!alreadyAdded) {
      setSelectedPlayers((prev) => [...prev, matchedPlayer]);
    }

    setSearchValue('');
  };

  const handleRemovePlayer = (id) => {
    setSelectedPlayers((prev) => prev.filter((player) => player.id !== id));
  };

  const handleSubmit = async (values, { setStatus }) => {
    setStatus(undefined);
    const playerIds = selectedPlayers.map((player) => String(player.id));
    const startsAt = new Date(`${values.date}T${values.timeStart}`);
    if (Number.isNaN(startsAt.getTime())) {
      setStatus(t('invalidStart'));
      return;
    }

    const tournamentPayload = {
      ...tournament,
      name: values.name.trim(),
      ageCategory: values.ageCategory,
      startsAt: startsAt.toISOString(),
      location: values.location,
      tablesCount: Number(values.tablesCount),
      playerIds,
      competitionType: values.tournamentType,
      bracketFormat: values.format,
      bestOf: Number(values.gamesToWin),
      pointsPerGame: Number(values.pointsPerGame),
      maxParticipants: Number(values.playersLimit),
      isRated: values.isRated === 'true',
      ratingCoefficient: Number(values.ratingCoefficient),
      ratingLimit: Number(values.ratingLimit),
      gender: values.gender,
      status: values.status,
    };

    try {
      if (tournament) {
        await updateTournament({
          ...tournamentPayload,
          id: tournament.id,
        }).unwrap();
      } else {
        await createTournament(tournamentPayload).unwrap();
      }
      navigate(returnTo);
    } catch {
      setStatus(t('saveError'));
    }
  };

  const renderForm = ({ values, status, isSubmitting }) => {
    return (
      <Form>
        {status && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {status}
          </Alert>
        )}
        <Box className={styles['group-container']}>
          <Box className={styles['field-container']}>
            <label htmlFor="title">{t('name')}</label>
            <Field
              type="text"
              name="name"
              id="title"
              required
              placeholder={t('name')}
            />
          </Box>

          <Box className={styles['field-container']}>
            <label htmlFor="ageCategory">{t('ageCategory')}</label>
            <Field name="ageCategory" id="ageCategory" as="select">
              {ageCategories.map((age) => (
                <option key={age.value} value={age.value}>
                  {age.label}
                </option>
              ))}
            </Field>
          </Box>
        </Box>

        <Box className={styles['group-container']}>
          <Box className={styles['field-container']}>
            <label htmlFor="date">{t('date')}</label>
            <Field type="date" name="date" id="date" required />
          </Box>

          <Box className={styles['field-container']}>
            <label htmlFor="location">{t('location')}</label>
            <Field
              type="text"
              name="location"
              id="location"
              placeholder={t('location')}
            />
          </Box>
        </Box>

        <Box className={styles['group-container']}>
          <Box className={styles['field-container']}>
            <label htmlFor="timeStart">{t('timeStart')}</label>
            <Field type="time" name="timeStart" id="timeStart" required />
          </Box>

          <Box className={styles['field-container']}>
            <label htmlFor="timeEnd">{t('timeEnd')}</label>
            <Field type="time" name="timeEnd" id="timeEnd" />
          </Box>
        </Box>

        <Box className={styles['group-container']}>
          <Box className={styles['field-container']}>
            <label htmlFor="type">{t('competitionType')}</label>
            <Field name="tournamentType" id="type" as="select">
              {competitionTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Field>
          </Box>

          <Box className={styles['field-container']}>
            <label htmlFor="format">{t('format')}</label>
            <Field name="format" id="format" as="select">
              {tournamentFormats.map((format) => (
                <option key={format.value} value={format.value}>
                  {format.label}
                </option>
              ))}
            </Field>
          </Box>
        </Box>

        <Box className={styles['group-container']}>
          <Box className={styles['field-container']}>
            <label htmlFor="playersLimit">{t('playersLimit')}</label>
            <Field
              type="number"
              name="playersLimit"
              id="playersLimit"
              min="1"
              required
            />
          </Box>

          <Box className={styles['field-container']}>
            <label htmlFor="gamesToWin">{t('gamesToWin')}</label>
            <Field name="gamesToWin" id="gamesToWin" as="select">
              {gamesFormats.map((format) => (
                <option key={format.value} value={format.value}>
                  {format.label}
                </option>
              ))}
            </Field>
          </Box>
        </Box>

        <Box className={styles['group-container']}>
          <Box className={styles['field-container']}>
            <label htmlFor="pointsPerGame">{t('pointsPerGame')}</label>
            <Field
              type="number"
              name="pointsPerGame"
              id="pointsPerGame"
              min="1"
              required
            />
          </Box>
          <Box className={styles['field-container']}>
            <label htmlFor="tablesCount">{t('tablesCount')}</label>
            <Field
              type="number"
              name="tablesCount"
              id="tablesCount"
              min="1"
              required
            />
          </Box>
        </Box>
        <Box className={styles['group-container']}>
          <Box className={styles['field-container']}>
            <label htmlFor="ratingLimit">{t('ratingLimit')}</label>
            <Field
              type="number"
              name="ratingLimit"
              id="ratingLimit"
              min="0"
              required
            />
          </Box>
          <Box className={styles['field-container']}>
            <label htmlFor="gender">{t('gender')}</label>
            <Field name="gender" id="gender" />
          </Box>
        </Box>

        <Box className={styles['group-container']}>
          <Box className={styles['field-container']}>
            <label>{t('typeTournament')}</label>
            <Box role="group" className={styles.radios}>
              <label>
                <Field type="radio" name="isRated" value="false" />
                {t('regular')}
              </label>
              <label>
                <Field type="radio" name="isRated" value="true" />
                {t('rating')}
              </label>
            </Box>
          </Box>

          {values.isRated === 'true' && (
            <Box className={styles['field-container']}>
              <label htmlFor="ratingCoefficient">
                {t('ratingCoefficient')}
              </label>
              <Field
                type="number"
                name="ratingCoefficient"
                id="ratingCoefficient"
                step="0.01"
              />
            </Box>
          )}
        </Box>

        <Box className={styles['group-container']}>
          <Box className={styles['field-container']}>
            <label>{t('players')}</label>

            <Autocomplete
              freeSolo
              options={players}
              getOptionLabel={(option) =>
                typeof option === 'string'
                  ? option
                  : getPlayerDisplayName(option)
              }
              inputValue={searchValue}
              onInputChange={(event, newInputValue) => {
                setSearchValue(newInputValue);
              }}
              onChange={(event, newValue) => {
                handleAddPlayer(newValue);
              }}
              loading={isPlayersLoading}
              sx={{ width: '100%', marginBottom: '1rem' }}
              renderInput={(params) => (
                <TextField {...params} placeholder={t('playerSearch')} />
              )}
            />

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {selectedPlayers.map((player) => (
                <Chip
                  key={player.id}
                  label={getPlayerDisplayName(player)}
                  onDelete={() => handleRemovePlayer(player.id)}
                />
              ))}
            </Box>
          </Box>
        </Box>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={6}>
          <Button
            type="button"
            color="warning"
            variant="contained"
            size="large"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(returnTo)}
          >
            {t('return')}
          </Button>

          <Button
            type="reset"
            color="error"
            variant="contained"
            size="large"
            startIcon={<CancelIcon />}
          >
            {t('reset')}
          </Button>

          <Button
            type="submit"
            color="secondary"
            variant="contained"
            size="large"
            startIcon={<SaveIcon />}
            disabled={isSaving || isSubmitting}
          >
            {t('save')}
          </Button>
        </Stack>
      </Form>
    );
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
      }}
    >
      <Box
        sx={{
          border: '3px solid #081627',
          borderRadius: '10px',
          padding: '30px',
          minWidth: '100px',
          maxWidth: '550px',
          width: '100%',
        }}
      >
        <Typography variant="h4" align="center" sx={{ mb: '30px' }}>
          {t(tournament ? 'editHeading' : 'heading')}
        </Typography>

        <Formik
          initialValues={getInitialValues(tournament)}
          onSubmit={handleSubmit}
          onReset={() => {
            setSelectedPlayers(tournament?.players ?? []);
            setSearchValue('');
          }}
        >
          {renderForm}
        </Formik>
      </Box>
    </Box>
  );
}

export default TournamentForm;
