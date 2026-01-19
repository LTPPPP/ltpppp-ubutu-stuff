import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TemperatureReading } from '../../shared/types';

interface TemperatureChartProps {
  data: TemperatureReading[];
}

const TemperatureChart: React.FC<TemperatureChartProps> = ({ data }) => {
  // Transform data for chart (use index as X-axis for time)
  const chartData = data.map((reading, index) => ({
    time: index,
    cpu: reading.cpu,
    gpu: reading.gpu || null,
    ssd: reading.ssd || null,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis 
          dataKey="time" 
          stroke="#9CA3AF"
          label={{ value: 'Time (seconds)', position: 'insideBottom', offset: -5, fill: '#9CA3AF' }}
        />
        <YAxis 
          stroke="#9CA3AF"
          label={{ value: 'Temperature (°C)', angle: -90, position: 'insideLeft', fill: '#9CA3AF' }}
        />
        <Tooltip 
          contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '6px' }}
          labelStyle={{ color: '#9CA3AF' }}
        />
        <Legend wrapperStyle={{ color: '#9CA3AF' }} />
        <Line 
          type="monotone" 
          dataKey="cpu" 
          stroke="#3B82F6" 
          strokeWidth={2}
          dot={false}
          name="CPU"
        />
        {data.some(d => d.gpu) && (
          <Line 
            type="monotone" 
            dataKey="gpu" 
            stroke="#10B981" 
            strokeWidth={2}
            dot={false}
            name="GPU"
          />
        )}
        {data.some(d => d.ssd) && (
          <Line 
            type="monotone" 
            dataKey="ssd" 
            stroke="#F59E0B" 
            strokeWidth={2}
            dot={false}
            name="SSD"
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
};

export default TemperatureChart;
