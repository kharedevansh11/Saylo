import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useUser } from '../context/UserContext';
// import { getOfferings, purchasePackage, restorePurchases } from '../services/revenuecat.service'; // Disabled for Expo Go

export default function SubscriptionScreen() {
  const { subscription, refreshSubscription } = useUser();
  const [offerings, setOfferings] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [purchasing, setPurchasing] = React.useState(false);

  React.useEffect(() => {
    loadOfferings();
  }, []);

  const loadOfferings = async () => {
    setLoading(true);
    try {
      // const offer = await getOfferings(); // Disabled for Expo Go
      setOfferings(null);
      Alert.alert('Demo Mode', 'RevenueCat disabled for Expo Go testing. Subscriptions work in production builds.');
    } catch (error) {
      console.error('Error loading offerings:', error);
      Alert.alert('Error', 'Failed to load subscription options');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (packageToPurchase: any) => {
    Alert.alert('Demo Mode', 'Payments disabled in Expo Go. This works in production builds.');
  };

  const handleRestore = async () => {
    Alert.alert('Demo Mode', 'Restore purchases disabled in Expo Go.');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Upgrade Saylo</Text>
        <Text style={styles.subtitle}>Get unlimited AI-powered replies</Text>
      </View>

      {/* Current Plan */}
      <View style={styles.currentPlanCard}>
        <Text style={styles.currentPlanTitle}>Current Plan</Text>
        <Text style={styles.currentPlanTier}>
          {subscription?.tier.charAt(0).toUpperCase()}{subscription?.tier.slice(1)}
        </Text>
        <Text style={styles.currentPlanUsage}>
          {subscription?.usageRemaining} generations remaining
        </Text>
      </View>

      {/* Plans */}
      <View style={styles.plansContainer}>
        <View style={styles.planCard}>
          <Text style={styles.planName}>Premium</Text>
          <Text style={styles.planPrice}>$9.99/month</Text>
          <Text style={styles.planFeature}>• 50 generations per day</Text>
          <Text style={styles.planFeature}>• Priority support</Text>
          <Text style={styles.planFeature}>• Advanced tone options</Text>
          <TouchableOpacity
            style={styles.planButton}
            onPress={() => offerings?.availablePackages[0] && handlePurchase(offerings.availablePackages[0])}
            disabled={purchasing}
          >
            <Text style={styles.planButtonText}>
              {purchasing ? 'Processing...' : 'Subscribe'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.planCard, styles.planCardFeatured]}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>BEST VALUE</Text>
          </View>
          <Text style={styles.planName}>Unlimited</Text>
          <Text style={styles.planPrice}>$19.99/month</Text>
          <Text style={styles.planFeature}>• 500 generations per day</Text>
          <Text style={styles.planFeature}>• All Premium features</Text>
          <Text style={styles.planFeature}>• Beta access to new features</Text>
          <TouchableOpacity
            style={[styles.planButton, styles.planButtonFeatured]}
            onPress={() => offerings?.availablePackages[1] && handlePurchase(offerings.availablePackages[1])}
            disabled={purchasing}
          >
            <Text style={styles.planButtonText}>
              {purchasing ? 'Processing...' : 'Subscribe'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.restoreButton} onPress={handleRestore}>
        <Text style={styles.restoreButtonText}>Restore Purchases</Text>
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        Subscriptions auto-renew. Cancel anytime in your device settings.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  currentPlanCard: {
    backgroundColor: '#FFF',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  currentPlanTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  currentPlanTier: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  currentPlanUsage: {
    fontSize: 14,
    color: '#666',
  },
  plansContainer: {
    padding: 20,
    paddingTop: 0,
  },
  planCard: {
    backgroundColor: '#FFF',
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD',
    marginBottom: 16,
  },
  planCardFeatured: {
    borderColor: '#007AFF',
    borderWidth: 2,
  },
  badge: {
    position: 'absolute',
    top: -10,
    right: 20,
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  planName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  planPrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 16,
  },
  planFeature: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  planButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  planButtonFeatured: {
    backgroundColor: '#0051D5',
  },
  planButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  restoreButton: {
    margin: 20,
    padding: 16,
    alignItems: 'center',
  },
  restoreButtonText: {
    color: '#007AFF',
    fontSize: 14,
  },
  disclaimer: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    padding: 20,
    paddingTop: 0,
  },
});
