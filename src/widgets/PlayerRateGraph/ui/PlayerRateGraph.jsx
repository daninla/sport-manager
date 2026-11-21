import { Line } from 'react-chartjs-2';
import {
  Chart,
  LinearScale,
  LineElement,
  PointElement,
  TimeScale,
  Title,
  Tooltip,
} from 'chart.js';
import dayjs from 'dayjs';

import 'dayjs/locale/uk';
import 'chartjs-adapter-dayjs-4/dist/chartjs-adapter-dayjs-4.esm';

import { Typography } from '@mui/material';

import styles from '../styles/index.module.css';

Chart.register(
  LinearScale,
  LineElement,
  PointElement,
  TimeScale,
  Title,
  Tooltip,
);

function PlayerRateGraph({ rates = [], t }) {
  function formatTick(timestamp, unit) {
    const formats = {
      hour: 'HH:mm',
      day: 'D MMMM',
      month: 'MMMM YYYY',
    };

    const label = dayjs(timestamp).locale(t('locale')).format(formats[unit]);

    return label.charAt(0).toLocaleUpperCase('uk-UA') + label.slice(1);
  }

  if (!rates.length) {
    return <Typography variant="h5">{t('noHistory')}</Typography>;
  }

  const firstDate = dayjs(rates[0].updated_at);
  const lastDate = dayjs(rates.at(-1).updated_at);

  const firstTimestamp = firstDate.valueOf();
  const lastTimestamp = lastDate.valueOf();

  const duration = lastTimestamp - firstTimestamp;

  let unit;
  if (duration < 24 * 60 * 60 * 1000) {
    unit = 'hour';
  } else if (lastDate.diff(firstDate, 'month', true) < 1) {
    unit = 'day';
  } else {
    unit = 'month';
  }

  const labels = [firstTimestamp];

  let currentDate = firstDate;

  while (true) {
    const nextDate = currentDate.add(1, unit);

    if (nextDate.valueOf() >= lastTimestamp) {
      break;
    }

    labels.push(nextDate.valueOf());
    currentDate = nextDate;
  }

  const lastLabel = formatTick(labels[labels.length - 1], unit);

  if (lastLabel !== formatTick(lastTimestamp, unit)) {
    labels.push(lastTimestamp);
  }

  const sameTimestamp = duration === 0;

  const data = {
    labels,

    datasets: [
      {
        label: t('ukrRate'),

        data: rates.map(({ ukr_rate, updated_at }) => ({
          x: dayjs(updated_at).valueOf(),
          y: Number(ukr_rate),
        })),

        borderColor: '#35ad55',
        backgroundColor: '#35ad55',

        borderWidth: 2,
        tension: 0.3,
        fill: false,

        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    parsing: false,

    scales: {
      x: {
        type: 'time',
        position: 'bottom',

        min: sameTimestamp ? firstTimestamp - 30 * 60 * 1000 : firstTimestamp,

        max: sameTimestamp ? lastTimestamp + 30 * 60 * 1000 : lastTimestamp,

        time: {
          unit,
        },

        ticks: {
          source: 'labels',
          align: 'center',
          autoSkip: true,
          maxRotation: 0,

          callback: (value) => formatTick(value, unit),
        },
      },

      y: {
        type: 'linear',
        beginAtZero: false,
      },
    },

    plugins: {
      title: {
        display: true,
        text: t('changesHistory'),
        position: 'top',
        align: 'center',

        font: {
          size: 18,
          weight: 'bold',
        },

        padding: {
          top: 10,
          bottom: 20,
        },
      },
      tooltip: {
        callbacks: {
          title: ([context]) =>
            dayjs(context.parsed.x)
              .locale(t('locale'))
              .format('D MMMM YYYY, HH:mm'),
        },
      },
    },
  };

  return <Line className={styles['graph']} options={options} data={data} />;
}

export default PlayerRateGraph;
