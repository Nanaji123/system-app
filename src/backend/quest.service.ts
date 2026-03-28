import { API_BASE_URL } from './api';

export interface QuestObjective {
  _id: string;
  text: string;
  target: number;
  current: number;
  isCompleted: boolean;
}

export interface Quest {
  _id: string;
  title: string;
  description: string;
  objectives: QuestObjective[];
  verificationQuestions: { question: string }[];
  rewards: {
    exp: number;
    coins: number;
    statPoints?: number;
    stats?: {
      strength?: number;
      stamina?: number;
      agility?: number;
      intelligence?: number;
      sense?: number;
      mana?: number;
    };
  };
  penalty: {
    hpLoss: number;
    expLoss?: number;
    coinLoss?: number;
    stats?: {
      strength?: number;
      stamina?: number;
      agility?: number;
      intelligence?: number;
      sense?: number;
      mana?: number;
    };
  };
  status: 'active' | 'completed' | 'failed';
  type: 'daily' | 'urgent';
  timeLimit?: number; // in minutes
  startedAt?: string;
  updatedAt?: string;
  isClaimed?: boolean;
}

export const questService = {
  getActiveQuests: async (): Promise<Quest[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/quests/active`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch quests');
      return data.quests;
    } catch (error) {
      console.error('Get Quests Error:', error);
      throw error;
    }
  },

  getCompletedQuests: async (): Promise<Quest[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/quests/completed`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch completed quests');
      return data.quests;
    } catch (error) {
      console.error('Get Completed Quests Error:', error);
      throw error;
    }
  },

  getFailedQuests: async (): Promise<Quest[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/quests/failed`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch failed quests');
      return data.quests;
    } catch (error) {
      console.error('Get Failed Quests Error:', error);
      throw error;
    }
  },

  generateDailyQuest: async (): Promise<Quest> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/quests/generate`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to generate quest');
      return data.quest;
    } catch (error) {
      console.error('Generate Quest Error:', error);
      throw error;
    }
  },

  completeQuest: async (questId: string, answers: string[]) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/quests/complete/${questId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ answers }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to complete quest');
      return data;
    } catch (error) {
      console.error('Complete Quest Error:', error);
      throw error;
    }
  },

  failQuest: async (questId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/quests/fail/${questId}`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to process quest failure');
      return data;
    } catch (error) {
      console.error('Fail Quest Error:', error);
      throw error;
    }
  },

  claimQuestReward: async (questId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/quests/claim/${questId}`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to claim reward');
      return data;
    } catch (error) {
      console.error('Claim Reward Error:', error);
      throw error;
    }
  },

  assignStatPoint: async (stat: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/quests/assign-stat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ stat }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to assign stat point');
      return data;
    } catch (error) {
      console.error('Assign Stat Error:', error);
      throw error;
    }
  },

  getAdminMessage: async (): Promise<string> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/quests/admin-message`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch admin message');
      return data.message;
    } catch (error) {
      console.error('Get Admin Message Error:', error);
      return 'The System is monitoring your progress...';
    }
  }
};
