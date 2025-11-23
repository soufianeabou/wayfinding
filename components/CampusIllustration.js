import React from "react";
import { View, StyleSheet, Dimensions, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AUI_COLORS } from "../constants/colors";

const { width } = Dimensions.get("window");

/**
 * Campus Navigation Illustration Component
 * A modern, cartoon-style illustration for campus wayfinding
 * This can be replaced with an actual illustration image later
 */
export default function CampusIllustration() {
  return (
    <View style={styles.container}>
      <View style={styles.illustrationContainer}>
        {/* Background decorative elements */}
        <View style={styles.decorativeBlob1} />
        <View style={styles.decorativeBlob2} />

        {/* Campus buildings in background */}
        <View style={styles.buildingsContainer}>
          <View style={[styles.building, styles.building1]}>
            <View style={styles.buildingWindow1} />
            <View style={styles.buildingWindow2} />
            <View style={styles.buildingWindow3} />
          </View>
          <View style={[styles.building, styles.building2]}>
            <View style={styles.buildingWindow1} />
            <View style={styles.buildingWindow2} />
            <View style={styles.buildingWindow3} />
            <View style={styles.buildingWindow4} />
          </View>
          <View style={[styles.building, styles.building3]}>
            <View style={styles.buildingWindow1} />
            <View style={styles.buildingWindow2} />
          </View>
        </View>

        {/* Student figure - more modern design */}
        <View style={styles.studentContainer}>
          {/* Head with hair */}
          <View style={styles.headContainer}>
            <View style={styles.hair} />
            <View style={styles.head} />
            <View style={styles.eyeLeft} />
            <View style={styles.eyeRight} />
            <View style={styles.smile} />
          </View>

          {/* Body with shirt */}
          <LinearGradient
            colors={[AUI_COLORS.primaryGreen, AUI_COLORS.secondaryGreen]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.body}
          />

          {/* Legs */}
          <View style={styles.legsContainer}>
            <View style={styles.leg} />
            <View style={styles.leg} />
          </View>

          {/* Left arm holding phone */}
          <View style={styles.armLeft}>
            <View style={styles.phone}>
              <LinearGradient
                colors={["#F0F9F6", "#E8F5F0"]}
                style={styles.phoneScreen}
              >
                <View style={styles.mapContainer}>
                  {/* Map path */}
                  <View style={styles.mapPath} />
                  {/* Location pin */}
                  <View style={styles.locationPin}>
                    <View style={styles.pinDot} />
                    <View style={styles.pinShadow} />
                  </View>
                  {/* Route line */}
                  <View style={styles.routeLine} />
                </View>
              </LinearGradient>
            </View>
          </View>

          {/* Right arm */}
          <View style={styles.armRight} />
        </View>

        {/* Ground/path with gradient */}
        <LinearGradient
          colors={[AUI_COLORS.lightGreen + "40", AUI_COLORS.lightGreen + "20"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.path}
        >
          <View style={styles.pathLine} />
        </LinearGradient>

        {/* Floating navigation icon */}
        <View style={styles.navIcon}>
          <Text style={styles.navIconText}>📍</Text>
        </View>
      </View>
    </View>
  );
}

const illustrationSize = width * 0.9;
const baseSize = illustrationSize * 0.01;

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  illustrationContainer: {
    width: illustrationSize,
    height: illustrationSize * 0.95,
    position: "relative",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  // Decorative blobs
  decorativeBlob1: {
    position: "absolute",
    top: baseSize * 5,
    right: baseSize * 10,
    width: baseSize * 60,
    height: baseSize * 60,
    borderRadius: baseSize * 30,
    backgroundColor: AUI_COLORS.lightGreen,
    opacity: 0.25,
  },
  decorativeBlob2: {
    position: "absolute",
    top: baseSize * 15,
    left: baseSize * 5,
    width: baseSize * 45,
    height: baseSize * 45,
    borderRadius: baseSize * 22.5,
    backgroundColor: AUI_COLORS.primaryGreen,
    opacity: 0.15,
  },
  // Buildings
  buildingsContainer: {
    position: "absolute",
    bottom: baseSize * 25,
    flexDirection: "row",
    alignItems: "flex-end",
    zIndex: 1,
    paddingHorizontal: baseSize * 5,
  },
  building: {
    backgroundColor: AUI_COLORS.lightGreen,
    borderRadius: baseSize * 2,
    borderWidth: 2,
    borderColor: AUI_COLORS.secondaryGreen + "80",
    shadowColor: AUI_COLORS.primaryGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    overflow: "hidden",
  },
  building1: {
    width: baseSize * 35,
    height: baseSize * 50,
    marginRight: baseSize * 4,
  },
  building2: {
    width: baseSize * 40,
    height: baseSize * 70,
    marginRight: baseSize * 4,
  },
  building3: {
    width: baseSize * 38,
    height: baseSize * 55,
  },
  buildingWindow1: {
    position: "absolute",
    top: baseSize * 8,
    left: baseSize * 4,
    width: baseSize * 6,
    height: baseSize * 8,
    backgroundColor: "#FFE5B4",
    borderRadius: baseSize * 1,
  },
  buildingWindow2: {
    position: "absolute",
    top: baseSize * 8,
    right: baseSize * 4,
    width: baseSize * 6,
    height: baseSize * 8,
    backgroundColor: "#FFE5B4",
    borderRadius: baseSize * 1,
  },
  buildingWindow3: {
    position: "absolute",
    top: baseSize * 20,
    left: baseSize * 4,
    width: baseSize * 6,
    height: baseSize * 8,
    backgroundColor: "#FFE5B4",
    borderRadius: baseSize * 1,
  },
  buildingWindow4: {
    position: "absolute",
    top: baseSize * 20,
    right: baseSize * 4,
    width: baseSize * 6,
    height: baseSize * 8,
    backgroundColor: "#FFE5B4",
    borderRadius: baseSize * 1,
  },
  // Student figure
  studentContainer: {
    position: "absolute",
    bottom: baseSize * 30,
    alignItems: "center",
    zIndex: 3,
  },
  headContainer: {
    alignItems: "center",
    marginBottom: -baseSize * 1,
  },
  hair: {
    width: baseSize * 20,
    height: baseSize * 12,
    backgroundColor: "#4A3728",
    borderRadius: baseSize * 10,
    marginBottom: -baseSize * 6,
    zIndex: 1,
  },
  head: {
    width: baseSize * 18,
    height: baseSize * 18,
    borderRadius: baseSize * 9,
    backgroundColor: "#FFDBAC",
    borderWidth: 2,
    borderColor: AUI_COLORS.secondaryGreen + "40",
    zIndex: 2,
  },
  eyeLeft: {
    position: "absolute",
    top: baseSize * 6,
    left: baseSize * 5,
    width: baseSize * 2.5,
    height: baseSize * 2.5,
    borderRadius: baseSize * 1.25,
    backgroundColor: "#2C3E50",
  },
  eyeRight: {
    position: "absolute",
    top: baseSize * 6,
    right: baseSize * 5,
    width: baseSize * 2.5,
    height: baseSize * 2.5,
    borderRadius: baseSize * 1.25,
    backgroundColor: "#2C3E50",
  },
  smile: {
    position: "absolute",
    bottom: baseSize * 4,
    width: baseSize * 8,
    height: baseSize * 4,
    borderBottomWidth: 2,
    borderBottomColor: "#2C3E50",
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderRadius: baseSize * 4,
  },
  body: {
    width: baseSize * 24,
    height: baseSize * 32,
    borderRadius: baseSize * 4,
    borderWidth: 2,
    borderColor: AUI_COLORS.secondaryGreen + "60",
  },
  legsContainer: {
    flexDirection: "row",
    marginTop: -baseSize * 1,
  },
  leg: {
    width: baseSize * 8,
    height: baseSize * 20,
    backgroundColor: "#34495E",
    borderRadius: baseSize * 4,
    borderWidth: 1.5,
    borderColor: "#2C3E50",
    marginHorizontal: baseSize * 1,
  },
  armLeft: {
    position: "absolute",
    left: -baseSize * 22,
    top: baseSize * 12,
    zIndex: 4,
  },
  armRight: {
    position: "absolute",
    right: -baseSize * 8,
    top: baseSize * 12,
    width: baseSize * 10,
    height: baseSize * 20,
    backgroundColor: "#FFDBAC",
    borderRadius: baseSize * 5,
    borderWidth: 2,
    borderColor: AUI_COLORS.secondaryGreen + "40",
  },
  // Phone/Map
  phone: {
    width: baseSize * 32,
    height: baseSize * 24,
    backgroundColor: AUI_COLORS.white,
    borderRadius: baseSize * 3,
    borderWidth: 3,
    borderColor: AUI_COLORS.secondaryGreen,
    shadowColor: AUI_COLORS.primaryGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
    overflow: "hidden",
  },
  phoneScreen: {
    flex: 1,
    padding: baseSize * 2,
  },
  mapContainer: {
    flex: 1,
    position: "relative",
  },
  mapPath: {
    position: "absolute",
    top: baseSize * 2,
    left: baseSize * 3,
    width: baseSize * 12,
    height: baseSize * 8,
    backgroundColor: AUI_COLORS.lightGreen + "60",
    borderRadius: baseSize * 1,
  },
  locationPin: {
    position: "absolute",
    top: baseSize * 6,
    right: baseSize * 4,
    alignItems: "center",
  },
  pinDot: {
    width: baseSize * 4,
    height: baseSize * 4,
    borderRadius: baseSize * 2,
    backgroundColor: AUI_COLORS.primaryGreen,
    borderWidth: 2,
    borderColor: AUI_COLORS.white,
    zIndex: 2,
  },
  pinShadow: {
    width: baseSize * 2,
    height: baseSize * 2,
    borderRadius: baseSize * 1,
    backgroundColor: AUI_COLORS.primaryGreen + "40",
    marginTop: -baseSize * 1,
  },
  routeLine: {
    position: "absolute",
    top: baseSize * 4,
    left: baseSize * 5,
    width: baseSize * 10,
    height: baseSize * 1.5,
    backgroundColor: AUI_COLORS.primaryGreen,
    borderRadius: baseSize * 0.75,
    opacity: 0.6,
  },
  // Path/ground
  path: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: baseSize * 30,
    borderTopLeftRadius: baseSize * 8,
    borderTopRightRadius: baseSize * 8,
  },
  pathLine: {
    position: "absolute",
    top: baseSize * 12,
    left: "20%",
    right: "20%",
    height: baseSize * 2,
    backgroundColor: AUI_COLORS.secondaryGreen + "30",
    borderRadius: baseSize * 1,
  },
  // Navigation icon
  navIcon: {
    position: "absolute",
    top: baseSize * 25,
    right: baseSize * 15,
    width: baseSize * 20,
    height: baseSize * 20,
    borderRadius: baseSize * 10,
    backgroundColor: AUI_COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: AUI_COLORS.primaryGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 2,
    borderColor: AUI_COLORS.lightGreen,
  },
  navIconText: {
    fontSize: baseSize * 12,
  },
});
