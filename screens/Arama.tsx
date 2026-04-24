import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Modal,
  Image,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

export default function SearchScreen() {
  const navigation = useNavigation();

  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // 🔑 Input referansı
  const inputRef = useRef(null);

  useEffect(() => {
    // ekran açıldığında direkt focus olsun
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const fetchPage = async (pageToFetch = 1, append = false) => {
    if (!searchTerm.trim()) {
      // ❌ alert yok, sadece durdur
      return;
    }

    if (pageToFetch === 1) {
      setLoading(true);
      setError(null);
      setHasMore(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const url = `https://api.zeytinburnu.bel.tr:17443/v1/arama/index?kelime=${encodeURIComponent(
        searchTerm
      )}&sayfa=${pageToFetch}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error("Sunucu hatası");

      const data = await response.json();

      if (data.hata !== 0 || !Array.isArray(data.veri)) {
        if (pageToFetch === 1) {
          setResults([]);
          setError("Sonuç bulunamadı.");
        }
        setHasMore(false);
      } else {
        if (append) {
          setResults((prev) => [...prev, ...data.veri]);
        } else {
          setResults(data.veri);
        }

        if (data.veri.length < 5) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }

        setPage(pageToFetch);
      }
    } catch (e) {
      setError(e.message || "Bir hata oluştu.");
      if (pageToFetch === 1) setResults([]);
      setHasMore(false);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleSearch = () => {
    fetchPage(1, false);
  };

  const loadMore = () => {
    if (!loadingMore && hasMore && !loading) {
      fetchPage(page + 1, true);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => {
        setSelectedItem(item);
        setModalVisible(true);
      }}
      style={styles.resultItem}
    >
      <Text style={styles.title}>{item.baslik}</Text>
      <Text numberOfLines={3} style={styles.description}>
        {item.description.replace(/(&hellip;|&nbsp;|<[^>]+>)/g, "")}
      </Text>
      <Text style={styles.date}>{item.tarih}</Text>
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return <ActivityIndicator size="small" color="red" style={{ margin: 10 }} />;
  };

  return (
    <View style={{ flex: 1, alignItems: "center", backgroundColor: "#fbfbfb" }}>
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
          {" "}
          Arama
        </Text>
      </View>

      <View style={styles.searchBox}>
        <TextInput
          ref={inputRef} // 🔑 burada focus olacak
          style={styles.input}
          placeholder="Arama yapınız..."
          value={searchTerm}
          onChangeText={setSearchTerm}
          returnKeyType="search"
          onSubmitEditing={handleSearch}
          autoCorrect={false}
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.araButon} onPress={handleSearch}>
          <Icon name="magnify" size={20} color="#333" />
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator size="large" color="red" />}
      {error && <Text style={{ color: "red", marginTop: 10 }}>{error}</Text>}

      <FlatList
        data={results}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        style={{ marginTop: 10, width: "100%" }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          !loading && (
            <Text style={{ textAlign: "center", marginTop: 20 }}>
              Arama sonucu yok.
            </Text>
          )
        }
      />

      {/* Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalFull}>
            <ScrollView>
              {selectedItem?.resim ? (
                <View style={styles.imageContainer}>
                  <Image
                    source={{ uri: selectedItem.resim }}
                    style={styles.modalImage}
                    resizeMode="cover"
                  />
                </View>
              ) : null}

              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>{selectedItem?.baslik}</Text>
                <Text style={styles.modalDate}>{selectedItem?.tarih}</Text>
                <Text style={styles.modalDescription}>
                  {selectedItem?.detay?.replace(
                    /(&hellip;|&nbsp;|<[^>]+>)/g,
                    ""
                  )}
                </Text>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={{ color: "white", fontWeight: "bold" }}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 30,
    paddingHorizontal: 20,
    width: "100%",
  },
  input: {
    flex: 1,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    height: 40,
    marginRight: 8,
  },
  araText: {
    fontSize: 16,
    marginRight: 6,
  },
  resultItem: {
    padding: 12,
    borderBottomColor: "#ccc",
    borderBottomWidth: 1,
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
  },
  description: {
    marginTop: 4,
    color: "#555",
  },
  date: {
    marginTop: 4,
    fontSize: 12,
    color: "#999",
  },
  backButton: {
    padding: 5,
    marginRight: 15,
  },
  araButon: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e0e0e0",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 5,
  },
  backText: {},

  // Modal stilleri
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalFull: {
    backgroundColor: "#fff",
    width: "95%",
    height: "90%",
    borderRadius: 12,
    overflow: "hidden",
  },

  imageContainer: {
    width: "100%",
    height: 200,
    backgroundColor: "#eee",
  },

  modalImage: {
    width: "100%",
    height: "100%",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    resizeMode: "contain",
  },

  modalContent: {
    padding: 16,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 6,
  },

  modalDate: {
    fontSize: 13,
    color: "#999",
    marginBottom: 10,
  },

  modalDescription: {
    fontSize: 15,
    color: "#444",
    lineHeight: 22,
  },

  modalCloseButton: {
    backgroundColor: "red",
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
  },
});
