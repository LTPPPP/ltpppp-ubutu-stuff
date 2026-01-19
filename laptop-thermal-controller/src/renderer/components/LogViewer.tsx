import React, { useState, useEffect } from 'react';
import { TemperatureReading } from '../../shared/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const LogViewer: React.FC = () => {
  const [history, setHistory] = useState<TemperatureReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async (hours: number = 24) => {
    setLoading(true);
    try {
      const endTime = Date.now();
      const startTime = endTime - (hours * 60 * 60 * 1000);
      const logs = await window.electronAPI.logs.getHistory(startTime, endTime, 1000);
      setHistory(logs.reverse()); // Reverse to chronological order
      setLoading(false);
    } catch (error) {
      console.error('Failed to load history:', error);
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const hours = 24;
      const endTime = Date.now();
      const startTime = endTime - (hours * 60 * 60 * 1000);
      const csv = await window.electronAPI.logs.exportCSV(startTime, endTime);
      
      // Create download
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `thermal-log-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      alert('CSV exported successfully');
    } catch (error) {
      console.error('Failed to export CSV:', error);
      alert(`Failed to export CSV: ${error}`);
    } finally {
      setExporting(false);
    }
  };

  // Transform history for chart
  const chartData = history.map(reading => ({
    time: new Date(reading.timestamp).toLocaleTimeString(),
    timestamp: reading.timestamp,
    cpu: reading.cpu,
    gpu: reading.gpu || null,
    ssd: reading.ssd || null,
  }));

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Temperature Log History</h2>
          <div className="flex gap-2">
            <button
              onClick={() => loadHistory(24)}
              className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 text-sm"
            >
              Last 24h
            </button>
            <button
              onClick={() => loadHistory(168)}
              className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 text-sm"
            >
              Last 7d
            </button>
            <button
              onClick={handleExportCSV}
              disabled={exporting || history.length === 0}
              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-gray-400">Loading history...</div>
          </div>
        ) : history.length === 0 ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-gray-400">No log data available</div>
          </div>
        ) : (
          <>
            {/* Chart */}
            <div className="mb-6">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="time"
                    stroke="#9CA3AF"
                    label={{ value: 'Time', position: 'insideBottom', offset: -5, fill: '#9CA3AF' }}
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
                  {history.some(h => h.gpu) && (
                    <Line 
                      type="monotone" 
                      dataKey="gpu" 
                      stroke="#10B981" 
                      strokeWidth={2}
                      dot={false}
                      name="GPU"
                    />
                  )}
                  {history.some(h => h.ssd) && (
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
            </div>

            {/* Table */}
            <div className="max-h-96 overflow-y-auto scrollbar-hide">
              <table className="w-full text-sm">
                <thead className="bg-gray-700 sticky top-0">
                  <tr>
                    <th className="px-4 py-2 text-left text-gray-300">Time</th>
                    <th className="px-4 py-2 text-left text-gray-300">CPU</th>
                    <th className="px-4 py-2 text-left text-gray-300">GPU</th>
                    <th className="px-4 py-2 text-left text-gray-300">SSD</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((reading, index) => (
                    <tr key={index} className="border-t border-gray-700 hover:bg-gray-750">
                      <td className="px-4 py-2 text-gray-400">
                        {new Date(reading.timestamp).toLocaleString()}
                      </td>
                      <td className="px-4 py-2">{reading.cpu.toFixed(1)}°C</td>
                      <td className="px-4 py-2">{reading.gpu ? `${reading.gpu.toFixed(1)}°C` : '-'}</td>
                      <td className="px-4 py-2">{reading.ssd ? `${reading.ssd.toFixed(1)}°C` : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LogViewer;
