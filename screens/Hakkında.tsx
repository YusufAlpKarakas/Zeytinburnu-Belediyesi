import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    ScrollView,
    Dimensions,
    ActivityIndicator,
    TouchableOpacity,
    Linking,
    Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import RenderHtml from 'react-native-render-html'; 
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

type Istatistik = {
    deger: string;
    etiket: string;
};

type TarihceData = {
    id: number;
    tarih: string;
    baslik: string;
    spot_metni: string;
    detay: string;
    resim: string;
    url: string;
    istatistikler: Istatistik[];
};

export default function TarihceDetay() {
    const navigation = useNavigation();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<TarihceData | null>(null);

    useEffect(() => {
        fetch('https://api.zeytinburnu.bel.tr:17443/v1/tarihce/index') 
            .then(res => res.json())
            .then(json => {
                if (json.hata === 0 && json.veri && json.veri.length > 0) {
                    setData(json.veri[0]);
                } else {
                    setError(json.hata_mesaj || 'Veri alınamadı');
                }
            })
            .catch(err => setError(err.message || 'Sunucu hatası'))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#555" />
            </View>
        );
    }

    if (error || !data) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorText}>Hata: {error || 'Bilinmeyen hata'}</Text>
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.container}>
            {/* Üst header */}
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
                <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>Zeytinburnu Hakkında</Text>
            </View>
            <Image source={{ uri: data.resim }} style={styles.image} />

            <Text style={styles.title}>{data.baslik}</Text>
            <Text style={styles.spotMetni}>{data.spot_metni}</Text>

            <View style={styles.divider} />


            {/* İstatistikler */}

            <View style={styles.statsContainer}>
                {data.istatistikler.map((item, index) => (
                    <View key={index} style={styles.statItem}>
                        <Text style={styles.statValue}>{item.deger.trim()}</Text>
                        <Text style={styles.statLabel}>{item.etiket}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.divider} />


            {/* HTML Detay */}
            <View style={{ paddingHorizontal: 20 }}>
                <RenderHtml
                    contentWidth={width - 40}
                    source={{ html: data.detay }}
                    tagsStyles={{
                        p: { fontSize: 16, lineHeight: 22, marginBottom: 12, fontFamily: 'Montserrat-Regular' },
                        h3: { fontSize: 20, fontWeight: 'bold', marginTop: 20, marginBottom: 10, fontFamily: 'Montserrat-Bold' },
                    }}
                />
            </View>

            <View style={styles.divider} />

            {/* Dış Link */}
            {data.url && (
                <TouchableOpacity
                    style={styles.linkButton}
                    onPress={() => Linking.openURL(data.url)}
                >
                    <Icon name="web" size={20} color="#fff" style={{ marginRight: 8 }} />
                    <Text style={styles.linkButtonText}>Detaylı Bilgi İçin Siteye Git</Text>
                </TouchableOpacity>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
      
        backgroundColor: '#fff',
        alignItems: 'center',
        width: '100%',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 18,
        color: 'red',
        textAlign: 'center',
    },
    image: {
        width: width - 40,
        height: 230,
        borderRadius: 10,
        resizeMode: 'cover',
        marginBottom: 20,
        marginTop: 20,
    },
    title: {
        width: '100%',
        textAlign: 'left',
        fontSize: 24,
        fontFamily: 'Montserrat-Bold',
        color: '#222',
        marginBottom: 8,
        paddingHorizontal: 20,
    },
    spotMetni: {
        fontSize: 16,
        fontFamily: 'Montserrat-Regular',
        color: '#555',
        marginBottom: 15,
        paddingHorizontal: 20,
    },
    divider: {
        height: 1,
        backgroundColor: '#eee',
        marginVertical: 20,
        paddingHorizontal: 20,
        width: '90%',
    },
    sectionTitle: {
        fontSize: 20,
        fontFamily: 'Montserrat-Bold',
        marginBottom: 10,
        color: '#333',
        paddingHorizontal: 20,
    },
    statsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    statItem: {
        width: '48%',
        backgroundColor: '#f0f0f0',
        paddingVertical: 15,
        paddingHorizontal: 10,
        borderRadius: 8,
        marginBottom: 15,
        alignItems: 'center',

    },
    statValue: {
        fontSize: 22,
        fontFamily: 'Montserrat-Bold',
        color: '#000',

    },
    statLabel: {
        fontSize: 14,
        fontFamily: 'Montserrat-Regular',
        color: '#666',
        marginTop: 6,
        textAlign: 'center',

    },
    linkButton: {
        flexDirection: 'row',
        backgroundColor: "rgb(212, 0, 0)",
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 30,
    },
    linkButtonText: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'Montserrat-Bold',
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
});
