import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { aiService } from '../backend/ai.service';

interface Message {
  id: string;
  text: string;
  sender: 'player' | 'admin';
}

interface AdminChatScreenProps {
  onBack: () => void;
}

const AdminChatScreen = ({ onBack }: AdminChatScreenProps) => {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: '[SYSTEM ALERT]: CONNECTION ESTABLISHED. THE ADMINISTRATOR IS MONITORING THIS CHANNEL.', sender: 'admin' },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [historyMessages, setHistoryMessages] = useState<Message[]>([]);
  const [hasShownHistory, setHasShownHistory] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    loadLastChatId();
  }, []);

  const loadLastChatId = async () => {
    try {
      const chats = await aiService.getChats();
      if (chats && chats.length > 0) {
        const lastChatId = chats[0]._id;
        setChatId(lastChatId);

        // Fetch history in background but DON'T show it yet
        const details = await aiService.getChatDetails(lastChatId);
        if (details && details.messages) {
          const mapped: Message[] = details.messages.map((m: any) => ({
            id: m._id || Math.random().toString(),
            text: m.content,
            sender: m.role === 'user' ? 'player' : 'admin'
          }));
          setHistoryMessages(mapped);
        }
      }
    } catch (error) {
      console.error('Failed to pre-load chat history:', error);
    }
  };

  const showHistory = () => {
    if (hasShownHistory || historyMessages.length === 0) return;

    setIsLoading(true);
    setTimeout(() => {
      setMessages(prev => {
        // Find if our initial alert is already there, insert history after it or keep history first
        const alertMsg = prev.find(m => m.id === '1');
        const otherMsgs = prev.filter(m => m.id !== '1');
        return alertMsg
          ? [alertMsg, ...historyMessages, ...otherMsgs]
          : [...historyMessages, ...otherMsgs];
      });
      setHasShownHistory(true);
      setIsLoading(false);
    }, 800);
  };

  const handleScroll = (event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    if (offsetY <= 0 && !hasShownHistory && historyMessages.length > 0 && !isLoading) {
      showHistory();
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const playerMsg: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'player',
    };

    setMessages(prev => [...prev, playerMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const response = await aiService.chatWithAdmin(inputText, chatId || undefined);

      // Store chatId returned from the first message
      if (!chatId && response.chatId) {
        setChatId(response.chatId);
      }

      const adminMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: response.reply,
        sender: 'admin',
      };
      setMessages(prev => [...prev, adminMsg]);
    } catch (error: any) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: `[ERROR]: SYSTEM INTERFERENCE DETECTED. COMMUNICATION FAILED.\n${error.message || 'Unknown protocol failure.'}`,
        sender: 'admin',
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backTxt}>{'<< EXIT CHANNEL'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>SECURE COMMUNICATION</Text>
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.chatArea}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onContentSizeChange={(w, h) => {
            // Only auto-scroll to end if we're not showing history
            if (!isLoading) {
              scrollViewRef.current?.scrollToEnd({ animated: true });
            }
          }}
        >
          {isLoading && (
            <View style={styles.typingContainer}>
              <ActivityIndicator size="small" color="#00D1FF" />
              <Text style={styles.typingText}>RESTORED HISTORICAL LOGS SYNCHRONIZING...</Text>
            </View>
          )}
          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageRow,
                msg.sender === 'player' ? styles.playerRow : styles.adminRow
              ]}
            >
              <TouchableOpacity
                activeOpacity={msg.id === '1' ? 0.7 : 1}
                onPress={() => msg.id === '1' && showHistory()}
                style={[
                  styles.bubble,
                  msg.sender === 'player' ? styles.playerBubble : styles.adminBubble,
                  msg.id === '1' && !hasShownHistory && historyMessages.length > 0 && styles.firstBubbleHighlight
                ]}
              >
                <Text style={[
                  styles.msgText,
                  msg.sender === 'admin' ? styles.adminMsgText : styles.playerMsgText
                ]}>
                  {msg.sender === 'admin' && <Text style={styles.adminPrefix}>[ADMIN]: </Text>}
                  {msg.text}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
          {isTyping && (
            <View style={styles.typingContainer}>
              <ActivityIndicator size="small" color="#00D1FF" />
              <Text style={styles.typingText}>SYNCHRONIZING RESPONSE...</Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="TYPE MESSAGE TO ADMINISTRATOR..."
            placeholderTextColor="rgba(0, 209, 255, 0.4)"
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
            <Text style={styles.sendTxt}>SEND</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#010108',
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 209, 255, 0.2)',
  },
  backBtn: {
    marginBottom: 10,
  },
  backTxt: {
    color: '#00D1FF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 4,
  },
  chatArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  messageRow: {
    marginBottom: 20,
    flexDirection: 'row',
  },
  playerRow: {
    justifyContent: 'flex-end',
  },
  adminRow: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    padding: 15,
    borderWidth: 1,
  },
  playerBubble: {
    backgroundColor: 'rgba(0, 209, 255, 0.05)',
    borderColor: 'rgba(0, 209, 255, 0.3)',
    borderBottomRightRadius: 0,
  },
  adminBubble: {
    backgroundColor: 'rgba(5, 10, 25, 0.95)',
    borderColor: '#00D1FF',
    borderBottomLeftRadius: 0,
  },
  firstBubbleHighlight: {
    borderStyle: 'dashed',
    borderColor: 'rgba(0, 209, 255, 0.6)',
  },
  msgText: {
    fontSize: 13,
    lineHeight: 20,
  },
  playerMsgText: {
    color: '#fff',
    fontWeight: '500',
  },
  adminMsgText: {
    color: '#00D1FF',
    fontWeight: 'bold',
  },
  adminPrefix: {
    fontWeight: '900',
    letterSpacing: 1,
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  typingText: {
    color: '#00D1FF',
    fontSize: 10,
    fontWeight: '900',
    marginLeft: 10,
    letterSpacing: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 209, 255, 0.2)',
    backgroundColor: 'rgba(5, 10, 25, 0.98)',
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    maxHeight: 100,
    paddingTop: Platform.OS === 'ios' ? 10 : 0,
  },
  sendBtn: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginLeft: 10,
    borderWidth: 1,
    borderColor: '#00D1FF',
    backgroundColor: 'rgba(0, 209, 255, 0.1)',
  },
  sendTxt: {
    color: '#00D1FF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },
});

export default AdminChatScreen;
