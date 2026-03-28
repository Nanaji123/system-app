import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import { questService } from '../backend/quest.service';

interface SystemInterfaceProps {
  onBack: () => void;
  onAdminPress: () => void;
  onNavigate: (view: any) => void;
  fadeAnim: Animated.Value;
  adminMsg: string;
}

const ActionButton = ({ title, icon, color, onPress }: { title: string, icon: string, color: string, onPress: () => void }) => (
  <TouchableOpacity
    style={[styles.menuBtn, { borderColor: color }]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={[styles.glowCorner, { borderTopColor: color, borderLeftColor: color }]} />
    <Text style={[styles.menuIcon, { color }]}>{icon}</Text>
    <Text style={[styles.menuTitle, { color }]}>{title}</Text>
  </TouchableOpacity>
);

const SystemInterface = ({ onBack, onAdminPress, onNavigate, fadeAnim, adminMsg }: SystemInterfaceProps) => {
  return (
    <Animated.View style={[styles.fullSystemView, { opacity: fadeAnim }]}>
      <View style={styles.fullMenuHeader}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.handle}
        >
          <Text style={styles.backText}>{'< LOGOUT TO STATUS'}</Text>
        </TouchableOpacity>
        <Text style={styles.titleText}>SYSTEM INTERFACE</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollArea}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mainContainer}>
          {/* Administrator Chat Box - Big & Prominent */}
          <TouchableOpacity
            style={styles.adminBox}
            activeOpacity={0.8}
            onPress={onAdminPress}
          >
            <View style={styles.adminGlow} />
            <Text style={styles.adminTag}>[ MESSAGE FROM ADMINISTRATOR ]</Text>
            <View style={styles.adminInner}>
              <Text style={styles.adminText}>"{adminMsg}"</Text>
            </View>
            <Text style={styles.clickPrompt}>- TAP TO COMMUNICATE -</Text>
          </TouchableOpacity>

          <View style={styles.circuitDiv}>
            <View style={styles.circLine} />
            <View style={styles.circDot} />
            <View style={styles.circLine} />
          </View>

          {/* Action Grid */}
          <View style={styles.actionsGrid}>
            <ActionButton title="QUESTS" icon="!" color="#00D1FF" onPress={() => onNavigate('quests')} />
            <ActionButton title="REWARDS" icon="🏆" color="#FFD700" onPress={() => onNavigate('rewards')} />
            <ActionButton title="PENALTIES" icon="💀" color="#FF003C" onPress={() => onNavigate('penalties')} />
            <ActionButton title="PROGRESS" icon="📊" color="#4CD964" onPress={() => onNavigate('stats')} />
            <ActionButton title="STORE" icon="🛒" color="#FF9500" onPress={() => onNavigate('inventory')} />
            <ActionButton title="COMMUNITY" icon="👥" color="#A259FF" onPress={() => onNavigate('community')} />
          </View>
        </View>
      </ScrollView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  fullSystemView: {
    flex: 1,
    backgroundColor: '#010105', // Ultra dark
  },
  fullMenuHeader: {
    paddingHorizontal: 25,
    paddingVertical: 25,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(0, 209, 255, 0.4)',
    backgroundColor: 'rgba(0, 209, 255, 0.04)',
  },
  handle: {
    marginBottom: 8,
  },
  backText: {
    color: '#00D1FF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    opacity: 0.7,
  },
  titleText: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 12,
  },
  scrollArea: {
    padding: 25,
  },
  mainContainer: {
    flex: 1,
  },
  adminBox: {
    width: '100%',
    backgroundColor: 'rgba(0, 209, 255, 0.05)',
    borderWidth: 1.5,
    borderColor: '#00D1FF',
    padding: 20,
    marginBottom: 30,
    position: 'relative',
    overflow: 'hidden',
  },
  adminGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#00D1FF',
    shadowColor: '#00D1FF',
    shadowRadius: 10,
    shadowOpacity: 1,
  },
  adminTag: {
    color: '#00D1FF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 3,
    marginBottom: 15,
    textAlign: 'center',
  },
  adminInner: {
    borderLeftWidth: 3,
    borderLeftColor: '#00D1FF',
    paddingLeft: 15,
    marginVertical: 10,
  },
  adminText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '600',
    fontStyle: 'italic',
    opacity: 0.9,
  },
  clickPrompt: {
    marginTop: 15,
    color: 'rgba(0, 209, 255, 0.4)',
    fontSize: 9,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 4,
  },
  circuitDiv: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
    opacity: 0.5,
  },
  circLine: {
    height: 1,
    width: 60,
    backgroundColor: '#00D1FF',
  },
  circDot: {
    width: 6,
    height: 6,
    backgroundColor: '#00D1FF',
    borderRadius: 3,
    marginHorizontal: 15,
    shadowColor: '#00D1FF',
    shadowRadius: 5,
    shadowOpacity: 1,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  menuBtn: {
    width: '48%',
    height: 110,
    borderWidth: 1,
    marginBottom: 15,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 209, 255, 0.02)',
    position: 'relative',
  },
  glowCorner: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 15,
    height: 15,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  menuIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  menuTitle: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 3,
  },
  detailsContainer: {
    padding: 5,
  },
  innerBack: {
    marginBottom: 20,
  },
  innerBackLabel: {
    color: '#00D1FF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  pageHeader: {
    marginBottom: 30,
  },
  detailsTitle: {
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
  noticePanel: {
    padding: 40,
    borderWidth: 1,
    borderColor: 'rgba(0, 209, 255, 0.1)',
    backgroundColor: 'rgba(5, 10, 25, 0.9)',
    alignItems: 'center',
    position: 'relative',
  },
  panelGlow: {
    position: 'absolute',
    top: -1,
    left: 10,
    right: 10,
    height: 2,
    backgroundColor: '#00D1FF',
    shadowColor: '#00D1FF',
    shadowRadius: 10,
    shadowOpacity: 0.5,
  },
  noticeMainText: {
    color: '#FF003C',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 6,
    marginBottom: 15,
  },
  noticeSubText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  loadingBar: {
    height: 1,
    width: '100%',
    backgroundColor: 'rgba(0, 209, 255, 0.1)',
    marginTop: 30,
  },
  loadingFill: {
    height: '100%',
    width: '40%',
    backgroundColor: '#00D1FF',
    shadowColor: '#00D1FF',
    shadowRadius: 5,
    shadowOpacity: 1,
  },
  // --- New Gamified Styles ---
  statusWindow: {
    padding: 20,
    backgroundColor: 'rgba(0, 209, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(0, 209, 255, 0.2)',
  },
  levelBox: {
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 209, 255, 0.1)',
    paddingBottom: 15,
  },
  levelLabel: {
    color: 'rgba(0, 209, 255, 0.6)',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 4,
  },
  levelNum: {
    color: '#fff',
    fontSize: 48,
    fontWeight: '900',
    textShadowColor: '#00D1FF',
    textShadowRadius: 10,
  },
  barsContainer: {
    marginBottom: 25,
  },
  statLine: {
    marginBottom: 15,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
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
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
  },
  attributesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  attrItem: {
    width: '48%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  attrLabel: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
    fontWeight: 'bold',
  },
  attrValue: {
    color: '#00D1FF',
    fontSize: 12,
    fontWeight: '900',
  },
  questBoard: {
    paddingBottom: 20,
  },
  generateBtn: {
    padding: 20,
    borderWidth: 1,
    borderColor: '#00D1FF',
    backgroundColor: 'rgba(0, 209, 255, 0.1)',
    alignItems: 'center',
  },
  generateBtnText: {
    color: '#00D1FF',
    fontWeight: '900',
    letterSpacing: 4,
  },
  questCard: {
    backgroundColor: 'rgba(5, 10, 25, 0.95)',
    borderWidth: 1,
    borderColor: '#00D1FF',
    padding: 20,
    marginBottom: 20,
  },
  questType: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 10,
  },
  questTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 10,
  },
  questDesc: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 20,
    fontStyle: 'italic',
  },
  objectiveRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 209, 255, 0.1)',
  },
  objText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  objProgress: {
    color: '#00D1FF',
    fontSize: 12,
    fontWeight: '900',
  },
  rewardPreview: {
    marginTop: 20,
    padding: 15,
    backgroundColor: 'rgba(255, 215, 0, 0.05)',
    borderLeftWidth: 2,
    borderLeftColor: '#FFD700',
  },
  rewardTitle: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 5,
  },
  rewardItem: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  completeBtn: {
    marginTop: 20,
    backgroundColor: '#00D1FF',
    padding: 15,
    alignItems: 'center',
  },
  completeBtnText: {
    color: '#000',
    fontWeight: '900',
    letterSpacing: 2,
  },
  goldText: {
    color: '#FFD700',
    fontSize: 32,
    fontWeight: '900',
    marginVertical: 15,
    textShadowColor: 'rgba(255, 215, 0, 0.5)',
    textShadowRadius: 10,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // --- Tab Styles ---
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 25,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 209, 255, 0.1)',
  },
  tabBtn: {
    paddingVertical: 12,
    marginRight: 20,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabBtn: {
    borderBottomColor: '#00D1FF',
  },
  tabTxt: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },
  activeTabTxt: {
    color: '#00D1FF',
  },
  emptyHistory: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  emptyHistoryTxt: {
    color: 'rgba(255, 255, 255, 0.3)',
    fontSize: 10,
    textAlign: 'center',
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  failedQuestCard: {
    borderColor: '#FF003C',
    backgroundColor: 'rgba(255, 0, 60, 0.05)',
  },
  failedType: {
    color: '#FF003C',
  },
});

export default SystemInterface;
