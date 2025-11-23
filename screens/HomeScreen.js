import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useNavigation } from "@react-navigation/native";
import { AUI_COLORS } from "../constants/colors";
import IllustrationSlider from "../components/IllustrationSlider";
import { GradientBlob } from "../components/DecorativeElements";

const { width, height } = Dimensions.get("window");

export default function HomeScreen() {
  const navigation = useNavigation();

  const handleGoPress = () => {
    navigation.navigate("Map");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Main Background */}
      <LinearGradient
        colors={["#FFFFFF", "#F8FCFA", "#F0F9F6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.backgroundGradient}
      >
        {/* Decorative Background Elements - Outside containers */}
        <GradientBlob
          size={width * 0.6}
          top={-width * 0.2}
          right={-width * 0.15}
          colors={[AUI_COLORS.primaryGreen, AUI_COLORS.lightGreen]}
          opacity={0.12}
        />
        <GradientBlob
          size={width * 0.5}
          top={height * 0.15}
          left={-width * 0.2}
          colors={[AUI_COLORS.secondaryGreen, AUI_COLORS.lightGreen]}
          opacity={0.1}
        />
        <GradientBlob
          size={width * 0.4}
          bottom={height * 0.1}
          right={width * 0.1}
          colors={[AUI_COLORS.lightGreen, AUI_COLORS.primaryGreen]}
          opacity={0.08}
        />
        <GradientBlob
          size={width * 0.35}
          top={height * 0.25}
          right={width * 0.05}
          colors={[AUI_COLORS.primaryGreen, AUI_COLORS.secondaryGreen]}
          opacity={0.1}
        />
        <GradientBlob
          size={width * 0.3}
          bottom={height * 0.2}
          left={width * 0.15}
          colors={[AUI_COLORS.secondaryGreen, AUI_COLORS.lightGreen]}
          opacity={0.09}
        />

        {/* Small accent circles */}
        <View style={styles.accentCircle1} />
        <View style={styles.accentCircle2} />
        <View style={styles.accentCircle3} />
        <View style={styles.accentCircle4} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Illustration Section - 70% of screen height */}
          <View style={styles.illustrationSection}>
            <IllustrationSlider />
          </View>

          {/* Title Section */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>Navigate AUI Campus</Text>
          </View>

          {/* Spacer */}
          <View style={styles.spacer} />
        </ScrollView>

        {/* Go Button - Fixed at bottom */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.goButtonContainer}
            onPress={handleGoPress}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[AUI_COLORS.primaryGreen, AUI_COLORS.secondaryGreen]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.goButton}
            >
              <Text style={styles.goButtonText}>Go</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundGradient: {
    flex: 1,
    width: "100%",
    height: "100%",
    position: "relative",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100, // Space for button
  },
  illustrationSection: {
    marginTop: 70,
    height: height * 0.8,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 20,
  },
  accentCircle1: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: AUI_COLORS.lightGreen,
    opacity: 0.15,
    top: height * 0.1,
    left: width * 0.1,
  },
  accentCircle2: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: AUI_COLORS.primaryGreen,
    opacity: 0.12,
    top: height * 0.3,
    right: width * 0.15,
  },
  accentCircle3: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: AUI_COLORS.secondaryGreen,
    opacity: 0.1,
    bottom: height * 0.15,
    left: width * 0.2,
  },
  accentCircle4: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: AUI_COLORS.lightGreen,
    opacity: 0.18,
    bottom: height * 0.3,
    right: width * 0.2,
  },
  titleSection: {
    paddingHorizontal: 32,
    paddingTop: 10,
    alignItems: "center",
  },
  title: {
    marginTop: -60,
    fontSize: 18,
    fontWeight: "600",
    color: "black",
    letterSpacing: -0.3,
    textAlign: "center",
    lineHeight: 40,
  },
  spacer: {
    height: 10,
  },
  buttonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingBottom: 15,
    paddingTop: 16,
    backgroundColor: "transparent",
  },
  goButtonContainer: {
    width: "100%",
    shadowColor: AUI_COLORS.primaryGreen,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    borderRadius: 30,
  },
  goButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  goButtonText: {
    fontSize: 18,
    fontWeight: "600",
    color: AUI_COLORS.white,
    letterSpacing: 0.5,
  },
});
