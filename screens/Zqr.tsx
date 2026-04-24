import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Alert } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function Zqr() {
  const [qrValue, setQrValue] = useState('');
  const [countdown, setCountdown] = useState(20);
  const [alertShown, setAlertShown] = useState(false); // alert bir kez gösterilsin diye
  const navigation = useNavigation();

  // Login kontrolü
  useEffect(() => {
    const checkLogin = async () => {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        navigation.replace('Login', {
          redirectTo: 'Zqr',
          hizmet_turu: 'zqr',
        });
      }
    };
    checkLogin();
  }, []);

  // QR Oluşturma
  const generateQR = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const formData = new FormData();
      formData.append('token', token);

      const response = await fetch(
        'https://api.zeytinburnu.bel.tr:17443/v1/sosyaltesis/qr-olustur',
        {
          method: 'POST',
          body: formData,
        }
      );

      const data = await response.json();
      if (data.hata === 0 && data.veri) {
        setQrValue(data.veri.qr_kod);
        setCountdown(20); // her yenilemede tekrar 20 saniye
      } else {
        setQrValue('');
        setCountdown(0);
        showAlertOnce();
      }
    } catch (err) {
      console.error('QR oluşturulamadı:', err);
      setQrValue('');
      setCountdown(0);
      showAlertOnce();
    }
  };

  // Alert sadece bir kere gösterilsin
const showAlertOnce = () => {
  if (!alertShown) {
    setAlertShown(true);
    Alert.alert(
      'Hata',
      'QR kod alınamadı.Yeni bir cihazla giriş yapıyorsunuz lütfen tekrar giriş yapın ve uygulamayı kapatıp tekrar açın.',
      [
        {
          text: 'Tamam',
          onPress: async () => {
            // Tokeni silerek oturumu kapat
            await AsyncStorage.removeItem('token');
            navigation.replace('Login');
          },
        },
      ],
      { cancelable: false }
    );
  }
};


  // 20 saniyede bir QR yenile
  useEffect(() => {
    generateQR(); // ilk açılışta çalıştır

    const qrInterval = setInterval(() => {
      generateQR();
    }, 20000); // 20 saniye

    return () => clearInterval(qrInterval);
  }, []);

  // Sayaç (ekranda göstermek için)
  useEffect(() => {
    const countdownInterval = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 20));
    }, 1000);
    return () => clearInterval(countdownInterval);
  }, []);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('DrawerScreens', { screen: 'Anasayfa' })}
        >
          <Icon name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ZKart QR</Text>
      </View>

      <Text style={styles.title}>QR Kod</Text>

      <View style={styles.qrWrapper}>
        {qrValue ? <QRCode value={qrValue} size={250} /> : <Text>Yükleniyor...</Text>}
      </View>

      <Text style={styles.timer}>Yeni QR için: {countdown} saniye</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 0,
    marginTop: 0,
    paddingBottom: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: 'grey',
    fontFamily: 'Montserrat-Bold',
    fontSize: 20,
    marginBottom: 20,
    marginTop: 20,
  },
  qrWrapper: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  timer: {
    color: 'grey',
    fontSize: 16,
    marginBottom: 10,
    fontFamily: 'Montserrat-Regular',
  },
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
  headerTitle: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 18,
    color: 'black',
  },
});
