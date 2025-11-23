import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Modal,
  FlatList,
  Animated,
  Dimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import MapView, { Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import { AUI_COLORS } from "../constants/colors";
import { BUILDINGS } from "../constants/buildings";
import BackArrowIcon from "../components/BackArrowIcon";
import ChevronDownIcon from "../components/ChevronDownIcon";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

export default function MapScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  // Calculate top banner height: safe area top + padding (20) + button height (40) + padding bottom (12)
  const TOP_BANNER_HEIGHT = insets.top + 20 + 40 + 12;
  const [selectedOrigin, setSelectedOrigin] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [showOriginPicker, setShowOriginPicker] = useState(false);
  const [showDestinationPicker, setShowDestinationPicker] = useState(false);

  // Animation values - initialize with screen height, will be adjusted based on banner
  const originSlideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const originOpacityAnim = useRef(new Animated.Value(0)).current;
  const destinationSlideAnim = useRef(
    new Animated.Value(SCREEN_HEIGHT)
  ).current;
  const destinationOpacityAnim = useRef(new Animated.Value(0)).current;

  // Update initial animation values based on banner height
  useEffect(() => {
    const bannerOffset = SCREEN_HEIGHT - TOP_BANNER_HEIGHT;
    originSlideAnim.setValue(bannerOffset);
    destinationSlideAnim.setValue(bannerOffset);
  }, [TOP_BANNER_HEIGHT]);

  // Animate origin modal
  useEffect(() => {
    if (showOriginPicker) {
      Animated.parallel([
        Animated.timing(originSlideAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(originOpacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(originSlideAnim, {
          toValue: SCREEN_HEIGHT - 10,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(originOpacityAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [showOriginPicker]);

  // Animate destination modal
  useEffect(() => {
    if (showDestinationPicker) {
      Animated.parallel([
        Animated.timing(destinationSlideAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(destinationOpacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(destinationSlideAnim, {
          toValue: SCREEN_HEIGHT - 10,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(destinationOpacityAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [showDestinationPicker]);

  const handleOriginSelect = (building) => {
    setSelectedOrigin(building);
    setShowOriginPicker(false);
  };

  const handleDestinationSelect = (building) => {
    setSelectedDestination(building);
    setShowDestinationPicker(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Top Banner */}
      <View style={styles.topBanner}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <BackArrowIcon color={AUI_COLORS.white} size={24} />
        </TouchableOpacity>
        <Text style={styles.bannerTitle}>AUI Campus Map</Text>
        <View style={styles.bannerSpacer} />
      </View>

      {/* Dropdown Pickers */}
      <View style={styles.pickerContainer}>
        <TouchableOpacity
          style={[styles.picker, styles.pickerFirst]}
          onPress={() => setShowOriginPicker(true)}
          activeOpacity={0.7}
        >
          <View style={styles.pickerContent}>
            <Text
              style={[
                styles.pickerText,
                !selectedOrigin && styles.pickerPlaceholder,
              ]}
            >
              {selectedOrigin ? selectedOrigin.name : "from"}
            </Text>
          </View>
          <View style={styles.arrowContainer}>
            <ChevronDownIcon color="#666666" size={20} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.picker}
          onPress={() => setShowDestinationPicker(true)}
          activeOpacity={0.7}
        >
          <View style={styles.pickerContent}>
            <Text
              style={[
                styles.pickerText,
                !selectedDestination && styles.pickerPlaceholder,
              ]}
            >
              {selectedDestination ? selectedDestination.name : "to"}
            </Text>
          </View>
          <View style={styles.arrowContainer}>
            <ChevronDownIcon color="#666666" size={20} />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          mapType="standard"
          style={styles.map}
          initialRegion={{
            latitude: 33.53878149774855,
            longitude: -5.105949411231093,
            latitudeDelta: 0.0025,
            longitudeDelta: 0.0025,
          }}
        >
          {BUILDINGS.map((building) => (
            <Marker
              key={building.id}
              coordinate={{
                latitude: building.latitude,
                longitude: building.longitude,
              }}
              title={building.name}
            />
          ))}

          {/* Route Directions */}
          {selectedOrigin && selectedDestination && (
            <MapViewDirections
              origin={{
                latitude: selectedOrigin.latitude,
                longitude: selectedOrigin.longitude,
              }}
              destination={{
                latitude: selectedDestination.latitude,
                longitude: selectedDestination.longitude,
              }}
              apikey="AIzaSyDIUf3bOnCQkDciA5FLYLOXp7lJE49AnIA"
              strokeWidth={3}
              strokeColor={AUI_COLORS.primaryGreen}
              onReady={(result) => {
                mapRef.current?.fitToCoordinates(result.coordinates, {
                  edgePadding: {
                    right: 30,
                    bottom: 100,
                    left: 30,
                    top: 100,
                  },
                });
              }}
              onError={(errorMessage) => {
                console.log("Directions error:", errorMessage);
              }}
            />
          )}
        </MapView>
      </View>

      {/* Origin Picker Modal */}
      <Modal
        visible={showOriginPicker}
        transparent={true}
        animationType="none"
        onRequestClose={() => setShowOriginPicker(false)}
      >
        <Animated.View
          style={[styles.modalOverlay, { opacity: originOpacityAnim }]}
        >
          <TouchableOpacity
            style={styles.modalOverlayTouchable}
            activeOpacity={1}
            onPress={() => setShowOriginPicker(false)}
          />
          <Animated.View
            style={[
              styles.modalContent,
              {
                transform: [{ translateY: originSlideAnim }],
              },
            ]}
          >
            <Text style={styles.modalTitle}>Select deparature</Text>
            <FlatList
              data={BUILDINGS}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => {
                const isSelected = selectedOrigin?.id === item.id;
                return (
                  <TouchableOpacity
                    style={[
                      styles.modalItem,
                      isSelected && styles.modalItemSelected,
                    ]}
                    onPress={() => handleOriginSelect(item)}
                  >
                    <View style={styles.modalItemContent}>
                      <View
                        style={[
                          styles.modalItemDot,
                          { backgroundColor: AUI_COLORS.primaryGreen },
                        ]}
                      />
                      <Text
                        style={[
                          styles.modalItemText,
                          isSelected && styles.modalItemTextSelected,
                        ]}
                      >
                        {item.name}
                      </Text>
                    </View>
                    {isSelected && (
                      <View style={styles.checkmarkContainer}>
                        <Text style={styles.checkmark}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowOriginPicker(false)}
            >
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </Modal>

      {/* Destination Picker Modal */}
      <Modal
        visible={showDestinationPicker}
        transparent={true}
        animationType="none"
        onRequestClose={() => setShowDestinationPicker(false)}
      >
        <Animated.View
          style={[styles.modalOverlay, { opacity: destinationOpacityAnim }]}
        >
          <TouchableOpacity
            style={styles.modalOverlayTouchable}
            activeOpacity={1}
            onPress={() => setShowDestinationPicker(false)}
          />
          <Animated.View
            style={[
              styles.modalContent,
              {
                transform: [{ translateY: destinationSlideAnim }],
              },
            ]}
          >
            <Text style={styles.modalTitle}>Select Destination</Text>
            <FlatList
              data={BUILDINGS}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => {
                const isSelected = selectedDestination?.id === item.id;
                return (
                  <TouchableOpacity
                    style={[
                      styles.modalItem,
                      isSelected && styles.modalItemSelected,
                    ]}
                    onPress={() => handleDestinationSelect(item)}
                  >
                    <View style={styles.modalItemContent}>
                      <View
                        style={[
                          styles.modalItemDot,
                          { backgroundColor: AUI_COLORS.primaryGreen },
                        ]}
                      />
                      <Text
                        style={[
                          styles.modalItemText,
                          isSelected && styles.modalItemTextSelected,
                        ]}
                      >
                        {item.name}
                      </Text>
                    </View>
                    {isSelected && (
                      <View style={styles.checkmarkContainer}>
                        <Text style={styles.checkmark}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowDestinationPicker(false)}
            >
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBanner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    color: "white",
    backgroundColor: AUI_COLORS.secondaryGreen,
    paddingTop: 20,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    color: "white",
    justifyContent: "center",
    alignItems: "center",
  },
  bannerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: AUI_COLORS.white,
    textAlign: "center",
    letterSpacing: -0.3,
    marginHorizontal: 12,
  },
  bannerSpacer: {
    width: 40,
  },
  pickerContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 20,
    paddingBottom: 30,
    paddingTop: 10,
    backgroundColor: "transparent",
  },
  picker: {
    backgroundColor: AUI_COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  pickerFirst: {
    marginTop: 0,
  },
  pickerContent: {
    flex: 1,
  },
  pickerText: {
    fontSize: 16,
    color: "#1A1A1A",
    fontWeight: "500",
    letterSpacing: -0.2,
  },
  pickerPlaceholder: {
    color: "#999999",
    fontWeight: "400",
  },
  arrowContainer: {
    marginLeft: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  mapContainer: {
    flex: 1,
    marginTop: 0,
  },
  map: {
    width: "100%",
    height: "100%",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalOverlayTouchable: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    top: 10,
    backgroundColor: AUI_COLORS.white,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    paddingTop: 24,
    paddingBottom: 0,
    paddingHorizontal: 0,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: "#1A1A1A",
    textAlign: "center",
    marginBottom: 24,
    paddingHorizontal: 20,
    letterSpacing: -0.3,
  },
  modalItem: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F5F5F5",
  },
  modalItemSelected: {
    backgroundColor: "#F8FCFA",
  },
  modalItemContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  modalItemDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  modalItemText: {
    fontSize: 16,
    color: "#1A1A1A",
    fontWeight: "400",
    letterSpacing: -0.2,
  },
  modalItemTextSelected: {
    fontWeight: "600",
    color: AUI_COLORS.primaryGreen,
  },
  checkmarkContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: AUI_COLORS.primaryGreen,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },
  checkmark: {
    color: AUI_COLORS.white,
    fontSize: 14,
    fontWeight: "600",
  },
  modalCloseButton: {
    marginTop: 20,
    paddingVertical: 16,
    paddingBottom: 40,
    alignItems: "center",
  },
  modalCloseText: {
    fontSize: 16,
    color: AUI_COLORS.primaryGreen,
    fontWeight: "600",
  },
});
