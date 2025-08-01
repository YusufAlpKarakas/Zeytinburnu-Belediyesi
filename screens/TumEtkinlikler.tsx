import React, { useEffect, useState, useRef } from 'react';
import {
    View, Text, SafeAreaView, StyleSheet, Image,
    Pressable, Alert, FlatList, ActivityIndicator,
    Modal, TouchableOpacity, ScrollView, Animated,
    Platform, Dimensions,
    Button, Switch
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Font from 'expo-font';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');
const { height } = Dimensions.get('window');

const AY_ISIMLERI: string[] = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

function parseTarihAyGrubu(tarih: string): string {
    const [gun, ay, yil] = tarih.split(".");
    const ayInt = parseInt(ay, 10);
    return `${AY_ISIMLERI[ayInt - 1]} ${yil}`;
}

function etkinlikleriGrupla(etkinlikler: Etkinlik[]) {
    const gruplar: { [key: string]: Etkinlik[] } = {};

    etkinlikler.forEach((etkinlik) => {
        const grupAnahtari = parseTarihAyGrubu(etkinlik.tarih);
        if (!gruplar[grupAnahtari]) gruplar[grupAnahtari] = [];
        gruplar[grupAnahtari].push(etkinlik);
    });

    const siraliGruplar = Object.entries(gruplar).sort((a, b) => {
        const [aAy, aYil] = a[0].split(" ");
        const [bAy, bYil] = b[0].split(" ");
        const aIndex = AY_ISIMLERI.indexOf(aAy);
        const bIndex = AY_ISIMLERI.indexOf(bAy);
        return parseInt(aYil) === parseInt(bYil)
            ? aIndex - bIndex
            : parseInt(aYil) - parseInt(bYil);
    });

    return siraliGruplar;
}

interface Haber {
    baslik: string;
    tarih: string;
    resim?: string;
    [key: string]: any;
}

interface Etkinlik {
    baslik: string;
    tarih: string;
    resim?: string;
    [key: string]: any;
}

export default function SimpleScreen({ navigation }) {
    const Stack = createNativeStackNavigator();
    const [error, setError] = useState(false);
    const progress = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(0)).current;
    const [loading, setLoading] = useState(true);
    const [stories, setStories] = useState<any[]>([]);
    const [etkinlikler, setEtkinlikler] = useState<Etkinlik[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [imageLoading, setImageLoading] = useState(false);
    const [fontsLoaded, setFontsLoaded] = useState(false);

    useEffect(() => {
        fetch('https://api.zeytinburnu.bel.tr:17443/v1/mobil_anasayfa/etkinlikler')
            .then(res => res.json())
            .then(etkinlikler => {
                setEtkinlikler(etkinlikler.veri || []);
            })
            .catch(err => console.error('Haberler API hatası:', err));
    }, []);

    const openHaber = (index: number) => {
        navigation.navigate("Haberler", { haber: etkinlikler[index] });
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
                <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>Etkinlikler</Text>
            </View>

            <ScrollView
                bounces={false}
                overScrollMode="never"
                contentContainerStyle={{ alignItems: 'center', paddingVertical: 10 }}
                showsVerticalScrollIndicator={false}
            >
                <View style={{ width: '100%', alignItems: 'center' }}>
                    {etkinlikleriGrupla(etkinlikler).map(([ayGrubu, grupEtkinlikleri], idx) => (
                        <View key={idx} style={{ width: '100%', marginBottom: 20 }}>

                            <Text
                                style={{
                                    fontSize: 18,
                                    fontFamily: 'Montserrat-Bold',
                                    marginBottom: 10,
                                    color: 'black',
                                    marginLeft:20
                                }}
                            >
                                {ayGrubu}
                            </Text>

                            {grupEtkinlikleri.map((item, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => navigation.navigate("etkinliklerDetay", { etkinlik: item })}
                                    style={{ alignItems: 'center' , paddingHorizontal:20}}
                                >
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
                                        <View style={{ flexDirection: "column", width:200 }}>
                                            <Text style={{
                                                color: 'black',
                                                fontFamily: 'Montserrat-Bold',
                                                fontSize: 16,
                                              
                                            }}>
                                                {item.baslik}
                                            </Text>
                                            <Text style={{
                                                color: 'rgba(0, 0, 0, 0.4)',
                                                fontFamily: 'Montserrat-Regular',
                                                fontSize: 14,

                                            }}>
                                                {item.etkinlik_tarihi}
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    ))}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: "center",
        backgroundColor: "#fbfbfb"
    },
    haberCard: {
        width: width * 0.9,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        padding: 10,
        marginTop: 5,
        backgroundColor: "#fff",
        flexDirection: "row",
        alignItems:"center"
    },
    haberPicContainer: {
        width: "50%",
        height: 200,
        borderRadius: 10,
        overflow: "hidden",
    },
    haberPic: {
        width: 100,
        height: 100,
        borderRadius: 10,
        resizeMode: 'cover',
        elevation: 5,
        backgroundColor: "lightgrey",
        marginRight:20
    },
    backText: {
        fontFamily: "Montserrat-Bold",
        color: 'black',
        fontSize: 18,
        fontWeight: 'bold',
        padding: 5,
        alignItems: "center",
        flexDirection: "row",
    }
});
