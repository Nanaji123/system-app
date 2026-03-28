import { API_BASE_URL } from './api';

export const aiService = {
  createChat: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/ai/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to create chat');
      }
      return data.chatId;
    } catch (error) {
      console.error('[AiService] Create Chat error:', error);
      throw error;
    }
  },

  chatWithAdmin: async (message: string, chatId?: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message, chatId }),
        credentials: 'include',
      });

      // Fixed: some error pages return HTML (starting with '<'), which causes JSON parse error.
      // We should check response.ok and Content-Type before calling .json()
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.indexOf('application/json') !== -1) {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'AI communication failed');
        }
        return { reply: data.reply, chatId: data.chatId };
      } else {
        const text = await response.text();
        throw new Error(`Server Error: ${response.status} - ${text.slice(0, 100)}`);
      }
    } catch (error) {
      console.error('[AiService] Chat error:', error);
      throw error;
    }
  },

  getChats: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/ai/chats`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch chats');
      }
      return data.chats;
    } catch (error) {
      console.error('[AiService] Fetch Chats error:', error);
      throw error;
    }
  },

  getChatDetails: async (chatId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/ai/chat/${chatId}`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch chat details');
      }
      return data.chat;
    } catch (error) {
      console.error('[AiService] Chat Details error:', error);
      throw error;
    }
  },
};
