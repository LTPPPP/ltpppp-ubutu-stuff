import React, { useEffect, useState } from 'react';
import { Preset } from '../../shared/types';

const PresetManager: React.FC = () => {
  const [presets, setPresets] = useState<Preset[]>([]);
  const [activePreset, setActivePreset] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPresets();
    loadActivePreset();
  }, []);

  const loadPresets = async () => {
    try {
      const allPresets = await window.electronAPI.presets.getAll();
      setPresets(allPresets);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load presets:', error);
    }
  };

  const loadActivePreset = async () => {
    try {
      const status = await window.electronAPI.system.getStatus();
      setActivePreset(status.activePreset);
    } catch (error) {
      console.error('Failed to load active preset:', error);
    }
  };

  const handleApply = async (id: string) => {
    try {
      await window.electronAPI.presets.apply(id);
      setActivePreset(id);
      alert('Preset applied successfully');
    } catch (error) {
      console.error('Failed to apply preset:', error);
      alert(`Failed to apply preset: ${error}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this preset?')) {
      return;
    }

    try {
      await window.electronAPI.presets.delete(id);
      await loadPresets();
      if (activePreset === id) {
        setActivePreset(undefined);
      }
    } catch (error) {
      console.error('Failed to delete preset:', error);
      alert(`Failed to delete preset: ${error}`);
    }
  };

  const handleDuplicate = async (preset: Preset) => {
    const newName = prompt('Enter name for duplicated preset:', `${preset.name} (Copy)`);
    if (!newName) return;

    try {
      const newId = `preset_${Date.now()}`;
      const duplicated: Preset = {
        ...preset,
        id: newId,
        name: newName,
        createdAt: Date.now(),
      };
      await window.electronAPI.presets.save(duplicated);
      await loadPresets();
    } catch (error) {
      console.error('Failed to duplicate preset:', error);
      alert(`Failed to duplicate preset: ${error}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-400">Loading presets...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-xl font-semibold mb-4">Fan Curve Presets</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {presets.map((preset) => (
            <div
              key={preset.id}
              className={`p-4 rounded-lg border-2 transition-colors ${
                activePreset === preset.id
                  ? 'border-blue-500 bg-gray-750'
                  : 'border-gray-700 bg-gray-700'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-semibold text-white">{preset.name}</h3>
                {activePreset === preset.id && (
                  <span className="px-2 py-1 text-xs bg-blue-600 text-white rounded">Active</span>
                )}
              </div>
              
              {preset.description && (
                <p className="text-sm text-gray-400 mb-3">{preset.description}</p>
              )}

              <div className="text-xs text-gray-500 mb-3">
                Curve points: {preset.curve.points.length}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleApply(preset.id)}
                  className="flex-1 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                >
                  Apply
                </button>
                <button
                  onClick={() => handleDuplicate(preset)}
                  className="px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-500 text-sm"
                  title="Duplicate"
                >
                  📋
                </button>
                {!['silent', 'balanced', 'performance'].includes(preset.id) && (
                  <button
                    onClick={() => handleDelete(preset.id)}
                    className="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                    title="Delete"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PresetManager;
