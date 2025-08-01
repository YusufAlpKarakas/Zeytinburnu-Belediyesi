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
export default function SimpleScreen({ navigation }) {
    const Stack = createNativeStackNavigator();
    const [error, setError] = useState(false);
    const progress = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(0)).current;
    const [havaDurumu, setHavaDurumu] = useState([]);
    const [loading, setLoading] = useState(true);
    interface Haber {
        tesis_adi: string;
        tarih: string;
        resim?: string;
        [key: string]: any;
    }

    const [stories, setStories] = useState<any[]>([]);

    const [kiraathaneler, setKiraathaneler] = useState<Kiraathane[]>([]);

    const [modalVisible, setModalVisible] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [imageLoading, setImageLoading] = useState(false);

    const [fontsLoaded, setFontsLoaded] = useState(false);

    const loadFonts = async () => {
        await Font.loadAsync({
            'Montserrat-Regular': require('../assets/fonts/Montserrat-Regular.ttf'),
            'Montserrat-Bold': require('../assets/fonts/Montserrat-SemiBold.ttf'),
        });
        setFontsLoaded(true);
    };


    useEffect(() => {
        fetch('https://api.zeytinburnu.bel.tr:17443/v1/kutuphane/index')
            .then(res => res.json())
            .then(haberler => {
                setKiraathaneler(haberler.veri || []);
            })
            .catch(err => console.error('Haberler API hatası:', err));
    }, []);



    const openHaber = (index: number) => {
        navigation.navigate("Haberler", { haber: haberler[index] })

    };

    const openStory = (index: number) => {
        setActiveIndex(index);
        setModalVisible(true);
    };


    const openKır = (index: number) => {
        navigation.navigate("KıraathaneDetay", { kıraathane: kiraathaneler[index] })
    }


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
                            <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>Millet Kıraathaneleri</Text>
                        </View>
            <ScrollView style={styles.kiraathaneler}>



                {Array.isArray(kiraathaneler) ? (
                    kiraathaneler.map((item, index) => {
                        const mevcut = Number(item?.mevcut) || 0;
                        const kapasite = Number(item?.kapasite) || 0;
                        const dolulukOrani = kapasite > 0 ? (mevcut / kapasite) * 100 : 0;

                        return (
                            <TouchableOpacity
                                key={item?.id?.toString() || Math.random().toString()}
                                style={styles.kiraathanelerCard}
                                onPress={() => openKır(index)}
                            >
                                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "90%", marginBottom: 10 }}>
                                    <Image
                                        source={
                                            item?.resim
                                                ? { uri: item.resim }
                                                : require('../assets/placeholder.jpg')
                                        }
                                        style={styles.profilePic}
                                        resizeMode="cover"
                                    />
                                    <Text style={{ fontFamily: "Montserrat-Bold", paddingHorizontal: 10, fontSize: 16 }}>{item?.tesis_adi || 'İsim yok'}</Text>


                                </View>

                                {/* Progress Bar */}
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5, justifyContent: "space-between" }}>
                                    {/* Progress Bar */}
                                    <View
                                        style={{
                                            height: 6,
                                            backgroundColor: '#eee',
                                            borderRadius: 5,
                                            overflow: 'hidden',
                                            width: "80%",
                                            marginRight: 10,
                                        }}
                                    >
                                        <View
                                            style={{
                                                width: `${dolulukOrani}%`,
                                                backgroundColor:
                                                    dolulukOrani < 70
                                                        ? '#4caf50'
                                                        : dolulukOrani < 90
                                                            ? '#ff9800'
                                                            : '#f44336',
                                                height: '100%',
                                            }}
                                        />
                                    </View>

                                    {/* Mevcut / Kapasite Text */}
                                    <Text style={{ fontSize: 16, color: '#555', width: '25%', fontFamily: "Montserrat-Regular", }}>
                                        {item?.mevcut} / {item?.kapasite}
                                    </Text>
                                </View>




                            </TouchableOpacity>
                        );
                    })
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
        alignItems: 'center',
        justifyContent: "center",
        backgroundColor: "#fbfbfb"
    },
    haberCard: {
        width: width * 1,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        padding: 10,
        marginTop: 5,
        minHeight: 200, 
    },
    haberPicContainer: {
        width: "100%",
        height: 200,
        borderRadius: 10,
        overflow: "hidden",

    },
    haberPic: {
        width: '100%',
        height: 200,
        borderRadius: 10,
        resizeMode: 'cover',
        elevation: 5,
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
    kiraathaneler: {
        paddingHorizontal: 20,
        paddingRight: 50,
        paddingTop: 20
    },
    kiraathanelerCard: {
        backgroundColor: "#fbfbfb",
        marginBottom: 10,
        padding: 20,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,

    },
    profilePic: {
        width: 60,
        height: 60,
        borderRadius: 35,
        borderWidth: 1,
        borderColor: '#1C1C1C',
    },
});