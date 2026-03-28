import { API_BASE_URL } from './api';

export interface ChatUser {
  _id: string;
  username: string;
  email: string;
  profile_picture?: string;
  isOnline: boolean;
  lastSeen?: string;
}

export interface ChatMessage {
  _id: string;
  content: string;
  sender: ChatUser;
  chat: string;
  isMine?: boolean;
  createdAt: string;
}

export interface Chat {
  _id: string;
  chatName: string;
  isGroupChat: boolean;
  users: ChatUser[];
  otherUser?: ChatUser;
  latestMessage?: ChatMessage;
  chat_profile_picture?: string;
  groupDescription?: string;
  updatedAt: string;
}

export const chatService = {
  getChats: async (): Promise<Chat[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/chat/get-chats`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch chats');
      return data.chats;
    } catch (error) {
      console.error('Get Chats Error:', error);
      throw error;
    }
  },

  getGlobalChat: async (): Promise<Chat> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/chat/global-chat`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch global chat');
      return data.chat;
    } catch (error) {
      console.error('Get Global Chat Error:', error);
      throw error;
    }
  },

  searchUsers: async (search: string = ''): Promise<ChatUser[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/chat/list-users?search=${search}`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch users');
      return data.users;
    } catch (error) {
      console.error('Search Users Error:', error);
      throw error;
    }
  },

  accessChat: async (userId: string): Promise<Chat> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/chat/create-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to access chat');
      return data.chat;
    } catch (error) {
      console.error('Access Chat Error:', error);
      throw error;
    }
  },

  getMessages: async (chatId: string, page: number = 1): Promise<ChatMessage[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/chat/messages/${chatId}?page=${page}`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch messages');
      return data.messages;
    } catch (error) {
      console.error('Fetch Messages Error:', error);
      throw error;
    }
  }
};
