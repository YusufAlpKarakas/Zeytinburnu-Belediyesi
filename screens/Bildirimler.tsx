import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Swipeable } from 'react-native-gesture-handler';

// Bildirimlerin saklanacağı AsyncStorage anahtarı
const NOTIFICATIONS_STORAGE_KEY = '@app_notifications';

export default function Bildirimler() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // AsyncStorage'dan bildirimleri yükleme fonksiyonu
  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const storedNotifications = await AsyncStorage.getItem(
        NOTIFICATIONS_STORAGE_KEY
      );
      if (storedNotifications) {
        try {
          const parsedNotifications = JSON.parse(storedNotifications);
          // Tarihleri Date objesine dönüştür ve en yeniden en eskiye sıralama
          const sortedNotifications = parsedNotifications
            .map((notif) => ({ ...notif, date: new Date(notif.date) }))
            .sort((a, b) => b.date.getTime() - a.date.getTime());
          setNotifications(sortedNotifications);
        } catch (parseError) {
          console.error(
            "Bildirimler: AsyncStorage'dan okunan JSON parse edilemedi:",
            parseError
          );
          setError('Bildirimler yüklenirken bir sorun oluştu.');
          await AsyncStorage.removeItem(NOTIFICATIONS_STORAGE_KEY);
        }
      }
    } catch (e) {
      console.error(
        "Bildirimler: AsyncStorage'dan bildirimler yüklenirken hata:",
        e
      );
      setError('Bildirimler yüklenirken bir sorun oluştu.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Sayfa her odaklandığında bildirimleri yeniden yükleme
  useFocusEffect(
    useCallback(() => {
      loadNotifications();
      return () => {};
    }, [loadNotifications])
  );

  // Bildirime tıklandığında Home sayfasına yönlendirme
  const handleNotificationPress = async (notification) => {
    try {
      navigation.navigate('Home');
    } catch (e) {
      console.error('Home sayfasına yönlendirme hatası:', e);
      Alert.alert('Hata', 'Home sayfasına yönlendirilemedi.');
    }
  };

  // Bildirimi silme fonksiyonu
  const deleteNotification = async (notificationId) => {
    Alert.alert(
      'Bildirimi Sil',
      'Bu bildirimi silmek istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          onPress: async () => {
            try {
              const updatedNotifications = notifications.filter(
                (notif) => notif.id !== notificationId
              );
              setNotifications(updatedNotifications);
              await AsyncStorage.setItem(
                NOTIFICATIONS_STORAGE_KEY,
                JSON.stringify(updatedNotifications)
              );
              console.log(`Bildirim silindi: ${notificationId}`);
            } catch (e) {
              console.error('Bildirim silinirken hata:', e);
              Alert.alert('Hata', 'Bildirim silinemedi.');
            }
          },
        },
      ]
    );
  };

  // Sağ kaydırma ile silme butonu
  const renderRightActions = (progress, dragX, notificationId) => (
    <TouchableOpacity
      onPress={() => deleteNotification(notificationId)}
      style={styles.swipeDeleteButton}
    >
      <Icon name="trash-can" size={28} color="#fff" />
    </TouchableOpacity>
  );

  const renderNotificationItem = ({ item }) => (
    <Swipeable
      renderRightActions={(progress, dragX) =>
        renderRightActions(progress, dragX, item.id)
      }
    >
      <View style={styles.notificationItem}>
        <TouchableOpacity
          style={styles.notificationContent}
          onPress={() => handleNotificationPress(item)}
          activeOpacity={0.8}
        >
          <Text style={styles.notificationTitle}>{item.title}</Text>
          <Text style={styles.notificationBody}>{item.body}</Text>
          <Text style={styles.notificationDate}>
            {new Date(item.date).toLocaleString()}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => deleteNotification(item.id)}
          style={styles.inlineDeleteButton}
        >
          <Icon name="close-circle" size={24} color="#e74c3c" />
        </TouchableOpacity>
      </View>
    </Swipeable>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={styles.messageText}>Bildirimler yükleniyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Hata: {error}</Text>
        <TouchableOpacity
          onPress={loadNotifications}
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Tekrar Dene</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>
            <Icon name="arrow-left" size={20} color="black" />
          </Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bildirimlerim</Text>
      </View>

      {notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="bell-off" size={60} color="#ccc" />
          <Text style={styles.emptyText}>Henüz bildiriminiz yok.</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotificationItem}
          keyExtractor={(item, index) =>
            item.id?.toString() ?? index.toString()
          }
          contentContainerStyle={styles.flatListContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  header: {
    height: Platform.OS === 'android' ? 90 : 100,
    paddingTop: Platform.OS === 'android' ? 30 : 40,
    width: '100%',
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fbfbfb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 6,
    zIndex: 1,
  },
  backButton: { marginRight: 10 },
  backText: {
    fontFamily: 'Montserrat-Bold',
    color: 'black',
    fontSize: 18,
  },
  headerTitle: { fontFamily: 'Montserrat-Regular', fontSize: 18 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  messageText: { marginTop: 10, fontFamily: 'Montserrat-Regular' },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 10,
  },
  retryButton: {
    backgroundColor: '#337ab7',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  retryButtonText: { color: '#fff', fontFamily: 'Montserrat-Bold' },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#888',
    marginTop: 10,
    fontFamily: 'Montserrat-Regular',
  },
  flatListContent: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 20,
  },
  notificationItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  notificationContent: { flex: 1, marginRight: 10 },
  notificationTitle: {
    fontSize: 16,
    fontFamily: 'Montserrat-Bold',
    marginBottom: 5,
    color: '#333',
  },
  notificationBody: {
    fontSize: 14,
    fontFamily: 'Montserrat-Regular',
    color: '#555',
    marginBottom: 5,
  },
  notificationDate: {
    fontSize: 12,
    fontFamily: 'Montserrat-Regular',
    color: 'gray',
    textAlign: 'right',
  },
  swipeDeleteButton: {
    backgroundColor: '#e74c3c',
    justifyContent: 'center',
    alignItems: 'center',
    width: 70,
    borderRadius: 10,
    marginVertical: 8,
  },
  inlineDeleteButton: {
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
