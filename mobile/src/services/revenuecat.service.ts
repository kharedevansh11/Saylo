import Purchases, { PurchasesOffering } from 'react-native-purchases';
import { Platform } from 'react-native';

const REVENUECAT_API_KEY_IOS = 'your_ios_key';
const REVENUECAT_API_KEY_ANDROID = 'your_android_key';

export async function initializePurchases(userId?: string) {
  const apiKey = Platform.OS === 'ios' ? REVENUECAT_API_KEY_IOS : REVENUECAT_API_KEY_ANDROID;
  
  await Purchases.configure({
    apiKey,
    appUserID: userId,
  });
}

export async function getOfferings(): Promise<PurchasesOffering | null> {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current;
  } catch (error) {
    console.error('Error fetching offerings:', error);
    return null;
  }
}

export async function purchasePackage(packageToPurchase: any) {
  try {
    const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
    
    // Check if user has active subscription
    const hasActiveSubscription = Object.keys(customerInfo.entitlements.active).length > 0;
    
    return {
      success: true,
      hasActiveSubscription,
      customerInfo,
    };
  } catch (error: any) {
    if (error.userCancelled) {
      return { success: false, cancelled: true };
    }
    console.error('Error purchasing:', error);
    return { success: false, error };
  }
}

export async function restorePurchases() {
  try {
    const customerInfo = await Purchases.restorePurchases();
    const hasActiveSubscription = Object.keys(customerInfo.entitlements.active).length > 0;
    
    return {
      success: true,
      hasActiveSubscription,
      customerInfo,
    };
  } catch (error) {
    console.error('Error restoring purchases:', error);
    return { success: false, error };
  }
}
