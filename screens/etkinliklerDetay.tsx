import React, { useEffect, useState, useRef } from 'react'; 
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Platform,
  Linking,
  Alert,
  ActivityIndicator, 
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import * as Calendar from 'expo-calendar';
import RenderHTML from 'react-native-render-html';

const { width } = Dimensions.get('window');

function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>?/gm, '');
}


async function addEventToCalendar(title: string, startDate: Date, endDate: Date) {
  try {
    const { status: calendarStatus } = await Calendar.requestCalendarPermissionsAsync();

    let remindersStatus = 'granted';
    if (Platform.OS === 'ios') {
      const { status } = await Calendar.requestRemindersPermissionsAsync();
      remindersStatus = status;
    }

    if (calendarStatus !== 'granted' || remindersStatus !== 'granted') {
      Alert.alert('İzin Gerekli', 'Takvime etkinlik eklemek için izin vermelisiniz.');
      return;
    }

    const calendars = await Calendar.getCalendarsAsync();
    const defaultCalendar = calendars.find(cal => cal.allowsModifications);

    if (!defaultCalendar) {
      Alert.alert('Hata', 'Takvim bulunamadı.');
      return;
    }

    await Calendar.createEventAsync(defaultCalendar.id, {
      title,
      startDate,
      endDate,
      timeZone: 'Europe/Istanbul',
    });

    Alert.alert('Başarılı', 'Etkinlik takvime eklendi!');
  } catch (error) {
    console.error('Takvime ekleme hatası:', error);
    Alert.alert('Hata', 'Etkinlik takvime eklenemedi.');
  }
}

