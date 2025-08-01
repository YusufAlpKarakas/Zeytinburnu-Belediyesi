import React, { useEffect, useState, useRef } from 'react';
import {
    View, Text, SafeAreaView, StyleSheet, Image,
    TouchableOpacity, ScrollView, Modal, FlatList,
    Dimensions, Platform
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

interface GaleriImage {
    id: number;
    buyuk_resim: string;
    [key: string]: any;
}

interface GaleriItem {
    baslik: string;
    tarih: string;
    kapak: string;
    resimler: GaleriImage[];
    [key: string]: any;
}

export default function SimpleScreen({ navigation }) {
    const [error, setError] = useState(false);
    const [galeri, setGaleri] = useState<GaleriItem[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [selectedImages, setSelectedImages] = useState<GaleriImage[]>([]);

    useEffect(() => {
        fetch('https://api.zeytinburnu.bel.tr:17443/v1/galeri/index')
            .then(res => res.json())
            .then(data => {
                setGaleri(data.veri || []);
            })
            .catch(err => console.error('Galeri API hatası:', err));
    }, []);

    const openImageModal = (index) => {
        const images = galeri[index].resimler || [];
        setSelectedImages(images);
        setActiveIndex(0);
        setModalVisible(true);
    };

    const renderImageItem = ({ item }) => (
        <Image
            source={{ uri: item.buyuk_resim }}
            style={styles.fullscreenImage}
            resizeMode="contain"
            onError={() => setError(true)}
        />
    );

    return (
        <View style={styles.container}>

            {/* Başlık ve Geri Butonu */}
            <View style={{
                height: Platform.OS === "android" ? 70 : 100,
                paddingTop: Platform.OS === 'android' ? 30 : 40,
                width: "100%",
                paddingHorizontal: 20, flexDirection: "row", shadowColor: '#000',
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
                <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>Galeri</Text>
            </View>

            {/* Galeri Listesi */}
            <ScrollView
                bounces={false}
                overScrollMode="never"
                contentContainerStyle={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingVertical: 0,
                }}
                showsVerticalScrollIndicator={false}
            >
                <View style={{ marginVertical: 10, alignItems: 'center' }}>
                    {galeri.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() => openImageModal(index)}
                            style={{ marginBottom: 15, paddingHorizontal: 20 }}
                        >
                            <View style={styles.haberCard}>
                                <Image
                                    source={
                                        item.resimler?.[0]?.buyuk_resim
                                            ? { uri: item.resimler[0].buyuk_resim }
                                            : require('../assets/placeholder.jpg')
                                    }
                                    style={styles.haberPic}
                                    onError={() => setError(true)}
                                />
                                <Text style={styles.haberBaslik}>{item.baslik}</Text>
                                <Text style={styles.haberTarih}>{item.tarih}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>

            {/* Resim Modal */}
            <Modal
                visible={modalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalBackground}>
                    <TouchableOpacity
                        style={styles.modalCloseButton}
                        onPress={() => setModalVisible(false)}
                    >
                        <Icon name="close" size={30} color="black" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.modalCloseButton}
                        onPress={() => setModalVisible(false)}
                    >
                        <Icon name="close" size={30} color="white" />
                    </TouchableOpacity>

                    <FlatList
                        data={selectedImages}
                        horizontal
                        pagingEnabled
                        initialScrollIndex={activeIndex}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={renderImageItem}
                        showsHorizontalScrollIndicator={false}
                        getItemLayout={(data, index) => (
                            { length: width, offset: width * index, index }
                        )}
                        onMomentumScrollEnd={(event) => {
                            const index = Math.round(event.nativeEvent.contentOffset.x / width);
                            setActiveIndex(index);
                        }}
                    />

                    {/* Resim sırası göstergesi */}
                    <Text style={styles.imageCounter}>
                        {activeIndex + 1} / {selectedImages.length}
                    </Text>
                </View>
            </Modal>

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
        minHeight: 200,
        backgroundColor: "white"
    },
    haberPic: {
        width: '100%',
        height: 200,
        borderRadius: 10,
        resizeMode: 'cover',
        elevation: 5,
        backgroundColor: "lightgrey"
    },
    haberBaslik: {
        color: 'black',
        fontFamily: 'Montserrat-Bold',
        fontSize: 18,
        marginTop: 10,
    },
    haberTarih: {
        color: 'rgba(0, 0, 0, 0.4)',
        fontFamily: 'Montserrat-Regular',
        fontSize: 16,
        marginTop: 5,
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
    modalBackground: {
        flex: 1,
        backgroundColor: "rgb(32, 32, 32)",
        justifyContent: 'center',
        alignItems: 'center',

    },
    modalCloseButton: {
        position: 'absolute',
        top: Platform.OS === "android" ? 40 : 60,
        right: 20,
        zIndex: 10,
    },
    fullscreenImage: {
        width: width,
        height: height,
    },
    imageCounter: {
        position: 'absolute',
        bottom: 30,
        alignSelf: 'center',
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        backgroundColor: 'rgba(0,0,0,0.3)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 15,
    },
    modalCloseButton: {
        position: 'absolute',
        top: Platform.OS === "android" ? 40 : 60,
        right: 20,
        zIndex: 10,

    }
});
