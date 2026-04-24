import React, { useEffect, useState, useRef } from 'react';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Linking, Alert, Platform, View, Text, FlatList, StyleSheet,ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePushNotification } from './services/NotificationService';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
// Sayfalar
import Home from './screens/Home';
import Page from './screens/deneme';
import Haberler from './screens/Haberler';
import tumHaberler from './screens/tumHaberler';
import tumKiraathaneler from './screens/tumKiraathaneler';
import KıraathaneDetay from './screens/KıraathaneDetay';
import EtkinlikDetay from './screens/etkinliklerDetay';
import TumEtkinlikler from './screens/TumEtkinlikler';
import CustomDrawerContent from './screens/DrawerContentScrollView ';
import BelediyeBaskani from './screens/BelediyeBaskani';
import Eczane from './screens/Eczane';
import Duyurular from './screens/Duyurular';
import DuyuruDetay from './screens/DuyuruDetay';
import SehirRehberi from "./screens/SehirRehberi";
import galeri from "./screens/galeri";
import ToplanmaAlanlari from "./screens/ToplanmaAlanlari";
import YuruKazan from './screens/YuruKazan';
import Zqr from './screens/Zqr';
import Login from "./screens/Login";
import SmsDogrulama from './screens/SmsDogrulama';
import GeziRotası from './screens/GeziRotası';
import GeziDetay from "./screens/GeziDetay";
import Markalar from './screens/Markalar';
import MarkaDetay from './screens/MarkaDetay';
import Kameralar from './screens/Kameralar';
import Hakkında from './screens/Hakkında';
import Arama from './screens/Arama';
import Bildirimler from './screens/Bildirimler';
import { useNotification } from './src/notifications/useNotification';


