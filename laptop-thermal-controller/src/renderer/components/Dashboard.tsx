import React, { useEffect, useState } from 'react';
import { TemperatureReading, SystemStatus } from '../../shared/types';
import TemperatureChart from './TemperatureChart';
import FanControl from './FanControl';

const Dashboard: React.FC = () => {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [tempHistory, setTempHistory] = useState<TemperatureReading[]>([]);
  const [loading, setLoading] = useState(true);

  // Load initial status
  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  // Listen for temperature updates
  useEffect(() => {
    if (!window.electronAPI) {
      console.error('electronAPI not available');
      return;
    }

    const cleanup = window.electronAPI.temperature.onUpdate((reading: TemperatureReading) => {
      setTempHistory(prev => {
        const newHistory = [...prev, reading].slice(-60); // Keep last 60 readings (1 minute at 1s interval)
        return newHistory;
      });
      loadStatus();
    });

    return () => { cleanup(); };
  }, []);

  const loadStatus = async () => {
    try {
      if (!window.electronAPI) {
        console.error('electronAPI not available');
        return;
      }
      const currentStatus = await window.electronAPI.system.getStatus();
      setStatus(currentStatus);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load status:', error);
      setLoading(false);
    }
  };

  if (loading || !status) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  const getTempColor = (temp: number): string => {
    if (temp >= 90) return 'text-red-600';
    if (temp >= 80) return 'text-orange-500';
    if (temp >= 70) return 'text-yellow-500';
    return 'text-green-500';
  };

  const formatBytes = (bytes: number): string => {
    const gb = bytes / (1024 * 1024 * 1024);
    return `${gb.toFixed(1)} GB`;
  };

  return (
    <div className="space-y-6">
      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* CPU Temperature */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-400 mb-2">CPU Temperature</h3>
          <div className={`text-4xl font-bold ${getTempColor(status.temperature.cpu)}`}>
            {status.temperature.cpu.toFixed(1)}°C
          </div>
          {status.temperature.gpu && (
            <div className="text-sm text-gray-400 mt-2">
              GPU: {status.temperature.gpu.toFixed(1)}°C
            </div>
          )}
        </div>

        {/* SSD Status */}
        {status.temperature.ssd !== undefined && (
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-sm font-medium text-gray-400 mb-2">SSD Temperature</h3>
            <div className={`text-4xl font-bold ${getTempColor(status.temperature.ssd)}`}>
              {status.temperature.ssd.toFixed(1)}°C
            </div>
          </div>
        )}

        {/* RAM Status */}
        {status.ram && (
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-sm font-medium text-gray-400 mb-2">RAM Usage</h3>
            <div className="text-4xl font-bold text-purple-500">
              {((status.ram.used / status.ram.total) * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-400 mt-2">
              {formatBytes(status.ram.used)} / {formatBytes(status.ram.total)}
            </div>
          </div>
        )}

        {/* Fan Status */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-400 mb-2">Fan Status</h3>
          <div className="text-4xl font-bold text-blue-500">
            {status.fan.currentSpeed}%
          </div>
          <div className="text-sm text-gray-400 mt-2">
            Mode: <span className="capitalize">{status.fan.mode}</span>
          </div>
          {status.fan.level && (
            <div className="text-xs text-gray-500 mt-1">
              Level: {status.fan.level}
            </div>
          )}
        </div>

        {/* Active Preset */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-400 mb-2">Active Preset</h3>
          <div className="text-2xl font-bold text-white">
            {status.activePreset || 'None'}
          </div>
          {status.safetyMode && (
            <div className="text-sm text-red-500 mt-2 font-semibold">
              ⚠️ Fail-Safe Active
            </div>
          )}
        </div>
      </div>

      {/* Temperature Chart */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-xl font-semibold mb-4">Temperature History</h2>
        <TemperatureChart data={tempHistory} />
      </div>

      {/* Fan Control */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-xl font-semibold mb-4">Fan Control</h2>
        <FanControl fanStatus={status.fan} onUpdate={loadStatus} />
      </div>
    </div>
  );
};

export default Dashboard;
