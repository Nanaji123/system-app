import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from '../backend/api';
import { chatService, Chat, ChatMessage } from '../backend/chat.service';

const { width } = Dimensions.get('window');

interface ChatDetailScreenProps {
  chat: Chat;
  onBack: () => void;
}

const ChatDetailScreen = ({ chat, onBack }: ChatDetailScreenProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    fetchMessages();
    setupSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const fetchMessages = async () => {
    try {
      setIsLoading(true);
      const history = await chatService.getMessages(chat._id);
      setMessages(history.reverse());
    } catch (err) {
      console.error('Fetch Messages Error:', err);
    } finally {
      setIsLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 100);
    }
  };

  const setupSocket = () => {
    // Note: In a real app, you'd pass the auth token here. 
    // For this prototype, we'll assume the backend session/cookie persistence works.
    const socket = io(API_BASE_URL, {
      transports: ['websocket'],
      withCredentials: true,
    });

    socket.on('connect', () => {
      console.log('Socket Connected');
      socket.emit('join_chat', chat._id);
    });

    socket.on('receive_message', (message: ChatMessage) => {
      setMessages(prev => [...prev, message]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    });

    socketRef.current = socket;
  };

  const sendMessage = () => {
    if (newMessage.trim() === '' || !socketRef.current) return;

    const messageData = {
      chatId: chat._id,
      content: newMessage.trim(),
    };

    socketRef.current.emit('send_message', messageData);
    setNewMessage('');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>{'< HUB'}</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.chatTitle}>{chat.otherUser?.username || chat.chatName}</Text>
          <Text style={styles.chatStatus}>{chat.isGroupChat ? `${chat.users.length} HUNTERS` : 'SECURE LINE'}</Text>
        </View>
      </View>

      {/* Messages */}
      <ScrollView 
        ref={scrollRef}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {isLoading ? (
          <ActivityIndicator color="#00D1FF" style={{ marginTop: 20 }} />
        ) : (
          messages.map((msg, i) => (
            <View 
              key={msg._id || i} 
              style={[
                styles.messageBubble,
                msg.isMine ? styles.myBubble : styles.theirBubble
              ]}
            >
              {!msg.isMine && chat.isGroupChat && (
                <Text style={styles.senderName}>{msg.sender.username}</Text>
              )}
              <Text style={[styles.messageText, msg.isMine && styles.myText]}>
                {msg.content}
              </Text>
              <Text style={styles.timeText}>
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          placeholder="ENTER TRANSMISSION..."
          placeholderTextColor="rgba(0, 209, 255, 0.4)"
          value={newMessage}
          onChangeText={setNewMessage}
          multiline
        />
        <TouchableOpacity 
          style={styles.sendBtn}
          onPress={sendMessage}
          disabled={newMessage.trim() === ''}
        >
          <Text style={[styles.sendBtnText, newMessage.trim() === '' && { opacity: 0.3 }]}>SEND</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#010105',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 209, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 209, 255, 0.02)',
  },
  backBtn: {
    padding: 10,
    marginRight: 15,
  },
  backText: {
    color: '#00D1FF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },
  headerInfo: {
    flex: 1,
  },
  chatTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1,
  },
  chatStatus: {
    color: '#00D1FF',
    fontSize: 9,
    fontWeight: '900',
    opacity: 0.6,
  },
  messageList: {
    padding: 20,
    paddingBottom: 40,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
  },
  myBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#00D1FF',
    borderBottomRightRadius: 2,
  },
  theirBubble: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0, 209, 255, 0.2)',
    borderBottomLeftRadius: 2,
  },
  senderName: {
    color: '#00D1FF',
    fontSize: 10,
    fontWeight: '900',
    marginBottom: 5,
  },
  messageText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
  },
  myText: {
    color: '#000',
    fontWeight: '600',
  },
  timeText: {
    fontSize: 8,
    color: 'rgba(0, 0, 0, 0.3)',
    alignSelf: 'flex-end',
    marginTop: 5,
    fontWeight: 'bold',
  },
  inputArea: {
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 209, 255, 0.2)',
    backgroundColor: 'rgba(5, 10, 25, 0.95)',
  },
  input: {
    flex: 1,
    color: '#fff',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
  },
  sendBtn: {
    paddingHorizontal: 15,
  },
  sendBtnText: {
    color: '#00D1FF',
    fontWeight: '900',
    letterSpacing: 2,
  },
});

export default ChatDetailScreen;
