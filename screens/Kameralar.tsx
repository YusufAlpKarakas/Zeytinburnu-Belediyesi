import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
  Pressable,
  ActivityIndicator,
  Platform,
} from "react-native";
import { WebView } from "react-native-webview";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useNavigation } from "@react-navigation/native";

const { width, height } = Dimensions.get("window");

const API_URL = "https://api.zeytinburnu.bel.tr:17443/v1/kameralar/index";

export default function KameraListesi() {
  const navigation = useNavigation();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(API_URL);
      const json = await res.json();

      if (json.hata === 0 && Array.isArray(json.veri)) {
        setData(json.veri);
      } else {
        setError(true);
      }
    } catch (e) {
      console.error("API hata:", e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  const openModal = (videoUrl) => {
    setSelectedVideoUrl(videoUrl);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedVideoUrl(null);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => openModal(item.video_url)}
    >
      <Text style={styles.title}>{item.baslik}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="red" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: "red" }}>Veri alınırken hata oluştu.</Text>
      </View>
    );
  }

  if (data.length === 0) {
    return (
      <View style={styles.centered}>
        <Text>Gösterilecek kamera yok.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Üst Header */}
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
          <Icon name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>
          Kameralar
        </Text>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 20 }}
      />

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={false} 
        onRequestClose={closeModal}
      >
        <View style={styles.modalContainer}>
          {/* Kapatma Butonu - Sağ üstte biraz aşağıda */}
          <Pressable style={styles.closeIconContainer} onPress={closeModal}>
            <Icon name="close" size={30} color="black" />
          </Pressable>

          {selectedVideoUrl ? (
            <WebView
              source={{ uri: selectedVideoUrl }}
              style={styles.webView}
              allowsFullscreenVideo
              javaScriptEnabled
              domStorageEnabled
              startInLoadingState
              mediaPlaybackRequiresUserAction={false}
              renderLoading={() => (
                <ActivityIndicator
                  size="large"
                  color="red"
                  style={styles.loadingIndicator}
                />
              )}
            />
          ) : (
            <View style={styles.centered}>
              <Text>Video bulunamadı.</Text>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  item: {
    backgroundColor: "#f0f0f0",
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  webView: {
    flex: 1,
    width: width,
  },
  loadingIndicator: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -18,
    marginTop: -18,
  },
  backButton: {
    paddingRight: 15,
    paddingLeft: 0,
    marginRight: 10,
  },
  closeIconContainer: {
    position: "absolute",
    top: Platform.OS === "android" ? 40 : 60,
    right: 20,
    zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 20,
    padding: 5,
  },
});
