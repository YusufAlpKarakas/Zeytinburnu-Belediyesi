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

export default function Marka() {
    const navigation = useNavigation();

    const [marka, setMarka] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const flatListRef = useRef(null);

    const fetchMarka = async () => {
        setLoading(true);
        setError(false);
        try {
            const response = await fetch('https://api.zeytinburnu.bel.tr:17443/v1/markalar/index');
            const json = await response.json();
            const yeniVeriler = Array.isArray(json.veri) ? json.veri : Array.isArray(json) ? json : [];
            const siraliVeriler = yeniVeriler.sort((a, b) => a.id - b.id); 
            setMarka(siraliVeriler);
        } catch (err) {
            console.error('API Hatası:', err);
            setError(true);
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        fetchMarka();
    }, []);

    const renderItem = ({ item }) => {
        const displayUrl = item.url?.replace(/^https?:\/\//, '') || '';

        const openMap = async (url) => {
            if (url) {
                const supported = await Linking.canOpenURL(url);
                if (supported) {
                    await Linking.openURL(url);
                } else {
                    alert("URL açılamıyor: " + url);
                }
            }
        };

        return (
            <TouchableOpacity style={styles.haberCard} onPress={() => navigation.navigate('MarkaDetay', { marka: item })}>
                <View style={{ flexDirection: 'row', alignItems: 'center', width: "90%" }}>

                  
                    <View style={{ alignItems: 'center', marginRight: 10 }}>
                        <SvgUri
                            width={30}
                            height={40}
                            uri={item.logo}
                        />
                    </View>


                  
                    <Text style={styles.haberBaslik}>{item.marka_adi}</Text>
                </View>

                {/* URL yazısı altta gösterilebilir (isteğe bağlı) */}
                {item.url && (
                    <Text style={[styles.haberTarih, {
                        textDecorationLine: 'underline',
                        marginTop: 8
                    }]}>
                        {displayUrl}
                    </Text>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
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
                <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>Markalarımız</Text>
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
                    data={marka}
                    renderItem={renderItem}
                    keyExtractor={(item, index) => item.marka_adi + index.toString()}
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
        height: Platform.OS === 'android' ? 90 : 100,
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
        borderRadius: 10,
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        padding: 10,
        marginBottom: 10,
        minHeight: 60,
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
});