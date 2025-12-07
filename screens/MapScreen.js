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
import BackArrowIcon from "../components/BackArrowIcon";
import OFFICES_DATA from "../constants/offices.json";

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
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [showOfficesModal, setShowOfficesModal] = useState(false);
  const [professorSearchQuery, setProfessorSearchQuery] = useState("");
  const [professorSearchResults, setProfessorSearchResults] = useState([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const officesSlideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const officesOpacityAnim = useRef(new Animated.Value(0)).current;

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

  const handleBackPress = () => {
    // Clear trajectory
    setSelectedOrigin(null);
    setSelectedDestination(null);
    
    // Reset map to initial region
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: 33.53878149774855,
        longitude: -5.105949411231093,
        latitudeDelta: 0.0025,
        longitudeDelta: 0.0025,
      }, 500);
    }
  };

  // Extract building number from building ID (e.g., "building_1_business" -> "1")
  const extractBuildingNumber = (buildingId) => {
    // Try to match building number patterns
    const patterns = [
      /building[_\s]*(\d+)/i,  // building_1, building 1, etc.
      /^building[_\s]*(\d+)/i,  // building_1_business
      /(\d+)/,                  // Just a number
    ];
    
    for (const pattern of patterns) {
      const match = buildingId.match(pattern);
      if (match) {
        return match[1];
      }
    }
    return null;
  };

  // Get offices for a specific building
  const getOfficesForBuilding = (building) => {
    const buildingNumber = extractBuildingNumber(building.id);
    if (!buildingNumber) return [];

    const officesByCategory = {};
    
    OFFICES_DATA.forEach((category) => {
      category.items.forEach((item) => {
        if (item.BUILDING === buildingNumber) {
          if (!officesByCategory[category.category]) {
            officesByCategory[category.category] = [];
          }
          officesByCategory[category.category].push(item);
        }
      });
    });

    return officesByCategory;
  };

  const handleMarkerPress = (building) => {
    const offices = getOfficesForBuilding(building);
    if (Object.keys(offices).length > 0) {
      setSelectedBuilding(building);
      setShowOfficesModal(true);
      
      // Animate modal in
      Animated.parallel([
        Animated.timing(officesSlideAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(officesOpacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const closeOfficesModal = () => {
    Animated.parallel([
      Animated.timing(officesSlideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(officesOpacityAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowOfficesModal(false);
      setSelectedBuilding(null);
    });
  };

  // Get offices data for selected building
  const buildingOffices = selectedBuilding ? getOfficesForBuilding(selectedBuilding) : {};

  // Search for professors by name (case insensitive)
  const searchProfessors = (query) => {
    if (!query.trim()) {
      setProfessorSearchResults([]);
      return;
    }

    const lowerQuery = query.toLowerCase().trim();
    const results = [];
    const seenNames = new Set(); // Track seen names to avoid duplicates

    OFFICES_DATA.forEach((category) => {
      category.items.forEach((item) => {
        const name = item.NAME ? item.NAME.toLowerCase() : "";
        if (name.includes(lowerQuery)) {
          // Check if we've already seen this name (case-insensitive)
          if (!seenNames.has(name)) {
            seenNames.add(name);
            
            // Find the building for this office
            const buildingNumber = item.BUILDING;
            const building = BUILDINGS.find((b) => {
              const extractedNum = extractBuildingNumber(b.id);
              return extractedNum === buildingNumber;
            });

            results.push({
              ...item,
              category: category.category,
              building: building,
            });
          }
        }
      });
    });

    setProfessorSearchResults(results);
  };

  const handleProfessorSearchChange = (text) => {
    setProfessorSearchQuery(text);
    searchProfessors(text);
  };

  const handleSelectProfessor = (professor) => {
    setProfessorSearchQuery("");
    setProfessorSearchResults([]);
    setIsSearchFocused(false);

    // Move to the building pin without changing zoom
    if (professor.building && mapRef.current) {
      // Use a reasonable zoom level that shows the building clearly
      // This keeps the zoom at a moderate level without going to max zoom
      mapRef.current.animateToRegion({
        latitude: professor.building.latitude,
        longitude: professor.building.longitude,
        latitudeDelta: 0.002,
        longitudeDelta: 0.002,
      }, 500);

      // Show the offices modal for that building
      setTimeout(() => {
        handleMarkerPress(professor.building);
      }, 600);
    }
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
      {/* Professor Search Bar - Hide when trajectory is shown */}
      {!(selectedOrigin && selectedDestination) && (
        <View style={[styles.professorSearchContainer, { top: insets.top + 16 }]}>
          <View style={styles.professorSearchWrapper}>
            <Text style={styles.professorSearchIcon}>🔍</Text>
            <TextInput
              style={styles.professorSearchInput}
              placeholder="Search professor by name..."
              placeholderTextColor="#999"
              value={professorSearchQuery}
              onChangeText={handleProfessorSearchChange}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => {
                // Delay to allow click on results
                setTimeout(() => setIsSearchFocused(false), 200);
              }}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {professorSearchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setProfessorSearchQuery("");
                  setProfessorSearchResults([]);
                  setIsSearchFocused(false);
                }}
                style={styles.clearSearchButton}
              >
                <Text style={styles.clearSearchText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Search Results Dropdown */}
          {isSearchFocused && professorSearchQuery.trim() && professorSearchResults.length > 0 && (
            <View style={styles.searchResultsDropdown}>
              <FlatList
                data={professorSearchResults}
                keyExtractor={(item, index) => `${item.NAME}-${index}`}
                style={styles.searchResultsList}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.searchResultItem}
                    onPress={() => handleSelectProfessor(item)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.searchResultContent}>
                      <Text style={styles.searchResultName}>{item.NAME}</Text>
                      {item.DESIGNATION && (
                        <Text style={styles.searchResultDesignation}>{item.DESIGNATION}</Text>
                      )}
                      <View style={styles.searchResultDetails}>
                        {item.building && (
                          <Text style={styles.searchResultBuilding}>
                            📍 {item.building.name}
                          </Text>
                        )}
                        {item.OFFICE && (
                          <Text style={styles.searchResultOffice}>🚪 {item.OFFICE}</Text>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {/* No Results Message */}
          {isSearchFocused && professorSearchQuery.trim() && professorSearchResults.length === 0 && (
            <View style={styles.searchResultsDropdown}>
              <View style={styles.noResultsContainer}>
                <Text style={styles.noResultsText}>No professors found</Text>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Back Button - Show when trajectory is displayed */}
      {selectedOrigin && selectedDestination && !activePicker && (
        <TouchableOpacity
          style={[styles.backButton, { top: insets.top + 16 }]}
          onPress={handleBackPress}
          activeOpacity={0.8}
        >
          <View style={styles.backButtonContent}>
            <BackArrowIcon color="#fff" size={20} />
            <Text style={styles.backButtonText}>Clear Route</Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Picker Buttons (only show when picker is closed and search is not focused) */}
      {!activePicker && !isSearchFocused && (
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
          maxZoomLevel={17}
          toolbarEnabled={false}
          zoomEnabled={true}
          scrollEnabled={true}
        >
          <UrlTile
            urlTemplate="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            maximumZ={19}
            minimumZ={16}
            flipY={false}
            shouldReplaceMapContent={true}
            zIndex={-1}
          />

          {BUILDINGS.map((building) => (
            <Marker
              key={building.id}
              coordinate={{ latitude: building.latitude, longitude: building.longitude }}
              title={building.name}
              onPress={() => handleMarkerPress(building)}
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

      {/* Offices Modal */}
      <Modal visible={showOfficesModal} transparent animationType="none" onRequestClose={closeOfficesModal} statusBarTranslucent>
        <View style={styles.modalContainer}>
          <Animated.View style={[styles.modalOverlay, { opacity: officesOpacityAnim }]}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={closeOfficesModal}
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.officesSheet,
              {
                height: SCREEN_HEIGHT * 0.85,
                transform: [{ translateY: officesSlideAnim }],
              },
            ]}
          >
            {/* Header */}
            <View style={styles.officesHeader}>
              <View style={styles.dragHandle} />
              <View style={styles.headerTopRow}>
                <View style={styles.headerTitleContainer}>
                  <Text style={styles.officesTitle}>{selectedBuilding?.name || "Offices"}</Text>
                  <Text style={styles.officesSubtitle}>
                    {Object.values(buildingOffices).reduce((sum, items) => sum + items.length, 0)} offices found
                  </Text>
                </View>
                <TouchableOpacity onPress={closeOfficesModal} style={styles.closeButton}>
                  <Text style={styles.closeText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Offices List */}
            <FlatList
              data={Object.entries(buildingOffices)}
              keyExtractor={([category]) => category}
              style={styles.officesList}
              contentContainerStyle={styles.officesListContent}
              showsVerticalScrollIndicator={false}
              renderItem={({ item: [category, offices] }) => (
                <View style={styles.categorySection}>
                  <View style={styles.categoryHeader}>
                    <Text style={styles.categoryTitle}>{category}</Text>
                    <Text style={styles.categoryCount}>{offices.length} {offices.length === 1 ? 'office' : 'offices'}</Text>
                  </View>
                  {offices.map((office, index) => (
                    <View key={index} style={styles.officeCard}>
                      <View style={styles.officeCardHeader}>
                        <View style={styles.officeIcon}>
                          <Text style={styles.officeIconText}>👤</Text>
                        </View>
                        <View style={styles.officeInfo}>
                          <Text style={styles.officeName}>{office.NAME}</Text>
                          {office.DESIGNATION && (
                            <Text style={styles.officeDesignation}>{office.DESIGNATION}</Text>
                          )}
                        </View>
                      </View>
                      
                      <View style={styles.officeDetails}>
                        {office.EXT && (
                          <View style={styles.officeDetailRow}>
                            <Text style={styles.officeDetailLabel}>📞 Ext:</Text>
                            <Text style={styles.officeDetailValue}>{office.EXT}</Text>
                          </View>
                        )}
                        {office.OFFICE && (
                          <View style={styles.officeDetailRow}>
                            <Text style={styles.officeDetailLabel}>🚪 Office:</Text>
                            <Text style={styles.officeDetailValue}>{office.OFFICE}</Text>
                          </View>
                        )}
                        {office.Email && (
                          <View style={styles.officeDetailRow}>
                            <Text style={styles.officeDetailLabel}>✉️ Email:</Text>
                            <Text style={styles.officeDetailValue}>{office.Email}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              )}
            />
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
  backButton: {
    position: "absolute",
    left: 20,
    zIndex: 20,
    backgroundColor: "#2563eb",
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  backButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },
  // Offices Modal Styles
  officesSheet: {
    position: "absolute",
    bottom: -50,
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
    paddingBottom: 50,
  },
  officesHeader: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
  },
  headerTitleContainer: {
    flex: 1,
  },
  officesTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  officesSubtitle: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  officesList: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  officesListContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: AUI_COLORS.primaryGreen,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: AUI_COLORS.primaryGreen,
    flex: 1,
  },
  categoryCount: {
    fontSize: 12,
    color: "#666",
    fontWeight: "600",
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  officeCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  officeCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  officeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E3F2FD",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  officeIconText: {
    fontSize: 24,
  },
  officeInfo: {
    flex: 1,
  },
  officeName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  officeDesignation: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  officeDetails: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F5F5F5",
  },
  officeDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  officeDetailLabel: {
    fontSize: 14,
    color: "#888",
    fontWeight: "600",
    marginRight: 8,
    minWidth: 80,
  },
  officeDetailValue: {
    fontSize: 14,
    color: "#1A1A1A",
    fontWeight: "500",
    flex: 1,
  },
  // Professor Search Styles
  professorSearchContainer: {
    position: "absolute",
    left: 20,
    right: 20,
    zIndex: 25,
  },
  professorSearchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  professorSearchIcon: {
    fontSize: 18,
    marginRight: 12,
    opacity: 0.6,
  },
  professorSearchInput: {
    flex: 1,
    fontSize: 16,
    color: "#1A1A1A",
    height: "100%",
  },
  clearSearchButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  clearSearchText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "600",
  },
  searchResultsDropdown: {
    marginTop: 8,
    backgroundColor: "#fff",
    borderRadius: 16,
    maxHeight: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 12,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    overflow: "hidden",
  },
  searchResultsList: {
    maxHeight: 400,
  },
  searchResultItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchResultContent: {
    flex: 1,
  },
  searchResultName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  searchResultDesignation: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
    marginBottom: 8,
  },
  searchResultDetails: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F5F5F5",
  },
  searchResultBuilding: {
    fontSize: 13,
    color: AUI_COLORS.primaryGreen,
    fontWeight: "600",
    marginBottom: 4,
  },
  searchResultOffice: {
    fontSize: 13,
    color: "#888",
    fontWeight: "500",
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  noResultsText: {
    fontSize: 16,
    color: "#999",
    fontWeight: "500",
  },
  instructionsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  instructionsText: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
    lineHeight: 24,
  },
});