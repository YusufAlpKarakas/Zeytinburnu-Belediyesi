import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  Platform,
  TouchableOpacity,
  FlatList,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

const { width } = Dimensions.get("window");

// Galeri için bağımsız Image component
const GalleryImage = ({ url }) => {
  const [error, setError] = useState(false);
  const imageUrl = url.startsWith("http")
    ? url
    : `https://api.kulturvadisi.com/uploads/${url}`;

  return (
    <Image
      source={error ? require("../assets/placeholder.jpg") : { uri: imageUrl }}
      onError={() => setError(true)}
      style={styles.galleryImage}
      resizeMode="cover"
    />
  );
};

const GeziDetay = ({ route, navigation }) => {
  const { slug } = route.params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_DETAIL_URL = `https://api.kulturvadisi.com/api/location/${slug}`;

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const response = await fetch(API_DETAIL_URL);
        const json = await response.json();

        if (json.success) {
          setData(json.data);
        } else {
          alert("Veri bulunamadı");
        }
      } catch (error) {
        console.error("Detay API Hatası:", error);
        alert("Veri çekme hatası oldu.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [slug]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Detay verisi bulunamadı.</Text>
      </View>
    );
  }

  const mainImageUrl = data.imageSmall
    ? data.imageSmall.startsWith("http")
      ? data.imageSmall
      : `https://api.kulturvadisi.com/${data.imageSmall}`
    : null;

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View
        style={{
          height: Platform.OS === "android" ? 90 : 100,
          paddingTop: Platform.OS === "android" ? 30 : 40,
          width: "100%",
          paddingHorizontal: 20,
          flexDirection: "row",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 4,
          elevation: 6,
          zIndex: 1,
          backgroundColor: "#fbfbfb",
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>
            <Icon name="arrow-left" size={20} color="black" />
          </Text>
        </TouchableOpacity>
        <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>
          Gezi Rotası Detay
        </Text>
      </View>

      {/* Ana Görsel */}
      <Image
        source={
          mainImageUrl
            ? { uri: mainImageUrl }
            : require("../assets/placeholder.jpg")
        }
        style={styles.mainImage}
        resizeMode="cover"
      />

      <View style={{ paddingHorizontal: 20 }}>
        <Text style={styles.title}>{data.name.tr}</Text>
        <Text style={styles.summary}>
          {data.summary.tr?.trim() ? data.summary.tr : "Özet bilgi mevcut değil."}
        </Text>

        {data.aboutBlock?.content?.tr?.trim() && (
          <>
            <Text style={styles.sectionTitle}>Hakkında</Text>
            <Text style={styles.aboutText}>{data.aboutBlock.content.tr}</Text>
          </>
        )}

        {/* Galeri */}
        {data.mediaBlocks && data.mediaBlocks.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Galeri</Text>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={data.mediaBlocks.filter((block) => block.type === "image")}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => <GalleryImage url={item.url} />}
              initialNumToRender={3} // İlk başta 3 resim
              maxToRenderPerBatch={3} // Batch başına 3 resim
              windowSize={5}           // Bellekte tutulacak resim sayısı
            />
          </>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  backButton: { marginRight: 20 },
  backText: { color: "black" },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    fontFamily: "Montserrat-Bold",
  },
  mainImage: {
    width: "100%",
    height: 200,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    marginBottom: 10,
  },
  summary: { fontSize: 16, marginBottom: 15, color: "#333", fontFamily: "Montserrat-Regular" },
  sectionTitle: { fontSize: 18, fontWeight: "600", marginBottom: 8, marginTop: 15, fontFamily: "Montserrat-Bold" },
  aboutText: { fontSize: 15, color: "#444", lineHeight: 22, fontFamily: "Montserrat-Regular" },
  galleryImage: { width: width * 0.6, height: 150, borderRadius: 10, marginRight: 12 },
});

export default GeziDetay;
