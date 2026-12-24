import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '@utils/api';
import { useAuth } from './AuthContext';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const { user, isGuest, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!authLoading && user && !isGuest) {
      fetchConversations();
    }
  }, [authLoading, isGuest, user]);

  const fetchConversations = async () => {
    try {
      const response = await api.get('/history');
      setConversations(response.data.data?.conversations || response.data.conversations || []);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    }
  };

  const loadConversation = async (conversationId) => {
    const response = await api.get(`/history/${conversationId}`);
    const data = response.data.data || response.data;
    const conversation = data.conversation;
    const loadedMessages = (data.messages || []).map((message) => ({
      id: message.id,
      role: message.sender_role || message.role,
      content: message.content,
      timestamp: message.created_at,
      domain: message.domain || conversation?.domain,
      inputType: message.input_type || 'text'
    }));

    setCurrentConversation(conversation);
    setMessages(loadedMessages);
    return conversation;
  };

  const startNewConversation = (assistantId) => {
    setCurrentConversation(null);
    setMessages([]);
    return {
      id: Date.now().toString(),
      assistantId,
      title: 'New Conversation',
      domain: getDomainFromAssistant(assistantId),
      messages: []
    };
  };

  const getDomainFromAssistant = (assistantId) => {
    const domainMap = {
      'education': 'education',
      'healthcare': 'healthcare',
      'career': 'career',
      'chatbot': 'general'
    };
    return domainMap[assistantId] || 'general';
  };

  const sendMessage = async (message, assistantId, conversationId = null, imageFile = null, voiceText = null) => {
    setLoading(true);
    setIsGenerating(true);

    try {
      let image;
      if (imageFile) {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error('Could not read the selected image'));
          reader.readAsDataURL(imageFile);
        });
        image = { base64: String(dataUrl).split(',')[1] };
      }

      const response = await api.post('/chat', {
        message,
        domain: getDomainFromAssistant(assistantId),
        conversation_id: conversationId,
        image,
        voice_text: voiceText
      });

      const {
        conversation_id: savedConversationId,
        response: aiResponse
      } = response.data.data || response.data;

      const newMessage = {
        id: `user_${Date.now()}`,
        role: 'user',
        content: message,
        timestamp: new Date().toISOString(),
        inputType: voiceText ? 'voice' : 'text'
      };

      const aiMessage = {
        id: `ai_${Date.now()}`,
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString(),
        domain: getDomainFromAssistant(assistantId)
      };

      if (conversationId) {
        setMessages(prev => [...prev, newMessage, aiMessage]);
        setCurrentConversation(prev => ({
          ...prev,
          messages: [...prev.messages, newMessage, aiMessage]
        }));
      } else {
        const newConversation = {
          id: savedConversationId,
          title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
          domain: getDomainFromAssistant(assistantId),
          messages: [newMessage, aiMessage],
          createdAt: new Date().toISOString()
        };

        setConversations(prev => [newConversation, ...prev]);
        setCurrentConversation(newConversation);
        setMessages([newMessage, aiMessage]);
      }

      return { success: true, conversationId: savedConversationId || conversationId || newConversation.id };
    } catch (error) {
      console.error('Failed to send message:', error);
      return { success: false, error: error.response?.data?.error?.message || error.response?.data?.message || 'Failed to send message' };
    } finally {
      setLoading(false);
      setIsGenerating(false);
    }
  };

  const regenerateMessage = async (messageId) => {
    if (!currentConversation) return;

    setLoading(true);
    setIsGenerating(true);

    try {
      const response = await api.post('/chat/regenerate', {
        message_id: messageId,
        conversation_id: currentConversation.id
      });

      const { response: aiResponse } = response.data.data || response.data;

      const aiMessage = {
        id: `ai_regenerated_${Date.now()}`,
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString(),
        domain: currentConversation.domain
      };

      setMessages(prev => {
        const newMessages = [...prev];
        const messageIndex = newMessages.findIndex(m => m.id === messageId);
        if (messageIndex > 0 && newMessages[messageIndex - 1].role === 'user') {
          newMessages[messageIndex] = aiMessage;
        }
        return newMessages;
      });

      setCurrentConversation(prev => ({
        ...prev,
        messages: prev.messages.map(m =>
          m.id === messageId ? aiMessage : m
        )
      }));

      return { success: true };
    } catch (error) {
      console.error('Failed to regenerate message:', error);
      return { success: false, error: error.response?.data?.message || 'Failed to regenerate message' };
    } finally {
      setLoading(false);
      setIsGenerating(false);
    }
  };

  const deleteConversation = async (conversationId) => {
    try {
      await api.delete(`/history/${conversationId}`);
      setConversations(prev => prev.filter(c => c.id !== conversationId));
      if (currentConversation?.id === conversationId) {
        setCurrentConversation(null);
        setMessages([]);
      }
      return { success: true };
    } catch (error) {
      console.error('Failed to delete conversation:', error);
      return {
        success: false,
        error: error.response?.data?.error?.message || 'Failed to delete conversation.'
      };
    }
  };

  const clearHistory = async () => {
    try {
      await api.delete('/history/clear');
      setConversations([]);
      setCurrentConversation(null);
      setMessages([]);
      return { success: true };
    } catch (error) {
      console.error('Failed to clear history:', error);
      return {
        success: false,
        error: error.response?.data?.error?.message || 'Failed to clear history.'
      };
    }
  };

  const value = {
    conversations,
    currentConversation,
    messages,
    loading,
    isGenerating,
    sendMessage,
    regenerateMessage,
    deleteConversation,
    clearHistory,
    startNewConversation,
    loadConversation,
    setCurrentConversation
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};
