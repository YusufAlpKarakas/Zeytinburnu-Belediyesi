import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, Image, TouchableOpacity, Linking, Platform, FlatList } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SvgUri } from 'react-native-svg';

const { width } = Dimensions.get('window');

export default function MarkaDetay() {
    const route = useRoute<any>();
    const navigation = useNavigation();
    const { marka } = route.params;

    const openInMaps = (adres: string) => {
        const addressEncoded = encodeURIComponent(adres);
        const url = Platform.select({
            ios: `http://maps.apple.com/?q=${addressEncoded}`,
            android: `geo:0,0?q=${addressEncoded}`,
        });
        Linking.openURL(url);
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="arrow-left" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Marka Detay</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Image
                    source={marka.galeri && marka.galeri.length > 0 ? { uri: marka.galeri[0].url } : require('../assets/placeholder.jpg')}
                    style={styles.image}
                />
                {/* Logo */}
                <View style={{
                    position: 'absolute',
                    top: 200,        
                    left: 20,       
                    backgroundColor: 'rgba(255,255,255,1)', 
                    padding: 10,
                    borderRadius: 5,
                }}>
                    <SvgUri
                        width={60}
                        height={60}
                        uri={marka.logo}
                    />
                </View>

                {/* Marka Adı */}
                <Text style={styles.title}>{marka.marka_adi}</Text>

                {/* Adres */}
                {marka.adres && (
                    <>
                        <View style={{ paddingHorizontal: 20 }}>

                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Icon name="map-marker" size={20} color="gray" style={{ marginRight: 10 }} />
                                <Text style={styles.adres}>{marka.adres}</Text>
                            </View>
                            <TouchableOpacity style={styles.mapButton} onPress={() => openInMaps(marka.adres)}>
                                <Icon name="directions" size={20} color="#007AFF" style={{ marginRight: 8 }} />
                                <Text style={styles.mapButtonText}>Haritada Aç</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                )}

                <View style={{ width: "90%", borderBottomWidth: 2, borderBottomColor: "#eee", marginVertical: 20, marginHorizontal: 20 }} />

                {/* Web sayfası */}
                {marka.web_sayfasi && (

                    <TouchableOpacity onPress={() => Linking.openURL(marka.web_sayfasi)} style={{ alignItems: "flex-start", paddingHorizontal: 20, paddingVertical: 10 }}>
                        <Text>
                            <Text style={{ fontFamily: "Montserrat-Regular", color: "grey" }}>Web Sayfası</Text>
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 20 }}>
                            <Icon name="link-variant" size={20} color="grey" style={{ marginRight: 5, }} />

                            <Text style={styles.website}>{marka.web_sayfasi.replace(/^https?:\/\//, '')}</Text>
                        </View>
                    </TouchableOpacity>
                )}

                <View style={{ width: "90%", borderBottomWidth: 2, borderBottomColor: "#eee", marginVertical: 20, marginHorizontal: 20 }} />

                {/* Açıklama */}
                <Text style={styles.detay}>
                    {marka.detay.replace(/<br\s*\/?>/gi, '\n')}
                </Text>

                {/* Galeri */}
                <View style={{ paddingHorizontal: 20 }}>
                    {marka.galeri && marka.galeri.length > 0 && (
                        <>
                            <Text style={styles.sectionTitle}>Markadan Görseller</Text>
                            <FlatList
                                data={marka.galeri}
                                keyExtractor={(item, index) => index.toString()}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ paddingVertical: 10 }}
                                renderItem={({ item }) => (
                                    <Image source={{ uri: item.thumb }} style={styles.galleryImage} />
                                )}
                            />
                        </>
                    )}
                </View>


            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "rgb(248, 248, 248)", },

    header: {
        height: Platform.OS === 'android' ? 90 : 100,
        paddingTop: Platform.OS === 'android' ? 30 : 50,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f7f7f7',
        elevation: 3,
        borderBottomColor: '#ddd',
        borderBottomWidth: 1,
    },
    image: {
        width: width,
        height: 230,
        borderBottomLeftRadius: 8,
        borderBottomRightRadius: 8,
        resizeMode: 'cover',
        marginBottom: 25,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginLeft: 15,
        fontFamily: 'Montserrat-Regular',
    },
    logo: {
        width: width * 0.5,
        height: 80,
        alignSelf: 'center',
        marginBottom: 10,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        fontFamily: 'Montserrat-Bold',
        color: '#333',
        textAlign: "left",
        marginBottom: 10,
        paddingLeft: 20,
        marginTop: 30
    },
    website: {
        color: 'black',
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        textAlign: 'left',



    },
    detay: {
        fontSize: 16,
        fontFamily: 'Montserrat-Regular',
        lineHeight: 24,
        color: '#444',
        marginBottom: 20,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontFamily: 'Montserrat-Bold',
        marginBottom: 10,
        color: '#333',
    },
    galleryImage: {
        width: 320,
        height: 200,
        borderRadius: 8,
        marginRight: 10,
        marginBottom: 50
    },
    adres: {
        fontSize: 16,
        fontFamily: 'Montserrat-Regular',
        flex: 1,
        flexWrap: 'wrap',
        color: '#444',
    },
    mapButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        paddingVertical: 10,
    },
    mapButtonText: {
        color: '#007AFF',
        fontSize: 16,
        fontFamily: 'Montserrat-Bold',
    },
});
