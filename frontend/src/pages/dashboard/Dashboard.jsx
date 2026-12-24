import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useChat } from '@hooks/useChat';
import { useAuth } from '@hooks/useAuth';
import {
  MessageSquare,
  GraduationCap,
  Heart,
  Briefcase,
  Clock,
  TrendingUp,
  BookOpen,
  Activity,
  Target
} from 'lucide-react';
import Button from '@components/common/Button';
import { ASSISTANTS } from '@utils/constants';

export const Dashboard = () => {
  const { conversations, loading } = useChat();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalConversations: 0,
    educationCount: 0,
    healthcareCount: 0,
    careerCount: 0,
    generalCount: 0
  });

  useEffect(() => {
    if (conversations.length > 0) {
      const total = conversations.length;
      const education = conversations.filter(c => c.domain === 'education').length;
      const healthcare = conversations.filter(c => c.domain === 'healthcare').length;
      const career = conversations.filter(c => c.domain === 'career').length;
      const general = conversations.filter(c => c.domain === 'general').length;

      setStats({
        totalConversations: total,
        educationCount: education,
        healthcareCount: healthcare,
        careerCount: career,
        generalCount: general
      });
    }
  }, [conversations]);

  const recentConversations = conversations.slice(0, 5);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome back, {user?.full_name || user?.email || 'User'}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          How can I assist you today?
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Object.entries(ASSISTANTS).map(([key, assistant]) => (
          <Link
            key={key}
            to={`/chat/${key}`}
            className="group block p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-lg bg-${assistant.color}-100 dark:bg-${assistant.color}-900/20`}>
                <assistant.icon className={`text-${assistant.color}-600 dark:text-${assistant.color}-400`} size={24} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">
                  {assistant.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {assistant.description}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Conversations</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalConversations}</p>
            </div>
            <MessageSquare className="text-blue-600 dark:text-blue-400" size={24} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Education</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.educationCount}</p>
            </div>
            <GraduationCap className="text-blue-600 dark:text-blue-400" size={24} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Healthcare</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.healthcareCount}</p>
            </div>
            <Heart className="text-green-600 dark:text-green-400" size={24} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Career</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.careerCount}</p>
            </div>
            <Briefcase className="text-purple-600 dark:text-purple-400" size={24} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">General</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.generalCount}</p>
            </div>
            <MessageSquare className="text-gray-600 dark:text-gray-400" size={24} />
          </div>
        </div>
      </div>

      {/* Recent Conversations */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Conversations</h2>
            <Link
              to="/history"
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
            >
              View All
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-200 rounded dark:bg-gray-700"></div>
              <div className="h-4 bg-gray-200 rounded dark:bg-gray-700 w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded dark:bg-gray-700 w-1/2"></div>
            </div>
          </div>
        ) : recentConversations.length > 0 ? (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {recentConversations.map((conversation) => (
              <Link
                key={conversation.id}
                to={`/chat/${conversation.domain}/${conversation.id}`}
                className="block p-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                      {conversation.title}
                    </h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                        {conversation.domain}
                      </span>
                      <span>{new Date(conversation.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="text-gray-400">
                    <MessageSquare size={20} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Clock className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No conversations yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Start a conversation with any of the assistants above.
            </p>
            <Link
              to="/chat/chatbot"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Start Chatting
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
