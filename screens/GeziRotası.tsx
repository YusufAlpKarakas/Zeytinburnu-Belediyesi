import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Animated,
  FlatList,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

const API_URL = "https://api.kulturvadisi.com/api/locations";

const categoryNameMap = {
  historical: "Tarihi Yapılar",
  culturual: "Kültürel Merkezler & Müzeler",
  natural: "Doğal",
  religious: "Dini Yapılar",
  tombs: "Anıt Mezarlar & Türbeler",
  food: "Lezzet Durakları",
  shop: "Alışveriş Noktaları",
  tümü: "Tümü",
};

const AnimatedCategoryButton = ({ title, active, onPress }) => {
  const animation = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animation, {
      toValue: active ? 1 : 0,
      duration: 300,
      useNativeDriver: false, 
    }).start();
  }, [active]);

  const backgroundColor = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ["pink", "red"],
  });

  const textColor = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ["black", "white"],
  });

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <Animated.View style={[styles.category, { backgroundColor }]}>
        <Animated.Text style={[styles.categoryText, { color: textColor }]}>
          {title}
        </Animated.Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

const App = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("tümü");
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      const text = await response.text();
      console.log("Gelen Veri:", text);

      const json = JSON.parse(text);
      setData(json);
    } catch (e) {
      console.error("API Fetch Error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const categories = useMemo(() => {
    if (!data.length) return ["tümü"];
    const types = [...new Set(data.map((item) => item.location.type))];
    return ["tümü", ...types];
  }, [data]);

  const filteredData = useMemo(() => {
    const validItems = data.filter(
      (item) => item?.location?.imageSmall && item?.location?.slug
    );
    if (selectedCategory === "tümü") return validItems;
    return validItems.filter((item) => item.location.type === selectedCategory);
  }, [selectedCategory, data]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="red" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <View
        style={{
          height: Platform.OS === "android" ? 70 : 100,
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

          onPress={() => navigation.navigate('DrawerScreens', { screen: 'Anasayfa' })}

          style={styles.backButton}
        >
          <Text style={styles.backText}>
            <Icon name="arrow-left" size={20} color="black" />
          </Text>
        </TouchableOpacity>
        <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>
          {" "}
          Gezi Rotası
        </Text>
      </View>

      {/* Kategori Menüsü */}
      <FlatList
        data={categories}
        keyExtractor={(item) => item}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 10, }}
        style={styles.categoriesContainer}
        renderItem={({ item }) => (
          <AnimatedCategoryButton
            title={categoryNameMap[item] || item}
            active={selectedCategory === item}
            onPress={() => setSelectedCategory(item)}
          />
        )}
      />

      {/* İçerik Listesi */}
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchData();
            }}
          />
        }
      >
        {filteredData.map((item) => (
          <TouchableOpacity
            key={item.id}
            onPress={() =>
              navigation.navigate("GeziDetay", { slug: item.location.slug })
            }
            activeOpacity={0.8}
          >
            <View key={item.id} style={styles.card}>
              <Image
                source={{ uri: item.location.imageSmall }}
                style={styles.image}
                resizeMode="cover"
              />

              <View style={{ padding: 10 }}>
                <Text style={styles.title}>{item.location.name.tr}</Text>
                <Text style={styles.subtitle}>{item.location.summary.tr}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  categoriesContainer: {
    height: 70,
  },
  category: {
    borderRadius: 30,
    marginRight: 12,
    shadowColor: "#007bff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10

  },
  categoryText: {
    fontFamily: "Montserrat-Regular",
    fontWeight: "600",
    fontSize: 14,
    paddingVertical: 10,
    paddingHorizontal: 18,


  },

  card: {
    marginHorizontal: 10,
    marginBottom: 15,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#f9f9f9",
    elevation: 3,
  },
  image: {
    height: 180,
    width: "100%",
  },
  title: {
    fontFamily: "Montserrat-Bold",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "Montserrat-Regular",
    fontSize: 14,
    color: "#555",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  backButton: {
    marginRight: 20,
  },
  backText: {
    color: "black",
  },
});

export default App;
