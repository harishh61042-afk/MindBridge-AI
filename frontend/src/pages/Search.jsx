import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock3, MessageSquare, Search as SearchIcon } from 'lucide-react';
import api from '@utils/api';

const Search = () => {
  const [query, setQuery] = useState('');
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const response = await api.get('/history', {
          params: query.trim() ? { q: query.trim() } : undefined
        });
        if (active) {
          setConversations(response.data.data?.conversations || response.data.conversations || []);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.error?.message || 'Could not search conversations. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }, query ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <section className="mx-auto max-w-4xl p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Search conversations</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Find conversations by title, assistant, or message content.</p>
      </header>

      <label className="relative block">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search conversations and messages..."
          aria-label="Search conversations and messages"
          className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-12 pr-4 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:ring-blue-900"
        />
      </label>

      <div className="mt-6" aria-live="polite">
        {loading ? (
          <p className="py-8 text-center text-gray-500 dark:text-gray-400">Searching...</p>
        ) : error ? (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</p>
        ) : conversations.length ? (
          <ul className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200 bg-white dark:divide-gray-700 dark:border-gray-700 dark:bg-gray-800">
            {conversations.map((conversation) => (
              <li key={conversation.id}>
                <Link
                  to={`/chat/${conversation.domain || 'chatbot'}/${conversation.id}`}
                  className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <MessageSquare className="shrink-0 text-blue-600 dark:text-blue-400" size={20} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-gray-900 dark:text-white">{conversation.title || 'Untitled conversation'}</span>
                    <span className="mt-1 block text-sm text-gray-500 dark:text-gray-400">{conversation.domain || 'general'}</span>
                  </span>
                  <span className="hidden items-center gap-1 text-sm text-gray-500 sm:flex dark:text-gray-400">
                    <Clock3 size={15} />
                    {new Date(conversation.updated_at || conversation.created_at).toLocaleDateString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
            <MessageSquare className="mx-auto mb-3 text-gray-400" size={28} />
            <p className="font-medium text-gray-800 dark:text-gray-200">{query ? 'No matching conversations' : 'No conversations yet'}</p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{query ? 'Try another word or phrase.' : 'Your conversations will appear here.'}</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Search;
