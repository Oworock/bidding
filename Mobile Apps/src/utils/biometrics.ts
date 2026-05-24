import FingerprintScanner from 'react-native-fingerprint-scanner';
import { Alert } from 'react-native';

export async function authenticateNativeBid(): Promise<boolean> {
  try {
    const isSensorAvailable = await FingerprintScanner.isSensorAvailable();
    if (!isSensorAvailable) return true; 

    await FingerprintScanner.authenticate({
      description: 'Authorize AuctioX Bid Lock Payment',
      fallbackPromptTitle: 'Enter Passcode'
    });
    
    FingerprintScanner.release();
    return true;
  } catch (error: any) {
    FingerprintScanner.release();
    Alert.alert('Verification Failed', error.message || 'TouchID/FaceID verification unsuccessful.');
    return false;
  }
}
