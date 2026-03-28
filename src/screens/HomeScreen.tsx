import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Animated,
  BackHandler,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StatusWindow from '../components/StatusWindow';
import SystemInterface from '../components/SystemInterface';
import AdminChatScreen from './AdminChatScreen';
import AdminWarning from '../components/AdminWarning';
import QuestsScreen from './QuestsScreen';
import StatsScreen from './StatsScreen';
import InventoryScreen from './InventoryScreen';
import PenaltyScreen from './PenaltyScreen';
import RewardsScreen from './RewardsScreen';
import CommunityScreen from './CommunityScreen';
import ChatDetailScreen from './ChatDetailScreen';
import { questService } from '../backend/quest.service';
import { Chat } from '../backend/chat.service';

const { height } = Dimensions.get('window');

type ViewType = 'status' | 'system' | 'adminWarning' | 'adminChat' | 'quests' | 'stats' | 'inventory' | 'penalties' | 'rewards' | 'community' | 'chat';

interface HomeScreenProps {
  user: any;
  onLogout: () => void;
  onRefresh: () => void;
}

const HomeScreen = ({ user, onLogout, onRefresh }: HomeScreenProps) => {
  const insets = useSafeAreaInsets();
  const [viewMode, setViewMode] = useState<ViewType>('status');
  const [adminMsg, setAdminMsg] = useState<string>("Initializing secure channel...");
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  
  // Shared Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const scanAnim = useRef(new Animated.Value(-height)).current;

  const runTransition = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    if (viewMode !== 'adminWarning') {
      runTransition();
    }
  }, [viewMode]);

  useEffect(() => {
    // Initial Setup
    runTransition();
    
    Animated.loop(
      Animated.timing(scanAnim, {
        toValue: height,
        duration: 6000,
        useNativeDriver: true,
      })
    ).start();

    fetchAdminMessage();
  }, []);

  const fetchAdminMessage = async () => {
    try {
      const msg = await questService.getAdminMessage();
      setAdminMsg(msg);
    } catch (err) {
      setAdminMsg("The System is surveying your progress, Player.");
    }
  };

  // Back Navigation Handling
  useEffect(() => {
    const onBackPress = () => {
      if (viewMode === 'adminChat') {
        setViewMode('system');
        return true;
      }
      if (viewMode === 'adminWarning') {
        setViewMode('system');
        return true;
      }
      if (viewMode === 'community') {
        setViewMode('system');
        return true;
      }
      if (viewMode === 'chat') {
        setViewMode('community');
        return true;
      }
      if (viewMode === 'quests' || viewMode === 'stats' || viewMode === 'inventory' || viewMode === 'penalties' || viewMode === 'rewards') {
        setViewMode('system');
        return true;
      }
      if (viewMode === 'system') {
        setViewMode('status');
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backHandler.remove();
  }, [viewMode]);

  if (viewMode === 'adminWarning') {
    return <AdminWarning onFinish={() => setViewMode('adminChat')} />;
  }

  if (viewMode === 'adminChat') {
    return <AdminChatScreen onBack={() => setViewMode('system')} />;
  }

  return (
    <View style={[styles.main, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="light-content" />
      
      {/* Background Atmosphere */}
      <Animated.View 
        style={[
          styles.scanLine, 
          { transform: [{ translateY: scanAnim }] }
        ]} 
      />

      {/* Global Logout */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutTxt}>DISCONNECT</Text>
        </TouchableOpacity>
      </View>

      {/* Viewport Content */}
      <View style={styles.viewport}>
        {viewMode === 'status' && (
          <StatusWindow 
            user={user} 
            onClose={() => setViewMode('system')} 
            onRefresh={onRefresh}
            fadeAnim={fadeAnim}
            scaleAnim={scaleAnim}
          />
        )}
        {viewMode === 'system' && (
          <SystemInterface 
            onBack={() => setViewMode('status')} 
            onAdminPress={() => setViewMode('adminWarning')}
            onNavigate={(view) => setViewMode(view)}
            fadeAnim={fadeAnim}
            adminMsg={adminMsg}
          />
        )}
        {viewMode === 'quests' && (
          <QuestsScreen user={user} onRefresh={onRefresh} onBack={() => setViewMode('system')} />
        )}
        {viewMode === 'stats' && (
          <StatsScreen user={user} onRefresh={onRefresh} onBack={() => setViewMode('system')} />
        )}
        {viewMode === 'inventory' && (
          <InventoryScreen onBack={() => setViewMode('system')} />
        )}
        {viewMode === 'penalties' && (
          <PenaltyScreen onBack={() => setViewMode('system')} />
        )}
        {viewMode === 'rewards' && (
          <RewardsScreen onRefresh={onRefresh} onBack={() => setViewMode('system')} />
        )}
        {viewMode === 'community' && (
          <CommunityScreen 
            onBack={() => setViewMode('system')} 
            onNavigateToChat={(chat) => {
              setSelectedChat(chat);
              setViewMode('chat');
            }} 
          />
        )}
        {viewMode === 'chat' && selectedChat && (
          <ChatDetailScreen 
            chat={selectedChat} 
            onBack={() => setViewMode('community')} 
          />
        )}
      </View>

      <View style={styles.metaInfo}>
        <Text style={styles.verTxt}>SYSTEM V1.1.0 | ONLINE</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: '#010108',
  },
  scanLine: {
    position: 'absolute',
    width: '100%',
    height: 180,
    backgroundColor: 'rgba(0, 209, 255, 0.02)',
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0, 209, 255, 0.1)',
    zIndex: 0,
  },
  topBar: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: 'flex-end',
    zIndex: 10,
  },
  logoutBtn: {
    padding: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 0, 60, 0.3)',
    backgroundColor: 'rgba(255, 0, 60, 0.05)',
  },
  logoutTxt: {
    color: '#FF003C',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  viewport: {
    flex: 1,
  },
  metaInfo: {
    padding: 15,
    alignItems: 'center',
  },
  verTxt: {
    color: 'rgba(0, 209, 255, 0.2)',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 4,
  },
});

export default HomeScreen;
