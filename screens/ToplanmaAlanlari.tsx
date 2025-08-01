import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Platform,
  Dimensions,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SvgUri } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function SimpleScreen() {
  const navigation = useNavigation();

  const [toplanma, setToplanma] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const flatListRef = useRef(null);

  const fetchToplanma = async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await fetch('https://api.zeytinburnu.bel.tr:17443/v1/toplanma_alanlari/index');
      const json = await response.json();
      const yeniVeriler = Array.isArray(json.veri) ? json.veri : Array.isArray(json) ? json : [];
      setToplanma(yeniVeriler);
    } catch (err) {
      console.error('API Hatası:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchToplanma();
  }, []);

  const openMap = (url) => {
    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        alert('Harita uygulaması açılamıyor.');
      }
    });
  };

  const openDirections = (url) => {
    try {

      const query = encodeURIComponent(url);

      const mapsURL = Platform.OS === "ios"
        ? `http://maps.apple.com/?q=${query}`
        : `geo:0,0?q=${query}`;

      Linking.openURL(mapsURL).catch(() => {
        alert("Yol tarifi başlatılamadı.");
      });
    } catch (error) {
      alert("Yol tarifi sırasında hata oluştu.");
      console.error("openDirections error:", error);
    }
  };


  const renderItem = ({ item }) => {
    const displayUrl = item.url.replace(/^https?:\/\/(www\.google.com\/maps\/place\/)?/, '');

    return (
      <View style={styles.haberCard}>
        <View style={{ flexDirection: 'row', alignItems: 'center', width: '90%' }}>
          <SvgUri
            width={20}
            height={20}
            uri={item.icon}
            style={{ marginRight: 10 }}
          />
          <Text style={styles.haberBaslik}>{item.title}</Text>
        </View>

        <TouchableOpacity onPress={() => openMap(item.url)}>
          <Text style={[styles.haberTarih, { textDecorationLine: 'underline', marginTop: 8 }]}>
            {displayUrl}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => openDirections(item.url)} style={styles.directionsButton}>
          <Text style={styles.directionsText}>Yol Tarifi</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={20} color="black" />
        </TouchableOpacity>
        <Text style={{ fontFamily: 'Montserrat-Regular', fontSize: 18, marginLeft: 10 }}>
          Toplanma Alanları
        </Text>
      </View>

      {loading && <ActivityIndicator size="large" color="gray" style={{ marginTop: 20 }} />}

      {error && (
        <Text style={{ color: 'red', textAlign: 'center', marginTop: 20 }}>
          Veri alınırken hata oluştu.
        </Text>
      )}

      {!loading && !error && (
        <FlatList
          ref={flatListRef}
          data={toplanma}
          renderItem={renderItem}
          keyExtractor={(item, index) => item.title + index.toString()}
          contentContainerStyle={{ alignItems: 'center', paddingBottom: 50, paddingTop: 10 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fbfbfb',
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
    padding: 5,
  },
  haberCard: {
    width: width * 0.9,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 8,
    borderWidth: 0.5,
    borderColor: '#ddd',
  },
  haberBaslik: {
    color: 'black',
    fontFamily: 'Montserrat-Bold',
    fontSize: 18,
  },
  haberTarih: {
    color: 'rgba(0, 0, 0, 0.4)',
    fontFamily: 'Montserrat-Regular',
    fontSize: 16,
  },
  directionsButton: {
    marginTop: 10,
    paddingVertical: 8,
    backgroundColor: '#198754',
    borderRadius: 6,
    alignItems: 'center',
  },
  directionsText: {
    color: 'white',
    fontFamily: 'Montserrat-SemiBold',
    fontSize: 16,
  },
});
