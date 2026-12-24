import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useChat } from '@hooks/useChat';
import { useAuth } from '@hooks/useAuth';
import {
  Send,
  Upload,
  Mic,
  MicOff,
  Square,
  RotateCcw,
  Copy,
  Volume2,
  VolumeX,
  Bot,
  User,
  ThumbsUp,
  ThumbsDown,
  X,
  Image as ImageIcon,
  FileText
} from 'lucide-react';
import Button from '@components/common/Button';
import Textarea from '@components/common/Textarea';
import { LoadingSpinner } from '@components/common/LoadingSpinner';
import { ASSISTANTS, API_ENDPOINTS } from '@utils/constants';
import ReactMarkdown from 'react-markdown';

export const Chat = () => {
  const { assistantId, conversationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    messages,
    loading,
    isGenerating,
    sendMessage,
    regenerateMessage,
    deleteConversation,
    clearHistory,
    setCurrentConversation,
    startNewConversation,
    loadConversation
  } = useChat();

  const [inputMessage, setInputMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [feedback, setFeedback] = useState({});
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const assistant = ASSISTANTS[assistantId] || ASSISTANTS.chatbot;

  useEffect(() => {
    setInputMessage('');
    setSelectedImage(null);
    if (conversationId) {
      loadConversation(conversationId).catch((error) => {
        console.error('Failed to load conversation:', error);
      });
    } else {
      startNewConversation(assistantId);
    }
  }, [assistantId, conversationId]);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Handle recording
  useEffect(() => {
    let interval;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() && !selectedImage) return;

    const result = await sendMessage(
      inputMessage,
      assistantId,
      conversationId,
      selectedImage
    );

    if (result.success) {
      setInputMessage('');
      setSelectedImage(null);
      setShowImageUpload(false);
    }
  };

  const handleRegenerate = async (messageId) => {
    await regenerateMessage(messageId);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB');
        return;
      }
      setSelectedImage(file);
    }
  };

  const handleImageDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB');
        return;
      }
      setSelectedImage(file);
    }
  };

  const handleImagePaste = (e) => {
    const items = e.clipboardData.items;
    for (let item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file.size > 5 * 1024 * 1024) {
          alert('Image size must be less than 5MB');
          return;
        }
        setSelectedImage(file);
        break;
      }
    }
  };

  const handleRecord = async () => {
    if (isRecording) {
      // Stop recording
      setIsRecording(false);
      setRecordingTime(0);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const audioChunks = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        setAudioBlob(audioBlob);

        // Convert speech to text
        const formData = new FormData();
        formData.append('audio', audioBlob);

        try {
          const response = await fetch(`${API_ENDPOINTS.transcribe.audio}`, {
            method: 'POST',
            body: formData
          });

          if (response.ok) {
            const data = await response.json();
            setInputMessage(data.transcript);
          }
        } catch (error) {
          console.error('Transcription failed:', error);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Microphone access denied:', error);
    }
  };

  const handleFeedback = (messageId, rating, reason = null, comment = null) => {
    setFeedback(prev => ({
      ...prev,
      [messageId]: { rating, reason, comment }
    }));
  };

  const renderMessage = (message) => {
    const isUser = message.role === 'user';
    const messageFeedback = feedback[message.id];

    return (
      <div key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
        <div className={`max-w-[80%] ${isUser ? 'order-2' : 'order-1'}`}>
          <div className={`flex items-start space-x-2 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              isUser
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700'
            }`}>
              {isUser ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={`rounded-2xl px-4 py-3 ${
              isUser
                ? 'bg-blue-600 text-white rounded-br-sm'
                : 'bg-gray-100 dark:bg-gray-800 rounded-bl-sm'
            }`}>
              {isUser ? (
                <div className="flex items-center space-x-2">
                  {message.inputType === 'voice' && <Mic size={16} />}
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
              ) : (
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>
              )}

              {!isUser && (
                <div className="flex items-center space-x-2 mt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleFeedback(message.id, 'helpful')}
                    className={`p-1 ${
                      messageFeedback?.rating === 'helpful'
                        ? 'text-green-600 bg-green-50 dark:bg-green-900/20'
                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                    }`}
                  >
                    <ThumbsUp size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleFeedback(message.id, 'unhelpful')}
                    className={`p-1 ${
                      messageFeedback?.rating === 'unhelpful'
                        ? 'text-red-600 bg-red-50 dark:bg-red-900/20'
                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                    }`}
                  >
                    <ThumbsDown size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigator.clipboard.writeText(message.content)}
                    className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  >
                    <Copy size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRegenerate(message.id)}
                    className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  >
                    <RotateCcw size={16} />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg bg-${assistant.color}-100 dark:bg-${assistant.color}-900/20`}>
              <assistant.icon className={`text-${assistant.color}-600 dark:text-${assistant.color}-400`} size={24} />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                {assistant.name}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {assistant.description}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/')}
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && !loading && (
          <div className="text-center py-12">
            <Bot className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              How can I help you?
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Ask me anything about {assistantId === 'education' ? 'your studies' :
                assistantId === 'healthcare' ? 'health and wellness' :
                assistantId === 'career' ? 'your career' : 'general topics'}
            </p>
            {assistantId === 'education' && (
              <div className="space-y-2 text-left max-w-md mx-auto">
                <p className="text-sm text-gray-600 dark:text-gray-400">Try asking:</p>
                <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3 space-y-2">
                  <p className="text-sm">What is Python programming?</p>
                  <p className="text-sm">Explain machine learning concepts</p>
                  <p className="text-sm">Help me with my math homework</p>
                </div>
              </div>
            )}
          </div>
        )}

        {messages.map(renderMessage)}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3 rounded-bl-sm">
              <LoadingSpinner size="sm" />
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Thinking...</p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        {selectedImage && (
          <div className="mb-3 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ImageIcon size={20} className="text-gray-500" />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {selectedImage.name}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedImage(null)}
              >
                <X size={16} />
              </Button>
            </div>
          </div>
        )}

        <div className="flex items-end space-x-2">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type your message..."
              rows={1}
              maxRows={4}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              disabled={isGenerating}
              onPaste={handleImagePaste}
            />
            <div className="absolute right-2 bottom-2 flex items-center space-x-1">
              <label
                htmlFor="image-upload"
                className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 cursor-pointer rounded hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <Upload size={20} />
              </label>
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />

              <Button
                variant="ghost"
                size="sm"
                onClick={handleRecord}
                disabled={isGenerating}
                className={`p-2 ${
                  isRecording
                    ? 'text-red-600 hover:text-red-700 bg-red-50 dark:bg-red-900/20'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                {isRecording ? <Square size={20} /> : <Mic size={20} />}
              </Button>

              {isRecording && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {Math.floor(recordingTime / 60)}:{String(recordingTime % 60).padStart(2, '0')}
                </span>
              )}
            </div>
          </div>

          <Button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() && !selectedImage || isGenerating}
            loading={isGenerating}
          >
            <Send size={20} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
