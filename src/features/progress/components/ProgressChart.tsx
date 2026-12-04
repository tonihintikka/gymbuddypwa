
import React from 'react';
import type { DailyPoint, Metric } from '../hooks/useProgressData';
import { metrics } from '../metrics';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface ProgressChartProps {
  progressData: DailyPoint[];
  selectedMetric: Metric;
}

const ProgressChart: React.FC<ProgressChartProps> = ({ progressData, selectedMetric }) => {
  const chartData = {
    labels: progressData.map(data => new Date(data.date).toLocaleDateString()),
    datasets: [
      {
        label: `${metrics[selectedMetric].title} (${metrics[selectedMetric].unit})`,
        data: progressData.map(data => data[selectedMetric]),
        fill: false,
        borderColor: 'rgb(75, 192, 192)',
        tension: 0.1,
      },
    ],
  };

  return <Line role="img" aria-label={chartData.datasets[0].label} data={chartData} />;
};

export default ProgressChart;
