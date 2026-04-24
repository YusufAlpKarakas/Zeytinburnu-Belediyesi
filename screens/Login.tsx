import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  Switch,
  TouchableOpacity,
  Dimensions,
  Platform,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import RenderHTML from 'react-native-render-html';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';

const { width } = Dimensions.get('window');

export default function Login() {
  const [kimlikNo, setKimlikNo] = useState('');
  const [dogumTarihi, setDogumTarihi] = useState('');
  const [cepTel, setCepTel] = useState('');
  const [kvkkAydinlatma, setKvkkAydinlatma] = useState(false);
  const [kvkkRiza, setKvkkRiza] = useState(false);
  const [kvkkData, setKvkkData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const navigation = useNavigation();
  const route = useRoute();
  const redirectTo = route.params?.redirectTo || 'Home';
  const hizmetTuru = route.params?.hizmet_turu || 'adimsayar';

  // Kullanıcı zaten giriş yapmış mı kontrolü
  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        console.log("bu login sayfadaki ilk token", token)
        if (token) {
          navigation.replace('Home');
        } else {
          setLoading(false);
        }
      } catch (e) {
        console.error('Token kontrol hatası:', e);
        setLoading(false);
      }
    };
    checkToken();
  }, [navigation]);

  useEffect(() => {
    fetch('https://api.zeytinburnu.bel.tr:17443/v1/kvkk/index')
      .then(res => res.json())
      .then(json => {
        if (json.hata === 0) setKvkkData(json.icerik);
      })
      .catch(err => console.error('KVKK fetch hatası:', err));
  }, []);

