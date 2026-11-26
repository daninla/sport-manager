import {
  Card,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemText,
  Typography,
} from '@mui/material';

import { getPlayerDisplayName } from '@/entities/player/model/getPlayerDisplayName';

export function GroupCard({ title, players = [] }) {
  return (
    <Card variant="outlined" sx={{ height: '100%', borderRadius: 2 }}>
      <CardHeader
        title={title}
        titleTypographyProps={{
          component: 'h2',
          variant: 'h6',
          fontWeight: 600,
        }}
        sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', py: 1 }}
      />
      <CardContent sx={{ '&:last-child': { pb: 2 } }}>
        {players.length ? (
          <List
            component="ol"
            dense
            disablePadding
            sx={{ listStyle: 'decimal', pl: 3 }}
          >
            {players.map((player) => (
              <ListItem
                key={player.id}
                disableGutters
                sx={{ display: 'list-item' }}
              >
                <ListItemText primary={getPlayerDisplayName(player)} />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Нет участников
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
