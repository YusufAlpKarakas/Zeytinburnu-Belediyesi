import * as Notifications from 'expo-notifications';
import * as Permissions from 'expo-permissions';
import { Platform, Alert } from 'react-native';
import { useEffect, useState, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Bildirimlerin yerel depolamada saklanacağı anahtar
const NOTIFICATIONS_STORAGE_KEY = '@app_notifications';

// Bildirimlerin nasıl gösterileceğini yapılandırır
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Uygulama için push bildirimlerini yöneten özel React Hook'u.
 * Expo push token'ını kaydeder, gelen bildirimleri dinler ve
 * kullanıcının bildirim yanıtlarını (tıklamalarını) işler.
 * Ayrıca, gelen tüm bildirimleri AsyncStorage'a kaydeder.
 */
export const usePushNotification = () => {
  const [expoPushToken, setExpoPushToken] = useState('');
  const [receivedNotification, setReceivedNotification] = useState(null);
  const [notificationResponse, setNotificationResponse] = useState(null);

  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    registerForPushNotificationsAsync().then(token => {
      if (token) {
        setExpoPushToken(token);
      }
    });

    // 1. Bildirim Alındığında Dinleyici:
notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
  console.log('bildirim geldi');
  console.log('Raw notification objesi:', notification);
  console.log('notification.request.content:', notification.request.content);
  console.log('notification.request.content.title:', notification.request.content.title);
  console.log('notification.request.content.body:', notification.request.content.body);
  console.log('notification.request.identifier:', notification.request.identifier);
  
  setReceivedNotification(notification);
  saveNotificationToStorage(notification);
});


    // 2. Bildirim Yanıtı Alındığında Dinleyici:
responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
  console.log('bildirime tıkladım');
  console.log('Raw response objesi:', response);
  console.log('response.notification.request.content:', response.notification.request.content);
  console.log('response.notification.request.content.title:', response.notification.request.content.title);
  console.log('response.notification.request.content.body:', response.notification.request.content.body);
  
  setNotificationResponse(response);
  saveNotificationToStorage(response.notification);
});


    // Temizleme fonksiyonu: Bileşen unmount edildiğinde dinleyicileri kaldırır.
    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  return { expoPushToken, receivedNotification, notificationResponse };
};

/**
 * Cihazın push bildirimleri alması için kaydolur.
 * Gerekli izinleri ister ve Expo Push Token'ını alır.
 */
async function registerForPushNotificationsAsync() {
  let token;
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    Alert.alert('İzin Gerekli', 'Push bildirimleri almak için izin vermelisiniz!');
    return;
  }
  try {
    token = (await Notifications.getExpoPushTokenAsync()).data;
    console.log('Expo Push Token:', token);
  } catch (e) {
    console.error("Expo Push Token alınırken hata:", e);
    Alert.alert("Hata", "Bildirim token'ı alınamadı.");
  }
  return token;
}

/**
 * Gelen bir bildirimi AsyncStorage'a kaydeder.
 * Aynı bildirimin birden fazla kez kaydedilmesini önler.
 * @param {object} notification - Kaydedilecek bildirim objesi (Notifications.NotificationRequest veya Notifications.NotificationResponse'dan gelen notification objesi)
 */
async function saveNotificationToStorage(notification) {
  try {
    const existingNotificationsJson = await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    let existingNotifications = existingNotificationsJson ? JSON.parse(existingNotificationsJson) : [];

    const notificationId = notification.request.identifier;

    if (existingNotifications.some(notif => notif.id === notificationId)) {
      console.log(`Bildirim zaten depoda mevcut: ${notificationId}`);
      return;
    }

    const newNotification = {
      id: notificationId,
      title: notification.request.content.title || 'Başlıksız Bildirim',
      body: notification.request.content.body || 'İçerik Bulunamadı',
      data: notification.request.content.data || {},
      date: new Date().toISOString(),
      read: false,
    };

    existingNotifications.push(newNotification);
    await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(existingNotifications));
    console.log("Bildirim AsyncStorage'a kaydedildi:", newNotification.title);
  } catch (e) {
    console.error("Bildirim AsyncStorage'a kaydedilirken hata:", e);
  }
}

/**
 * AsyncStorage'da kaç bildirim olduğunu döner.
 * @returns {Promise<number>} Kaydedilmiş bildirim sayısı.
 */
export async function getStoredNotificationsCount() {
  try {
    const storedNotifications = await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (storedNotifications) {
      const parsedNotifications = JSON.parse(storedNotifications);
      return parsedNotifications.length;
    }
    return 0;
  } catch (e) {
    console.error("AsyncStorage'dan bildirim sayısı çekilirken hata:", e);
    return 0;
  }
}
