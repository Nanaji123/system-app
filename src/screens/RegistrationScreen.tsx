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

interface RegistrationScreenProps {
  onRegistrationSuccess: () => void;
  onSwitchToLogin: () => void;
}

const RegistrationScreen = ({ onRegistrationSuccess, onSwitchToLogin }: RegistrationScreenProps) => {
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Matches backend validation
  const isUsernameValid = (name: string) => /^[a-zA-Z0-9._]{3,20}$/.test(name);
  const isPasswordValid = (pass: string) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(pass);

  const handleRegister = async () => {
    if (!username || !email || !password) {
      Alert.alert('Incomplete', 'Please fill in all fields');
      return;
    }

    if (!isUsernameValid(username)) {
      Alert.alert('Invalid Username', '3-20 characters: alphanumeric, dots, or underscores.');
      return;
    }

    if (!isPasswordValid(password)) {
      Alert.alert('Weak Password', 'Use 8+ chars with uppercase, lowercase, numbers, and symbols.');
      return;
    }

    setLoading(true);
    try {
      const { ok, data } = await authService.register({ username, email, password });
      
      if (ok) {
        Alert.alert('Success!', 'Registration successful. Check your email to verify.', [
          { text: 'Continue to Login', onPress: onRegistrationSuccess }
        ]);
      } else {
        Alert.alert('Failed', data.message || 'Registration failed');
      }
    } catch (error: any) {
      let msg = error.message;
      if (Platform.OS === 'android' && API_BASE_URL.includes('10.0.2.2')) {
        msg += '\n\nTIP: If you are using a real phone, change "localhost" to your computer\'s IP in src/backend/api.ts';
      }
      Alert.alert('Network Error', msg);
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
            <Text style={styles.title}>Register</Text>
            <Text style={styles.subtitle}>Welcome! Join our community today.</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputBox}>
              <Text style={styles.label}>Username</Text>
              <TextInput style={styles.input} placeholder="Username" placeholderTextColor="#999" value={username} onChangeText={setUsername} autoCapitalize="none" />
            </View>

            <View style={styles.inputBox}>
              <Text style={styles.label}>Email</Text>
              <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#999" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            </View>

            <View style={styles.inputBox}>
              <Text style={styles.label}>Password</Text>
              <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#999" value={password} onChangeText={setPassword} secureTextEntry />
            </View>

            <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleRegister} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Register Now</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={styles.link} onPress={onSwitchToLogin}>
              <Text style={styles.linkText}>Already have an account? <Text style={styles.linkBold}>Log In</Text></Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.apiText}>API: {API_BASE_URL}</Text>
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
  apiText: { fontSize: 11, color: '#CCC', fontWeight: '500' },
});

export default RegistrationScreen;
