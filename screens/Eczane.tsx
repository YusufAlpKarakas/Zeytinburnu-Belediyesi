import React, { useEffect, useState } from 'react';
import { decode } from 'html-entities';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    ScrollView,
    Platform,
    ActivityIndicator,
    Linking,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

export default function Eczane() {
    const navigation = useNavigation();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [eczaneler, setEczane] = useState<any[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedEczane, setSelectedEczane] = useState<any>(null);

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
                        <TouchableOpacity
                            key={item?.id?.toString() || Math.random().toString()}
                            onPress={() => {
                                setSelectedEczane(item);
                                setModalVisible(true);
                            }}
                        >
                            <View style={{ alignItems: "flex-start", width: width - 20, marginBottom: 10 }}>
                                <Text style={styles.eczaneTitle}>{item?.eczane || 'İsim yok'}</Text>

                                <View style={styles.row}>
                                    <Icon name="map-marker" size={16} color="black" />
                                    <Text style={styles.text}>{item?.adres || "Adres Bulunamadı"}</Text>
                                </View>

                                <View style={styles.row}>
                                    <Icon name="phone" size={16} color="black" />
                                    <Text style={styles.text}>{item?.telefon || "Telefon Bulunamadı"}</Text>
                                </View>

                                <View style={styles.separator} />
                            </View>
                        </TouchableOpacity>
                    ))
                ) : (
                    <Text>Yükleniyor...</Text>
                )}
            </ScrollView>

            {/* Modal */}
            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={{ fontFamily: "Montserrat-Bold", fontSize: 18, marginBottom: 10 }}>
                            {selectedEczane?.eczane}
                        </Text>

                        <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 14, marginBottom: 20 }}>
                            {selectedEczane?.adres}
                        </Text>

                        <TouchableOpacity
                            onPress={() => {
                                const query = encodeURIComponent(selectedEczane?.adres);
                                const url =
                                    Platform.OS === "ios"
                                        ? `http://maps.apple.com/?q=${query}`
                                        : `geo:0,0?q=${query}`;
                                Linking.openURL(url);
                            }}
                            style={styles.mapButton}
                        >
                            <Text style={styles.buttonText}>Yol Tarifi Al</Text>
                        </TouchableOpacity>
                        <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 14, marginBottom: 20 }}>
                            {selectedEczane?.telefon}
                        </Text>
                        <TouchableOpacity
                            onPress={() => {
                                const phone = selectedEczane?.telefon?.replace(/\s+/g, "");
                                if (phone) Linking.openURL(`tel:${phone}`);
                            }}
                            style={styles.callButton}
                        >
                            <Text style={styles.buttonText}>Ara</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => setModalVisible(false)} style={{ marginTop: 15 }}>
                            <Text style={{ textAlign: "center", fontFamily: "Montserrat-Regular", color: "#555" }}>
                                Kapat
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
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
    modalContainer: {
        flex: 1,
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
        alignItems: "center",
    },
    modalContent: {
        backgroundColor: "#fff",
        width: width * 0.9,
        borderRadius: 20,
        padding: 20,
        maxHeight: "80%",
    },
    mapButton: {
        backgroundColor: "#007AFF",
        padding: 12,
        borderRadius: 8,
        marginBottom: 10,
    },
    callButton: {
        backgroundColor: "#34C759",
        padding: 12,
        borderRadius: 8,
    },
    buttonText: {
        color: "white",
        textAlign: "center",
        fontFamily: "Montserrat-Regular"
    }
});
