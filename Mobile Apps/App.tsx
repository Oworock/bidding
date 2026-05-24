import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, Alert, StatusBar } from 'react-native';
import { useNativeStore } from './src/store/useNativeStore';
import { useMobileSocket } from './src/hooks/useMobileSocket';
import { authenticateNativeBid } from './src/utils/biometrics';

export default function App() {
  const { balance, setBalance } = useNativeStore();
  const [currentBid, setCurrentBid] = useState(12400);
  const [bidHistory, setBidHistory] = useState<any[]>([
    { id: 'bid-1', name: 'Elena Rostova', amount: 12400, time: '12:15 PM' },
    { id: 'bid-2', name: 'James Carter', amount: 11900, time: '12:12 PM' },
    { id: 'bid-3', name: 'CryptoWhale_99', amount: 11000, time: '12:10 PM' }
  ]);
  const [biometricVerified, setBiometricVerified] = useState(false);

  // Connect to the WebSocket room for this auction
  useMobileSocket('auction-1-uuid', (newBid) => {
    setCurrentBid(newBid.amount);
    setBidHistory((prev) => [
      {
        id: newBid.bidId,
        name: newBid.bidderName,
        amount: newBid.amount,
        time: new Date(newBid.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      ...prev
    ]);
  });

  const handleBiometricAuth = async () => {
    const success = await authenticateNativeBid();
    if (success) {
      setBiometricVerified(true);
      Alert.alert('Linked Successfully', 'Biometric credential active for instant bidding.');
    }
  };

  const handlePlaceBid = async (amountToAdd: number) => {
    if (!biometricVerified) {
      Alert.alert('Secure Bidding', 'Please activate Biometric verification prior to placing bids.');
      return;
    }

    const nextBid = currentBid + amountToAdd;

    if (nextBid > balance) {
      Alert.alert('Limit Reached', 'Insufficient ledger balance to authorize bid block.');
      return;
    }

    // Deduct local spendable balance
    setBalance(balance - nextBid);
    setCurrentBid(nextBid);

    // Append to locally visible list
    setBidHistory((prev) => [
      {
        id: `bid-${Math.random().toString(36).substring(7)}`,
        name: 'Elena Rostova (You)',
        amount: nextBid,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      ...prev
    ]);

    Alert.alert('Offer Active', `Your bid of $${nextBid.toLocaleString()} has been broadcast!`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Navbar */}
      <View style={styles.header}>
        <Text style={styles.logo}>AUCTIO<Text style={styles.logoAccent}>X</Text></Text>
        <View style={styles.walletBadge}>
          <Text style={styles.walletLabel}>Wallet: </Text>
          <Text style={styles.walletBalance}>${balance.toLocaleString()}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody}>
        {/* Main Product Card */}
        <View style={styles.card}>
          <Text style={styles.category}>LUXURY TIMEPIECES</Text>
          <Text style={styles.title}>Patek Philippe Nautilus Reference 5711</Text>
          <Text style={styles.description}>
            Rare blue dial Nautilus stainless steel luxury timepiece in immaculate condition with original box and papers. Verified authenticity.
          </Text>

          {/* Pricing indicators */}
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>CURRENT BID</Text>
              <Text style={styles.statValue}>${currentBid.toLocaleString()}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>TIME REMAINING</Text>
              <Text style={styles.statValue}>01h 48m</Text>
            </View>
          </View>

          {/* Bidding buttons panel */}
          <View style={styles.controls}>
            {!biometricVerified ? (
              <TouchableOpacity style={styles.biometricBtn} onPress={handleBiometricAuth}>
                <Text style={styles.biometricBtnText}>🔐 Unlock Instant FaceID Bidding</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.bidActions}>
                <TouchableOpacity style={styles.bidBtn} onPress={() => handlePlaceBid(500)}>
                  <Text style={styles.bidBtnText}>Bid +$500</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.bidBtn, styles.bidBtnHighlight]} onPress={() => handlePlaceBid(1000)}>
                  <Text style={styles.bidBtnText}>Bid +$1,000</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Real-time Bid Log Stream */}
        <View style={styles.logsContainer}>
          <Text style={styles.sectionTitle}>🏆 Bidding Stream Logs</Text>
          
          {bidHistory.map((item, index) => (
            <View key={item.id} style={[styles.logRow, index === 0 && styles.logRowLatest]}>
              <View style={styles.userInfo}>
                <Text style={[styles.userName, index === 0 && styles.textHighlight]}>{item.name}</Text>
                {index === 0 && <View style={styles.leaderBadge}><Text style={styles.leaderText}>Highest</Text></View>}
              </View>
              <View style={styles.bidMeta}>
                <Text style={styles.bidAmount}>${item.amount.toLocaleString()}</Text>
                <Text style={styles.bidTime}>{item.time}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#27272a',
    backgroundColor: '#18181b',
  },
  logo: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
  logoAccent: {
    color: '#6366f1',
  },
  walletBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#27272a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  walletLabel: {
    color: '#a1a1aa',
    fontSize: 10,
    fontWeight: 'bold',
  },
  walletBalance: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollBody: {
    padding: 16,
    gap: 20,
  },
  card: {
    backgroundColor: '#18181b',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#27272a',
  },
  category: {
    color: '#6366f1',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  title: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    color: '#a1a1aa',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#09090b',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#27272a',
  },
  statLabel: {
    color: '#71717a',
    fontSize: 8,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statValue: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  controls: {
    width: '100%',
  },
  biometricBtn: {
    backgroundColor: '#312e81',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4338ca',
  },
  biometricBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bidActions: {
    flexDirection: 'row',
    gap: 12,
  },
  bidBtn: {
    flex: 1,
    backgroundColor: '#27272a',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3f3f46',
  },
  bidBtnHighlight: {
    backgroundColor: '#6366f1',
    borderColor: '#4f46e5',
  },
  bidBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  logsContainer: {
    backgroundColor: '#18181b',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#27272a',
    gap: 12,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#27272a',
  },
  logRowLatest: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 8,
    borderBottomColor: 'transparent',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userName: {
    color: '#a1a1aa',
    fontSize: 12,
  },
  textHighlight: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  leaderBadge: {
    backgroundColor: '#1e1b4b',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#312e81',
  },
  leaderText: {
    color: '#818cf8',
    fontSize: 8,
    fontWeight: 'bold',
  },
  bidMeta: {
    alignItems: 'flex-end',
  },
  bidAmount: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bidTime: {
    color: '#71717a',
    fontSize: 9,
    marginTop: 2,
  },
});
