import React, { useEffect, useState } from 'react';
import { decode } from 'html-entities';
import {
    View,
    Text,
    TextInput,
    Modal,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    SafeAreaView,
    ScrollView,
    Image,
    Platform,
    ActivityIndicator,
    KeyboardAvoidingView,
    TouchableWithoutFeedback,
    Button,
    Keyboard,
    Linking ,
    Alert
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import RenderHTML from 'react-native-render-html';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

const stripHtmlTags = (html) => {
    if (typeof html !== 'string') return ''; 
    const withoutTags = html.replace(/<[^>]*>?/gm, '');
    return decode(withoutTags);
};

export default function BelediyeBaskani() {
    const navigation = useNavigation();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [modalVisible, setModalVisible] = useState(false);
    const [name, setName] = useState("");
    const [subject, setSubject] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    const stripHtmlTags = (html) => {
        if (typeof html !== 'string') return '';
        const withoutTags = html.replace(/<[^>]*>?/gm, '');
        const decoded = decode(withoutTags);
        return decoded.split('\n').map((line, index) => (
            <Text key={index} style={{ marginBottom: 15, fontSize: 16, lineHeight: 24, fontFamily: "Montserrat-Regular" }}>
                {line.trim()}
            </Text>
        ));
    };

const openModal = () => {
    setName("");
    setSubject("");
    setPhone("");
    setEmail(""); // boş bırak
    setMessage("");
    setModalVisible(true);
};


    const onClose = () => setModalVisible(false);

const handleSend = async () => {
  if (!name || !subject || !message) {
    Alert.alert("Hata", "Lütfen gerekli alanları doldurun.");
    return;
  }

  try {
    const response = await fetch("https://api.zeytinburnu.bel.tr:17443/v1/baskan/mesaj", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        adi: name,
        email: email,
        telefon: phone,
        konu: subject,
        mesaj: message,
      }),
    });

    const result = await response.json();
    console.log("API cevabı:", result);

    if (result.hata === 0) {
      Alert.alert("Başarılı", "Mesajınız iletildi!");
      setModalVisible(false);
    } else {
      Alert.alert("Hata", result.hata_mesaj || "Mesaj gönderilemedi.");
    }
  } catch (error) {
    console.error("Mesaj gönderme hatası:", error);
    Alert.alert("Hata", "Sunucuya bağlanılamıyor.");
  }
};






    const sites = [
        {
            name: 'Facebook',
            webUrl: 'https://tr-tr.facebook.com/omerrarisoy/',
            iconName: 'facebook',
            iconColor: '#3b5998',
        },
        {
            name: 'Instagram',
            webUrl: 'https://www.instagram.com/omerrarisoy/',
            iconName: 'instagram',
            iconColor: '#C13584',
        },
        {
            name: 'X',
            webUrl: 'https://twitter.com/omerrarisoy',
            iconName: 'twitter',
            iconColor: '#1DA1F2',
        },
        {
            name: 'YouTube',
            webUrl: 'https://www.youtube.com/channel/UC5THfSLTIUGXl91_OPDk5GA',
            iconName: 'youtube',
            iconColor: '#FF0000',
        },
    ];

    useEffect(() => {
        fetch('https://api.zeytinburnu.bel.tr:17443/v1/baskan/index')
            .then(res => {
                if (!res.ok) throw new Error('Sunucu hatası: ' + res.status);
                return res.text();
            })
            .then(text => {
                try {
                    const jsonStart = text.indexOf('{');
                    const cleaned = text.substring(jsonStart);
                    const json = JSON.parse(cleaned);

                    if (json.hata === 0 && json.veri.length > 0) {
                        setData(json.veri[0]);
                    } else {
                        setError('Veri bulunamadı');
                    }
                } catch (parseError) {
                    console.error("JSON ayrıştırma hatası:", parseError);
                    setError('Veri çözümlenemedi: ' + parseError.message);
                }

                setLoading(false);
            })
            .catch(err => {
                console.error("API hatası:", err);
                setError(err.message);
                setLoading(false);
            });
    }, []);

    if (loading) return <ActivityIndicator size="large" style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }} />;
    if (error) return <Text style={{ color: 'red', padding: 20 }}>{error}</Text>;

    const openLink = (url) => {
        Linking.openURL(url).catch(err => console.error("Link açılamadı:", err));
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <TouchableOpacity style={styles.fab} onPress={openModal}>
                <Text style={styles.fabText}>Başkana Ulaş</Text>
                <Icon name="send" color={"white"} size={20} />
            </TouchableOpacity>

            {/* Üst Başlık */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={24} color="black" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Belediye Başkanı</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.imageContainer}>
                    <Image
                        source={data?.resim ? { uri: data.resim } : require('../assets/placeholder.jpg')}
                        style={styles.image}
                    />
                </View>

                <View style={styles.bilgiler}>
                    <Text style={{ fontFamily: "Montserrat-Bold", fontSize: 24, paddingBottom: 5 }}>{data.baslik}</Text>
                    <Text style={{ fontFamily: "Montserrat-Bold", fontSize: 16, paddingBottom: 40, color: "grey" }}>{data.alt_baslik}</Text>
                    <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 16, paddingBottom: 10, color: "grey" }}>Sosyal Medya Hesapları</Text>
                    <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                        {sites.map(({ webUrl, iconName }, i) => (
                            <TouchableOpacity
                                key={i}
                                onPress={() => openLink(webUrl)}
                                style={styles.siteButton}
                            >
                                <Icon name={iconName} size={30} color={"grey"} />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.separator} />

                <View style={{ width: width, paddingHorizontal: 20, paddingVertical: 20 }}>
                    <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 16, paddingBottom: 10, color: "grey" }}>Başkana Yaz</Text>
                    <TouchableOpacity onPress={() => Linking.openURL(`mailto:${data.email.title?.trim()}`)}>
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <Icon name="send" color={"grey"} size={20} />
                            <Text style={{ marginLeft: 10, color: "#333", fontFamily: "Montserrat-Regular", fontSize: 16 }}>{data.email.title}</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={styles.separator} />

                <View style={{ width: width, paddingHorizontal: 20, paddingVertical: 20 }}>
                    <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 16, paddingBottom: 10, color: "grey" }}>Websitesi</Text>
                    <TouchableOpacity onPress={() => Linking.openURL(data.web.url)}>
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <Icon name="link-variant" color={"grey"} size={20} />
                            <Text style={{ marginLeft: 10, color: "#333", fontFamily: "Montserrat-Regular", fontSize: 16 }}>{data.web.title}</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={styles.separator} />

                <View style={{ width: width, paddingHorizontal: 20, paddingTop: 20 }}>
                    <View>
                        {stripHtmlTags(data?.ozgecmis.icerik)}
                    </View>
                </View>
            </ScrollView>

            {/* Modal */}
            <Modal visible={modalVisible} animationType="slide" transparent={true}>
                <KeyboardAvoidingView
                    style={styles.modalContainer}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    keyboardVerticalOffset={0}
                >
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <View style={styles.modalContent}>
                            <Text style={styles.title}>Başkana Ulaş</Text>

                            <ScrollView showsVerticalScrollIndicator={false}>
                                <Text>Ad Soyad</Text>
                                <TextInput
                                    style={styles.input}
                                    value={name}
                                    onChangeText={setName}
                                    returnKeyType="next"
                                />
                                <Text>Konu</Text>
                                <TextInput
                                    style={styles.input}
                                    value={subject}
                                    onChangeText={setSubject}
                                    returnKeyType="next"
                                />
                                <Text>Telefon</Text>
                                <TextInput
                                    style={styles.input}
                                    value={phone}
                                    onChangeText={setPhone}
                                    keyboardType="phone-pad"
                                    returnKeyType="next"
                                />
                                <Text>E-posta</Text>
                                <TextInput
                                    style={styles.input}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    returnKeyType="next"
                                    autoCapitalize="none"
                                />
                                <Text>Mesaj</Text>
                                <TextInput
                                    style={[styles.input, { height: 100 }]}
                                    value={message}
                                    onChangeText={setMessage}
                                    multiline={true}
                                    textAlignVertical="top"
                                    returnKeyType="done"
                                />

                                <View style={{ marginTop: 10, marginHorizontal: 50 }}>
                                    <Button title="Gönder" onPress={handleSend} />
                                </View>

                                <View style={{ marginTop: 10, marginHorizontal: 50 }}>
                                    <Button title="Kapat" color="red" onPress={onClose} />
                                </View>
                            </ScrollView>
                        </View>
                    </TouchableWithoutFeedback>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "rgb(243, 242, 242)",
        paddingBottom: 0,

    },
    header: {
        height: Platform.OS === 'android' ? 90 : 100,
        paddingTop: Platform.OS === 'android' ? 30 : 30,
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
        marginRight: 10,
    },
    headerTitle: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 18,
    },
    scrollContent: {
        alignItems: 'center',
        paddingHorizontal: 15,
    },
    imageContainer: {
        width: width,
        backgroundColor: "rgb(238, 238, 238)",
        alignItems: "flex-start",
        paddingTop: 20,
        overflow: 'visible',


    },
    image: {
        width: 240,
        height: 280,

        resizeMode: 'cover',


    },
    title: {
        fontSize: 22,
        fontFamily: 'Montserrat-Bold',
        color: '#333',
        marginBottom: 10,
        textAlign: 'center',
    },
    date: {
        fontSize: 14,
        fontFamily: 'Montserrat-Regular',
        color: 'gray',
        marginBottom: 20,
    },
    separator: {
        width: '100%',
        borderBottomWidth: 2,
        borderBottomColor: "rgba(0, 0, 0, 0.06)",
        marginBottom: 0,
    },
    htmlText: {
        fontSize: 16,
        fontFamily: 'Montserrat-Regular',
        color: '#444',
        lineHeight: 24,
        textAlign: 'justify',
        paddingHorizontal: 10,
    },
    error: {
        color: 'red',
        fontSize: 16,
        textAlign: 'center',
        marginTop: 20,
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        color: 'red',
    },
    siteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        marginRight: 20,
        backgroundColor: "white",
        width: 50,
        height: 50,
        borderRadius: 10,
        alignSelf: "flex-start"
    },
    bilgiler: {
        width: width,
        paddingHorizontal: 20,
        paddingVertical: 20,


    },

    fab: {
        flexDirection: "row",
        position: 'absolute',
        bottom: 40,
        right: 20,
        backgroundColor: "rgb(141, 141, 141)",
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 30,
        elevation: 5,
        zIndex: 20
    },
    fabText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
        marginRight: 10,
        fontFamily: "Montserrat-Bold"
    },
    modalContainer: {
        flex: 1,
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
    },
    modalContent: {
        backgroundColor: "#fff",
        width: width * 0.9,
        marginHorizontal: 20,
        borderRadius: 20,
        padding: 20,
        maxHeight: "80%",
    },

    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 6,
        padding: 12,
        marginBottom: 15,
        fontSize: 16,
    },
    submitButton: {
        backgroundColor: '#007AFF',
        padding: 12,
        borderRadius: 8,
        marginTop: 10,
    },
    submitText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },

});

