import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ActivityIndicator,
    FlatList,
    Platform,
    Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const { width } = Dimensions.get('window');

export default function SimpleScreen({ navigation }) {
    const Stack = createNativeStackNavigator();
    const [haberler, setHaberler] = useState<any[]>([]);
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [showScrollTop, setShowScrollTop] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    const fetchHaberler = async () => {
        if (loading || !hasMore) return;

        setLoading(true);
        try {
            const response = await fetch(`https://api.zeytinburnu.bel.tr:17443/v1/mobil_anasayfa/haberler&sayfa=${page}`);
            const json = await response.json();
            const yeniVeriler = json.veri || [];

            setHaberler(prev => [...prev, ...yeniVeriler]);
            setPage(prev => prev + 1);
            if (yeniVeriler.length === 0) setHasMore(false);
        } catch (error) {
            console.error('Haberler API hatası:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHaberler();
    }, []);

    const openHaber = (index: number) => {
        navigation.navigate("Haberler", { haber: haberler[index] });
    };

    const renderItem = ({ item, index }: any) => (
        <TouchableOpacity onPress={() => openHaber(index)} style={{ marginBottom: 15 }}>
            <View style={styles.haberCard}>
                <Image
                    source={
                        !error && item.resim
                            ? { uri: item.resim }
                            : require('../assets/placeholder.jpg')
                    }
                    style={styles.haberPic}
                    onError={() => setError(true)}
                />
                <Text style={styles.haberBaslik}>{item.baslik}</Text>
                <Text style={styles.haberTarih}>{item.tarih}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Üst başlık */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backText}><Icon name="arrow-left" size={20} color="black" /></Text>
                </TouchableOpacity>
                <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>Haberler</Text>
            </View>

            {/* Liste */}
            <FlatList
                ref={flatListRef}
                data={haberler}
                renderItem={renderItem}
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={{ alignItems: 'center', paddingBottom: 50,paddingTop: 10 }}
                onEndReached={fetchHaberler}
                onEndReachedThreshold={0.5}
                scrollEventThrottle={16}
                onScroll={(event) => {
                    const offsetY = event.nativeEvent.contentOffset.y;
                    setShowScrollTop(offsetY > 300);
                }}
                ListFooterComponent={loading ? <ActivityIndicator size="large" color="gray" /> : null}
            />

            {/* Yukarı git butonu */}
            {showScrollTop && (
                <TouchableOpacity
                    onPress={() => flatListRef.current?.scrollToOffset({ animated: true, offset: 0 })}
                    style={styles.scrollTopButton}
                >
                    <Icon name="arrow-up" size={24} color="white" />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fbfbfb"
    },
    header: {
        height: Platform.OS === "android" ? 70 : 100,
        paddingTop: Platform.OS === 'android' ? 30 : 40,
        width: "100%",
        paddingHorizontal: 20,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fbfbfb",
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 6,
        zIndex: 1,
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
    haberCard: {
        width: width * 0.9,
        borderRadius: 10,
        backgroundColor: "#fff",
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        padding: 10,
        minHeight: 200,
    },
    haberPic: {
        width: '100%',
        height: 200,
        borderRadius: 10,
        resizeMode: 'cover',
        backgroundColor: "lightgrey"
    },
    haberBaslik: {
        color: 'black',
        fontFamily: 'Montserrat-Bold',
        fontSize: 18,
        marginTop: 10,
    },
    haberTarih: {
        color: 'rgba(0, 0, 0, 0.4)',
        fontFamily: 'Montserrat-Regular',
        fontSize: 16,
        marginTop: 5,
    },
    scrollTopButton: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        backgroundColor: '#333',
        padding: 12,
        borderRadius: 25,
        zIndex: 10,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
    },
});
