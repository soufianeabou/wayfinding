import React, { useState, useRef, useEffect, useMemo } from "react";
import { getRouteCoordinates } from "../utils/dijkstra";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Modal,
  FlatList,
  Animated,
  Dimensions,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import MapView, { Marker, Polyline, UrlTile } from "react-native-maps";
import { AUI_COLORS } from "../constants/colors";
import { BUILDINGS } from "../constants/buildings";
import ChevronDownIcon from "../components/ChevronDownIcon";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");
const PICKER_HEIGHT = SCREEN_HEIGHT * 0.75; // 75% of screen

export default function MapScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);

  const TOP_BANNER_HEIGHT = insets.top + 72; // approximate banner + pickers height

  const [selectedOrigin, setSelectedOrigin] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [activePicker, setActivePicker] = useState(null); // "origin" | "destination" | null

  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  // Filtered buildings based on search
  const filteredBuildings = useMemo(() => {
    if (!searchText.trim()) return BUILDINGS;
    const lower = searchText.toLowerCase();
    return BUILDINGS.filter((b) =>
      b.name.toLowerCase().includes(lower)
    );
  }, [searchText]);

  // Animation control
  useEffect(() => {
    if (activePicker) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: PICKER_HEIGHT,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setSearchText("");
      });
    }
  }, [activePicker]);

  const openPicker = (type) => {
    setActivePicker(type);
  };

  const closePicker = () => {
    setActivePicker(null);
  };

  const selectBuilding = (building) => {
    if (activePicker === "origin") {
      setSelectedOrigin(building);
    } else if (activePicker === "destination") {
      setSelectedDestination(building);
    }
    closePicker();
  };

  const pickerTitle = activePicker === "origin" ? "Where from?" : "Where to?";

  // Auto-zoom to route when both origin & destination are selected
  useEffect(() => {
    if (selectedOrigin && selectedDestination && mapRef.current) {
      const coords = getRouteCoordinates(selectedOrigin.id, selectedDestination.id);
      if (coords.length > 1) {
        mapRef.current.fitToCoordinates(coords, {
          edgePadding: { top: 100, right: 80, bottom: 300, left: 80 },
          animated: true,
        });
      }
    }
  }, [selectedOrigin, selectedDestination]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Top Banner */}


      {/* Picker Buttons (only show when picker is closed) */}
      {!activePicker && (
        <View style={styles.pickerContainer}>
          {/* Origin Picker */}
          <TouchableOpacity
            style={styles.pickerButton}
            onPress={() => openPicker("origin")}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: "#E3F2FD" }]}>
              <View style={[styles.dot, { backgroundColor: "#2196F3" }]} />
            </View>
            <View style={styles.pickerTextContainer}>
              <Text style={styles.pickerLabel}>From</Text>
              <Text style={[styles.pickerValue, !selectedOrigin && styles.placeholder]} numberOfLines={1}>
                {selectedOrigin?.name || "Select starting point"}
              </Text>
            </View>
            <ChevronDownIcon color="#666" size={20} />
          </TouchableOpacity>

          {/* Destination Picker */}
          <TouchableOpacity
            style={styles.pickerButton}
            onPress={() => openPicker("destination")}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: "#E8F5E9" }]}>
              <View style={[styles.dot, { backgroundColor: AUI_COLORS.primaryGreen }]} />
            </View>
            <View style={styles.pickerTextContainer}>
              <Text style={styles.pickerLabel}>To</Text>
              <Text style={[styles.pickerValue, !selectedDestination && styles.placeholder]} numberOfLines={1}>
                {selectedDestination?.name || "Select destination"}
              </Text>
            </View>
            <ChevronDownIcon color="#666" size={20} />
          </TouchableOpacity>
        </View>
      )}

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          mapType="none"
          style={styles.map}
          initialRegion={{
            latitude: 33.53878149774855,
            longitude: -5.105949411231093,
            latitudeDelta: 0.0025,
            longitudeDelta: 0.0025,
          }}
          minZoomLevel={15}
          maxZoomLevel={19}
          toolbarEnabled={false}
        >
          <UrlTile
            urlTemplate="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            maximumZ={19}
            flipY={false}
          />

          {BUILDINGS.map((building) => (
            <Marker
              key={building.id}
              coordinate={{ latitude: building.latitude, longitude: building.longitude }}
              title={building.name}
            />
          ))}
          
          {selectedOrigin && selectedDestination && (
            <Polyline
              coordinates={getRouteCoordinates(selectedOrigin.id, selectedDestination.id)}
              strokeWidth={7}
              strokeColor="#2563eb"
              lineCap="round"
              lineJoin="round"
            />
          )}
        </MapView>
      </View>

      {/* Single Full-Screen Picker Modal */}
      <Modal visible={!!activePicker} transparent animationType="none" onRequestClose={closePicker} statusBarTranslucent>
        <View style={styles.modalContainer}>
          <Animated.View style={[styles.modalOverlay, { opacity: opacityAnim }]}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={closePicker}
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.pickerSheet,
              {
                height: PICKER_HEIGHT + 50,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : undefined}
              style={{ flex: 1 }}
            >
              {/* Header */}
              <View style={styles.sheetHeader}>
                <View style={styles.dragHandle} />
                <View style={styles.headerTopRow}>
                  <Text style={styles.sheetTitle}>{pickerTitle}</Text>
                  <TouchableOpacity onPress={closePicker} style={styles.closeButton}>
                    <Text style={styles.closeText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Search Bar */}
              <View style={styles.searchContainer}>
                <View style={styles.searchWrapper}>
                  <Text style={styles.searchIcon}>🔍</Text>
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search buildings..."
                    placeholderTextColor="#999"
                    value={searchText}
                    onChangeText={setSearchText}
                    autoFocus
                    clearButtonMode="while-editing"
                  />
                </View>
              </View>

              {/* List */}
              <FlatList
                data={filteredBuildings}
                keyExtractor={(item) => item.id.toString()}
                style={styles.list}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const isSelected =
                    (activePicker === "origin" && selectedOrigin?.id === item.id) ||
                    (activePicker === "destination" && selectedDestination?.id === item.id);

                  return (
                    <TouchableOpacity
                      style={[styles.sheetItem, isSelected && styles.sheetItemSelected]}
                      onPress={() => selectBuilding(item)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.sheetItemContent}>
                        <View style={[styles.itemIcon, { backgroundColor: isSelected ? AUI_COLORS.primaryGreen : "#F5F5F5" }]}>
                          <Text style={{ fontSize: 16 }}>🏢</Text>
                        </View>
                        <Text style={[styles.sheetItemText, isSelected && styles.sheetItemTextSelected]}>
                          {item.name}
                        </Text>
                      </View>
                      {isSelected && <Text style={styles.checkmark}>✓</Text>}
                    </TouchableOpacity>
                  );
                }}
              />
            </KeyboardAvoidingView>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  pickerContainer: {
    position: "absolute",
    bottom: 40,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  pickerButton: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  pickerTextContainer: {
    flex: 1,
  },
  pickerLabel: {
    fontSize: 12,
    color: "#888",
    fontWeight: "600",
    marginBottom: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  pickerValue: {
    fontSize: 16,
    color: "#1A1A1A",
    fontWeight: "600",
  },
  placeholder: { color: "#999", fontWeight: "400" },

  mapContainer: { flex: 1, overflow: "hidden" },
  map: { width: "100%", height: "105%" },

  // Modal & Sheet
  modalContainer: {
    flex: 1,
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  pickerSheet: {
    position: "absolute",
    bottom: -50, // Extend below screen to cover any gaps
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 24,
    paddingBottom: 50, // Compensate for the negative bottom
  },
  sheetHeader: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#E0E0E0",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  closeButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
  },
  closeText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "600",
  },
  searchContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: "#fff",
  },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 50,
    borderWidth: 1,
    borderColor: "#EEEEEE",
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 12,
    opacity: 0.5,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#1A1A1A",
    height: "100%",
  },
  list: {
    flex: 1,
    backgroundColor: "#fff",
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  sheetItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F5F5F5",
  },
  sheetItemSelected: {
    backgroundColor: "#F0FDF4",
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  sheetItemContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  sheetItemText: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  sheetItemTextSelected: {
    fontWeight: "700",
    color: AUI_COLORS.primaryGreen,
  },
  checkmark: {
    fontSize: 18,
    color: AUI_COLORS.primaryGreen,
    fontWeight: "bold",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});