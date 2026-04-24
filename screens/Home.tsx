import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
    View, Text, SafeAreaView, StyleSheet, Image,
    Pressable, Alert, FlatList, ActivityIndicator,
    Modal, TouchableOpacity, ScrollView, Animated,
    Platform, Dimensions,
    Button, Switch, Linking, AppState,
    ImageBackground,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Font from 'expo-font';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { getStoredNotificationsCount } from '../services/NotificationService'; 

const Stack = createNativeStackNavigator();

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const { height: SCREEN_HEIGHT } = Dimensions.get('window')
const BUTTONS = [
  { id: '1', title: 'Belediye Başkanı', screen: 'BelediyeBaskani', icon: "account-tie-outline", bg: "rgb(66, 53, 187)" },
  { id: '2', title: 'ZKart QR', screen: 'Page', icon: "qrcode", bg: "rgb(212, 0, 0)" },
 // { id: '3', title: 'Yürü Kazan', screen: 'Page', icon: "walk", bg: "rgb(212, 0, 0)" },
  { id: '4', title: 'E-Belediye', screen: 'Page', icon: "alpha-e-circle", bg: "rgb(212, 0, 0)" },
  { id: '5', title: 'Nöbetçi Eczaneler', screen: 'Eczane', icon: "pill", bg: "rgb(212, 0, 0)" },
  { id: '6', title: 'Toplanma Alanları', screen: 'ToplanmaAlanlari', icon: "arrow-collapse-all", bg: "rgb(212, 0, 0)" },
  { id: '7', title: 'Şehir Rehberi', screen: 'SehirRehberi', icon: "sign-direction", bg: "rgb(212, 0, 0)" },
  { id: '8', title: 'Gezi Rotası', screen: 'GeziRotası', icon: "map-marker-path", bg: "rgb(212, 0, 0)" },
  { id: '9', title: 'Millet Kıraathaneleri', screen: 'tumKiraathaneler', icon: "library", bg: "rgb(212, 0, 0)" },
  { id: '10', title: 'Haberler', screen: 'tumHaberler', icon: "newspaper", bg: "rgb(255, 187, 0)" },
  { id: '11', title: 'Etkinlikler', screen: 'TumEtkinlikler', icon: "calendar-clock-outline", bg: "rgb(255, 187, 0)" },
  { id: '12', title: 'Duyurular', screen: 'Duyurular', icon: "bullhorn", bg: "rgb(255, 187, 0)" },
  { id: '13', title: 'Galeri', screen: 'galeri', icon: "image", bg: "rgb(255, 187, 0)" },
  { id: '14', title: 'Markalarımız', screen: 'Markalar', icon: "office-building", bg: "rgb(68, 146, 4)" },
  { id: '15', title: 'Kameralar', screen: 'Kameralar', icon: "video", bg: "rgb(68, 146, 4)" },
  { id: '16', title: 'Zeytinburnu Hakkında', screen: 'Hakkında', icon: "newspaper-variant", bg: "rgb(66, 53, 187)" },
];

const TOTAL_NOTIFICATION_KEY = '@total_notification_count';
const LAST_SEEN_KEY = '@last_seen_notification_count';

