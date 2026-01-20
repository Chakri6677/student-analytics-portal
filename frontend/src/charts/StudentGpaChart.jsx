import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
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

const StudentGpaChart = ({ data }) => {
  const chartData = {
    labels: data?.map(item => item.semester) || [],
    datasets: [
      {
        label: 'GPA Progress',
        data: data?.map(item => item.gpa) || [],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'GPA Progress Over Semesters',
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        min: 0,
        max: 10,
        title: {
          display: true,
          text: 'GPA'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Semester'
        }
      }
    },
  };

  return <Line data={chartData} options={options} />;
};

export default StudentGpaChart;