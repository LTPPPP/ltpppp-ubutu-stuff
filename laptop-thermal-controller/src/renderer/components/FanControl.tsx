import React, { useState } from 'react';
import { FanStatus } from '../../shared/types';

interface FanControlProps {
  fanStatus: FanStatus;
  onUpdate: () => void;
}

const FanControl: React.FC<FanControlProps> = ({ fanStatus, onUpdate }) => {
  const [mode, setMode] = useState<'auto' | 'manual'>(fanStatus.mode);
  const [manualSpeed, setManualSpeed] = useState<number>(fanStatus.currentSpeed);
  const [updating, setUpdating] = useState(false);

  const handleModeChange = async (newMode: 'auto' | 'manual') => {
    setUpdating(true);
    try {
      await window.electronAPI.fan.setMode(newMode);
      setMode(newMode);
      onUpdate();
    } catch (error) {
      console.error('Failed to change fan mode:', error);
      alert(`Failed to change fan mode: ${error}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleSpeedChange = async (speed: number) => {
    if (mode !== 'manual') return;
    
    setUpdating(true);
    setManualSpeed(speed);
    try {
      await window.electronAPI.fan.setSpeed(speed);
      onUpdate();
    } catch (error) {
      console.error('Failed to set fan speed:', error);
      alert(`Failed to set fan speed: ${error}`);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Mode Toggle */}
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-gray-300">Mode:</label>
        <div className="flex gap-2">
          <button
            onClick={() => handleModeChange('auto')}
            disabled={updating}
            className={`px-4 py-2 rounded-lg transition-colors ${
              mode === 'auto'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            } ${updating ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            Auto
          </button>
          <button
            onClick={() => handleModeChange('manual')}
            disabled={updating}
            className={`px-4 py-2 rounded-lg transition-colors ${
              mode === 'manual'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            } ${updating ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            Manual
          </button>
        </div>
      </div>

      {/* Manual Speed Control */}
      {mode === 'manual' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">Fan Speed:</label>
            <span className="text-lg font-semibold text-blue-500">{manualSpeed}%</span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            value={manualSpeed}
            onChange={(e) => handleSpeedChange(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>20%</span>
            <span>100%</span>
          </div>
        </div>
      )}

      {/* Current Status */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="text-sm text-gray-400">
          <div>Current Speed: <span className="text-white font-medium">{fanStatus.currentSpeed}%</span></div>
          <div>Target Speed: <span className="text-white font-medium">{fanStatus.targetSpeed}%</span></div>
          {fanStatus.level && (
            <div>Level: <span className="text-white font-medium">{fanStatus.level}</span></div>
          )}
          <div>Status: <span className={fanStatus.isActive ? 'text-green-500' : 'text-red-500'}>
            {fanStatus.isActive ? 'Active' : 'Inactive'}
          </span></div>
        </div>
      </div>
    </div>
  );
};

export default FanControl;
