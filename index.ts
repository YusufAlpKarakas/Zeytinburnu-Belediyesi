import { registerRootComponent } from 'expo';
import messaging from '@react-native-firebase/messaging';
import App from './App';
import { saveNotificationToStorage } from './src/notifications/useNotification';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// ✅ Firebase başlatma
import { initializeApp } from '@react-native-firebase/app';

// Native dosyalarınız varsa boş obje yeterli
initializeApp({});

// Arka plan mesajlarını yakalama
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('Message handled in the background!', remoteMessage);
  saveNotificationToStorage(remoteMessage);
  await Notifications.scheduleNotificationAsync({
    content: { title: remoteMessage.data?.title, body: remoteMessage.data?.body },
    trigger: null,
  });
});

// Ön planda mesajları yakalama
messaging().onMessage(async remoteMessage => {
  console.log('Message handled in the foreground!', remoteMessage);
  saveNotificationToStorage(remoteMessage);
});

// Uygulama açıldığında bildirime tıklama
messaging().onNotificationOpenedApp(async remoteMessage => {
  console.log('Notification opened app', remoteMessage);
  // istersen "read" işaretle
});

registerRootComponent(App);
