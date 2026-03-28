import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { API_BASE_URL } from '../backend/api';

interface StatsScreenProps {
  user: any;
  onRefresh: () => void;
  onBack: () => void;
}

const StatsScreen = ({ user, onRefresh, onBack }: StatsScreenProps) => {
  const [recentRewards, setRecentRewards] = useState<any>(null);
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    fetchLatestRewards();
  }, [user]);

  const fetchLatestRewards = async () => {
    try {
      // Fetch latest completed/claimed quests to show recent gains
      const res = await fetch(`${API_BASE_URL}/api/v1/quests/completed`, { credentials: 'include' });
      const data = await res.json();
      if (res.ok && data.quests?.length > 0) {
        // Just take the latest one for visualization
        setRecentRewards(data.quests[0].rewards?.stats || null);
      }
    } catch (err) {
      console.error('Fetch Rewards Error:', err);
    }
  };

  const handleAssign = async (stat: string) => {
    try {
      setIsAssigning(true);
      const { questService } = await import('../backend/quest.service');
      await questService.assignStatPoint(stat);
      onRefresh();
    } catch (err) {
      console.error('Stat Assignment Error:', err);
    } finally {
      setIsAssigning(false);
    }
  };

  const AttrItem = ({ label, value, statKey, color }: { label: string, value: number, statKey: string, color: string }) => {
    const recent = recentRewards?.[statKey] || 0;
    const canAssign = (user?.availableStatPoints || 0) > 0;

    return (
      <View style={styles.attrItem}>
        <View style={{ flex: 1 }}>
          <View style={styles.attrHeader}>
            <Text style={styles.attrLabel}>{label}</Text>
            {recent > 0 && <Text style={styles.recentGain}>+{recent}</Text>}
          </View>
          <Text style={[styles.attrValue, { color }]}>{value}</Text>
        </View>
        {canAssign && (
          <TouchableOpacity 
            style={styles.plusBtn} 
            onPress={() => handleAssign(statKey)}
            disabled={isAssigning}
          >
            <Text style={styles.plusText}>+</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const ProgressBar = ({ label, current, max, color }: { label: string, current: number, max: number, color: string }) => (
    <View style={styles.statLine}>
      <View style={styles.statHeader}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{current}/{max}</Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${(current / max) * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backTxt}>{'<< BACK TO SYSTEM'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>PLAYER STATUS</Text>
        <View style={styles.titleUnderline} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {user && (
          <View style={styles.statusWindow}>
            <View style={styles.levelBox}>
                <Text style={styles.levelLabel}>LEVEL</Text>
                <Text style={styles.levelNum}>{user.level}</Text>
                <Text style={styles.rankTxt}>[ RANK: E ]</Text>
            </View>
            
            <View style={styles.barsContainer}>
              <ProgressBar label="HP (HEALTH)" current={user.hp} max={user.maxHp} color="#FF003C" />
              <ProgressBar label="MP (MANA)" current={user.mp} max={user.maxMp} color="#00D1FF" />
              <ProgressBar label="EXP (EXPERIENCE)" current={user.exp} max={user.maxExp} color="#4CD964" />
            </View>

            {(user.availableStatPoints || 0) > 0 && (
              <View style={styles.pointsAvailableBox}>
                <Text style={styles.pointsAvailableText}>
                  AVAILABLE POINTS: {user.availableStatPoints}
                </Text>
              </View>
            )}

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>ATTRIBUTES</Text>
                <View style={styles.sectionLine} />
            </View>

            <View style={styles.attributesGrid}>
                <AttrItem label="STRENGTH" value={user.strength} statKey="strength" color="#FF9500" />
                <AttrItem label="STAMINA" value={user.stamina} statKey="stamina" color="#4CD964" />
                <AttrItem label="AGILITY" value={user.agility} statKey="agility" color="#5856D6" />
                <AttrItem label="INTELLIGENCE" value={user.intelligence} statKey="intelligence" color="#34AADC" />
                <AttrItem label="PERCEPTION" value={user.sense} statKey="sense" color="#FF3B30" />
                <AttrItem label="MANA STATE" value={user.mana} statKey="mana" color="#00F2FF" />
            </View>

            <View style={styles.infoBox}>
                <Text style={styles.infoTxt}>Complete daily quests and defeat challenges to earn attribute points and increase your level.</Text>
            </View>
          </View>
        )}
      </ScrollView>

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
    color: '#00D1FF',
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
    width: 80,
    backgroundColor: '#00D1FF',
    marginTop: 10,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  statusWindow: {
    backgroundColor: 'rgba(5, 10, 25, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(0, 209, 255, 0.2)',
    padding: 25,
  },
  levelBox: {
    alignItems: 'center',
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 209, 255, 0.1)',
  },
  levelLabel: {
    color: 'rgba(0, 209, 255, 0.6)',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 6,
  },
  levelNum: {
    color: '#fff',
    fontSize: 72,
    fontWeight: '900',
    textShadowColor: '#00D1FF',
    textShadowRadius: 15,
  },
  rankTxt: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 4,
    marginTop: 5,
  },
  barsContainer: {
    marginBottom: 40,
  },
  statLine: {
    marginBottom: 20,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statLabel: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },
  statValue: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    opacity: 0.8,
  },
  barBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#00D1FF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 4,
    marginRight: 15,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(0, 209, 255, 0.2)',
  },
  attributesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  attrItem: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.03)',
  },
  attrLabel: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  attrValue: {
    color: '#00D1FF',
    fontSize: 14,
    fontWeight: '900',
  },
  infoBox: {
    padding: 15,
    backgroundColor: 'rgba(0, 209, 255, 0.05)',
    borderLeftWidth: 2,
    borderLeftColor: '#00D1FF',
  },
  infoTxt: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  attrHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  recentGain: {
    color: '#4CD964',
    fontSize: 9,
    fontWeight: '900',
    marginLeft: 8,
    backgroundColor: 'rgba(76, 217, 100, 0.1)',
    paddingHorizontal: 4,
    borderRadius: 2,
  },
  plusBtn: {
    width: 24,
    height: 24,
    backgroundColor: 'rgba(0, 209, 255, 0.2)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 15,
  },
  plusText: {
    color: '#00D1FF',
    fontSize: 16,
    fontWeight: '900',
  },
  pointsAvailableBox: {
    backgroundColor: 'rgba(0, 209, 255, 0.1)',
    padding: 12,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: 'rgba(0, 209, 255, 0.3)',
    alignItems: 'center',
  },
  pointsAvailableText: {
    color: '#00D1FF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
  },
});

export default StatsScreen;