export default function HomeScreen({ navigation }) {
    const [userToken, setUserToken] = useState<string | null>(null);
    const isFocused = useIsFocused();
    const [showModal, setShowModal] = useState(false);
    const [notificationCount, setNotificationCount] = useState(0); 



    // Bildirim sayısını çeken fonksiyon
    const fetchNotificationCount = async () => {
        const count = await getStoredNotificationsCount();
        setNotificationCount(count);
    };

      const [totalCount, setTotalCount] = useState(0);
  const [lastSeenCount, setLastSeenCount] = useState(0);

  const appState = useRef(AppState.currentState);
  const abortController = useRef<AbortController | null>(null);

  /* =====================
     LOCAL’DEKİ TOPLAM
     BİLDİRİM SAYISI
     ===================== */
  const fetchTotalNotificationCount = async () => {
    try {
      // 🔥 SENİN MEVCUT FONKSİYONUN
      const total = await getStoredNotificationsCount();

      setTotalCount(total);

      await AsyncStorage.setItem(
        TOTAL_NOTIFICATION_KEY,
        String(total)
      );
    } catch (e) {
      console.log('Toplam bildirim sayısı alınamadı');
    }
  };

  /* =====================
     FOCUS OLUNCA
     ===================== */
useEffect(() => {
  const logOnMount = async () => {
    const total = await AsyncStorage.getItem(TOTAL_NOTIFICATION_KEY);
    const lastSeen = await AsyncStorage.getItem(LAST_SEEN_KEY);

    console.log('📦 [MOUNT] TOTAL_NOTIFICATION_KEY:', total);
    console.log('👀 [MOUNT] LAST_SEEN_KEY:', lastSeen);
    console.log(
      '🔔 [MOUNT] UNREAD:',
      Math.max(
        (Number(total) || 0) - (Number(lastSeen) || 0),
        0
      )
    );
  };

  logOnMount();
}, []);
useFocusEffect(
  useCallback(() => {
    const logOnFocus = async () => {
      const total = await AsyncStorage.getItem(TOTAL_NOTIFICATION_KEY);
      const lastSeen = await AsyncStorage.getItem(LAST_SEEN_KEY);

      console.log('🎯 [FOCUS] TOTAL_NOTIFICATION_KEY:', total);
      console.log('🎯 [FOCUS] LAST_SEEN_KEY:', lastSeen);
      console.log(
        '🔔 [FOCUS] UNREAD:',
        Math.max(
          (Number(total) || 0) - (Number(lastSeen) || 0),
          0
        )
      );
    };

    logOnFocus();
  }, [])
);



  /* =====================
     APP STATE
     ===================== */
  useFocusEffect(
    useCallback(() => {
      const handleAppStateChange = (nextAppState: string) => {
        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === 'active'
        ) {
          if (abortController.current) {
            abortController.current.abort();
          }

          abortController.current = new AbortController();

          fetchAllData(abortController.current.signal);
          fetchTotalNotificationCount();
        }

        appState.current = nextAppState;
      };

      if (appState.current === 'active') {
        if (abortController.current) {
          abortController.current.abort();
        }

        abortController.current = new AbortController();
        fetchAllData(abortController.current.signal);
        fetchTotalNotificationCount();
      }

      const subscription = AppState.addEventListener(
        'change',
        handleAppStateChange
      );

      return () => {
        if (abortController.current) {
          abortController.current.abort();
        }
        subscription.remove();
      };
    }, [fetchAllData])
  );

  /* =====================
     ICON’DA GÖSTERİLEN
     ===================== */
  const unreadNotificationCount = Math.max(
    totalCount - lastSeenCount,
    0
  );

  const loadLastSeenCount = async () => {
  const lastSeen =
    Number(await AsyncStorage.getItem(LAST_SEEN_KEY)) || 0;

  setLastSeenCount(lastSeen);
};
useEffect(() => {
  const initCounts = async () => {
    await fetchTotalNotificationCount();
    await loadLastSeenCount();
  };

  initCounts();
}, []);
useFocusEffect(
  useCallback(() => {
    loadLastSeenCount();
  }, [])
);
const markNotificationsAsRead = async () => {
  const total =
    Number(await AsyncStorage.getItem(TOTAL_NOTIFICATION_KEY)) || 0;

  await AsyncStorage.setItem(
    LAST_SEEN_KEY,
    String(total)
  );

  setLastSeenCount(total);
};

  

    

    
const popupShownRef = useRef(false); // 👈 sadece bir kez göstermek için

