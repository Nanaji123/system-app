import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { authService } from '../backend/auth.service';
import { API_BASE_URL } from '../backend/api';

interface LoginScreenProps {
  onLoginSuccess: (user: any) => void;
  onSwitchToRegister: () => void;
}

const LoginScreen = ({ onLoginSuccess, onSwitchToRegister }: LoginScreenProps) => {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Incomplete', 'Please enter email and password');
      return;
    }

    console.log(`[AUTH] Attempting login at: ${API_BASE_URL}/api/v1/auth/login`);
    setLoading(true);
    try {
      const { ok, data } = await authService.login({ email, password });
      console.log(`[AUTH] Login response (ok: ${ok}):`, data);

      if (ok) {
        onLoginSuccess(data.user);
      } else {
        Alert.alert('Login Failed', data.message || 'Check your email/password or verification status.');
      }
    } catch (error: any) {
      console.error(`[AUTH] Login Exception:`, error);
      Alert.alert('Network Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 20 }]} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.brand}>SystemApp</Text>
            <Text style={styles.title}>Login</Text>
            <Text style={styles.subtitle}>Welcome back! Please sign in.</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputBox}>
              <Text style={styles.label}>Email</Text>
              <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#999" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            </View>

            <View style={styles.inputBox}>
              <Text style={styles.label}>Password</Text>
              <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#999" value={password} onChangeText={setPassword} secureTextEntry />
            </View>

            <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleLogin} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Login</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={styles.link} onPress={onSwitchToRegister}>
              <Text style={styles.linkText}>New here? <Text style={styles.linkBold}>Join Now</Text></Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.apiText}>API: {API_BASE_URL}</Text>
            <Text style={styles.apiText}>Verify you ran: adb reverse tcp:3001 tcp:3001</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scroll: { paddingHorizontal: 32, flexGrow: 1, justifyContent: 'center' },
  header: { marginBottom: 35 },
  brand: { fontSize: 13, fontWeight: '900', color: '#007AFF', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 5 },
  title: { fontSize: 34, fontWeight: 'bold', color: '#000' },
  subtitle: { fontSize: 15, color: '#777', marginTop: 5 },
  form: { width: '100%' },
  inputBox: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 8 },
  input: { height: 58, backgroundColor: '#F5F7FA', borderRadius: 15, paddingHorizontal: 18, fontSize: 16, color: '#000', borderWidth: 1, borderColor: '#E5E9F0' },
  btn: { height: 58, backgroundColor: '#000', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
  btnDisabled: { backgroundColor: '#AAA' },
  btnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  link: { marginTop: 25, alignItems: 'center' },
  linkText: { fontSize: 14, color: '#666' },
  linkBold: { color: '#000', fontWeight: 'bold' },
  footer: { marginTop: 40, alignItems: 'center' },
  apiText: { fontSize: 11, color: '#CCC', fontWeight: '500', textAlign: 'center' },
});

export default LoginScreen;