function EBelediyeScreen({ navigation }) {
  React.useEffect(() => {
    let isMounted = true;
    const url = 'https://webserver.zeytinburnu.bel.tr/web/index.php';

    Linking.openURL(url)
      .catch(err => {
        console.error('Link açılamadı:', err);
        Alert.alert("Hata", "E-Belediye sayfası açılamadı. Lütfen internet bağlantınızı kontrol edin.");
      })
      .finally(() => {
        if (isMounted) {
          setTimeout(() => {
            navigation.replace('DrawerScreens');
          }, 500);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [navigation]);

  return null;
}

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

// Çekmece (Drawer) navigasyonunu içeren bileşen
function DrawerScreens() {
  return (
    <Drawer.Navigator
      initialRouteName="Anasayfa"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerPosition: 'right',
        drawerStyle: { backgroundColor: "rgb(236, 236, 236)", width: 320 },
        drawerActiveTintColor: '#f0f',
        drawerInactiveTintColor: '#ccc',
        drawerActiveBackgroundColor: '#f3e5f5',
        drawerItemStyle: {
          borderRadius: 6,
          marginVertical: 5,
          marginHorizontal: 5
        },
        headerShown: false
      }}
    >
      {/* Her bir çekmece ekranı tanımı */}
      <Drawer.Screen
        name="Anasayfa"
        component={Home}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="home" color={"#333"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Belediye Başkanı"
        component={BelediyeBaskani}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="account-tie" color={"blue"} size={30} />
          ),
        }}
      />

      <Drawer.Screen
        name="E-Belediye"
        component={EBelediyeScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="alpha-e-circle" color={"rgb(212, 0, 0)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Nöbetçi Eczaneler"
        component={Eczane}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="pill" color={"rgb(212, 0, 0)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Toplanma Alanları"
        component={ToplanmaAlanlari}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="arrow-collapse-all" color={"rgb(212, 0, 0)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Şehir Rehberi"
        component={SehirRehberi}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="sign-direction" color={"rgb(212, 0, 0)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Gezi Rotası"
        component={GeziRotası}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="map-marker-path" color={"rgb(212, 0, 0)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Millet Kıraathaneleri"
        component={tumKiraathaneler}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="library" color={"rgb(212, 0, 0)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Tüm Haberler"
        component={tumHaberler}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="newspaper" color={"rgb(255, 187, 0)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Etkinlikler"
        component={TumEtkinlikler}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="calendar-clock-outline" color={"rgb(255, 187, 0)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Duyurular"
        component={Duyurular}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="bullhorn" color={"rgb(255, 187, 0)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Galeri"
        component={galeri}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="image" color={"rgb(255, 187, 0)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Markalarımız"
        component={Markalar}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="office-building" color={"rgb(68, 146, 4)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Kameralar"
        component={Kameralar}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="video" color={"rgb(68, 146, 4)"} size={30} />
          ),
        }}
      />
      <Drawer.Screen
        name="Zeytinburnu Hakkında"
        component={Hakkında}
        options={{
          drawerIcon: ({ color, size }) => (
            <Icon name="newspaper-variant" color={"blue"} size={30} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
}

// Ana uygulama bileşeni
export default function App() {

  const navigationRef = useNavigationContainerRef();

  useNotification(); 

  return (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator initialRouteName="DrawerScreens">
        <Stack.Screen
          name="DrawerScreens"
          component={DrawerScreens}
          options={{ headerShown: false }}
        />
        {/* GenericDetailLoader kaldırıldığı için burada tanımına gerek yok */}
        {/* <Stack.Screen name="GenericDetailLoader" component={GenericDetailLoader} options={{ headerShown: false }} /> */}
        {/* Diğer Stack ekranları - Tüm bu ekranların artık doğrudan ID parametresi beklediğinden emin olun! */}
        <Stack.Screen name="Home" component={Home} options={{ headerShown: false }} />
        <Stack.Screen name="Haberler" component={Haberler} options={{ headerShown: false }} />
        <Stack.Screen name="tumHaberler" component={tumHaberler} options={{ headerShown: false }} />
        <Stack.Screen name="KıraathaneDetay" component={KıraathaneDetay} options={{ headerShown: false }} />
        <Stack.Screen name="tumKiraathaneler" component={tumKiraathaneler} options={{ headerShown: false }} />
        <Stack.Screen name="etkinliklerDetay" component={EtkinlikDetay} options={{ headerShown: false }} />
        <Stack.Screen name="TumEtkinlikler" component={TumEtkinlikler} options={{ headerShown: false }} />
        <Stack.Screen name="BelediyeBaskani" component={BelediyeBaskani} options={{ headerShown: false }} />
        <Stack.Screen name="Eczane" component={Eczane} options={{ headerShown: false }} />
        <Stack.Screen name="Duyurular" component={Duyurular} options={{ headerShown: false }} />
        <Stack.Screen name="DuyuruDetay" component={DuyuruDetay} options={{ headerShown: false }} />
        <Stack.Screen name="SehirRehberi" component={SehirRehberi} options={{ headerShown: false }} />
        <Stack.Screen name="galeri" component={galeri} options={{ headerShown: false }} />
        <Stack.Screen name="ToplanmaAlanlari" component={ToplanmaAlanlari} options={{ headerShown: false }} />
        <Stack.Screen name="YuruKazan" component={YuruKazan} options={{ headerShown: false }} />
        <Stack.Screen name="Zqr" component={Zqr} options={{ headerShown: false }} />
        <Stack.Screen name="SmsDogrulama" component={SmsDogrulama} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        <Stack.Screen name="GeziRotası" component={GeziRotası} options={{ headerShown: false }} />
        <Stack.Screen name="GeziDetay" component={GeziDetay} options={{ headerShown: false }} />
        <Stack.Screen name="Markalar" component={Markalar} options={{ headerShown: false }} />
        <Stack.Screen name="MarkaDetay" component={MarkaDetay} options={{ headerShown: false }} />
        <Stack.Screen name="Kameralar" component={Kameralar} options={{ headerShown: false }} />
        <Stack.Screen name="Hakkında" component={Hakkında} options={{ headerShown: false }} />
        <Stack.Screen name="Arama" component={Arama} options={{ headerShown: false }} />
        <Stack.Screen name="Bildirimler" component={Bildirimler} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
        </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  deviceListContainer: {
    padding: 10,
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  deviceListTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  deviceItem: {
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 5,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  deviceText: {
    fontSize: 14,
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
  },
});
