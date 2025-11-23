import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AUI_COLORS } from '../constants/colors';

const { width, height } = Dimensions.get('window');

export const GradientBlob = ({ size, top, left, right, bottom, colors, opacity = 0.3 }) => {
  return (
    <View
      style={[
        styles.blob,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          top,
          left,
          right,
          bottom,
          opacity,
        },
      ]}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.blobGradient}
      />
    </View>
  );
};

export const WaveShape = ({ top, left, right, bottom }) => {
  return (
    <View
      style={[
        styles.waveContainer,
        {
          top,
          left,
          right,
          bottom,
        },
      ]}
    >
      <LinearGradient
        colors={[AUI_COLORS.lightGreen, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.wave}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  blob: {
    position: 'absolute',
    overflow: 'hidden',
  },
  blobGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
  },
  waveContainer: {
    position: 'absolute',
    width: width * 1.5,
    height: 200,
    overflow: 'hidden',
  },
  wave: {
    width: '100%',
    height: '100%',
    borderRadius: 100,
  },
});


