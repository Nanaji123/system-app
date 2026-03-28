import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import { questService } from '../backend/quest.service';

interface StatusWindowProps {
  user: any;
  onClose: () => void;
  onRefresh: () => void;
  fadeAnim: Animated.Value;
  scaleAnim: Animated.Value;
}

const StatItem = ({ label, value, color, onPress, showPlus, recent }: { 
  label: string, 
  value: number, 
  color: string, 
  onPress: () => void,
  showPlus: boolean,
  recent?: number
}) => (
  <View style={styles.abilityItem}>
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={styles.abilityLabel}>{label}</Text>
        {recent !== undefined && recent > 0 && (
          <Text style={styles.recentGain}>+{recent}</Text>
        )}
      </View>
      <Text style={[styles.abilityVal, { color }]}>{value}</Text>
    </View>
    {showPlus && (
      <TouchableOpacity style={styles.plusBtn} onPress={onPress}>
        <Text style={styles.plusText}>+</Text>
      </TouchableOpacity>
    )}
  </View>
);

const StatusWindow = ({ user, onClose, onRefresh, fadeAnim, scaleAnim }: StatusWindowProps) => {
  const [recentRewards, setRecentRewards] = React.useState<any>(null);

  React.useEffect(() => {
    fetchLatestRewards();
  }, [user]);

  const fetchLatestRewards = async () => {
    try {
      const { API_BASE_URL } = await import('../backend/api');
      const res = await fetch(`${API_BASE_URL}/api/v1/quests/completed`, { credentials: 'include' });
      const data = await res.json();
      if (res.ok && data.quests?.length > 0) {
        setRecentRewards(data.quests[0].rewards?.stats || null);
      }
    } catch (err) {
      console.error('Fetch Rewards Error:', err);
    }
  };

  const handleAssign = async (stat: string) => {
    try {
      await questService.assignStatPoint(stat);
      onRefresh(); // Re-fetch user data to see updated points and stats
    } catch (err) {
      console.error('Stat Assignment Error:', err);
    }
  };
  return (
    <View style={styles.centerContainer}>
      <Animated.View 
        style={[
          styles.statusBox, 
          { 
            opacity: fadeAnim, 
            transform: [{ scale: scaleAnim }] 
          }
        ]}
      >
        <View style={styles.neonTopBorder} />
        <View style={styles.boxHeader}>
          <Text style={styles.boxTitleText}>STATUS</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeHandle}>
            <Text style={styles.xCloseText}>X</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.boxScrollArea} showsVerticalScrollIndicator={false}>
          <View style={styles.idContainer}>
            <View style={styles.idLine}>
              <Text style={styles.idKeyText}>NAME:</Text>
              <Text style={styles.idValText}>{user?.username?.toUpperCase() || 'PLAYER'}</Text>
            </View>
            <View style={styles.idLine}>
              <Text style={styles.idKeyText}>LEVEL:</Text>
              <Text style={styles.idValText}>{user?.level || 1}</Text>
            </View>
            <View style={styles.idLine}>
              <Text style={styles.idKeyText}>EXP:</Text>
              <View style={styles.expTrack}>
                <View style={[styles.expFill, { width: `${Math.min(100, (user?.exp / user?.maxExp) * 100)}%` }]} />
              </View>
              <Text style={styles.expNum}>{user?.exp || 0}/{user?.maxExp || 1000}</Text>
            </View>
            <View style={styles.idLine}>
              <Text style={styles.idKeyText}>COINS:</Text>
              <Text style={[styles.idValText, { color: '#FFD700' }]}>{user?.coins || 0} ₵</Text>
            </View>
            <View style={styles.idLine}>
              <Text style={styles.idKeyText}>CLASS:</Text>
              <Text style={styles.idValText}>{user?.level >= 10 ? 'SOLO HUNTER' : 'NONE'}</Text>
            </View>
          </View>
          
          <View style={styles.thickDivider} />
          
          <View style={styles.vitalsContainer}>
            <View style={styles.vitalLine}>
              <Text style={styles.vitalLabelText}>HP</Text>
              <View style={styles.vitalTrackBg}>
                <View style={[styles.vitalFillColor, { backgroundColor: '#FF003C', width: `${(user?.hp / user?.maxHp) * 100}%` }]} />
              </View>
              <Text style={styles.vitalNumText}>{user?.hp || 100}/{user?.maxHp || 100}</Text>
            </View>
            <View style={styles.vitalLine}>
              <Text style={styles.vitalLabelText}>MP</Text>
              <View style={styles.vitalTrackBg}>
                <View style={[styles.vitalFillColor, { backgroundColor: '#00D1FF', width: `${(user?.mp / user?.maxMp) * 100}%` }]} />
              </View>
              <Text style={styles.vitalNumText}>{user?.mp || 50}/{user?.maxMp || 50}</Text>
            </View>
          </View>

          <View style={styles.thickDivider} />

          <View style={styles.abilitiesWrapper}>
            <Text style={styles.abilitiesHeading}>ABILITIES</Text>
            <View style={styles.abilitiesGrid}>
              <StatItem 
                label="STRENGTH" 
                value={user?.strength || 10} 
                color="#FF9500" 
                onPress={() => handleAssign('strength')}
                showPlus={(user?.availableStatPoints || 0) > 0}
                recent={recentRewards?.strength}
              />
              <StatItem 
                label="STAMINA" 
                value={user?.stamina || 10} 
                color="#4CD964" 
                onPress={() => handleAssign('stamina')}
                showPlus={(user?.availableStatPoints || 0) > 0}
                recent={recentRewards?.stamina}
              />
              <StatItem 
                label="AGILITY" 
                value={user?.agility || 10} 
                color="#5856D6" 
                onPress={() => handleAssign('agility')}
                showPlus={(user?.availableStatPoints || 0) > 0}
                recent={recentRewards?.agility}
              />
              <StatItem 
                label="INTELLIGENCE" 
                value={user?.intelligence || 10} 
                color="#34AADC" 
                onPress={() => handleAssign('intelligence')}
                showPlus={(user?.availableStatPoints || 0) > 0}
                recent={recentRewards?.intelligence}
              />
              <StatItem 
                label="PERCEPTION" 
                value={user?.sense || 10} 
                color="#FF3B30" 
                onPress={() => handleAssign('sense')}
                showPlus={(user?.availableStatPoints || 0) > 0}
                recent={recentRewards?.sense}
              />
              <StatItem 
                label="MANA STATE" 
                value={user?.mana || 10} 
                color="#00F2FF" 
                onPress={() => handleAssign('mana')}
                showPlus={(user?.availableStatPoints || 0) > 0}
                recent={recentRewards?.mana}
              />
            </View>
            {(user?.availableStatPoints || 0) > 0 && (
              <View style={styles.pointsAvailableBox}>
                <Text style={styles.pointsAvailableText}>
                  AVAILABLE POINTS: {user.availableStatPoints}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
  },
  statusBox: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: 'rgba(5, 12, 30, 0.98)',
    borderWidth: 1.5,
    borderColor: '#00D1FF',
    shadowColor: '#00D1FF',
    shadowRadius: 20,
    shadowOpacity: 0.4,
    elevation: 20,
  },
  neonTopBorder: {
    height: 2,
    backgroundColor: '#00D1FF',
  },
  boxHeader: {
    backgroundColor: '#00D1FF',
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  boxTitleText: {
    color: '#010108',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 10,
    flex: 1,
    textAlign: 'center',
    marginLeft: 25,
  },
  closeHandle: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  xCloseText: {
    color: '#010108',
    fontSize: 20,
    fontWeight: '900',
  },
  boxScrollArea: {
    padding: 24,
  },
  idContainer: {
    marginBottom: 10,
  },
  idLine: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  idKeyText: {
    color: 'rgba(0, 209, 255, 0.4)',
    width: 65,
    fontSize: 12,
    fontWeight: 'bold',
  },
  idValText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  expTrack: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignSelf: 'center',
    marginHorizontal: 10,
    borderRadius: 2,
    overflow: 'hidden',
  },
  expFill: {
    height: '100%',
    backgroundColor: '#4CD964',
  },
  expNum: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 9,
    fontWeight: 'bold',
    width: 60,
    textAlign: 'right',
  },
  thickDivider: {
    height: 1,
    backgroundColor: 'rgba(0, 209, 255, 0.1)',
    marginVertical: 15,
  },
  vitalsContainer: {
    marginBottom: 10,
  },
  vitalLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  vitalLabelText: {
    color: '#fff',
    width: 25,
    fontWeight: '900',
    fontSize: 11,
  },
  vitalTrackBg: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: 12,
  },
  vitalFillColor: {
    height: '100%',
  },
  vitalNumText: {
    color: '#fff',
    fontSize: 10,
    width: 55,
    textAlign: 'right',
    fontWeight: '800',
  },
  abilitiesWrapper: {
    marginBottom: 10,
  },
  abilitiesHeading: {
    color: '#00D1FF',
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 20,
    letterSpacing: 6,
    textAlign: 'center',
    opacity: 0.8,
  },
  abilitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  abilityItem: {
    width: '48%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0, 209, 255, 0.1)',
  },
  abilityLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 10,
    fontWeight: 'bold',
  },
  abilityVal: {
    fontSize: 13,
    fontWeight: '900',
  },
  pointsAvailableBox: {
    backgroundColor: 'rgba(0, 209, 255, 0.1)',
    padding: 10,
    marginTop: 20,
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
  plusBtn: {
    width: 20,
    height: 20,
    backgroundColor: 'rgba(0, 209, 255, 0.2)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  plusText: {
    color: '#00D1FF',
    fontSize: 14,
    fontWeight: '900',
  },
  recentGain: {
    color: '#4CD964',
    fontSize: 8,
    fontWeight: '900',
    marginLeft: 5,
    backgroundColor: 'rgba(76, 217, 100, 0.1)',
    paddingHorizontal: 3,
    borderRadius: 2,
  },
});

export default StatusWindow;
