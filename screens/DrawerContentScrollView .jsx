import React from 'react';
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

    const makeCall = () => {
        Linking.openURL(`tel:${phoneNumber}`);
    };

    const sites = [
        {
            name: 'Facebook',
            appUrl: 'fb://',
            webUrl: 'https://www.facebook.com/zeytinburnubld/',
            iconName: 'facebook',
            iconColor: '#3b5998',
        },
        {
            name: 'Instagram',
            appUrl: 'instagram://',
            webUrl: 'https://www.instagram.com/zeytinburnubld',
            iconName: 'instagram',
            iconColor: '#C13584',
        },
        {
            name: 'X',
            appUrl: 'twitter://',
            webUrl: 'https://twitter.com/zeytinburnu_ld',
            iconName: 'twitter',
            iconColor: '#1DA1F2',
        },
        {
            name: 'YouTube',
            appUrl: 'youtube://',
            webUrl: 'https://www.youtube.com/c/ZeytinburnuBelediyesi',
            iconName: 'youtube',
            iconColor: '#FF0000',
        },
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

    // --- Çıkış yapma fonksiyonu ---
    const handleLogout = async () => {
        try {
            await AsyncStorage.removeItem('token');  // Token'ı sil
            // Login ekranına git
        } catch (e) {
            console.error('Çıkış yaparken hata:', e);
        }
    };

    return (
        <View style={{ flex: 1, paddingTop: 60 }}>
            <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
                {state.routes.map((route, index) => {
                    const focused = state.index === index;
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
                                        <RightArrow
                                            name="chevron-right"
                                            size={20}
                                            color={focused ? '#5a00cc' : '#aaa'}
                                        />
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
                })}
            </DrawerContentScrollView>

            <View style={styles.footer}>
                <TouchableOpacity onPress={() => navigation.navigate("etkinliklerDetay")}>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingLeft: 30,
                            paddingVertical: 20,
                            borderTopWidth: 1,
                            borderColor: 'lightgrey',
                        }}
                    >
                        <Icon name="message-alert" color={'grey'} size={28} />
                        <View style={{ flex: 1 }}>
                            <Text
                                style={{
                                    color: 'grey',
                                    fontSize: 20,
                                    fontFamily: 'Montserrat-Regular',
                                    marginLeft: 20,
                                    flex: 1,
                                    flexShrink: 1,
                                    includeFontPadding: false,
                                    textAlignVertical: 'center',
                                }}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                Çözüm Merkezi
                            </Text>
                        </View>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity onPress={makeCall}>
                    <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: 30, borderTopWidth: 1, paddingVertical: 20, borderColor: "lightgrey" }}>

                        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", width: 250 }}>
                            <Icon name="headset" color={"red"} size={28} />
                            <Text
                                style={styles.footerText2}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {phoneNumber}
                            </Text>
                        </View>
                    </View>
                </TouchableOpacity>

                {/* --- Çıkış Yap Butonu --- */}
                <TouchableOpacity onPress={handleLogout}>
                    <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: 30, paddingVertical: 20, borderTopWidth: 1, borderColor: "lightgrey" }}>
                        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", width: 250 }}>
                            <Icon name="logout" color={"black"} size={28} />
                            <Text
                                style={[styles.footerText1, { color: 'black' }]}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                Çıkış Yap
                            </Text>
                        </View>
                    </View>
                </TouchableOpacity>

                <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 0 }}>
                    {sites.map(({ name, appUrl, webUrl, iconName, iconColor }, i) => (
                        <TouchableOpacity
                            key={i}
                            onPress={() => openLink(appUrl, webUrl)}
                            style={styles.siteButton}
                        >
                            <Icon name={iconName} size={30} color={"grey"} />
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
        fontFamily: "Montserrat-Regular",
        width: "100%"
    },
    activeLabel: {
        fontWeight: 'bold',
        fontFamily: "Montserrat-Bold",
    },
    labelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rightIcon: {
        marginLeft: 8,
    },
    separator: {
        height: 1,
        backgroundColor: '#ccc',
        marginHorizontal: 25,
        opacity: 0.4,
    },
    footer: {
        borderTopColor: '#444',
        backgroundColor: "rgb(236, 236, 236)",
        marginBottom: 40,
    },
    footerText1: {
        flexShrink: 1,
        fontSize: 20,
        fontFamily: "Montserrat-Regular",
        marginLeft: 20,
        color: 'grey',
        flex: 1,
        includeFontPadding: false,
        textAlignVertical: 'center',
    },
    footerText2: {
        flexShrink: 1,
        color: '#333',
        fontSize: 22,
        fontFamily: "Montserrat-Bold",
        marginLeft: 20,
        flex: 1,
        includeFontPadding: false,
        textAlignVertical: 'center',
    },
    siteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        marginHorizontal: 10,
        backgroundColor: "#fff",
        width: 50,
        height: 50,
        borderRadius: 10,
    },
});
