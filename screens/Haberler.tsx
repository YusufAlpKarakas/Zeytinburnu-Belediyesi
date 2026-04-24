import React, { useEffect, useState, useRef } from 'react'; // useRef eklendi
import { View, Text, StyleSheet, Image, ScrollView, Dimensions, SafeAreaView, TouchableOpacity, Platform, ActivityIndicator } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import RenderHTML from 'react-native-render-html';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

export default function Haberler() {
  const route = useRoute<any>();
  const navigation = useNavigation();

  const { haber, id } = route.params || {};

  const [currentHaber, setCurrentHaber] = useState(haber); 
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
    if (haber) {
      if (isMounted.current) {
        setCurrentHaber(haber);
        setLoading(false);
        setError(null);
      }
      return;
    }

    const fetchHaberDetayById = async () => {
      if (!id) {
        if (isMounted.current) {
          setLoading(false);
          setError("Haber ID'si bulunamadı.");
        }
        console.warn("Haberler: ID parametresi eksik.");
        return;
      }

      if (isMounted.current) {
        setLoading(true);
        setError(null);
      }

      let rawResponseText = '';
      try {
        const apiUrl = `https://api.zeytinburnu.bel.tr:17443/v1/mobil_anasayfa/haberler`;
        console.log("Haberler: API çağrısı yapılıyor:", apiUrl);
        const response = await fetch(apiUrl);
        
        rawResponseText = await response.text();

        if (!response.ok) {
          console.error(`Haberler: API HTTP Hatası: ${response.status} ${response.statusText} - Yanıt: ${rawResponseText}`);
          throw new Error(`API hatası: ${response.status} ${response.statusText}`);
        }
        
        const jsonResponse = JSON.parse(rawResponseText);
        
        if (isMounted.current) {
          if (jsonResponse && jsonResponse.hata === 0 && Array.isArray(jsonResponse.veri)) {
            console.log(`Haberler: Aranan ID: ${id}`);
            const foundHaber = jsonResponse.veri.find(item => String(item.id) === String(id));
            if (foundHaber) {
              setCurrentHaber(foundHaber);
              console.log("Haberler: Haber başarıyla bulundu:", foundHaber.baslik);
            } else {
              setError(`Belirtilen ID (${id}) ile haber bulunamadı.`);
              console.warn(`Haberler: ID ${id} ile haber bulunamadı. Mevcut haberler:`, jsonResponse.veri.map(d => d.id));
            }
          } else {
            setError(jsonResponse.hata_mesaj || "Haber listesi alınamadı veya format hatalı.");
            console.error("Haberler: API yanıt formatı beklenenden farklı veya hata mesajı var.");
          }
        }
      } catch (err) {
        if (isMounted.current) {
          console.error("Haberler: Veri çekilirken genel hata:", err);
          if (err instanceof SyntaxError) {
              setError(`API yanıtı okunamadı (JSON hatası). Yanıtın başlangıcı: ${rawResponseText.substring(0, 100)}...`);
          } else {
              setError("Haber detayı çekilirken bir sorun oluştu. Lütfen tekrar deneyin.");
          }
        }
      } finally {
        if (isMounted.current) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchHaberDetayById();
    }
  }, [haber, id]); 

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={styles.messageText}>Haber yükleniyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Hata: {error}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}><Icon name="arrow-left" size={20} color="black" /></Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!currentHaber) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Haber detayı bulunamadı.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}><Icon name="arrow-left" size={20} color="black" /></Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={{
        height: Platform.OS === "android" ? 90 : 100,
        paddingTop: Platform.OS === 'android' ? 30 : 30,
        width: "100%",
        paddingHorizontal: 20, flexDirection: "row", shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 6,
        zIndex: 1,
        backgroundColor: "#fbfbfb",
        alignItems: "center"

      }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}><Icon name="arrow-left" size={20} color="black" /></Text>
        </TouchableOpacity>
        <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>Haber Detay</Text>
      </View>
      <ScrollView
        overScrollMode="never"
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}>


        <Image
          source={currentHaber.resim ? { uri: currentHaber.resim } : require('../assets/placeholder.jpg')}
          style={styles.image}
        />
        <Text style={styles.title}>{currentHaber.baslik}</Text>
        <Text style={styles.date}>{currentHaber.tarih}</Text>
        <View style={{ width: "100%", borderBottomWidth: 2, borderBottomColor: "#eee", marginBottom: 15 }}></View>
        <RenderHTML
          contentWidth={width * 0.9}
          source={{ html: currentHaber.detay || "<p>Detay bulunamadı.</p>" }}
          baseStyle={styles.htmlText}
          tagsStyles={{
            p: { marginVertical: 0, lineHeight: 20, textAlign: "left" },
            strong: { fontWeight: 'bold' },
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: { 
    flex: 1,
  },
  scrollContent: {
    alignItems: "center",
    paddingHorizontal: 15,
    flexGrow: 1, 
    paddingBottom: 80, 
  },
  backButton: {
    marginRight: 10,
    padding: 5,
  },
  backText: {
    fontFamily: "Montserrat-Bold",
    color: 'black',
    fontSize: 18,
    fontWeight: 'bold',
    flexDirection: "row",
    alignItems: "center",
  },
  image: {
    width: width * 1,
    height: 200,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    resizeMode: 'cover',
    marginBottom: 15,
    backgroundColor: "lightgrey"
  },
  title: {
    fontSize: 22,
    fontFamily: 'Montserrat-Bold',
    color: '#333',
    marginBottom: 10,
    textAlign: "center",
  },
  date: {
    fontSize: 14,
    fontFamily: 'Montserrat-Regular',
    color: 'gray',
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    fontFamily: 'Montserrat-Regular',
    color: '#444',
    textAlign: 'left',
    lineHeight: 24,
  },
  htmlText: {
    fontSize: 16,
    fontFamily: 'Montserrat-Regular',
    color: '#444',
    lineHeight: 24,
    textAlign: 'justify',
    paddingHorizontal: 10
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 10,
  },
  messageText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
});
