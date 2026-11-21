import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { Stack, Typography } from '@mui/material';
import dayjs from 'dayjs';

import { useGetPlayerByIdQuery } from '@/entities/player';

import BaseButton from '@/shared/ui/BaseButton/BaseButton.jsx';
import { PlayerRateGraph } from '@/widgets/PlayerRateGraph';

import styles from '../styles/playerPage.module.css';

function PlayerPage() {
  const { t } = useTranslation('playerPage');
  const { id } = useParams();

  const { data: player, isLoading, error } = useGetPlayerByIdQuery(id);

  if (isLoading) return <Typography>{t('loading')}...</Typography>;
  if (error) return <Typography>{t('error')}!</Typography>;

  return (
    <Stack sx={{ p: 4 }} gap={1}>
      <BaseButton text={t('editPlayer')} address="edit" />
      <Typography variant="h4">
        {player.first_name} {player.last_name}
      </Typography>
      <img
        src="https://img.magnific.com/premium-photo/create-silhouette-person-with-question-mark-center-their-chest-face-silhou_939033-147153.jpg?semt=ais_hybrid&w=740&q=80"
        alt="playerPhoto"
        className={styles['user-photo']}
      />
      <Typography variant="h5">
        {t('age')}: {dayjs().diff(dayjs(player.birth_date), 'year')}{' '}
      </Typography>
      <Typography variant="h5">
        {t('sex')}: {player.sex}
      </Typography>
      <Typography variant="h5">
        {t('city')}: {player.city}
      </Typography>
      <Typography variant="h5">
        {t('rankCategory')}: {player.rank_category}
      </Typography>
      <Typography variant="h5">
        {t('ukrRate')}: {player.ukr_rates.at(-1).ukr_rate}
      </Typography>
      <Typography variant="h5">
        {t('club')}: {player.club}
      </Typography>
      <Typography variant="h5">{t('notes')}:</Typography>
      <ul className={styles['notes-list']}>
        {player.notes.split(',').map((note) => (
          <li key={note}>
            <Typography variant="h5" sx={{ marginLeft: '1.25em' }}>
              {note}
            </Typography>
          </li>
        ))}
      </ul>
      <PlayerRateGraph rates={player.ukr_rates} t={t} />
    </Stack>
  );
}

export default PlayerPage;
