import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    ScrollView,
    Platform,
    ActivityIndicator,
    Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

export default function Eczane() {
    const navigation = useNavigation();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [eczaneler, setEczane] = useState<any[]>([]);

    useEffect(() => {
        fetch('https://api.zeytinburnu.bel.tr:17443/v1/eczane/index')
            .then(res => res.json())
            .then(eczaneler => {
                setEczane(eczaneler.veri || []);
                setLoading(false);
            })
            .catch(err => {
                console.error('Eczane API hatası:', err);
                setError('Veri alınamadı');
                setLoading(false);
            });
    }, []);

    if (loading) return <ActivityIndicator size="large" style={styles.loader} />;
    if (error) return <Text style={styles.error}>{error}</Text>;

    return (
        <View style={styles.container}>

            {/* Üst Header */}
            <View style={{
                height: Platform.OS === "android" ? 90 : 100,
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
                    <Text style={styles.backText}>
                        <Icon name="arrow-left" size={20} color="black" />
                    </Text>
                </TouchableOpacity>
                <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>Nöbetçi Eczaneler</Text>
            </View>

            {/* Scroll Content */}
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {Array.isArray(eczaneler) ? (
                    eczaneler.map((item) => (
                        <View
                            key={item?.id?.toString() || Math.random().toString()}
                            style={{ alignItems: "flex-start", width: width - 20, marginBottom: 10 }}
                        >
                            <Text style={styles.eczaneTitle}>{item?.eczane || 'İsim yok'}</Text>

                            <View style={styles.row}>
                                <Icon name="map-marker" size={16} color="black" />
                                <Text style={styles.text}>{item?.adres || "Adres Bulunamadı"}</Text>
                            </View>

                            <View style={styles.row}>
                                <Icon name="phone" size={16} color="black" />
                                <Text style={styles.text}>{item?.telefon || "Telefon Bulunamadı"}</Text>
                            </View>

                            {/* Yol tarifi & Ara butonları */}
                            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 40, justifyContent: "center", width: "100%", marginTop: 20, gap: 10 }}>
                                {/* Yol tarifi */}
                                <TouchableOpacity
                                    onPress={() => {
                                        const query = encodeURIComponent(item?.adres);
                                        const url =
                                            Platform.OS === "ios"
                                                ? `http://maps.apple.com/?q=${query}`
                                                : `geo:0,0?q=${query}`;
                                        Linking.openURL(url);
                                    }}
                                    style={{ flexDirection: "column", alignItems: "center", width: "45%", backgroundColor: "lightblue", borderRadius: 10, height: 100, justifyContent: "center" }}
                                >
                                    <Icon name="directions" size={40} color="#007AFF" />
                                    <Text>Yol tarifi</Text>
                                </TouchableOpacity>

                                {/* Ara */}
                                <TouchableOpacity
                                    onPress={() => {
                                        const phone = item?.telefon?.replace(/\s+/g, "");
                                        if (phone) Linking.openURL(`tel:${phone}`);
                                    }}
                                    style={{ flexDirection: "column", alignItems: "center", width: "45%", backgroundColor: "lightgreen", borderRadius: 10, height: 100, justifyContent: "center" }}
                                >
                                    <Icon name="phone" size={40} color="#5e9900ff" />
                                    <Text>Ara</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={styles.separator} />
                        </View>
                    ))
                ) : (
                    <Text>Yükleniyor...</Text>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "rgb(243, 242, 242)",
    },
    scrollContent: {
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    backButton: {
        marginRight: 10,
    },
    backText: {
        fontFamily: 'Montserrat-Regular',
    },
    eczaneTitle: {
        fontFamily: "Montserrat-Bold",
        paddingHorizontal: 10,
        fontSize: 16,
        paddingBottom: 10,
        paddingTop: 20,
    },
    row: {
        flexDirection: "row",
        paddingHorizontal: 10,
        alignItems: "center",
        paddingVertical: 5,
    },
    text: {
        fontFamily: "Montserrat-Regular",
        paddingHorizontal: 10,
        fontSize: 14,
    },
    separator: {
        width: '100%',
        borderBottomWidth: 2,
        borderBottomColor: "rgba(0, 0, 0, 0.06)",
        marginBottom: 10,
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    error: {
        color: 'red',
        fontSize: 16,
        textAlign: 'center',
        marginTop: 20,
    },
});
