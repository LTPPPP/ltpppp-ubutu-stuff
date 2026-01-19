import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Dot } from 'recharts';
import { FanCurve, FanCurvePoint } from '../../shared/types';

const FanCurveEditor: React.FC = () => {
  const [curve, setCurve] = useState<FanCurve>({
    mode: 'auto',
    points: [
      { temp: 40, speed: 30 },
      { temp: 50, speed: 40 },
      { temp: 60, speed: 55 },
      { temp: 70, speed: 70 },
      { temp: 80, speed: 85 },
      { temp: 85, speed: 100 },
    ],
  });
  const [selectedPoint, setSelectedPoint] = useState<number | null>(null);
  const [preview, setPreview] = useState<boolean>(false);

  // Load current curve from system
  useEffect(() => {
    loadCurrentCurve();
  }, []);

  const loadCurrentCurve = async () => {
    try {
      const status = await window.electronAPI.system.getStatus();
      // Get curve from active preset or default
      // For now, use default curve
      // TODO: Load from active preset
    } catch (error) {
      console.error('Failed to load current curve:', error);
    }
  };

  const handlePointChange = (index: number, field: 'temp' | 'speed', value: number) => {
    const newPoints = [...curve.points];
    newPoints[index] = { ...newPoints[index], [field]: value };
    
    // Sort by temperature
    newPoints.sort((a, b) => a.temp - b.temp);
    
    setCurve({ ...curve, points: newPoints });
  };

  const handleAddPoint = () => {
    const newPoint: FanCurvePoint = {
      temp: Math.round(((curve.points[0]?.temp || 40) + (curve.points[curve.points.length - 1]?.temp || 80)) / 2),
      speed: 50,
    };
    const newPoints = [...curve.points, newPoint].sort((a, b) => a.temp - b.temp);
    setCurve({ ...curve, points: newPoints });
  };

  const handleRemovePoint = (index: number) => {
    if (curve.points.length <= 2) {
      alert('Curve must have at least 2 points');
      return;
    }
    const newPoints = curve.points.filter((_, i) => i !== index);
    setCurve({ ...curve, points: newPoints });
  };

  const handleApply = async () => {
    try {
      await window.electronAPI.fan.setCurve(curve);
      alert('Fan curve applied successfully');
    } catch (error) {
      console.error('Failed to apply curve:', error);
      alert(`Failed to apply curve: ${error}`);
    }
  };

  // Generate data for chart (interpolate between points)
  const generateChartData = (): Array<{ temp: number; speed: number }> => {
    const sortedPoints = [...curve.points].sort((a, b) => a.temp - b.temp);
    const data: Array<{ temp: number; speed: number }> = [];
    
    for (let i = 0; i < sortedPoints.length; i++) {
      const point = sortedPoints[i];
      data.push({ temp: point.temp, speed: point.speed });
      
      // Interpolate between points
      if (i < sortedPoints.length - 1) {
        const nextPoint = sortedPoints[i + 1];
        const steps = Math.ceil((nextPoint.temp - point.temp) / 1); // 1°C steps
        for (let j = 1; j < steps; j++) {
          const ratio = j / steps;
          const temp = point.temp + (nextPoint.temp - point.temp) * ratio;
          const speed = point.speed + (nextPoint.speed - point.speed) * ratio;
          data.push({ temp, speed });
        }
      }
    }
    
    return data;
  };

  const chartData = generateChartData();

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-xl font-semibold mb-4">Fan Curve Editor</h2>
        
        {/* Chart */}
        <div className="mb-6">
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="temp"
                stroke="#9CA3AF"
                label={{ value: 'Temperature (°C)', position: 'insideBottom', offset: -5, fill: '#9CA3AF' }}
              />
              <YAxis 
                stroke="#9CA3AF"
                label={{ value: 'Fan Speed (%)', angle: -90, position: 'insideLeft', fill: '#9CA3AF' }}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '6px' }}
                labelStyle={{ color: '#9CA3AF' }}
              />
              <Line 
                type="monotone" 
                dataKey="speed" 
                stroke="#3B82F6" 
                strokeWidth={2}
                dot={false}
              />
              {/* Points are handled via data points in Line component */}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Points Editor */}
        <div className="space-y-2">
          <h3 className="text-lg font-medium mb-3">Curve Points</h3>
          {curve.points.map((point, index) => (
            <div key={index} className="flex items-center gap-4 bg-gray-700 p-3 rounded">
              <label className="text-sm text-gray-300 w-24">
                Point {index + 1}:
              </label>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-400">Temp:</label>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={point.temp}
                  onChange={(e) => handlePointChange(index, 'temp', parseInt(e.target.value, 10))}
                  className="w-20 px-2 py-1 bg-gray-600 rounded text-white text-sm"
                />
                <span className="text-xs text-gray-400">°C</span>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-400">Speed:</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={point.speed}
                  onChange={(e) => handlePointChange(index, 'speed', parseInt(e.target.value, 10))}
                  className="w-20 px-2 py-1 bg-gray-600 rounded text-white text-sm"
                />
                <span className="text-xs text-gray-400">%</span>
              </div>
              <button
                onClick={() => handleRemovePoint(index)}
                disabled={curve.points.length <= 2}
                className="ml-auto px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Remove
              </button>
            </div>
          ))}
          
          <button
            onClick={handleAddPoint}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Add Point
          </button>
        </div>

        {/* Actions */}
        <div className="mt-6 flex gap-4">
          <button
            onClick={handleApply}
            className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Apply Curve
          </button>
        </div>
      </div>
    </div>
  );
};

export default FanCurveEditor;
