import { useState, useEffect } from 'react';
import { useAuth } from '@hooks/useAuth';
import { useLocalStorage } from '@hooks/useLocalStorage';
import {
  User,
  Mail,
  Lock,
  Bell,
  Monitor,
  Palette,
  Save,
  Trash2,
  Download,
  Upload,
  FileText,
  Briefcase,
  GraduationCap,
  Target,
  BookOpen
} from 'lucide-react';
import Button from '@components/common/Button';
import Input from '@components/common/Input';
import Textarea from '@components/common/Textarea';

export const Settings = () => {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  const [settings, setSettings] = useState({
    preferences: {
      notificationEnabled: true,
      darkMode: theme === 'dark',
      fontSize: 'medium',
      language: 'en'
    },
    profile: {
      fullName: user?.full_name || '',
      email: user?.email || '',
      qualification: '',
      course: '',
      specialization: '',
      academicYear: '',
      skills: '',
      interests: '',
      careerGoal: '',
      targetRole: '',
      explanationLevel: 'medium',
      responsePreference: 'balanced'
    }
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    setTheme(settings.preferences.darkMode ? 'dark' : 'light');
  }, [settings.preferences.darkMode, setTheme]);

  const handleProfileUpdate = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(settings.profile)
      });

      if (response.ok) {
        alert('Profile updated successfully');
      } else {
        alert('Failed to update profile');
      }
    } catch (error) {
      alert('Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = () => {
    const data = {
      profile: settings.profile,
      preferences: settings.preferences,
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindbridge-settings-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target.result);
          if (imported.profile) {
            setSettings(prev => ({ ...prev, profile: { ...prev.profile, ...imported.profile } }));
          }
          if (imported.preferences) {
            setSettings(prev => ({ ...prev, preferences: { ...prev.preferences, ...imported.preferences } }));
          }
          alert('Settings imported successfully');
        } catch (error) {
          alert('Invalid file format');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear all conversation history? This cannot be undone.')) {
      fetch('/api/history', { method: 'DELETE' })
        .then(() => {
          alert('History cleared successfully');
        })
        .catch(() => {
          alert('Failed to clear history');
        });
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'preferences', label: 'Preferences', icon: Monitor },
    { id: 'data', label: 'Data & Privacy', icon: FileText }
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        Settings
      </h1>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-8">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon size={20} />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Profile Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Full Name"
                type="text"
                value={settings.profile.fullName}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  profile: { ...prev.profile, fullName: e.target.value }
                }))}
              />
              <Input
                label="Email"
                type="email"
                value={settings.profile.email}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  profile: { ...prev.profile, email: e.target.value }
                }))}
                disabled
              />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Educational Information
            </h2>
            <div className="space-y-4">
              <Input
                label="Qualification"
                value={settings.profile.qualification}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  profile: { ...prev.profile, qualification: e.target.value }
                }))}
              />
              <Input
                label="Current Course"
                value={settings.profile.course}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  profile: { ...prev.profile, course: e.target.value }
                }))}
              />
              <Input
                label="Specialization"
                value={settings.profile.specialization}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  profile: { ...prev.profile, specialization: e.target.value }
                }))}
              />
              <Input
                label="Academic Year"
                value={settings.profile.academicYear}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  profile: { ...prev.profile, academicYear: e.target.value }
                }))}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Career Information
            </h2>
            <div className="space-y-4">
              <Textarea
                label="Technical Skills"
                value={settings.profile.skills}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  profile: { ...prev.profile, skills: e.target.value }
                }))}
                placeholder="e.g., Python, JavaScript, React, Node.js"
              />
              <Textarea
                label="Interests"
                value={settings.profile.interests}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  profile: { ...prev.profile, interests: e.target.value }
                }))}
                placeholder="e.g., Artificial Intelligence, Web Development, Data Science"
              />
              <Input
                label="Career Goal"
                value={settings.profile.careerGoal}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  profile: { ...prev.profile, careerGoal: e.target.value }
                }))}
              />
              <Input
                label="Target Job Role"
                value={settings.profile.targetRole}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  profile: { ...prev.profile, targetRole: e.target.value }
                }))}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleProfileUpdate}
              loading={loading}
              disabled={loading}
            >
              <Save size={20} className="mr-2" />
              Save Profile
            </Button>
          </div>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Appearance
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Palette size={20} className="text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Enable dark theme for the application
                    </p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={settings.preferences.darkMode}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      preferences: { ...prev.preferences, darkMode: e.target.checked }
                    }))}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              AI Preferences
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Explanation Level
                </label>
                <select
                  value={settings.profile.explanationLevel}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    profile: { ...prev.profile, explanationLevel: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="simple">Simple</option>
                  <option value="medium">Medium</option>
                  <option value="detailed">Detailed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Response Style
                </label>
                <select
                  value={settings.profile.responsePreference}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    profile: { ...prev.profile, responsePreference: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="concise">Concise</option>
                  <option value="balanced">Balanced</option>
                  <option value="detailed">Detailed</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Data & Privacy Tab */}
      {activeTab === 'data' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Data Management
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Download size={20} className="text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Export Your Data</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Download a copy of your profile and preferences
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={handleExportData}
                >
                  <Download size={16} />
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Upload size={20} className="text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Import Settings</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Upload previously exported settings file
                    </p>
                  </div>
                </div>
                <label className="cursor-pointer">
                  <Button variant="outline" asChild>
                    <span>
                      <Upload size={16} />
                    </span>
                  </Button>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportData}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Trash2 size={20} className="text-red-600" />
                  <div>
                    <p className="font-medium text-red-900 dark:text-red-100">Clear History</p>
                    <p className="text-sm text-red-600 dark:text-red-400">
                      Permanently delete all conversation history
                    </p>
                  </div>
                </div>
                <Button
                  variant="danger"
                  onClick={handleClearHistory}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Account Actions
            </h2>
            <div className="space-y-4">
              <Button
                variant="danger"
                onClick={logout}
                className="w-full"
              >
                <LogOut size={20} className="mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
