import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, Dimensions, TouchableOpacity, Platform, Linking } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

export default function KıraathaneDetay() {
  const route = useRoute<any>();
  const navigation = useNavigation();
  const { kıraathane } = route.params;
  const dolulukOrani = kıraathane.kapasite > 0 ? (kıraathane.mevcut / kıraathane.kapasite) * 100 : 0;

  

  return (
    <View style={styles.container}>
      {/* Üst header */}
      <View style={{
        height: Platform.OS === "android" ? 70 : 100,
        paddingTop: Platform.OS === 'android' ? 30 : 40,
        width: "100%",
        paddingHorizontal: 20,
        flexDirection: "row",
        shadowColor: '#000',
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
        <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>Kıraathane Detay</Text>
      </View>

      <ScrollView
        bounces={false}
        overScrollMode="never"
        contentContainerStyle={styles.scrollContent}
      >
        {/* Ana detaylar */}
        <Image
          source={kıraathane.resim ? { uri: kıraathane.resim } : require('../assets/placeholder.jpg')}
          style={styles.image}
        />
        <Text style={styles.title}>{kıraathane.tesis_adi}</Text>

        {/* Kapasite Barı */}
        <Text style={{ alignSelf: "flex-start", fontFamily: "Montserrat-Regular", color: "grey" }}>Kapasite</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5, marginHorizontal: 20, justifyContent: "space-between", }}>
          <View
            style={{
              height: 6,
              backgroundColor: '#eee',
              borderRadius: 5,
              overflow: 'hidden',
              width: "85%",
              marginRight: 10,
            }}
          >
            <View
              style={{
                width: `${dolulukOrani}%`,
                backgroundColor:
                  dolulukOrani < 70
                    ? '#4caf50'
                    : dolulukOrani < 90
                      ? '#ff9800'
                      : '#f44336',
                height: '100%',
              }}
            />
          </View>
          <Text style={{ fontSize: 16, color: '#555', width: '25%', fontFamily: "Montserrat-Regular", paddingLeft: 10 }}>
            {kıraathane?.mevcut} / {kıraathane?.kapasite}
          </Text>
        </View>

        {/* Diğer detaylar */}
        <View style={{ width: "100%", borderBottomWidth: 2, borderBottomColor: "#eee", marginVertical: 20 }} />

        <View style={{ flexDirection: "row", justifyContent: "space-between", width: "100%" }}>
          <View>
            <Text style={styles.icerikBaslik}>Kapasite</Text>
            <Text style={styles.icerikDetay}>{kıraathane.kapasite}</Text>
          </View>
          <View>
            <Text style={styles.icerikBaslik}>Doluluk Oranı</Text>
            <Text style={styles.icerikDetay}>%{Math.round(dolulukOrani)}</Text>
          </View>
          <View>
            <Text style={styles.icerikBaslik}>Bekleyen</Text>
            <Text style={styles.icerikDetay}>{kıraathane.bekleyen}</Text>
          </View>
        </View>

        

        {/* Konum */}
        {kıraathane.adres ? (

          
          <View style={{ width: "100%" }}>
            <View style={{ width: "100%", borderBottomWidth: 2, borderBottomColor: "#eee", marginVertical: 20 }} />
            <Text style={{ alignSelf: "flex-start", fontFamily: "Montserrat-Regular", color: "grey", marginBottom: 10 }}>Konum</Text>
            <View style={{ flexDirection: "row", marginBottom: 20 }}>
              <Icon name="map-marker" size={20} color="grey" style={{ marginRight: 10 }} />
              <Text style={styles.konum}>{kıraathane.adres}</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                const address = encodeURIComponent(kıraathane.adres);
                const url = Platform.select({
                  ios: `http://maps.apple.com/?q=${address}`,
                  android: `geo:0,0?q=${address}`,
                });
                Linking.openURL(url).catch(err => console.error('Harita açılamadı:', err));
              }}
            >
              <View style={{ flexDirection: "row" }}>
                <Icon name="directions-fork" size={20} color="rgb(0, 119, 255)" style={{ marginRight: 10 }} />
                <Text style={styles.tarif}>Yol Tarifi</Text>
              </View>
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={{ width: "100%", borderBottomWidth: 2, borderBottomColor: "#eee", marginVertical: 20 }} />

        {/* Çalışma Saatleri */}
        <View style={{ justifyContent: "flex-start", width: "100%" }}>
          <Text style={{ alignSelf: "flex-start", fontFamily: "Montserrat-Regular", color: "grey", marginBottom: 10 }}>Çalışma Saatleri</Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Icon name="clock" size={20} color="grey" style={{ marginRight: 10 }} />
            <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>
              {kıraathane["24_saat"] === 1 ? "24 Saat" : "09:00 - 24:00"}
            </Text>
          </View>
        </View>

        <View style={{ width: "100%", borderBottomWidth: 2, borderBottomColor: "#eee", marginVertical: 20 }} />

        {/* --- BURASI GRID ALANI --- */}
        <View style={styles.gridContainer}>



          <View style={styles.featuresGrid}>
            {kıraathane.wifi === 1 && (
              <View style={styles.tagContainer}>
                <Icon name="wifi" size={20} color="grey" style={{ marginRight: 10 }} />
                <Text style={styles.tag}>Ücretsiz WİFİ</Text>
              </View>
            )}
            {kıraathane.ikram === 1 && (
              <View style={styles.tagContainer}>
                <Icon name="bowl-mix" size={20} color="grey" style={{ marginRight: 10 }} />
                <Text style={styles.tag}>Ücretsiz Kahve, Çorba</Text>
              </View>
            )}
            {kıraathane.uyelik === 1 && (
              <View style={styles.tagContainer}>
                <Icon name="card-account-details" size={20} color="grey" style={{ marginRight: 10 }} />
                <Text style={styles.tag}>Kartlı Giriş</Text>
              </View>
            )}
          </View>



        </View>

        <View style={{ width: "100%", borderBottomWidth: 2, borderBottomColor: "#eee", marginVertical: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  backText: {
    fontFamily: "Montserrat-Bold",
    color: 'black',
    fontSize: 18,
    fontWeight: 'bold',
    padding: 5,
    alignItems: "center",
    flexDirection: "row",
  },
  image: {
    width: width,
    height: 230,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    resizeMode: 'cover',
    marginBottom: 25,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Montserrat-Bold',
    color: '#333',
    marginBottom: 15,
    textAlign: "left",
    width: "100%",
  },
  icerikBaslik: {
    fontFamily: "Montserrat-Regular",
    color: "grey",
    fontSize: 16,
  },
  icerikDetay: {
    fontFamily: "Montserrat-Regular",
    fontSize: 20,
  },
  konum: {
    fontFamily: "Montserrat-Regular",
    fontSize: 16,
  },
  tarif: {
    fontFamily: "Montserrat-Bold",
    fontSize: 16,
    color: "rgb(0, 119, 255)",
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',      
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',      
    backgroundColor: '#f4f4f4',
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
    alignItems: 'center',
  },
  cardImage: {
    width: '100%',
    height: 100,
    borderRadius: 8,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 6,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 10,
  },
  tagContainer: {
    flexDirection: 'row',
    width: '48%', 
    marginBottom: 10,
  },
  tag: {
    fontFamily: "Montserrat-Regular",
    fontSize: 18,
    color: 'black',
  },
});
