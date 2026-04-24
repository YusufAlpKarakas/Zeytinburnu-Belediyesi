import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, Image,
  TouchableOpacity, FlatList, Dimensions,
  Platform, Modal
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

// Thumbnail Component
const GalleryThumbnail = ({ imageUrl }: { imageUrl: string }) => {
  const [error, setError] = useState(false);
  const uri = imageUrl.startsWith('http')
    ? imageUrl
    : `https://api.zeytinburnu.bel.tr:17443/${imageUrl}`;

  return (
    <Image
      source={error ? require('../assets/placeholder.jpg') : { uri }}
      onError={() => setError(true)}
      style={styles.haberPic}
      resizeMode="cover"
    />
  );
};

// Modal içindeki tek resim componenti
const ModalImage = ({ item }: { item: GaleriImage }) => {
  const [error, setError] = useState(false);

  const uri = item.buyuk_resim.startsWith('http')
    ? item.buyuk_resim
    : `https://api.zeytinburnu.bel.tr:17443/${item.buyuk_resim}`;

  return (
    <Image
      source={error ? require('../assets/placeholder.jpg') : { uri }}
      onError={() => setError(true)}
      style={styles.fullscreenImage}
      resizeMode="contain"
    />
  );
};

export default function SimpleScreen({ navigation }) {
  const [galeri, setGaleri] = useState<GaleriItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImages, setSelectedImages] = useState<GaleriImage[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    fetch('https://api.zeytinburnu.bel.tr:17443/v1/galeri/index')
      .then(res => res.json())
      .then(data => setGaleri(data.veri || []))
      .catch(err => console.error('Galeri API hatası:', err));
  }, []);

  const openImageModal = (index: number) => {
    const images = galeri[index]?.resimler || [];
    setSelectedImages(images);
    setActiveIndex(0);
    setModalVisible(true);
  };

  const renderGalleryItem = ({ item, index }: { item: GaleriItem; index: number }) => (
    <TouchableOpacity onPress={() => openImageModal(index)} style={{ marginBottom: 15 }}>
      <View style={styles.haberCard}>
        {item.resimler?.[0]?.buyuk_resim && (
          <GalleryThumbnail imageUrl={item.resimler[0].buyuk_resim} />
        )}
        <Text style={styles.haberBaslik}>{item.baslik}</Text>
        <Text style={styles.haberTarih}>{item.tarih}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View
        style={{
          height: Platform.OS === 'android' ? 90 : 100,
          paddingTop: Platform.OS === 'android' ? 30 : 40,
          width: '100%',
          paddingHorizontal: 20,
          flexDirection: 'row',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 4,
          elevation: 6,
          backgroundColor: '#fbfbfb',
          alignItems: 'center',
        }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={20} color="black" />
        </TouchableOpacity>
        <Text style={{ fontFamily: 'Montserrat-Regular', fontSize: 18 }}>Galeri</Text>
      </View>

      {/* Galeri Listesi */}
      <FlatList
        data={galeri}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderGalleryItem}
        contentContainerStyle={{ paddingVertical: 10, alignItems: 'center' }}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={5}
      />

      {/* Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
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
            renderItem={({ item }) => <ModalImage item={item} />}
            showsHorizontalScrollIndicator={false}
            getItemLayout={(data, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            onMomentumScrollEnd={(event) => {
              const index = Math.round(event.nativeEvent.contentOffset.x / width);
              setActiveIndex(index);
            }}
            initialNumToRender={1}
            maxToRenderPerBatch={2}
            windowSize={3}
          />

          <Text style={styles.imageCounter}>
            {activeIndex + 1} / {selectedImages.length}
          </Text>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fbfbfb', alignItems: 'center' },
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
    backgroundColor: 'white',
  },
  haberPic: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    backgroundColor: 'lightgrey',
  },
  haberBaslik: {
    color: 'black',
    fontFamily: 'Montserrat-Bold',
    fontSize: 18,
    marginTop: 10,
  },
  haberTarih: {
    color: 'rgba(0,0,0,0.4)',
    fontFamily: 'Montserrat-Regular',
    fontSize: 16,
    marginTop: 5,
  },
  backButton: { marginRight: 20 },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseButton: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 40 : 60,
    right: 20,
    zIndex: 10,
  },
  fullscreenImage: { width, height },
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
});
