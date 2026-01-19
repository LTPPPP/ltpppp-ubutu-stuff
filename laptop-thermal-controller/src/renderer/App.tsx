import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import FanCurveEditor from './components/FanCurveEditor';
import PresetManager from './components/PresetManager';
import LogViewer from './components/LogViewer';

type Tab = 'dashboard' | 'curve' | 'presets' | 'logs';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Laptop Thermal Controller</h1>
          <nav className="flex gap-4">
            {(['dashboard', 'curve', 'presets', 'logs'] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === tab
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'curve' && <FanCurveEditor />}
        {activeTab === 'presets' && <PresetManager />}
        {activeTab === 'logs' && <LogViewer />}
      </main>
      
      {/* Debug info */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 p-4 bg-gray-800 rounded-lg text-xs text-gray-400">
          <div>Root: {document.getElementById('root') ? 'Found' : 'Not Found'}</div>
          <div>electronAPI: {typeof window.electronAPI !== 'undefined' ? 'Available' : 'Not Available'}</div>
        </div>
      )}
    </div>
  );
}

export default App;
