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
  Modal,
  TouchableOpacity,
  Pressable,
  Linking,
  Dimensions,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import RenderHTML from 'react-native-render-html';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';


const { width } = Dimensions.get('window');

export default function Login() {
  const [kimlikNo, setKimlikNo] = useState('');
  const [dogumTarihi, setDogumTarihi] = useState('');
  const [cepTel, setCepTel] = useState('');
  const [kvkkAydinlatma, setKvkkAydinlatma] = useState(false);
  const [kvkkRiza, setKvkkRiza] = useState(false);
  const [kvkkData, setKvkkData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);

  const navigation = useNavigation();
  const route = useRoute();
  const redirectTo = route.params?.redirectTo || 'Home';
  const hizmetTuru = route.params?.hizmet_turu || 'adimsayar';

  // Kullanıcı zaten giriş yapmış mı kontrolü
  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          // Token varsa direkt ana sayfaya git
          navigation.replace('Home');
        } else {
          setLoading(false); // Token yoksa login ekranını göster
        }
      } catch (e) {
        console.error('Token kontrol hatası:', e);
        setLoading(false);
      }
    };
    checkToken();
  }, [navigation]);

  const htmlContent = kvkkData
    ? `<div>${kvkkData.detay}<br/>${kvkkData.detay_devami}</div>`
    : '';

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

    const formData = new FormData();
    formData.append('kimlik_no', kimlikNo);
    formData.append('dogum_tarihi', dogumTarihi);
    formData.append('cep_tel', cepTel);
    formData.append('kvkk_aydinlatma', kvkkAydinlatma ? '1' : '0');
    formData.append('kvkk_riza', kvkkRiza ? '1' : '0');
    formData.append('hizmet_turu', hizmetTuru);

    try {
      const res = await fetch('https://api.zeytinburnu.bel.tr:17443/v1/login/index', {
        method: 'POST',
        body: formData,
      });

      const text = await res.text();
      const data = JSON.parse(text);

      console.log('Login API cevabı:', data);

      if (data.hata === 0) {
        if (data.veri?.token) {
          await AsyncStorage.setItem('token', data.veri.token);
          navigation.replace(redirectTo);
        } else if (data.veri?.kisi_id) {
          navigation.navigate('SmsDogrulama', {
            kisi_id: data.veri.kisi_id,
            redirectTo,
          });
        } else {
          Alert.alert('Hata', 'Geçersiz yanıt: kisi_id veya token yok');
        }
      } else {
        Alert.alert('Hata', data.hata_mesaj || 'Giriş başarısız');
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('DrawerScreens', { screen: 'Anasayfa' })}
        >
          <Icon name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Geri</Text>
      </View>
      <Text style={styles.title}>Giriş Yap</Text>

      <TextInput
        style={styles.input}
        placeholder="TC Kimlik No"
        keyboardType="numeric"
        value={kimlikNo}
        onChangeText={setKimlikNo}
        maxLength={11}
      />
      <TextInput
        style={styles.input}
        placeholder="Doğum Tarihi (YYYYMMDD)"
        keyboardType="numeric"
        value={dogumTarihi}
        onChangeText={setDogumTarihi}
        maxLength={8}
      />
      <TextInput
        style={styles.input}
        placeholder="Cep Telefonu (Başında 0 olmadan)"
        keyboardType="phone-pad"
        value={cepTel}
        onChangeText={setCepTel}
        maxLength={10}
      />

      {kvkkData && (
        <TouchableOpacity
          style={styles.kvkkBox}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.kvkkTitle}>{kvkkData.baslik}</Text>
        </TouchableOpacity>
      )}

      <View style={styles.switchContainer}>
        <Switch value={kvkkAydinlatma} onValueChange={setKvkkAydinlatma} />
        <Text style={styles.switchLabel}>KVKK Aydınlatma Metni'ni onaylıyorum</Text>
      </View>
      <View style={styles.switchContainer}>
        <Switch value={kvkkRiza} onValueChange={setKvkkRiza} />
        <Text style={styles.switchLabel}>KVKK Rıza Metni'ni onaylıyorum</Text>
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Giriş Yap" onPress={handleLogin} />
      </View>

      {/* Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.kvkkTitle}>{kvkkData?.baslik}</Text>

            <ScrollView style={{ maxHeight: 600 }}>
              {kvkkData && (
                <RenderHTML
                  contentWidth={width * 0.85}
                  source={{ html: htmlContent }}
                  tagsStyles={{
                    div: { color: '#333', fontSize: 16, lineHeight: 22 },
                    a: { color: 'blue', textDecorationLine: 'underline' },
                  }}
                  onLinkPress={(evt, href) => {
                    Linking.openURL(href);
                  }}
                />
              )}
            </ScrollView>

            <Pressable
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={{ color: 'white', fontWeight: 'bold' }}>Kapat</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    marginTop: 50,
    paddingBottom: 80,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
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
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  switchLabel: {
    marginLeft: 10,
    fontSize: 14,
    flex: 1,
  },
  buttonContainer: {
    marginTop: 0,
    marginBottom: 50,
    alignSelf: 'center',
    width: '100%',
  },
  kvkkBox: {
    padding: 0,
    backgroundColor: '#f2f2f2',
    borderRadius: 8,
    marginVertical: 20,
  },
  kvkkTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  kvkkText: {
    fontSize: 14,
    marginBottom: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 25,
    borderRadius: 12,
    width: '85%',
  },
  closeButton: {
    marginTop: 15,
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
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
