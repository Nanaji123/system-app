import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { API_BASE_URL } from '../backend/api';

const { width } = Dimensions.get('window');

interface InventoryScreenProps {
  onBack: () => void;
}

const InventoryScreen = ({ onBack }: InventoryScreenProps) => {
  const [userStats, setUserStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/me`, { credentials: 'include' });
      const data = await res.json();
      if (res.ok) setUserStats(data.user);
    } catch (err) {
      console.error('Fetch Inventory Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backTxt}>{'<< BACK TO SYSTEM'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>SYSTEM INVENTORY</Text>
        <View style={styles.titleUnderline} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {userStats && (
          <View style={styles.inventoryContainer}>
            <View style={styles.currencySection}>
                <Text style={styles.sectionLabel}>SYSTEM CURRENCY</Text>
                <View style={styles.currencyBox}>
                    <Text style={styles.currencyIcon}>🪙</Text>
                    <Text style={styles.currencyVal}>{userStats.coins}</Text>
                    <Text style={styles.currencyUnit}>COINS</Text>
                </View>
                <Text style={styles.currencyHint}>Standard currency awarded for completing Low-Rank Daily Quests.</Text>
            </View>

            <View style={styles.gridHeader}>
                <Text style={styles.gridTitle}>COLLECTED ITEMS</Text>
                <View style={styles.gridLine} />
            </View>

            <View style={styles.itemsGrid}>
                {/* Placeholder for future items */}
                {[1,2,3,4,5,6].map(i => (
                    <View key={i} style={styles.itemSlot}>
                        <View style={styles.slotGlow} />
                        <Text style={styles.slotLock}>LOCKED</Text>
                    </View>
                ))}
            </View>

            <View style={styles.storageInfo}>
                <Text style={styles.storageTxt}>STORAGE CAPACITY: 6/100</Text>
                <View style={styles.storageBar}>
                    <View style={[styles.storageFill, { width: '6%' }]} />
                </View>
            </View>
          </View>
        )}
      </ScrollView>

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#FFD700" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#010108',
    padding: 20,
  },
  header: {
    marginBottom: 30,
    marginTop: 20,
  },
  backBtn: {
    marginBottom: 20,
  },
  backTxt: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  title: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 6,
  },
  titleUnderline: {
    height: 3,
    width: 120,
    backgroundColor: '#FFD700',
    marginTop: 10,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  inventoryContainer: {
    padding: 5,
  },
  currencySection: {
    backgroundColor: 'rgba(255, 215, 0, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
    padding: 25,
    marginBottom: 35,
  },
  sectionLabel: {
    color: 'rgba(255, 215, 0, 0.6)',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 4,
    marginBottom: 15,
  },
  currencyBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 15,
  },
  currencyIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  currencyVal: {
    color: '#FFD700',
    fontSize: 56,
    fontWeight: '900',
    textShadowColor: 'rgba(255, 215, 0, 0.5)',
    textShadowRadius: 15,
  },
  currencyUnit: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 10,
    opacity: 0.5,
  },
  currencyHint: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 11,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  gridHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  gridTitle: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 4,
    marginRight: 15,
  },
  gridLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  itemSlot: {
    width: (width - 60) / 3,
    height: (width - 60) / 3,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    marginBottom: 15,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  slotGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  slotLock: {
    color: 'rgba(255, 255, 255, 0.1)',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  storageInfo: {
    marginTop: 20,
  },
  storageTxt: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  storageBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  storageFill: {
    height: '100%',
    backgroundColor: '#4CD964',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default InventoryScreen;
