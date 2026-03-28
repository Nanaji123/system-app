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

interface PenaltyScreenProps {
  onBack: () => void;
}

const PenaltyScreen = ({ onBack }: PenaltyScreenProps) => {
  const [failedQuests, setFailedQuests] = useState<Quest[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const failed = await questService.getFailedQuests();
      setFailedQuests(failed);
    } catch (err) {
      console.error('Fetch Penalty History Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const totalExpLost = failedQuests.reduce((acc, q) => acc + (q.penalty?.expLoss || 0), 0);
  const totalHpPenalty = failedQuests.reduce((acc, q) => acc + (q.penalty?.hpLoss || 0), 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backTxt}>{'<< BACK TO HUB'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>PENALTY LOGS</Text>
        <View style={styles.titleUnderline} />
      </View>

      <View style={styles.summaryBox}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>TOTAL EXP LOST</Text>
          <Text style={styles.summaryValue}>- {totalExpLost}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>HP DEBT</Text>
          <Text style={styles.summaryValue}>- {totalHpPenalty}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollArea}>
        {failedQuests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>NO ACTIVE PENALTIES OR FAILURE LOGS FOUND.</Text>
            <Text style={styles.emptySubText}>Integrity remains high.</Text>
          </View>
        ) : (
          failedQuests.map((q, i) => (
            <View key={q._id || i} style={styles.logCard}>
              <View style={styles.logHeader}>
                <Text style={styles.logDate}>{new Date(q.updatedAt || Date.now()).toLocaleDateString()}</Text>
                <Text style={styles.logTag}>[ FAILED ]</Text>
              </View>
              <Text style={styles.logTitle}>{q.title}</Text>
              <View style={styles.deductionRow}>
                <Text style={styles.deductionLabel}>EXP LOSS:</Text>
                <Text style={styles.deductionValue}>- {q.penalty?.expLoss || 'VARIES'} %</Text>
              </View>
              <View style={styles.deductionRow}>
                <Text style={styles.deductionLabel}>HP PENALTY:</Text>
                <Text style={styles.deductionValue}>- {q.penalty?.hpLoss || 10}</Text>
              </View>
              {q.penalty?.stats && Object.entries(q.penalty.stats).map(([stat, val]) => (
                val > 0 && (
                  <View key={stat} style={styles.deductionRow}>
                    <Text style={styles.deductionLabel}>{stat.toUpperCase()} Reduction:</Text>
                    <Text style={styles.deductionValue}>- {val}</Text>
                  </View>
                )
              ))}
            </View>
          ))
        )}
      </ScrollView>

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#FF003C" />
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
    color: '#FF003C',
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
    backgroundColor: '#FF003C',
    marginTop: 10,
  },
  summaryBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 0, 60, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 0, 60, 0.2)',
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
    color: '#FF003C',
    fontSize: 18,
    fontWeight: '900',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 0, 60, 0.2)',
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
    color: '#4CD964',
    fontSize: 9,
    marginTop: 10,
    fontWeight: 'bold',
    letterSpacing: 4,
  },
  logCard: {
    backgroundColor: 'rgba(5, 5, 15, 0.95)',
    borderLeftWidth: 3,
    borderLeftColor: '#FF003C',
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
    color: '#FF003C',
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
  deductionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  deductionLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 10,
  },
  deductionValue: {
    color: '#FF003C',
    fontSize: 11,
    fontWeight: 'bold',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default PenaltyScreen;