const fetchAllData = useCallback(async (signal) => {
  console.log('fetchAllData: Diğer veriler çekiliyor...');
  try {
    const [
      havaDurumuRes,
      storiesRes,
      haberlerRes,
      kiraathaneRes,
      etkinlikRes,
      popupRes,
    ] = await Promise.all([
      fetch('https://api.zeytinburnu.bel.tr:17443/v1/hava_durumu/index', { signal }).then(res => res.json()),
      fetch('https://api.zeytinburnu.bel.tr:17443/v1/mobil_anasayfa/guncel', { signal }).then(res => res.json()),
      fetch('https://api.zeytinburnu.bel.tr:17443/v1/mobil_anasayfa/haberler', { signal }).then(res => res.json()),
      fetch('https://api.zeytinburnu.bel.tr:17443/v1/kutuphane/index', { signal }).then(res => res.json()),
      fetch('https://api.zeytinburnu.bel.tr:17443/v1/mobil_anasayfa/etkinlikler', { signal }).then(res => res.json()),
      fetch("https://api.zeytinburnu.bel.tr:17443/v1/popup/index", { signal }).then(res => res.json()),
    ]);

    console.log('Fetch başarılı, veri setleniyor.');
    setHavaDurumu(havaDurumuRes.veri);
    setStories(storiesRes.veri || []);
    setHaberler(haberlerRes.veri || []);
    setKiraathaneler(kiraathaneRes.veri);
    setYaklasanEtkinlik(Array.isArray(etkinlikRes.veri) ? etkinlikRes.veri : []);

    // 👇 Popup sadece bir kez gösterilsin
    if (!popupShownRef.current && popupRes?.hata === 0 && popupRes?.veri?.length > 0) {
      setPopup(popupRes.veri[0]);
      setPopupVisible(true);
      popupShownRef.current = true; // ✅ artık tekrar gösterme
    }
  } catch (err) {
    console.log('Fetch catch error:', err);
    if (err.name !== 'AbortError') {
      setError(true);
    }
  } finally {
    console.log('Fetch finally, loading false yapılıyor.');
    setLoading(false);
  }
}, []);


    useEffect(() => {
        const checkFirstLaunch = async () => {
            try {
                const alreadyLaunched = await AsyncStorage.getItem('alreadyLaunched');
                if (alreadyLaunched === null) {
                    setShowModal(true);
                    await AsyncStorage.setItem('alreadyLaunched', 'true');
                }
            } catch (e) {
                console.error('Hata:', e);
            }
        };
        checkFirstLaunch();
    }, []);

    useEffect(() => {
        async function checkToken() {
            const token = await AsyncStorage.getItem('token');
            console.log('AsyncStorage token:', token);
            setUserToken(token);
        }
        checkToken();
    }, [isFocused]);

    const handlePress = async (item) => {
        console.log('Butona basıldı:', item.title);

        const userToken = await AsyncStorage.getItem('token');

        if (item.title === 'E-Belediye') {
            const url = 'https://webserver.zeytinburnu.bel.tr/web/index.php';

            Linking.openURL(url)
                .then(() => console.log('Link açıldı'))
                .catch(err => console.error('Link açılamadı:', err))
                .finally(() => {
                    console.log('Linking işleminden sonra navigation');
                    navigation.replace('DrawerScreens');
                });
        }
        else if (item.title === 'Yürü Kazan') {
            if (!userToken) {
                console.log('Kullanıcı giriş yapmamış, Login ekranına yönlendiriliyor.');
                navigation.navigate('Login', {
                    redirectTo: 'YuruKazan',
                    hizmet_turu: 'adimsayar',
                });
            } else {
                navigation.navigate('YuruKazan', {
                    hizmet_turu: 'adimsayar',
                });
            }
        }
        else if (item.title === 'ZKart QR') {
            if (!userToken) {
                console.log('Kullanıcı giriş yapmamış, Login ekranına yönlendiriliyor.');
                navigation.navigate('Login', {
                    redirectTo: 'Zqr',
                    hizmet_turu: 'sosyal_tesis',
                });
            } else {
                navigation.navigate('Zqr', {
                    hizmet_turu: 'sosyal_tesis',
                });
            }
        }
        else {
            navigation.navigate(item.screen);
        }
    };

    const [error, setError] = useState(false);
    const progress = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(0)).current;
    type HavaDurumuItem = {
        icon: string;
        degree: string | number;
        description: string;
        ilce: string;
    };
    const [havaDurumu, setHavaDurumu] = useState<HavaDurumuItem[]>([]);
    const [loading, setLoading] = useState(true);
    type Story = {
        baslik: string;
        tarih?: string;
        resim?: string;
        icon?: string;
    };
    const [stories, setStories] = useState<Story[]>([]);
    type Haber = {
        baslik: string;
        tarih: string;
        resim?: string;
        icon?: string;
    };

    type Kiraathane = {
        tesis_adi: string;
        adres: string;
        mevcut: string;
        kapasite: string;
        resim?: string;
        id: number;
    };

    type Etkinlik = {
        icon: React.JSX.Element;
        etkinlik_saati: React.ReactNode;
        detay: string;
        etkinlik_tarihi: React.ReactNode;
        baslik: React.ReactNode;
        resim: React.JSX.Element;
        id: React.Key | null | undefined;
        etkinlik_id: number;
        tarih: string;
        konum: string;
        kategori: string;
        kisa_aciklama: string;
    };

    const [yaklasanEtkinlik, setYaklasanEtkinlik] = useState<Etkinlik[]>([]);
    const [kiraathaneler, setKiraathaneler] = useState<Kiraathane[]>([]);
    const [searchTerm, setSearchTerm] = useState("");

    const [haberler, setHaberler] = useState<Haber[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [imageLoading, setImageLoading] = useState(false);

    const [fontsLoaded, setFontsLoaded] = useState(false);
    const [visibleButtons, setVisibleButtons] = useState(BUTTONS.map(b => ({ id: b.id, visible: true })));
    const [editModalVisible, setEditModalVisible] = useState(false);
    const visibleButtonIds = visibleButtons.filter(b => b.visible).map(b => b.id);
    const filteredButtons = BUTTONS.filter(b => visibleButtonIds.includes(b.id));
    const [popup, setPopup] = useState(null);
    const [popupVisible, setPopupVisible] = useState(false);
const UNREAD_COUNT_KEY = '@unread_notification_count';


    const saveVisibleButtons = async (buttons: { id: string; visible: boolean }[]) => {
        try {
            await AsyncStorage.setItem('@visible_buttons', JSON.stringify(buttons));
        } catch (e) {
            console.error('Kaydetme hatası:', e);
        }
    };


const toggleVisibility = (id: string) => {
  setVisibleButtons(prev =>
    prev.map(btn =>
      btn.id === id ? { ...btn, visible: !btn.visible } : btn
    )
  );
};

  useFocusEffect(
    useCallback(() => {
      const loadUnreadCount = async () => {
        try {
          const unread = await AsyncStorage.getItem(UNREAD_COUNT_KEY);
          setNotificationCount(unread ? parseInt(unread, 10) : 0);
        } catch {
          setNotificationCount(0);
        }
      };

      loadUnreadCount();
    }, [])
  );

    

    const loadVisibleButtons = async () => {
        try {
            const saved = await AsyncStorage.getItem('@visible_buttons');
            if (saved !== null) {
                setVisibleButtons(JSON.parse(saved));
            }
        } catch (e) {
            console.error('Yükleme hatası:', e);
        }
    };

    const loadFonts = async () => {
        await Font.loadAsync({
            'Montserrat-Regular': require('../assets/fonts/Montserrat-Regular.ttf'),
            'Montserrat-Bold': require('../assets/fonts/Montserrat-SemiBold.ttf'),
        });
        setFontsLoaded(true);
    };

    useEffect(() => {
        loadVisibleButtons();
    }, []);

    useEffect(() => {
        loadFonts();
    }, []);

    Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
    }).start();




    useEffect(() => {
        if (modalVisible && stories.length > 0) {
            progress.setValue(0);
            Animated.timing(progress, {
                toValue: 1,
                duration: 5000,
                useNativeDriver: false,
            }).start(({ finished }) => {
                if (finished) {
                    goToNext();
                }
            });
        }
        return () => {
            progress.stopAnimation();
            progress.setValue(0);
        };
    }, [modalVisible, activeIndex]);

    useEffect(() => {
        slideAnim.setValue(SCREEN_WIDTH);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [activeIndex]);

    const openStory = (index: number) => {
        setActiveIndex(index);
        setModalVisible(true);
    };

    const closeStory = () => {
        setModalVisible(false);
        setActiveIndex(0);
        progress.setValue(0);
    };

    const [fadeAnim] = useState(new Animated.Value(0)); 

    const [isOpen, setIsOpen] = useState(false);
    const slideAnim2 = useRef(new Animated.Value(SCREEN_WIDTH)).current;
 

    const goToNext = () => {
        if (activeIndex < stories.length - 1) {
            setActiveIndex(prev => prev + 1);
            progress.setValue(0);
        } else {
            closeStory();
        }
    };

    const goToPrev = () => {
        if (activeIndex > 0) {
            setActiveIndex(prev => prev - 1);
            progress.setValue(0);
        }
    };

    const onPressLeft = () => {
        goToPrev();
    };

    const onPressRight = () => {
        goToNext();
    };

    const openHaber = (index: number) => {
        navigation.navigate("Haberler", { haber: haberler[index] })

    };

    const openKır = (kıraathane: any) => {
        if (!kıraathane) {
            console.warn('openKır fonksiyonuna undefined geldi!');
            return;
        }
        console.log('Seçilen kıraathane:', kıraathane);
        navigation.navigate("KıraathaneDetay", { kıraathane });
    };
    const handleClick = () => {
        Alert.alert("Şuan Mevcut Değil!");
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.center}>
                <ActivityIndicator size="large" />
                <Text>Yükleniyor...</Text>
            </SafeAreaView>
        );
    }

