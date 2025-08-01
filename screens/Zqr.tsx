import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Button, TouchableOpacity, Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import QRCode from 'react-native-qrcode-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function Zqr() {
  const [qrValue, setQrValue] = useState('');
  const [countdown, setCountdown] = useState(60);
  const navigation = useNavigation();

  // Giriş kontrolü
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

  const generateQR = async () => {
    const time = Date.now();
    const random = Math.random().toString(36).substring(2);
    const content = `qr-${time}-${random}`;
    const hash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, content);
    setQrValue(hash);
    setCountdown(60);
  };

  // Sayacı her saniye azalt, 0 olunca dur
  useEffect(() => {
    const countdownInterval = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(countdownInterval);
  }, []);

  // Sayfa ilk açıldığında QR oluştur
  useEffect(() => {
    generateQR();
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
      <Text style={styles.timer}>
        {countdown > 0
          ? `Yeni QR için: ${countdown} saniye`
          : 'Yeni QR oluşturmak için butona basın.'}
      </Text>
      {countdown === 0 && (
        <Button title="Yeni QR Oluştur" onPress={generateQR} />
      )}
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
    fontFamily: "Montserrat-Bold",
    fontSize: 20,
    marginBottom: 20,
    marginTop: 20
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
    fontFamily: "Montserrat-Regular"

  },
  header: {
    height: Platform.OS === 'android' ? 70 : 100,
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
  backButton: {
    paddingRight: 15,
  },
  headerTitle: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 18,
    color: 'black',
  },
});
