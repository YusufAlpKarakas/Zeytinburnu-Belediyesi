import React, { useEffect, useState } from 'react';
import { Linking, TouchableOpacity, Text, View, StyleSheet, Alert } from 'react-native';
import {
  DrawerContentScrollView,
  DrawerItem,
} from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import RightArrow from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CustomDrawerContent(props) {
  const { state, descriptors, navigation } = props;
  const phoneNumber = '444 19 84';
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Token kontrolü
  useEffect(() => {
    const checkLogin = async () => {
      const token = await AsyncStorage.getItem('token');
      setIsLoggedIn(!!token);
    };
    checkLogin();

    // Drawer açıldığında tekrar kontrol etsin
    const unsubscribe = navigation.addListener('drawerOpen', checkLogin);
    return unsubscribe;
  }, [navigation]);

  const makeCall = () => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const sites = [
    { name: 'Facebook', appUrl: 'fb://', webUrl: 'https://www.facebook.com/zeytinburnubld/', iconName: 'facebook', iconColor: '#3b5998' },
    { name: 'Instagram', appUrl: 'instagram://', webUrl: 'https://www.instagram.com/zeytinburnubld', iconName: 'instagram', iconColor: '#C13584' },
    { name: 'X', appUrl: 'twitter://', webUrl: 'https://twitter.com/zeytinburnu_ld', iconName: 'twitter', iconColor: '#1DA1F2' },
    { name: 'YouTube', appUrl: 'youtube://', webUrl: 'https://www.youtube.com/c/ZeytinburnuBelediyesi', iconName: 'youtube', iconColor: '#FF0000' },
  ];

  const openLink = async (appUrl, webUrl) => {
    try {
      const supported = await Linking.canOpenURL(appUrl);
      if (supported) {
        await Linking.openURL(appUrl);
      } else {
        await Linking.openURL(webUrl);
      }
    } catch (error) {
      Alert.alert('Hata', 'Bağlantı açılamadı');
    }
  };

const handleLogout = async () => {
  try {
    const token = await AsyncStorage.getItem("token");
    if (!token) {
      Alert.alert("Uyarı", "Zaten çıkış yapılmış.");
      return;
    }

    const formData = new FormData();
    formData.append("token", token);

    const res = await fetch("https://api.zeytinburnu.bel.tr:17443/v1/logout/index", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    console.log("Logout yanıtı:", data);

    if (data.hata === 0) {
      // Token ve kullanıcı bilgilerini temizle
      await AsyncStorage.clear();
      setIsLoggedIn(false);

      Alert.alert("Başarılı", "Çıkış yapıldı ✅");
    } else {
      Alert.alert("Hata", data.hata_mesaj || "Çıkış başarısız.");
    }
  } catch (e) {
    console.error("Çıkış yaparken hata:", e);
    Alert.alert("Hata", "Sunucuya bağlanılamadı.");
  }
};


  // Route item render helper
  const renderRouteItem = (route) => {
    const routeIndex = state.routes.findIndex((r) => r.key === route.key);
    const focused = state.index === routeIndex;
    const { title, drawerLabel, drawerIcon } = descriptors[route.key].options;
    const label = drawerLabel ?? title ?? route.name;

    return (
      <View key={route.key}>
        <DrawerItem
          label={() => (
            <View style={styles.labelContainer}>
              <Text
                style={[styles.label, focused && styles.activeLabel]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {label}
              </Text>
              <View style={{ flex: 1 }} />
              <RightArrow name="chevron-right" size={20} color={focused ? '#5a00cc' : '#aaa'} />
            </View>
          )}
          icon={({ color, size }) =>
            drawerIcon ? drawerIcon({ color: focused ? '#5a00cc' : color, size }) : null
          }
          focused={focused}
          onPress={() => navigation.navigate(route.name)}
          style={[styles.itemStyle, focused && styles.activeItem]}
        />
        <View style={styles.separator} />
      </View>
    );
  };

  // Zqr item
  const ZqrItem = (
    <View key="custom-zqr">
      <DrawerItem
        label={() => (
          <View className="labelContainer" style={styles.labelContainer}>
            <Text style={styles.label} numberOfLines={1} ellipsizeMode="tail">
              ZKart Qr
            </Text>
            <View style={{ flex: 1 }} />
            <RightArrow name="chevron-right" size={20} color="#aaa" />
          </View>
        )}
        icon={() => <Icon name="qrcode" size={30} color="red" />}
        onPress={async () => {
          const token = await AsyncStorage.getItem('token');
          if (!token) {
            navigation.navigate('Login', { redirectTo: 'Zqr', hizmet_turu: 'sosyal_tesis' });
          } else {
            navigation.navigate('Zqr', { hizmet_turu: 'sosyal_tesis' });
          }
        }}
        style={styles.itemStyle}
      />
      <View style={styles.separator} />
    </View>
  );

  /*
  const YuruKazanItem = (
    <View key="custom-yurukazan">
      <DrawerItem
        label={() => (
          <View style={styles.labelContainer}>
            <Text style={styles.label} numberOfLines={1} ellipsizeMode="tail">
              Yürü Kazan
            </Text>
            <View style={{ flex: 1 }} />
            <RightArrow name="chevron-right" size={20} color="#aaa" />
          </View>
        )}
        icon={() => <Icon name="walk" size={30} color="red" />}
        onPress={async () => {
          const token = await AsyncStorage.getItem('token');
          if (!token) {
            navigation.navigate('Login', { redirectTo: 'YuruKazan', hizmet_turu: 'adimsayar' });
          } else {
            navigation.navigate('YuruKazan', { hizmet_turu: 'adimsayar' });
          }
        }}
        style={styles.itemStyle}
      />
      <View style={styles.separator} />
    </View>
  );
  */

  // 3. ve 4. sırayı garanti etmek için rotaları böl
  const autoRoutes = state.routes.filter(
    (r) => r.name !== 'Zqr' && r.name !== 'YuruKazan'
  );
  const firstCount = Math.min(2, autoRoutes.length);
  const firstTwo = autoRoutes.slice(0, firstCount);
  const rest = autoRoutes.slice(firstCount);

  return (
    <View style={{ flex: 1, paddingTop: 60 }}>
      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
        {firstTwo.map(renderRouteItem)}
        {ZqrItem}
        {YuruKazanItem}
        {rest.map(renderRouteItem)}
      </DrawerContentScrollView>

      <View style={styles.footer}>
        <TouchableOpacity onPress={() => navigation.navigate('etkinliklerDetay')}>
          <View style={styles.footerItem}>
            <Icon name="message-alert" color={'grey'} size={28} />
            <Text style={styles.footerText1}>Çözüm Merkezi</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity onPress={makeCall}>
          <View style={styles.footerItem}>
            <Icon name="headset" color={'red'} size={28} />
            <Text style={styles.footerText2}>{phoneNumber}</Text>
          </View>
        </TouchableOpacity>

        {/* sadece giriş yapmışsa çıkış butonu */}
        {isLoggedIn && (
          <TouchableOpacity onPress={handleLogout}>
            <View style={styles.footerItem}>
              <Icon name="logout" color={'black'} size={28} />
              <Text style={[styles.footerText1, { color: 'black' }]}>Çıkış Yap</Text>
            </View>
          </TouchableOpacity>
        )}

        <View style={styles.socialRow}>
          {sites.map(({ name, appUrl, webUrl, iconName, iconColor }, i) => (
            <TouchableOpacity key={i} onPress={() => openLink(appUrl, webUrl)} style={styles.siteButton}>
              <Icon name={iconName} size={30} color={'grey'} />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  itemStyle: {
    borderRadius: 8,
    marginHorizontal: 10,
  },
  activeItem: {
    backgroundColor: '#e0e0ff',
    borderRadius: 16,
  },
  label: {
    fontSize: 16,
    color: '#333',
    fontFamily: 'Montserrat-Regular',
    width: '100%',
  },
  activeLabel: {
    fontWeight: 'bold',
    fontFamily: 'Montserrat-Bold',
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: '#ccc',
    marginHorizontal: 25,
    opacity: 0.4,
  },
  footer: {
    borderTopColor: '#444',
    backgroundColor: 'rgb(236, 236, 236)',
    marginBottom: 40,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 30,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderColor: 'lightgrey',
  },
  footerText1: {
    fontSize: 20,
    fontFamily: 'Montserrat-Regular',
    marginLeft: 20,
    color: 'grey',
    flex: 1,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  footerText2: {
    color: '#333',
    fontSize: 22,
    fontFamily: 'Montserrat-Bold',
    marginLeft: 20,
    flex: 1,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 0,
  },
  siteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginHorizontal: 10,
    backgroundColor: '#fff',
    width: 50,
    height: 50,
    borderRadius: 10,
  },
});
