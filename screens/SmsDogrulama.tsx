import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  Keyboard,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import RNOtpVerify from 'react-native-otp-verify';

export default function SmsDogrulama() {
  const [smsKod, setSmsKod] = useState('');
  const [loading, setLoading] = useState(false);

  const route = useRoute();
  const navigation = useNavigation();

  const kisi_id = route.params?.kisi_id;
  const redirectTo = route.params?.redirectTo || 'Home';
  const adiParam = route.params?.adi || '';

  // -----------------------
  // Android için SMS listener
  // -----------------------
  useEffect(() => {
    if (Platform.OS === 'android') {
      // Hash logla (backend SMS’e eklenmeli)
      RNOtpVerify.getHash().then(hash => console.log('SMS HASH:', hash));

      // Otomatik listener
      startOtpListener();
    }

    return () => RNOtpVerify.removeListener();
  }, []);

  // SMS listener fonksiyonu
  const startOtpListener = async () => {
    try {
      await RNOtpVerify.startOtpListener(message => {
        console.log('Gelen SMS:', message);
        const otp = message.match(/\d{6}/); // 6 haneli kod

        if (otp) {
          setSmsKod(otp[0]);
          Keyboard.dismiss();
        }

        RNOtpVerify.removeListener();
      });
    } catch (error) {
      console.log('OTP Listener error:', error);
    }
  };

  // Butona basınca listener çalıştırmak (manual)
  const handleSmsPermission = () => {
    startOtpListener();
    Alert.alert(
      'Bilgi',
      'SMS geldiğinde popup çıkacak ve kod otomatik inputa dolacaktır.'
    );
  };

  // -----------------------
  // SMS doğrulama
  // -----------------------
  const handleSmsVerify = async () => {
    if (smsKod.length < 6) {
      Alert.alert('Hata', 'Lütfen 6 haneli SMS kodunu girin.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('kisi_id', kisi_id?.toString());
      formData.append('sms_kod', smsKod);

      const response = await fetch(
        'https://api.zeytinburnu.bel.tr:17443/v1/login/sms_dogrula',
        { method: 'POST', body: formData }
      );

      const data = await response.json();

      if (data && data.hata === 0 && data.veri?.token) {
        await AsyncStorage.setItem('token', data.veri.token);
        await AsyncStorage.setItem(
          'adi',
          data.veri?.adi || adiParam || 'Kullanıcı'
        );
        navigation.replace(redirectTo);
      } else {
        const mesaj =
          data.hata_mesaj?.replace(/<br\s*\/?>/gi, '\n') ||
          'Doğrulama başarısız';
        Alert.alert('Hata', mesaj);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Hata', 'Bağlantı hatası oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const simulateSmsReceived = (code) => {
  console.log("Gelen SMS kodu (simülasyon):", code);
  setSmsKod(code);
};

// Örneğin bir buton ile test edebilirsin
<TouchableOpacity
  style={styles.button}
  onPress={() => simulateSmsReceived("683356")}
>
  <Text style={styles.buttonText}>Simulate SMS</Text>
</TouchableOpacity>

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size={26} color="black" />
          <Text style={styles.headerTitle}> Geri</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Icon name="shield-check-outline" size={80} color="#007AFF" />
        <Text style={styles.title}>Güvenlik Onayı</Text>
        <Text style={styles.subtitle}>
          Telefonunuza gelen SMS içindeki kodu otomatik olarak algılıyoruz.
        </Text>

<TextInput
  style={styles.input}
  placeholder="000000"
  placeholderTextColor="#ccc"
  keyboardType="number-pad"
  maxLength={6}
  value={smsKod}
  onChangeText={text => {
    setSmsKod(text);
    console.log("Gelen SMS kodu (simülasyon):", text);
  }}
  textContentType="oneTimeCode"
  autoComplete="sms-otp"
/>

        {loading ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : (
          <>
            <TouchableOpacity style={styles.button} onPress={handleSmsVerify}>
              <Text style={styles.buttonText}>KODU DOĞRULA</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, { backgroundColor: '#28a745', marginTop: 10 }]}
              onPress={handleSmsPermission}
            >
              <Text style={styles.buttonText}>SMS KODUNU OTOMATİK AL</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => simulateSmsReceived("683356")}>
  <Text>Simulate SMS</Text>
</TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    height: Platform.OS === 'ios' ? 100 : 70,
    paddingTop: Platform.OS === 'ios' ? 40 : 10,
    paddingHorizontal: 20,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '500' },
  content: { flex: 1, alignItems: 'center', padding: 30, paddingTop: 50 },
  title: { fontSize: 24, fontWeight: 'bold', marginTop: 20, color: '#333' },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginVertical: 15,
    lineHeight: 22,
  },
  input: {
    width: '100%',
    height: 70,
    backgroundColor: '#f9f9f9',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 36,
    textAlign: 'center',
    fontWeight: 'bold',
    letterSpacing: 10,
    marginBottom: 30,
    color: '#000',
  },
  button: {
    width: '100%',
    height: 60,
    backgroundColor: '#007AFF',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});