const capitalizeWords = (str: string) => {
  return str
    .toLowerCase() // önce tümünü küçük yap
    .replace(/(^\p{L})|(\s\p{L})/gu, (char) => char.toUpperCase());
};


  // Sayfa her odaklandığında unread sayıyı oku



    return (
        <View style={styles.container}>
            <View style={{ height: Platform.OS === 'android' ? 25 : 0}} />
            <ScrollView
                bounces={true}
                overScrollMode="never"
                contentContainerStyle={{ paddingBottom: 0 }}
                showsVerticalScrollIndicator={false}
                scrollEnabled={!isOpen}
                style={{}}
            >
{popup && (
  <Modal
    visible={popupVisible}
    transparent={true}
    animationType="fade"
    onRequestClose={() => setPopupVisible(false)}
  >
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
      }}
    >
      {/* TÜM POPUP TIKLANABİLİR YAPILDI */}
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => {
          if (popup.baglanti) {
            Linking.openURL(popup.baglanti);
          }
        }}
        style={{
          width: "85%",
          backgroundColor: "#fff",
          borderRadius: 12,
          padding: 5,
          alignItems: "center",
          position: "relative",
        }}
      >
        <Image
          source={{ uri: popup.resim }}
          style={{
            width: "100%",
            height: 320,
            borderRadius: 12,
            resizeMode: "contain",
          }}
        />
      </TouchableOpacity>

      {/* X BUTONU (DIŞARIDA KALDI VE ÇALIŞIR) */}
      <TouchableOpacity
        onPress={() => setPopupVisible(false)}
        style={{
          position: "absolute",
          top: "30%",
          right: "10%",
          backgroundColor: "#333",
          width: 32,
          height: 32,
          borderRadius: 16,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff", fontSize: 18, fontWeight: "bold" }}>×</Text>
      </TouchableOpacity>
    </View>
  </Modal>
)}

                {/* Header */}
 <View style={styles.navigation}>
      <Image
        style={styles.navLogo}
        source={require('../assets/yatay-logo.png')}
      />

      <View style={styles.iconContainer}>
        {/* 🔔 NOTIFICATION */}
<Pressable
  onPress={async () => {
    await markNotificationsAsRead();
    navigation.navigate('Bildirimler');
  }}
>

          <View style={{ position: 'relative' }}>
            <Icon
              name={
                unreadNotificationCount > 0
                  ? 'bell'
                  : 'bell-outline'
              }
              size={30}
              color="black"
            />

