import React from 'react';
import { View, StyleSheet, Text } from 'react-native';

export default function ArrowIcon({ color = '#FFFFFF', size = 20 }) {
  return (
    <View style={styles.container}>
      <Text style={[styles.arrow, { color, fontSize: size }]}>→</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  arrow: {
    fontWeight: '300',
  },
});