export default function EtkinlikDetay() {
  const route = useRoute<any>();
  const navigation = useNavigation();

  
  const { etkinlik, id } = route.params || {};

  const [currentEtkinlik, setCurrentEtkinlik] = useState(etkinlik); 
  const [loading, setLoading] = useState(false); 
  const [error, setError] = useState(null);

  
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []); 

  useEffect(() => {
    if (etkinlik) {
      if (isMounted.current) { 
        setCurrentEtkinlik(etkinlik);
        setLoading(false);
        setError(null);
      }
      return;
    }

    const fetchEtkinlikDetayById = async () => {
      if (!id) {
        if (isMounted.current) { 
          setLoading(false);
          setError("Etkinlik ID'si bulunamadı.");
        }
        console.warn("EtkinlikDetay: ID parametresi eksik.");
        return;
      }

      if (isMounted.current) {
        setLoading(true);
        setError(null);
      }

      let rawResponseText = '';
      try {
     
        const apiUrl = `https://api.zeytinburnu.bel.tr:17443/v1/mobil_anasayfa/etkinlikler`;
        console.log("EtkinlikDetay: API çağrısı yapılıyor:", apiUrl); // API çağrısı logu
        const response = await fetch(apiUrl);
        
        rawResponseText = await response.text();

        if (!response.ok) {
          console.error(`EtkinlikDetay: API HTTP Hatası: ${response.status} ${response.statusText} - Yanıt: ${rawResponseText}`);
          throw new Error(`API hatası: ${response.status} ${response.statusText}`);
        }
        
        const jsonResponse = JSON.parse(rawResponseText); 
        
        if (isMounted.current) {
          
          if (jsonResponse && jsonResponse.hata === 0 && Array.isArray(jsonResponse.veri)) { 
            console.log(`EtkinlikDetay: Aranan ID: ${id}`); // Aranan ID'yi logla
            
            const foundEtkinlik = jsonResponse.veri.find(item => String(item.id) === String(id));
            if (foundEtkinlik) {
              setCurrentEtkinlik(foundEtkinlik);
              console.log("EtkinlikDetay: Etkinlik başarıyla bulundu:", foundEtkinlik.baslik);
            } else {
              setError(`Belirtilen ID (${id}) ile etkinlik bulunamadı.`);
              console.warn(`EtkinlikDetay: ID ${id} ile etkinlik bulunamadı. Mevcut etkinlikler:`, jsonResponse.veri.map(d => d.id));
            }
          } else {
            setError(jsonResponse.hata_mesaj || "Etkinlik listesi alınamadı veya format hatalı.");
            console.error("EtkinlikDetay: API yanıt formatı beklenenden farklı veya hata mesajı var.");
          }
        }
      } catch (err) {
        if (isMounted.current) { 
          console.error("EtkinlikDetay: Veri çekilirken genel hata:", err);
          if (err instanceof SyntaxError) {
              setError(`API yanıtı okunamadı (JSON hatası). Yanıtın başlangıcı: ${rawResponseText.substring(0, 100)}...`);
          } else {
              setError("Etkinlik detayı çekilirken bir sorun oluştu. Lütfen tekrar deneyin.");
          }
        }
      } finally {
        if (isMounted.current) { 
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchEtkinlikDetayById();
    }
  }, [etkinlik, id]); 


  const parseDateTime = (dateStr: string, timeStr?: string) => {
    if (!dateStr) return null;

    try {
      const time = timeStr && timeStr.trim() !== '' ? timeStr : '12:00';


      const [gun, ayIsim, yil] = dateStr.split(' ');

      const ayMap: { [key: string]: string } = {
        Ocak: '01',
        Şubat: '02',
        Mart: '03',
        Nisan: '04',
        Mayıs: '05',
        Haziran: '06',
        Temmuz: '07',
        Ağustos: '08',
        Eylül: '09',
        Ekim: '10',
        Kasım: '11',
        Aralık: '12',
      };

      const ay = ayMap[ayIsim];
      if (!ay) return null;

      const isoString = `${yil}-${ay}-${gun.padStart(2, '0')}T${time}`;
      return new Date(isoString);
    } catch (err) {
      console.error('Tarih parse edilemedi:', err);
      return null;
    }
  };

  const startDateTime = currentEtkinlik?.etkinlik_tarihi ? parseDateTime(currentEtkinlik.etkinlik_tarihi, currentEtkinlik.etkinlik_saati) : null;
  let endDateTime = currentEtkinlik?.etkinlik_bitis_tarihi ? parseDateTime(currentEtkinlik.etkinlik_bitis_tarihi, currentEtkinlik.etkinlik_saati) : null;

  if (!endDateTime && startDateTime) {
    endDateTime = new Date(startDateTime.getTime() + 2 * 60 * 60 * 1000);
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={styles.messageText}>Etkinlik yükleniyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Hata: {error}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}><Icon name="arrow-left" size={20} color="black" /> Geri Dön</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!currentEtkinlik) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Etkinlik detayı bulunamadı.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}><Icon name="arrow-left" size={20} color="black" /> Geri Dön</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Başlık */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>
            <Icon name="arrow-left" size={20} color="black" />
          </Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Etkinlik Detay</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Kapak Görseli */}
        <Image
          source={currentEtkinlik.resim ? { uri: currentEtkinlik.resim } : require('../assets/placeholder.jpg')}
          style={styles.image}
        />

        <View style={{ width: width, paddingHorizontal: 20 }}>
          {/* Başlık */}
          <Text style={styles.title}>{currentEtkinlik.baslik}</Text>

          {/* Tarih */}
          {currentEtkinlik.etkinlik_tarihi && (
            <>
              <Text style={styles.label}>Tarih:</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                <Icon name="calendar" size={25} color="grey" />
                <Text style={styles.text}>
                  {currentEtkinlik.etkinlik_bitis_tarihi
                    ? `${currentEtkinlik.etkinlik_tarihi} - ${currentEtkinlik.etkinlik_bitis_tarihi}`
                    : currentEtkinlik.etkinlik_tarihi}
                </Text>
              </View>
            </>
          )}

          {/* Saat */}
          {currentEtkinlik.etkinlik_saati && currentEtkinlik.etkinlik_saati.trim() !== '' && (
            <>
              <Text style={styles.label}>Saat:</Text>
              <Text style={styles.text}>{currentEtkinlik.etkinlik_saati}</Text>
            </>
          )}

          {/* Konum */}
          {currentEtkinlik.konum_adi && currentEtkinlik.konum_adi.trim() !== '' && (
            <>
              <Text style={styles.label}>Konum:</Text>
              <Text style={styles.text}>{currentEtkinlik.konum_adi}</Text>
            </>
          )}

          {/* Adres */}
          {currentEtkinlik.adres && currentEtkinlik.adres.trim() !== '' && (
            <>
              <Text style={styles.label}>Adres:</Text>
              <Text style={styles.text}>{currentEtkinlik.adres}</Text>
            </>
          )}
        </View>

        {/* Detay */}
        {currentEtkinlik.detay && stripHtmlTags(currentEtkinlik.detay).trim() !== '' && (
          <View style={{ width: width, paddingHorizontal: 20 }}>
            <View style={styles.separator} />
            {/* RenderHTML kullanarak HTML içeriği gösteriyoruz */}
            <RenderHTML
              contentWidth={width * 0.9}
              source={{ html: currentEtkinlik.detay || "<p>Detay bulunamadı.</p>" }}
              baseStyle={styles.htmlText}
              tagsStyles={{
                p: { marginVertical: 0, lineHeight: 20 },
                strong: { fontWeight: 'bold' },
              }}
            />
          </View>
        )}

        {/* Takvime Ekle Butonu */}
        {startDateTime && endDateTime && (
          <View style={styles.urlContainer}>
            <TouchableOpacity
              onPress={() => addEventToCalendar(currentEtkinlik.baslik, startDateTime, endDateTime)}
              style={styles.urlButton}
            >
              <Text style={styles.urlText}>Takvime Ekle</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgb(238, 238, 238)',
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  messageText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
    marginHorizontal: 20,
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
  backButton: { marginRight: 10 },
  backText: {
    fontFamily: 'Montserrat-Bold',
    color: 'black',
    fontSize: 18,
    flexDirection: 'row',
  },
  headerTitle: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 18,
  },
  scrollContent: {
    alignItems: 'center',
  },
  image: {
    width: width,
    height: 300,
    resizeMode: 'cover',
    marginBottom: 15,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Montserrat-Bold',
    textAlign: 'left',
    marginBottom: 20,
  },
  label: {
    color: 'grey',
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    marginTop: 10,
  },
  text: {
    fontSize: 16,
    fontFamily: 'Montserrat-Regular',
    alignSelf: 'flex-start',
    marginBottom: 5,
  },
  separator: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    width: '100%',
    marginVertical: 15,
  },
  urlContainer: {
    width: width,
    height: 60,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
  },
  urlButton: {
    backgroundColor: '#337ab7',
    padding: 10,
    borderRadius: 5,
    width: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  urlText: {
    color: '#fff',
    fontFamily: 'Montserrat-Bold',
  },
  htmlText: {
    fontSize: 16,
    fontFamily: 'Montserrat-Regular',
    color: '#444',
    lineHeight: 24,
    textAlign: 'justify',
  },
});
