import React from 'react';
import { View, Button, Alert, StyleSheet } from 'react-native';

export default function SimpleScreen() {
  return (
    <View style={styles.container}>
      <Button 
        title="Bana Bas!" 
        onPress={() => Alert.alert('Şuan Burdasın!')} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});