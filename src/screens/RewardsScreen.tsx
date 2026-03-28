import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { questService, Quest } from '../backend/quest.service';

interface RewardsScreenProps {
  onRefresh: () => void;
  onBack: () => void;
}

const RewardsScreen = ({ onRefresh, onBack }: RewardsScreenProps) => {
  const [completedQuests, setCompletedQuests] = useState<Quest[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const completed = await questService.getCompletedQuests();
      setCompletedQuests(completed);
    } catch (err) {
      console.error('Fetch Rewards History Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaim = async (questId: string) => {
    try {
      setIsLoading(true);
      await questService.claimQuestReward(questId);
      // Refresh global user state and history
      onRefresh();
      await fetchHistory();
    } catch (err) {
      console.error('Claim Reward Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const totalExpGained = completedQuests.reduce((acc, q) => acc + (q.rewards?.exp || 0), 0);
  const totalCoinsGained = completedQuests.reduce((acc, q) => acc + (q.rewards?.coins || 0), 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backTxt}>{'<< BACK TO HUB'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>REWARD LOGS</Text>
        <View style={styles.titleUnderline} />
      </View>

      <View style={styles.summaryBox}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>TOTAL EXP GAINED</Text>
          <Text style={styles.summaryValue}>+ {totalExpGained}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>TOTAL COINS</Text>
          <Text style={[styles.summaryValue, { color: '#FFD700' }]}>{totalCoinsGained} ₵</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollArea}>
        {completedQuests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>NO REWARDS CLAIMED YET.</Text>
            <Text style={styles.emptySubText}>The System awaits your success.</Text>
          </View>
        ) : (
          completedQuests.map((q, i) => (
            <View key={q._id || i} style={styles.logCard}>
              <View style={styles.logHeader}>
                <Text style={styles.logDate}>{new Date(q.updatedAt || Date.now()).toLocaleDateString()}</Text>
                <Text style={styles.logTag}>[ CLAIMED ]</Text>
              </View>
              <Text style={styles.logTitle}>{q.title}</Text>
              <View style={styles.rewardRow}>
                <Text style={styles.rewardLabel}>EXPERIENCE Gained:</Text>
                <Text style={styles.rewardValue}>+ {q.rewards?.exp || 0}</Text>
              </View>
              <View style={styles.rewardRow}>
                <Text style={styles.rewardLabel}>COINS Earned:</Text>
                <Text style={[styles.rewardValue, { color: '#FFD700' }]}>+ {q.rewards?.coins || 0} ₵</Text>
              </View>
              {q.rewards?.statPoints !== undefined && q.rewards.statPoints > 0 && (
                <View style={styles.rewardRow}>
                  <Text style={styles.rewardLabel}>STAT POINTS:</Text>
                  <Text style={[styles.rewardValue, { color: '#00D1FF' }]}>+ {q.rewards.statPoints}</Text>
                </View>
              )}
              {q.rewards?.stats && Object.entries(q.rewards.stats).map(([stat, val]) => (
                val > 0 && (
                  <View key={stat} style={styles.rewardRow}>
                    <Text style={styles.rewardLabel}>{stat.toUpperCase()} Increase:</Text>
                    <Text style={styles.rewardValue}>+ {val}</Text>
                  </View>
                )
              ))}
              
              {!q.isClaimed && (
                <TouchableOpacity 
                  style={styles.claimBtn} 
                  onPress={() => handleClaim(q._id!)}
                >
                  <Text style={styles.claimBtnText}>CLAIM REWARDS</Text>
                </TouchableOpacity>
              )}
            </View>
          ))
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
    letterSpacing: 4,
  },
  titleUnderline: {
    height: 3,
    width: 60,
    backgroundColor: '#FFD700',
    marginTop: 10,
  },
  summaryBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 215, 0, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
    padding: 20,
    marginBottom: 25,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 5,
  },
  summaryValue: {
    color: '#4CD964',
    fontSize: 18,
    fontWeight: '900',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    marginHorizontal: 10,
  },
  scrollArea: {
    paddingBottom: 40,
  },
  emptyContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.3)',
    fontSize: 10,
    textAlign: 'center',
    fontWeight: '900',
    letterSpacing: 2,
    lineHeight: 18,
  },
  emptySubText: {
    color: '#FFD700',
    fontSize: 9,
    marginTop: 10,
    fontWeight: 'bold',
    letterSpacing: 4,
  },
  logCard: {
    backgroundColor: 'rgba(5, 5, 10, 0.95)',
    borderLeftWidth: 3,
    borderLeftColor: '#FFD700',
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  logDate: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 9,
    fontWeight: 'bold',
  },
  logTag: {
    color: '#FFD700',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },
  logTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 12,
  },
  rewardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  rewardLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 10,
  },
  rewardValue: {
    color: '#4CD964',
    fontSize: 11,
    fontWeight: 'bold',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  claimBtn: {
    backgroundColor: '#00D1FF',
    paddingVertical: 10,
    marginTop: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  claimBtnText: {
    color: '#010108',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
  },
});

export default RewardsScreen;
