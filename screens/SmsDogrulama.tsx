import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';


export default function SmsDogrulama() {
  const [smsKod, setSmsKod] = useState('');
  const [loading, setLoading] = useState(false);
  const route = useRoute();
  const navigation = useNavigation();

  const kisi_id = route.params?.kisi_id;
  const redirectTo = route.params?.redirectTo || 'Home';

  const handleSmsVerify = async () => {
    if (!smsKod) {
      Alert.alert('Hata', 'Lütfen SMS kodunu girin.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('kisi_id', kisi_id.toString());
      formData.append('sms_kod', smsKod);

      const response = await fetch('https://api.zeytinburnu.bel.tr:17443/v1/login/sms_dogrula', {
        method: 'POST',
        body: formData,
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        console.log('JSON parse hatası:', text);
        Alert.alert('Hata', 'Sunucudan geçersiz cevap geldi.');
        return;
      }

      console.log('SMS Doğrulama Yanıtı:', data);

      if (data && data.hata === 0 && data.veri?.token) {
        await AsyncStorage.setItem('token', data.veri.token);
        Alert.alert('Başarılı', 'Giriş tamamlandı');
        navigation.replace(redirectTo);
      } else {
        const mesaj =
          data.hata_mesaj?.replace(/<br\s*\/?>/gi, '\n') || 'Doğrulama başarısız';
        Alert.alert('Hata', mesaj);
      }
    } catch (error) {
      console.error('Doğrulama hatası:', error);
      Alert.alert('Hata', 'Bağlantı hatası oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('DrawerScreens', { screen: 'Anasayfa' })}
        >
          <Icon name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Geri</Text>
      </View>
      <Text style={styles.title}>SMS Doğrulama</Text>
      <Text style={styles.subtitle}>
        Telefonunuza gelen 6 haneli kodu girin
      </Text>

      <TextInput
        style={styles.input}
        placeholder="SMS Kodu"
        keyboardType="numeric"
        maxLength={6}
        value={smsKod}
        onChangeText={setSmsKod}
      />

      {loading ? (
        <ActivityIndicator size="small" />
      ) : (
        <Button title="Doğrula" onPress={handleSmsVerify} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    marginTop: 100,
  },
  title: {
    fontSize: 24,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 30,
    textAlign: 'center',
    color: '#555',
  },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 8,
    marginBottom: 20,
    paddingHorizontal: 10,
    height: 45,
    fontSize: 16,
    textAlign: 'center',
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
