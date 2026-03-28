import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Image,
  Dimensions,
} from 'react-native';
import { chatService, Chat, ChatUser } from '../backend/chat.service';

const { width } = Dimensions.get('window');

interface CommunityScreenProps {
  onBack: () => void;
  onNavigateToChat: (chat: Chat) => void;
}

const CommunityScreen = ({ onBack, onNavigateToChat }: CommunityScreenProps) => {
  const [activeChats, setActiveChats] = useState<Chat[]>([]);
  const [globalChat, setGlobalChat] = useState<Chat | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ChatUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setIsLoading(true);
      const [chats, gChat] = await Promise.all([
        chatService.getChats(),
        chatService.getGlobalChat(),
      ]);
      setActiveChats(chats.filter(c => c.chatName !== 'Global Chat'));
      setGlobalChat(gChat);
    } catch (err) {
      console.error('Fetch Community Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (text: string) => {
    setSearchQuery(text);
    if (text.trim().length > 1) {
      setIsSearching(true);
      try {
        const users = await chatService.searchUsers(text);
        setSearchResults(users);
      } catch (err) {
        console.error('Search Users Error:', err);
      } finally {
        setIsSearching(false);
      }
    } else {
      setSearchResults([]);
    }
  };

  const startPrivateChat = async (userId: string) => {
    try {
      setIsLoading(true);
      const chat = await chatService.accessChat(userId);
      onNavigateToChat(chat);
    } catch (err) {
      console.error('Access Chat Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const renderHunterCard = (user: ChatUser) => (
    <TouchableOpacity 
      key={user._id} 
      style={styles.hunterCard}
      onPress={() => startPrivateChat(user._id)}
    >
      <View style={styles.hunterIconBg}>
        <Text style={styles.hunterInitial}>{user.username.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.hunterInfo}>
        <Text style={styles.hunterName}>{user.username}</Text>
        <Text style={styles.hunterStatus}>{user.isOnline ? 'ONLINE' : 'OFFLINE'}</Text>
      </View>
      <Text style={styles.actionPrompt}>ACCESS SYNERGY {'>'}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>{'< SYSTEM'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>COMMUNITY HUB</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="SEARCH HUNTERS..."
          placeholderTextColor="rgba(0, 209, 255, 0.4)"
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {isSearching && <ActivityIndicator size="small" color="#00D1FF" style={styles.searchLoader} />}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {searchQuery.length > 1 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>[ DETECTED HUNTERS ]</Text>
            {searchResults.length > 0 ? (
              searchResults.map(renderHunterCard)
            ) : (
              <Text style={styles.emptyText}>No hunters found matching your frequency.</Text>
            )}
          </View>
        ) : (
          <>
            {/* Global Communication */}
            {globalChat && (
              <TouchableOpacity 
                style={styles.globalCard}
                onPress={() => onNavigateToChat(globalChat)}
              >
                <View style={styles.globalGlow} />
                <View style={styles.globalHeader}>
                  <Text style={styles.globalIcon}>🌐</Text>
                  <View>
                    <Text style={styles.globalTitle}>GLOBAL FREQUENCY</Text>
                    <Text style={styles.globalSub}>System Wide Broadcast</Text>
                  </View>
                </View>
                {globalChat.latestMessage && (
                  <View style={styles.latestMsgBox}>
                    <Text style={styles.latestSender}>{globalChat.latestMessage.sender.username}:</Text>
                    <Text style={styles.latestText} numberOfLines={1}>{globalChat.latestMessage.content}</Text>
                  </View>
                )}
                <Text style={styles.enterPrompt}>JOIN BROADCAST {'>'}</Text>
              </TouchableOpacity>
            )}

            {/* Recent Synergies */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>[ ACTIVE SYNERGIES ]</Text>
              {isLoading ? (
                <ActivityIndicator color="#00D1FF" size="large" style={{ marginTop: 20 }} />
              ) : activeChats.length > 0 ? (
                activeChats.map(chat => (
                  <TouchableOpacity 
                    key={chat._id} 
                    style={styles.chatCard}
                    onPress={() => onNavigateToChat(chat)}
                  >
                    <View style={styles.chatAvatar}>
                      <Text style={styles.avatarText}>{(chat.otherUser?.username || chat.chatName).charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={styles.chatInfo}>
                      <Text style={styles.chatName}>{chat.otherUser?.username || chat.chatName}</Text>
                      {chat.latestMessage && (
                        <Text style={styles.msgPreview} numberOfLines={1}>
                          {chat.latestMessage.content}
                        </Text>
                      )}
                    </View>
                    <View style={styles.chatMeta}>
                      <Text style={styles.chatTime}>
                        {new Date(chat.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyText}>Your synergy logs are empty.</Text>
                  <Text style={styles.emptySub}>Search for hunters to start a private channel.</Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#010105',
  },
  header: {
    padding: 25,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 209, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    marginRight: 20,
  },
  backText: {
    color: '#00D1FF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 4,
  },
  searchContainer: {
    margin: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 209, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0, 209, 255, 0.3)',
    borderRadius: 5,
  },
  searchInput: {
    flex: 1,
    padding: 15,
    color: '#fff',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  searchLoader: {
    marginRight: 15,
  },
  scrollContent: {
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    color: 'rgba(0, 209, 255, 0.6)',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 20,
  },
  globalCard: {
    backgroundColor: 'rgba(0, 209, 255, 0.08)',
    borderWidth: 1.5,
    borderColor: '#00D1FF',
    padding: 20,
    marginBottom: 35,
    position: 'relative',
    overflow: 'hidden',
  },
  globalGlow: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    height: 1,
    backgroundColor: '#00D1FF',
    shadowColor: '#00D1FF',
    shadowRadius: 10,
    shadowOpacity: 1,
  },
  globalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  globalIcon: {
    fontSize: 32,
    marginRight: 15,
  },
  globalTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
  },
  globalSub: {
    color: 'rgba(0, 209, 255, 0.6)',
    fontSize: 10,
    fontWeight: 'bold',
  },
  latestMsgBox: {
    borderLeftWidth: 2,
    borderLeftColor: '#00D1FF',
    paddingLeft: 12,
    marginBottom: 15,
  },
  latestSender: {
    color: '#00D1FF',
    fontSize: 10,
    fontWeight: '900',
  },
  latestText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontStyle: 'italic',
  },
  enterPrompt: {
    textAlign: 'center',
    color: '#00D1FF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  chatAvatar: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 209, 255, 0.1)',
    borderWidth: 1,
    borderColor: '#00D1FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    color: '#00D1FF',
    fontSize: 18,
    fontWeight: '900',
  },
  chatInfo: {
    flex: 1,
  },
  chatName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 4,
  },
  msgPreview: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
  },
  chatMeta: {
    alignItems: 'flex-end',
  },
  chatTime: {
    color: 'rgba(255, 255, 255, 0.3)',
    fontSize: 10,
    fontWeight: 'bold',
  },
  hunterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: 'rgba(5, 10, 25, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(0, 209, 255, 0.1)',
    marginBottom: 10,
  },
  hunterIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 209, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0, 209, 255, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  hunterInitial: {
    color: '#00D1FF',
    fontSize: 16,
    fontWeight: '900',
  },
  hunterInfo: {
    flex: 1,
  },
  hunterName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  hunterStatus: {
    color: '#4CD964',
    fontSize: 9,
    fontWeight: '900',
    marginTop: 2,
  },
  actionPrompt: {
    color: '#00D1FF',
    fontSize: 9,
    fontWeight: '900',
  },
  emptyBox: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptySub: {
    color: 'rgba(0, 209, 255, 0.3)',
    fontSize: 11,
    marginTop: 10,
    textAlign: 'center',
  },
});

export default CommunityScreen;
