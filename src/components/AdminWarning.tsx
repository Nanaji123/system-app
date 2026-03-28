import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

interface AdminWarningProps {
  onFinish: () => void;
}

const AdminWarning = ({ onFinish }: AdminWarningProps) => {
  const fullText = "PLAYER, BE CAREFUL.\nBE RESPECTFUL TO THE ADMINISTRATOR.\nONLY ASK QUESTIONS WITH REASON.\nDO NOT EXPECT THE LOGIC.\nALL THE BEST!.";
  const [displayedText, setDisplayedText] = useState('');
  const [showCursor, setShowCursor] = useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    checkLastShown();
  }, []);

  const checkLastShown = async () => {
    try {
      // Fade in background
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();

      const lastShown = await AsyncStorage.getItem('last_admin_warning_date');
      const today = new Date().toDateString();

      const fullWarningText = "PLAYER, BE CAREFUL.\nBE RESPECTFUL TO THE ADMINISTRATOR.\nONLY ASK QUESTIONS WITH REASON.\nDO NOT EXPECT THE LOGIC.\nALL THE BEST!.";

      if (lastShown === today) {
        startTypingEffect("CONNECTING TO THE AVAILABLE ADMINISTRATOR...", true);
      } else {
        await AsyncStorage.setItem('last_admin_warning_date', today);
        startTypingEffect(fullWarningText, false);
      }
    } catch (error) {
      console.error('AsyncStorage error:', error);
      startTypingEffect("PLAYER, BE CAREFUL.\nBE RESPECTFUL TO THE ADMINISTRATOR.\nONLY ASK QUESTIONS WITH REASON.\nDO NOT EXPECT THE LOGIC.\nALL THE BEST!.", false);
    }
  };

  const startTypingEffect = (text: string, isQuick: boolean) => {
    let index = 0;
    let timeoutId: any;

    const typeNextChar = () => {
      if (index <= text.length) {
        setDisplayedText(text.slice(0, index));
        const currentChar = text[index - 1];
        index++;

        let delay = isQuick ? 30 : 100;
        if (currentChar === '\n' && !isQuick) {
          delay = 800;
        }

        if (index <= text.length) {
          timeoutId = setTimeout(typeNextChar, delay);
        } else {
          // Wait then fade out and finish
          setTimeout(() => {
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 800,
              useNativeDriver: true,
            }).start(() => onFinish());
          }, isQuick ? 500 : 1500);
        }
      }
    };

    typeNextChar();

    // Cursor blink
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 400);

    return () => {
      clearTimeout(timeoutId);
      clearInterval(cursorInterval);
    };
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={styles.warningTag}>
          <Text style={styles.warningTagText}>SYSTEM WARNING</Text>
        </View>
        <Text style={styles.text}>
          {displayedText}
          <Text style={{ color: showCursor ? '#00D1FF' : 'transparent' }}>|</Text>
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    width: '100%',
    padding: 20,
    alignItems: 'flex-start',
  },
  warningTag: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#FF003C',
    marginBottom: 25,
    backgroundColor: 'rgba(255, 0, 60, 0.1)',
  },
  warningTagText: {
    color: '#FF003C',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 6,
  },
  text: {
    color: '#00D1FF',
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'left',
    lineHeight: 34,
    letterSpacing: 1.5,
    textShadowColor: 'rgba(0, 209, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
});

export default AdminWarning;
