import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock3, MessageSquare, Trash2 } from 'lucide-react';
import api from '@utils/api';
import Button from '@components/common/Button';
import { useChat } from '@hooks/useChat';

const History = () => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const { deleteConversation, clearHistory } = useChat();

  useEffect(() => {
    let active = true;
    api.get('/history')
      .then((response) => {
        if (active) setConversations(response.data.data?.conversations || response.data.conversations || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.error?.message || 'Could not load conversation history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const handleDeleteConversation = async (conversationId) => {
    setError('');
    setDeletingId(conversationId);
    const result = await deleteConversation(conversationId);
    setDeletingId(null);

    if (result?.success) {
      setConversations((prev) => prev.filter((conv) => conv.id !== conversationId));
    } else {
      setError(result?.error || 'Could not delete conversation.');
    }
  };

  const handleClearHistory = async () => {
    setError('');
    setClearing(true);
    const result = await clearHistory();
    setClearing(false);

    if (result?.success) {
      setConversations([]);
      setConfirmClear(false);
    } else {
      setError(result?.error || 'Could not clear conversation history.');
    }
  };

  return (
    <section className="mx-auto max-w-5xl p-6">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Conversation history</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Open one of your saved conversations to continue it.</p>
        </div>

        {!loading && conversations.length > 0 && (
          confirmClear ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-gray-700 dark:text-gray-300">Delete all history?</span>
              <Button
                type="button"
                variant="danger"
                size="sm"
                loading={clearing}
                onClick={handleClearHistory}
              >
                Confirm delete
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={clearing}
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="danger"
              size="sm"
              leftIcon={<Trash2 size={16} />}
              onClick={() => setConfirmClear(true)}
            >
              Delete history
            </Button>
          )
        )}
      </header>

      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">{error}</p>
      )}

      {loading ? (
        <p className="py-10 text-center text-gray-500 dark:text-gray-400">Loading history...</p>
      ) : conversations.length ? (
        <ul className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200 bg-white dark:divide-gray-700 dark:border-gray-700 dark:bg-gray-800">
          {conversations.map((conversation) => (
            <li key={conversation.id} className="flex items-center justify-between gap-2 hover:bg-gray-50 dark:hover:bg-gray-700">
              <Link
                to={`/chat/${conversation.domain || 'chatbot'}/${conversation.id}`}
                className="flex min-w-0 flex-1 items-center gap-4 p-4"
              >
                <MessageSquare className="shrink-0 text-blue-600 dark:text-blue-400" size={20} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-gray-900 dark:text-white">{conversation.title || 'Untitled conversation'}</span>
                  <span className="mt-1 block text-sm text-gray-500 dark:text-gray-400">{conversation.domain || 'general'} · {conversation.message_count || 0} messages</span>
                </span>
                <span className="hidden items-center gap-1 text-sm text-gray-500 sm:flex dark:text-gray-400">
                  <Clock3 size={15} />
                  {new Date(conversation.updated_at || conversation.created_at).toLocaleDateString()}
                </span>
              </Link>
              <button
                type="button"
                aria-label={`Delete ${conversation.title || 'Untitled conversation'}`}
                title="Delete conversation"
                disabled={clearing || deletingId === conversation.id}
                onClick={() => handleDeleteConversation(conversation.id)}
                className="mr-3 rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-900/20 dark:hover:text-red-400"
              >
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
          <Clock3 className="mx-auto mb-3 text-gray-400" size={28} />
          <p className="font-medium text-gray-800 dark:text-gray-200">No saved conversations yet</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Start a new chat and it will appear here.</p>
        </div>
      )}
    </section>
  );
};

export default History;
