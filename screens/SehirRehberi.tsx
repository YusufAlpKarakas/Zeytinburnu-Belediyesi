import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { WebView } from 'react-native-webview';

export default function KeosWebView() {
  const navigation = useNavigation(); 

  return (
    <View style={styles.container}>
      {/* Üst header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Şehir Rehberi</Text>
      </View>

      <WebView
        source={{ uri: 'https://sehirrehberi.zeytinburnu.bel.tr/keos/' }}
        startInLoadingState={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    height: Platform.OS === 'android' ? 70 : 100,
    paddingTop: Platform.OS === 'android' ? 30 : 40,
    width: '100%',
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
    paddingRight: 15,
  },
  headerTitle: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 18,
    color: 'black',
  },
});
