
import React from 'react';
import { View, Button, Alert, StyleSheet, Text, Platform, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function SimpleScreen({ navigation }) {

    return (
        <View style={styles.container}>
            <View style={{
                height: Platform.OS === "android" ? 90 : 100,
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
                <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>Çözüm Merkezi</Text>
            </View>
            <Text style={{marginTop: 50}}>Çözüm Merkezi</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        
        alignItems: 'center',
        backgroundColor: '#fff',
    },
});