{unreadNotificationCount > 0 && (
  <View style={styles.badge}>
    <Text style={styles.badgeText}>
      {unreadNotificationCount > 99
        ? '99+'
        : unreadNotificationCount}
    </Text>
  </View>
)}

          </View>
        </Pressable>

        {/* ☰ MENU */}
        <Pressable onPress={() => navigation.openDrawer()}>
          <Icon name="segment" size={30} color="black" />
        </Pressable>
      </View>
    </View>
                


          
                <ImageBackground
                    source={require('../assets/zeytinburnu-back.png')}
                    style={styles.imageBackground}
                    resizeMode="cover"
                >
                    <LinearGradient
                        colors={['#fbfbfbaa', '#F5F6F8aa', "rgb(243, 243, 243)"]} 
                        style={styles.gradientContainer}
                    >
                        {/* Hava durumu kartları */}
                        <View style={{ width: "100%", minHeight: 150 }}>
                            {havaDurumu.map((item, index) => (
                                <View key={index.toString()} style={styles.card}>
                                    <View style={styles.weatherRow}>
                                        <Image source={{ uri: item.icon }} style={styles.weatherIcon} />
                                        <Text style={styles.weatherDegree}>{parseInt(String(item.degree))}</Text>
                                        <View style={{ flexDirection: "row", paddingBottom: 20 }}>
                                            <Text style={{
                                                fontSize: 30,
                                                fontWeight: "300",
                                                marginLeft: 10,
                                                color: "#1C1C1C",
                                                fontFamily: 'Montserrat-Regular'
                                            }}>°</Text>
                                            <Text style={styles.weatherUnit}>C</Text>
                                        </View>
                                    </View>
                                    <Text style={styles.weatherDesc}>{capitalizeWords(item.description)}</Text>
                                    <Text style={styles.baslik}>{capitalizeWords(item.ilce)}, Istanbul</Text>
                                </View>
                            ))}
                        </View>

                        {/* Arama Butonu */}
                        <Pressable onPress={() => navigation.navigate("Arama")}>
                            <View style={styles.araButon}>
                                <Text style={styles.araText}>Uygulamada Ara</Text>
                                <Icon name="magnify" size={30} color="rgba(0, 0, 0, 0.5)" />
                            </View>
                        </Pressable>

                        {/* Hikayeler */}
                        <View style={{ height: 60, overflow: "visible", paddingHorizontal: 20, width: "100%" }}>
                            <FlatList
                                horizontal
                                data={stories}
                                keyExtractor={(item, index) => index.toString()}
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ overflow: "visible" }}
                                renderItem={({ item, index }) => (
                                    <TouchableOpacity onPress={() => openStory(index)} style={{ marginHorizontal: 3 }}>
                                        <Image
                                            source={
                                                !error && (item.resim || item.icon)
                                                    ? { uri: item.resim || item.icon }
                                                    : require('../assets/placeholder.jpg')
                                            }
                                            style={styles.profilePic}
                                            onError={() => setError(true)}
                                        />
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </LinearGradient>
                </ImageBackground>
                <View >
                    <View style={{ justifyContent: "space-between", flexDirection: "row", paddingHorizontal: 20, marginTop: 30, alignItems: "center", }}>
                        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", }}>
                            <Text style={{ flexShrink: 1, fontSize: 18, fontFamily: "Montserrat-Bold", marginRight: 1 }}>Sık Kullanılanlar</Text>
                        </View>
                        <Pressable onPress={() => setEditModalVisible(true)}>
                            <View style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", }}>
                                <Text style={{ flexShrink: 1, fontSize: 14, fontFamily: "Montserrat-Bold", textDecorationLine: "underline", color: "rgba(0, 0, 0, 0.4)", marginRight: 1, textAlign: "right" }}>Düzenle</Text>
                            </View>
                        </Pressable>
                    </View>
                    <View style={{ flex: 1, padding: 0, marginTop: 15 }}>
                        <FlatList
                            horizontal
                            contentContainerStyle={{ paddingHorizontal: 20 }}
                            data={filteredButtons}
                            keyExtractor={item => item.id}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.button}
                                    onPress={() => handlePress(item)}
                                >
                                    <View style={{ flex: 1, flexDirection: "row", alignItems: "center" }}>
                                        <View style={{ flexShrink: 1, backgroundColor: `${item.bg}`, borderRadius: 6, height: 40, width: 40, justifyContent: "center", alignItems: "center", marginRight: 10 }}>
                                            <Icon name={item.icon} size={30} color="white" />
                                        </View>
                                        <Text style={{ color: 'black', fontFamily: "Montserrat-Bold", fontSize: 16, paddingRight: 8 }}>{item.title}</Text>
                                    </View>
                                </TouchableOpacity>
                            )}
                            showsHorizontalScrollIndicator={false}
                        />



                        <Modal
                            visible={editModalVisible}
                            animationType="fade"
                            transparent={true}
                            onRequestClose={() => setEditModalVisible(false)}
                        >
                            <View style={{
                                flex: 1,
                                justifyContent: 'center',
                                alignItems: 'center',
                                backgroundColor: 'rgba(0,0,0,0.5)',

                            }}>
                                <View style={{
                                    backgroundColor: 'white',
                                    paddingHorizontal: 20,

                                    borderRadius: 10,
                                    width: "90%",
                                    height: "70%",
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.25,
                                    shadowRadius: 4,
                                    elevation: 5,

                                    position: 'relative'  
                                }}>
                                    <ScrollView
                                        showsVerticalScrollIndicator={false}
                                        style={{
                                            /* butonun yüksekliği kadar boşluk bırak */
                                        }}>
                                        {visibleButtons.map(btn => (

                                            <View key={btn.id} style={{
                                                flexDirection: 'row', marginVertical: 10, alignItems: "center", justifyContent: "space-between",


                                            }}>

                                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                                    <View style={{ backgroundColor: `${BUTTONS.find(b => b.id === btn.id)?.bg}`, borderRadius: 6, height: 40, width: 40, justifyContent: "center", alignItems: "center", marginRight: 10 }}>
                                                        {(() => {
                                                            const button = BUTTONS.find(b => b.id === btn.id);
                                                            return button ? (
                                                                <Icon name={button.icon} size={30} color="white" />
                                                            ) : null;
                                                        })()}
                                                    </View>
                                                    <Text style={{ color: 'black', fontFamily: "Montserrat-Bold", fontSize: 16, paddingRight: 8 }}>
                                                        {BUTTONS.find(b => b.id === btn.id)?.title ?? ''}
                                                    </Text>


                                                </View>

                                                <Switch

                                                    value={btn.visible}
                                                    onValueChange={() => toggleVisibility(btn.id)}
                                                />
                                            </View>
                                        ))}
                                    </ScrollView>

                                    <View style={{
                                        position: 'absolute', top: -50, right: 10, width: "auto",
                                        padding: 0, justifyContent: " center", alignItems: "center"

                                    }}>
                                        <Pressable
                                            onPress={() => setEditModalVisible(false)}>
                                            <Text style={{ color: "white", padding: 10, margin: 0, backgroundColor: "rgba(0, 0, 0, 0.5)", borderRadius: 10 }}>
                                                Kapat
                                            </Text>
                                        </Pressable>

                                    </View>
                                </View>
                            </View>
                        </Modal>
                    </View>
                </View>

                <View >
                    <View style={{ justifyContent: "space-between", flexDirection: "row", paddingHorizontal: 20, marginTop: 30, alignItems: "center", }}>
                        <View style={{ flexDirection: "row", alignItems: "center"}}>
                            <Text style={{ fontSize: 18, fontFamily: "Montserrat-Bold", marginRight: 1 }}>Güncel Haberler</Text>
                        </View>
                        <Pressable onPress={() => navigation.navigate("tumHaberler")}>
                            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end" }}>
                                <Text style={{ fontSize: 14, fontFamily: "Montserrat-Bold", textDecorationLine: "underline", color: "rgba(0, 0, 0, 0.4)", marginRight: 1, textAlign: "right" }}>Tümünü Gör</Text>
                            </View>
                        </Pressable>
                    </View>
                    <View style={{ marginVertical: 20, }}>
                        <FlatList
                            horizontal
                            data={haberler}
                            keyExtractor={(item, index) => index.toString()}
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingHorizontal: 20 }}
                            renderItem={({ item, index }) => (
                                <TouchableOpacity

                                    onPress={() => openHaber(index)} style={{ marginHorizontal: 3 }}>
                                    <View style={styles.haberCard}>
                                        <View style={styles.haberPicContainer}>
                                            <Image
                                                source={
                                                    !error && (item.resim || item.icon)
                                                        ? { uri: item.resim || item.icon }
                                                        : require('../assets/placeholder.jpg')
                                                }
                                                style={styles.haberPic}
                                                onError={() => setError(true)} 
                                            />
                                        </View>
                                        <Text style={{ color: "black", fontFamily: "Montserrat-Bold", fontSize: 18, marginTop: 15 }}>{item.baslik}</Text>
                                        <Text style={{ color: "rgba(0, 0, 0, 0.4)", fontFamily: "Montserrat-Regular", fontSize: 16, marginTop: 5 }}>{item.tarih}</Text>
                                    </View>
                                </TouchableOpacity>
                            )}
                        />
                    </View>



                    <ScrollView style={styles.kiraathaneler}>

                        <View style={{ justifyContent: "space-between", flexDirection: "row", marginVertical: 20, alignItems: "center", }}>
                            <Text style={{ fontSize: 18, fontFamily: "Montserrat-Bold", marginRight: 1 }}>Kıraathaneler</Text>
                            <Pressable onPress={() => navigation.navigate("tumKiraathaneler")}>
                                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end",}}>
                                    <Text style={{ fontSize: 14, fontFamily: "Montserrat-Bold", textDecorationLine: "underline", color: "rgba(0, 0, 0, 0.4)", marginRight: 1, textAlign: "right" }}>Tümünü Gör</Text>
                                </View>

                            </Pressable>
                        </View>

                        {Array.isArray(kiraathaneler) ? (
                            kiraathaneler.slice(0, 3).map((item, index) => {
                                if (!item) return null;
                                const mevcut = Number(item?.mevcut) || 0;
                                const kapasite = Number(item?.kapasite) || 0;
                                const dolulukOrani = kapasite > 0 ? (mevcut / kapasite) * 100 : 0;


                                return (
                                    <TouchableOpacity
                                        key={item?.id?.toString() || Math.random().toString()}
                                        style={styles.kiraathanelerCard}
                                        onPress={() => openKır(item)}
                                    >
                                        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "90%", marginBottom: 10 }}>
                                            <Image
                                                source={
                                                    item && item.resim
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

                    <View style={{ justifyContent: "space-between", flexDirection: "row", paddingHorizontal: 20, marginTop: 30, alignItems: "center", }}>
                        <Text style={{ fontSize: 18, fontFamily: "Montserrat-Bold", marginRight: 1 }}>Yaklaşan Etkinlikler</Text>
                        <Pressable onPress={() => navigation.navigate("TumEtkinlikler")}>
                            <Text style={{ fontSize: 14, fontFamily: "Montserrat-Bold", textDecorationLine: "underline", color: "rgba(0, 0, 0, 0.4)", marginRight: 1 }}>Tümünü Gör</Text>
                        </Pressable>
                    </View>
                    <View style={{ marginVertical: 10, marginBottom: 80, }}>
                        <FlatList
                            horizontal
                            data={yaklasanEtkinlik.slice(0, 5)} 
                            keyExtractor={(item, index) => index.toString()}
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingHorizontal: 20, }}
                            renderItem={({ item, index }) => (
                                <TouchableOpacity
                                    onPress={() => navigation.navigate("etkinliklerDetay", { etkinlik: item })}
                                    style={{ marginHorizontal: 3, }}
                                >
                                    <View style={styles.etkinlikCard}>
                                        <View style={styles.etkinlikPicContainer}>
                                            <Image
                                                source={
                                                    !error && (item.resim || item.icon)
                                                        ? { uri: item.resim || item.icon }
                                                        : require('../assets/placeholder.jpg')
                                                }
                                                style={styles.etkinlikPic}
                                                onError={() => setError(true)} 
                                            />
                                        </View>

                                        <Text style={{
                                            color: "black",
                                            fontFamily: "Montserrat-Bold",
                                            fontSize: 15,
                                            marginTop: 15
                                        }}>
                                            {item.baslik}
                                        </Text>
                                        <Text style={{
                                            color: "rgba(0, 0, 0, 0.4)",
                                            fontFamily: "Montserrat-Regular",
                                            fontSize: 14,
                                            marginTop: 5
                                        }}>
                                            {item.tarih}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            )}
                        />
                    </View>





                </View>
            </ScrollView>




            {/* Modal */}
            <Modal
                visible={modalVisible}
                animationType="slide"

                transparent={true}
                onRequestClose={closeStory}
            >
                <LinearGradient
                    colors={['#000816', '#1a2a4a', '#000816']}
                    style={styles.modalContainer}
                >
                    <View style={styles.progressBarsContainer}>
                        {stories.map((_, i) => {
                            return (
                                <View key={i} style={styles.progressBarSegment}>
                                    {i === activeIndex && (
                                        <Animated.View
                                            style={[
                                                styles.progressBarSegmentFill,
                                                {
                                                    width: progress.interpolate({
                                                        inputRange: [0, 1],
                                                        outputRange: ['0%', '100%'],
                                                        extrapolate: 'clamp',
                                                    }),
                                                },
                                            ]}
                                        />
                                    )}
                                    {i < activeIndex && <View style={styles.progressBarSegmentFillFull} />}
                                </View>
                            );
                        })}
                    </View>
                    <View style={{ flex: 1 }}>
                        {/* Hikaye Görüntüsü ve İçerik */}
                        <Animated.View
                            style={[
                                styles.modalContentStory,
                                {
                                    transform: [{ translateX: slideAnim }],
                                },
                            ]}
                        >
                            <TouchableOpacity style={styles.touchableLeft} onPress={onPressLeft} activeOpacity={1} />
                            <TouchableOpacity style={styles.touchableRight} onPress={onPressRight} activeOpacity={1} />

                            {stories[activeIndex] && (
                                <>
                                    {/* Header ve Image Container'ı ayırıyoruz */}
                                    <View style={styles.headerContainer}>
                                        <View style={styles.modalHeader}>
                                            <Text style={styles.modalTitle}>{stories[activeIndex].baslik}</Text>
                                            <TouchableOpacity onPress={closeStory}>
                                                <Text style={styles.modalClose}>✕</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    <View style={styles.modalImageContainer}>
                                        {imageLoading && (
                                            <ActivityIndicator
                                                size="large"
                                                color="#fff"
                                                style={{ position: 'absolute', alignSelf: 'center', top: '45%' }}
                                            />
                                        )}
                                        <Image
                                            source={{ uri: stories[activeIndex].resim || '../assets/placeholder.jpg' }}
                                            style={styles.modalImage}
                                            onLoadStart={() => setImageLoading(true)}
                                            onLoadEnd={() => setImageLoading(false)}
                                        />
                                    </View>

                                </>
                            )}
                        </Animated.View>
                    </View>
                </LinearGradient>
            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fbfbfb',
        minHeight: SCREEN_HEIGHT,
    },
    kaydirici: {
        paddingVertical: 10,
    },
    kart: {
        width: 250,
        marginHorizontal: 10,
        padding: 10,
        backgroundColor: '#fff',
        borderRadius: 10,
        elevation: 3,
    },
    resim: {
        width: '100%',
        height: 250,
        resizeMode: "contain",
        borderRadius: 8,
        marginBottom: 5,
    },
    baslik: {
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 4,
        color: "rgba(0, 0, 0, 0.4)",
        fontFamily: 'Montserrat-Regular',
    },
    tarih: {
        fontSize: 14,
        color: '#555',
        marginBottom: 4,
    },
    adres: {
        fontSize: 14,
        color: '#777',
        marginBottom: 4,
    },
    detay: {
        fontSize: 13,
        color: '#444',
        display: "none"
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100%',
    },
    navigation: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        
        paddingTop: 10,
        paddingBottom: 10,
        backgroundColor: '#fbfbfb',
        width: '100%',
        paddingHorizontal: SCREEN_WIDTH* 0.05
    },
    navLogo: {
        width: 180,
        height: 40,
        resizeMode: "contain"
    },
    iconContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {},
    gradientContainer: {
        width: "100%",
        paddingVertical: 25,
        alignItems: "center"
    },
    card: {
        marginBottom: 20,
        paddingHorizontal: 20,
    },
    weatherRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    weatherIcon: {
        width: 50,
        height: 50
    },
    weatherDegree: {
        fontSize: 60,
        fontWeight: "300",
        marginLeft: 10,
        color: "#1C1C1C",
        fontFamily: 'Montserrat-Regular'
    },
    weatherUnit: {
        fontSize: 30,
        fontWeight: "300",
        color: "#1C1C1C",
        fontFamily: 'Montserrat-Regular'
    },
    weatherDesc: {
        fontSize: 20,
        marginBottom: 5,
        color: "#1C1C1C",
        fontFamily: 'Montserrat-Bold',
        fontWeight: "bold"
    },
    araButon: {
        justifyContent: "space-between",
        alignItems: "center",
        flexDirection: "row",
        paddingHorizontal: 20,
        width: "90%",
        marginBottom: 20,
        height: 65,
        backgroundColor: "#fff",
        borderRadius: 10,
        elevation: 6,
        marginTop: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    araText: {
        color: "rgba(0, 0, 0, 0.7)",
        fontFamily: 'Montserrat-Regular',
        marginRight: 1

    },
    profilePic: {
        width: 60,
        height: 60,
        borderRadius: 35,
        borderWidth: 1,
        borderColor: '#1C1C1C',
        backgroundColor: "lightgrey"
    },
    modalContainer: {
        flex: 1,
        paddingTop: Platform.OS === 'android' ? 20 : 55,
        minHeight: "100%",
    },

    headerContainer: {
        height: 70,
        width: '100%',
        paddingHorizontal: 0,
        justifyContent: 'center',
        overflow: "visible",
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        height: 60,
        width: '100%',
        position: 'absolute',
        top: 20,
        left: 0,
        right: 0,
        zIndex: 10,
    },
    modalTitle: {
        fontSize: 16,
        color: 'white',
        fontWeight: 'bold',
        flex: 1,
        fontFamily: 'Montserrat-Regular'
    },
    modalClose: {
        color: 'white',
        fontSize: 25,
        paddingHorizontal: 5,
    },
    modalImageContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        width: '90%',
        height: "80%",
        borderRadius: 20,
        overflow: "visible",
        marginTop: 0,
        alignSelf: 'center',

    },
    modalImage: {
        width: '100%',
        height: '100%',
        resizeMode: "contain",
        borderRadius: 20,
    },
    progressBarsContainer: {
        flexDirection: 'row',
        position: 'absolute',
        top: Platform.OS === 'android' ? 10 : 40,
        left: 20,
        right: 20,
        height: 4,
        justifyContent: 'space-between',
    },
    progressBarSegment: {
        flex: 1,
        height: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        marginHorizontal: 2,
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressBarSegmentFill: {
        height: 4,
        backgroundColor: 'white',
        borderRadius: 2,
    },
    progressBarSegmentFillFull: {
        height: 4,
        backgroundColor: 'white',
        borderRadius: 2,
        width: '100%',
    },
    touchableLeft: {
        position: 'absolute',
        left: 0,
        top: 0,
        width: '40%',
        height: '100%',
        zIndex: 2,
    },
    touchableRight: {
        position: 'absolute',
        right: 0,
        top: 0,
        width: '40%',
        height: '100%',
        zIndex: 2,
    },
    button: {
        flexDirection: "row",
        backgroundColor: '#E5E5E7',
        paddingVertical: 10,
        paddingHorizontal: 10,
        borderRadius: 8,
        marginRight: 10,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 80,
        color: "white",
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        marginBottom: 20,
        marginTop: 10,
    },
    haberCard: {
        width: SCREEN_WIDTH * 0.7, // Adjust width to be a percentage of screen width
        height: 330,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        marginTop: 5,
        marginRight: 10,
    },
    haberPicContainer: {
        width: '100%', // Use 100% of parent width
        height: 200,
        overflow: "hidden",
        backgroundColor: "lightgrey",
        borderRadius:10,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    haberPic: {
        width: "100%",
        height: "100%",
        
        resizeMode: "cover"
    },
    menuContainer: {
        position: 'absolute',
        right: 0,
        width: 340,
        height: 850,
        backgroundColor: '#E5E5E7',
        paddingVertical: 8,
        zIndex: 999,
    },
    menuItem: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#bbb',
        fontSize: 16,
    },
    kiraathaneler: {
        paddingHorizontal: 20,
        width: "100%", // Added to prevent overflow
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
        minHeight: 100,
        width: "100%" // Set to 100% to prevent overflow
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        zIndex: 1,
    },
    backText: {
        marginHorizontal: 10,
        marginTop: 10,
        fontFamily: "Montserrat-Bold",
        fontSize: 20,
        color: "rgb(255, 64, 64)"
    },
    etkinlikCard: {
        width: SCREEN_WIDTH * 0.6, // Adjust width to be a percentage of screen width
        height: 370,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        marginTop: 5,
        marginRight: 10,
    },
    etkinlikPicContainer: {
        width: "100%", // Use 100% of parent width
        height: 270,
        overflow: "hidden",
        backgroundColor: "lightgrey",
        borderRadius:10,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    etkinlikPic: {
        width: "100%",
        height: "100%",
        resizeMode: "cover"
    },


    modalContainer2: {
        flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'grey', padding: 20, borderRadius: 10,
        alignItems: 'center',

    },
    modalContentStory: {
        backgroundColor: "transparant", padding: 20, borderRadius: 10,
        alignItems: 'center',

    },
    title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
    description: { fontSize: 16, marginBottom: 20 },
    badge: {
    position: 'absolute',
    top: -6,
    right: -8,
    backgroundColor: 'red',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },

});