const handleLogin = async () => {
  if (!kimlikNo || !dogumTarihi || !cepTel) {
    Alert.alert('Hata', 'TC, doğum tarihi ve telefon numarası zorunlu');
    return;
  }

  if (!kvkkAydinlatma || !kvkkRiza) {
    Alert.alert('KVKK Onayı', 'Devam etmek için KVKK onayı gerekli');
    return;
  }

  const dogumTarihiFormatted = dogumTarihi.replace(/\//g, '-');

  const formData = new FormData();
  formData.append('kimlik_no', kimlikNo);
  formData.append('dogum_tarihi', dogumTarihiFormatted);
  formData.append('cep_tel', cepTel);
  formData.append('kvkk_aydinlatma', kvkkAydinlatma ? '1' : '0');
  formData.append('kvkk_riza', kvkkRiza ? '1' : '0');
  formData.append('hizmet_turu', hizmetTuru);

  try {
    const res = await fetch('https://api.zeytinburnu.bel.tr:17443/v1/login/index', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    console.log('Login API cevabı:', data);

if (data.hata === 0 && data.veri?.kisi_id) {
  await AsyncStorage.setItem('kisi_id', String(data.veri.kisi_id));
  await AsyncStorage.setItem('kimlik_no', kimlikNo);
  await AsyncStorage.setItem('cep_tel', cepTel);
  await AsyncStorage.setItem('dogum_tarihi', dogumTarihiFormatted);
  if (data.veri?.adi) {
    await AsyncStorage.setItem('adi', data.veri.adi);
  }

  navigation.navigate('SmsDogrulama', {
    kisi_id: data.veri.kisi_id,
    redirectTo,
  });
} else {
  const mesajlar = data.hata_mesaj?.split('\n').filter(Boolean) || ['Giriş başarısız'];
  Alert.alert('Hata', mesajlar.join('\n• '), [{ text: 'Tamam' }]);
}

  } catch (e) {
    console.error('Login hata:', e);
    Alert.alert('Hata', 'Sunucuya bağlanılamadı');
  }
};




  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('DrawerScreens', { screen: 'Anasayfa' })}
        >
          <Icon name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Geri</Text>
      </View>

      <Text style={styles.title}>Giriş Yap</Text>

      <View style={{ paddingHorizontal: 20 }}>
        <TextInput
          style={styles.input}
          placeholder="TC Kimlik No"
          placeholderTextColor={"#2b2a2aff"}
          keyboardType="numeric"
          value={kimlikNo}
          onChangeText={setKimlikNo}
          maxLength={11}
        />

        <View style={styles.inputWithIcon}>
          <TextInput
            placeholder="Doğum Tarihi (YYYY/MM/DD)"
            placeholderTextColor={"#2b2a2aff"}
            value={dogumTarihi}
            editable={false}
            style={{ flex: 1, paddingHorizontal: 10 }}
          />
          <TouchableOpacity onPress={() => setShowDatePicker(true)}>
            <Icon name="calendar" size={24} color="#555" style={{ marginRight: 10 }} />
          </TouchableOpacity>
        </View>

{showDatePicker && (
  <DateTimePicker
    value={
      dogumTarihi
        ? new Date(dogumTarihi.replace(/(\d{4})\/(\d{2})\/(\d{2})/, '$1-$2-$3'))
        : new Date()
    }
    mode="date"
    display="spinner"
    onChange={(event, selectedDate) => {
      setShowDatePicker(false);
      if (selectedDate) {
        const yyyy = selectedDate.getFullYear();
        const mm = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const dd = String(selectedDate.getDate()).padStart(2, '0');
        setDogumTarihi(`${yyyy}/${mm}/${dd}`);
      }
    }}
    maximumDate={new Date()} // bugün
    minimumDate={new Date(new Date().setFullYear(new Date().getFullYear() - 120))} // 120 yıl önce
    style={{ width: '90%', alignSelf: 'center', marginVertical: 10 }}
  />
)}


        <TextInput
          style={styles.input}
          placeholder="Cep Telefonu (Başında 0 olmadan)"
          placeholderTextColor={"#2b2a2aff"}
          keyboardType="phone-pad"
          value={cepTel}
          onChangeText={setCepTel}
          maxLength={10}
        />

        {/* KVKK Switch ve Inline Metin */}
        <View style={styles.switchContainer}>
          <Switch value={kvkkAydinlatma} onValueChange={setKvkkAydinlatma} />
          <Text style={styles.switchLabel}>KVKK Aydınlatma Metni'ni onaylıyorum</Text>
        </View>
        {kvkkAydinlatma && kvkkData && (
          <View style={styles.kvkkInlineBox}>
            <ScrollView style={{ maxHeight: 150 }} nestedScrollEnabled={true} showsVerticalScrollIndicator={true}>
              <RenderHTML
                contentWidth={width * 0.85}
                source={{ html: kvkkData.detay }}
                tagsStyles={{
                  div: { color: '#333', fontSize: 14, lineHeight: 20 },
                }}
                onLinkPress={(evt, href) => Linking.openURL(href)}
              />
            </ScrollView>
          </View>
        )}

        <View style={styles.switchContainer}>
          <Switch value={kvkkRiza} onValueChange={setKvkkRiza} />
          <Text style={styles.switchLabel}>KVKK Rıza Metni'ni onaylıyorum</Text>
        </View>
        {kvkkRiza && kvkkData && (
          <View style={styles.kvkkInlineBox}>
            <ScrollView style={{ maxHeight: 150 }} nestedScrollEnabled={true} showsVerticalScrollIndicator={true}>
              <RenderHTML
                contentWidth={width * 0.85}
                source={{ html: kvkkData.detay_devami }}
                tagsStyles={{
                  div: { color: '#333', fontSize: 14, lineHeight: 20 },
                }}
                onLinkPress={(evt, href) => Linking.openURL(href)}
              />
            </ScrollView>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <Button title="Giriş Yap" onPress={handleLogin} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 80,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    marginTop: 20,
    fontSize: 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 8,
    marginBottom: 15,
    paddingHorizontal: 10,
    height: 45,
    fontSize: 16,
  },
  
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 8,
    marginBottom: 15,
    height: 45,
    backgroundColor: '#fff',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  switchLabel: {
    marginLeft: 10,
    fontSize: 14,
    flex: 1,
  },
  buttonContainer: {
    marginTop: 10,
    marginBottom: 50,
    alignSelf: 'center',
    width: '100%',
  },
  kvkkInlineBox: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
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
    marginLeft: 10,
  },
});
