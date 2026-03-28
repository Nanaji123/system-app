import React, { useState, useEffect } from 'react';
import {
  StatusBar,
  StyleSheet,
  useColorScheme,
  ActivityIndicator,
  View,
  BackHandler,
} from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoginScreen from './src/screens/LoginScreen';
import RegistrationScreen from './src/screens/RegistrationScreen';
import HomeScreen from './src/screens/HomeScreen';
import { authService } from './src/backend/auth.service';

type ViewMode = 'login' | 'register' | 'home';

const USER_STORAGE_KEY = '@user_data';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [user, setUser] = useState<any>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('login');
  const [initializing, setInitializing] = useState(true);

  // Load user from storage on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setViewMode('home');
        }
      } catch (e) {
        console.error('Failed to load user data', e);
      } finally {
        setInitializing(false);
      }
    };
    loadUser();
  }, []);

  const refreshUser = async () => {
    try {
      const { ok, data } = await authService.me();
      if (ok && data.user) {
        await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
        setUser(data.user);
      }
    } catch (e) {
      console.error('Failed to refresh user data', e);
    }
  };

  // Handle Back Button
  useEffect(() => {
    const onBackPress = () => {
      if (viewMode === 'register') {
        setViewMode('login');
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backHandler.remove();
  }, [viewMode]);

  const handleLoginSuccess = async (userData: any) => {
    try {
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
      setUser(userData);
      setViewMode('home');
    } catch (e) {
      console.error('Failed to save user data', e);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
      setViewMode('login');
    } catch (e) {
      console.error('Failed to remove user data', e);
    }
  };

  if (initializing) {
    return (
      <View style={{ flex: 1, backgroundColor: '#020208', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#00D1FF" />
      </View>
    );
  }

  const renderContent = () => {
    switch (viewMode) {
      case 'home':
        return <HomeScreen user={user} onLogout={handleLogout} onRefresh={refreshUser} />;
      case 'register':
        return (
          <RegistrationScreen
            onRegistrationSuccess={() => setViewMode('login')}
            onSwitchToLogin={() => setViewMode('login')}
          />
        );
      case 'login':
      default:
        return (
          <LoginScreen
            onLoginSuccess={handleLoginSuccess}
            onSwitchToRegister={() => setViewMode('register')}
          />
        );
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      {renderContent()}
    </SafeAreaProvider>
  );
}

export default App;
