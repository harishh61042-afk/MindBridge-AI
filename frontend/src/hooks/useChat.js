import { useChat as useChatContext } from '@context/ChatContext';

export const useChat = () => {
  const context = useChatContext();
  return context;
};
