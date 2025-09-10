import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';

// Add async function
export default async function registerForPushNotificationsAsync() {
  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      alert('Failed to get push token!');
      return;
    }
    const projectId = Constants?.expoConfig?.extra?.eas?.projectId; // Or your Expo project ID
    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    console.log(token); 
    return token;
  } else {
    alert('Must use physical device for notifications');
  }
}