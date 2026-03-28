import { Platform } from 'react-native';

/**
 * --- FOR PHYSICAL DEVICES OVER USB ---
 * 1. Open your terminal
 * 2. Run: adb reverse tcp:3001 tcp:3001
 * 3. Now 'localhost:3001' will work on your phone!
 */

const USE_USB_DEBUGGING = true; // Set to true if using adb reverse
const COMPUTER_IP: string = '192.168.1.5'; // Replace with your IP if NOT using USB

export const getBaseUrl = () => {
  if (USE_USB_DEBUGGING) {
    return 'http://localhost:3001';
  }

  if (Platform.OS === 'android' && !USE_USB_DEBUGGING && COMPUTER_IP === '10.0.2.2') {
    return 'http://10.0.2.2:3001'; // Emulator default
  }
  
  return `http://${COMPUTER_IP}:3001`;
};

export const API_BASE_URL = getBaseUrl();
export const API_AUTH_URL = `${API_BASE_URL}/api/v1/auth`;
