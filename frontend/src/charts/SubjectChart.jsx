import React from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export const SubjectBarChart = ({ data }) => {
  const chartData = {
    labels: data?.map(item => item.subjectName) || [],
    datasets: [
      {
        label: 'Average Marks',
        data: data?.map(item => item.averageMarks) || [],
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgb(54, 162, 235)',
        borderWidth: 1,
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
        text: 'Subject-wise Performance',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Marks (%)'
        }
      },
    },
  };

  return <Bar data={chartData} options={options} />;
};

export const SubjectPieChart = ({ data }) => {
  const chartData = {
    labels: data?.map(item => item.subjectName) || [],
    datasets: [
      {
        data: data?.map(item => item.studentCount) || [],
        backgroundColor: [
          '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', 
          '#9966FF', '#FF9F40', '#8AC926', '#1982C4'
        ],
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right',
      },
      title: {
        display: true,
        text: 'Student Distribution by Subject',
      },
    },
  };

  return <Pie data={chartData} options={options} />;
};