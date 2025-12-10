import React, { useState, useRef, useEffect, useMemo } from "react";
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
  Keyboard,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import MapView, { Marker, Polyline } from "react-native-maps";
import { AUI_COLORS } from "../constants/colors";
import { BUILDINGS } from "../constants/buildings";
import ChevronDownIcon from "../components/ChevronDownIcon";
import BackArrowIcon from "../components/BackArrowIcon";
import OFFICES_DATA from "../constants/offices.json";
import ROUTES_FROM_B4 from "../constants/routesFromBuilding4.json";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");
const PICKER_HEIGHT = SCREEN_HEIGHT * 0.75;

export default function MapScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);

  const TOP_BANNER_HEIGHT = insets.top + 72;

  const [selectedOrigin, setSelectedOrigin] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [activePicker, setActivePicker] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [showOfficesModal, setShowOfficesModal] = useState(false);
  const [professorSearchQuery, setProfessorSearchQuery] = useState("");
  const [professorSearchResults, setProfessorSearchResults] = useState([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedProfessor, setSelectedProfessor] = useState(null);
  const [professorDetailCard, setProfessorDetailCard] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [defaultOfficeBuildings, setDefaultOfficeBuildings] = useState([]);

  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const officesSlideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const officesOpacityAnim = useRef(new Animated.Value(0)).current;
  const profCardSlide = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const profCardOpacity = useRef(new Animated.Value(0)).current;

  const filteredBuildings = useMemo(() => {
    if (!searchText.trim()) return BUILDINGS;
    const lower = searchText.toLowerCase();
    return BUILDINGS.filter((b) => b.name.toLowerCase().includes(lower));
  }, [searchText]);

  const displayedMarkers = useMemo(() => {
    const markers = [];
    const ids = new Set();

    // Always show building 4 (the hub)
    const building4 = BUILDINGS.find((b) => b.id === "building_4");
    if (building4) {
      markers.push(building4);
      ids.add(building4.id);
    }

    // Show all buildings that have routes from building 4
    const routeBuildingIds = Object.keys(ROUTES_FROM_B4);
    routeBuildingIds.forEach((buildingId) => {
      // Find the building in BUILDINGS array
      const building = BUILDINGS.find((b) => b.id === buildingId);
      if (building && !ids.has(building.id)) {
        markers.push(building);
        ids.add(building.id);
      }
    });

    // Add selected origin if not already included
    if (selectedOrigin && !ids.has(selectedOrigin.id)) {
      markers.push(selectedOrigin);
      ids.add(selectedOrigin.id);
    }

    // Add selected destination if not already included
    if (selectedDestination && !ids.has(selectedDestination.id)) {
      markers.push(selectedDestination);
      ids.add(selectedDestination.id);
    }

    // Add professor's building if not already included
    if (selectedProfessor && selectedProfessor.building && !ids.has(selectedProfessor.building.id)) {
      markers.push(selectedProfessor.building);
      ids.add(selectedProfessor.building.id);
    }

    // Add selected building if not already included
    if (selectedBuilding && !ids.has(selectedBuilding.id)) {
      markers.push(selectedBuilding);
      ids.add(selectedBuilding.id);
    }

    return markers;
  }, [
    selectedOrigin,
    selectedDestination,
    selectedProfessor,
    selectedBuilding,
  ]);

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

  useEffect(() => {
    if (selectedOrigin?.id === "building_4" && selectedDestination?.id) {
      const destId = selectedDestination.id;
      const path = ROUTES_FROM_B4[destId];
      if (path) {
        setRouteCoordinates(
          path.map((coord) => ({
            longitude: coord[0],
            latitude: coord[1],
          }))
        );
      } else {
        setRouteCoordinates([]);
      }
    } else {
      setRouteCoordinates([]);
    }
  }, [selectedOrigin, selectedDestination]);

  const openPicker = (type) => {
    setActivePicker(type);
  };

  const closePicker = () => {
    setActivePicker(null);
  };

  const selectBuilding = (building) => {
    if (building.isDisabled) return;

    if (activePicker === "origin") {
      const activeHub = BUILDINGS.find((b) => b.isHub && !b.isDisabled);
      setSelectedOrigin(activeHub);
    } else if (activePicker === "destination") {
      setSelectedDestination(building);
    }
    Keyboard.dismiss();
    closePicker();
  };

  const handleBackPress = () => {
    setSelectedOrigin(null);
    setSelectedDestination(null);

    if (mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: 33.53878149774855,
          longitude: -5.105949411231093,
          latitudeDelta: 0.0025,
          longitudeDelta: 0.0025,
        },
        500
      );
    }
  };

  const awaitDirections = async (from, to) => {
    try {
      const res = await fetch(
        `https://api.mapbox.com/directions/v5/mapbox/walking/${from.longitude},${from.latitude};${to.longitude},${to.latitude}?geometries=geojson&access_token=pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjbG9oZ3F3eTAwMDB5MmxwY3F6cXh5eXh5In0.fake`
      );
      const data = await res.json();
      return data.routes?.[0]?.geometry?.coordinates || [];
    } catch {
      return [];
    }
  };

  const extractBuildingNumber = (buildingId) => {
    const patterns = [/building[_\s]*(\d+)/i, /^building[_\s]*(\d+)/i, /(\d+)/];

    for (const pattern of patterns) {
      const match = buildingId.match(pattern);
      if (match) {
        return match[1];
      }
    }
    return null;
  };

  const getOfficesForBuilding = (building) => {
    const buildingNumber = extractBuildingNumber(building.id);
    if (!buildingNumber) return [];

    const officesByCategory = {};

    OFFICES_DATA.forEach((category) => {
      category.items.forEach((item) => {
        // Compare as strings to ensure type matching
        if (String(item.BUILDING) === String(buildingNumber)) {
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
    if (selectedProfessor && selectedProfessor.building.id === building.id) {
      setSelectedBuilding(building);
      setShowOfficesModal(true);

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
      return;
    }

    const offices = getOfficesForBuilding(building);
    if (Object.keys(offices).length > 0) {
      setSelectedBuilding(building);
      setSelectedProfessor(null);
      setShowOfficesModal(true);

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
      setSelectedProfessor(null);
    });
  };

  const buildingOffices = selectedBuilding
    ? getOfficesForBuilding(selectedBuilding)
    : {};

  const searchProfessors = (query) => {
    if (!query.trim()) {
      setProfessorSearchResults([]);
      return;
    }

    const lowerQuery = query.toLowerCase().trim();
    const results = [];
    const seenNames = new Set();

    OFFICES_DATA.forEach((category) => {
      category.items.forEach((item) => {
        const name = item.NAME ? item.NAME.toLowerCase() : "";
        if (name.includes(lowerQuery)) {
          if (!seenNames.has(name)) {
            seenNames.add(name);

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
    Keyboard.dismiss();

    setProfessorDetailCard(professor);

    Animated.parallel([
      Animated.timing(profCardSlide, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(profCardOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleGoFromProfessorCard = () => {
    const building4 = BUILDINGS.find((b) => b.id === "building_4");
    if (!building4) return;

    setSelectedOrigin(building4);
    setSelectedDestination(professorDetailCard.building);

    Animated.parallel([
      Animated.timing(profCardSlide, {
        toValue: SCREEN_HEIGHT,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(profCardOpacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setProfessorDetailCard(null);
    });

    if (mapRef.current && professorDetailCard.building) {
      mapRef.current.fitToCoordinates(
        [
          { latitude: building4.latitude, longitude: building4.longitude },
          {
            latitude: professorDetailCard.building.latitude,
            longitude: professorDetailCard.building.longitude,
          },
        ],
        {
          edgePadding: { top: 100, right: 80, bottom: 300, left: 80 },
          animated: true,
        }
      );
    }
  };

  const pickerTitle = activePicker === "origin" ? "Where from?" : "Where to?";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {!(selectedOrigin && selectedDestination) && (
        <View
          style={[styles.professorSearchContainer, { top: insets.top + 16 }]}
        >
          <View style={styles.professorSearchWrapper}>
            <Text style={styles.professorSearchIcon}>🔍</Text>
            <TextInput
              style={styles.professorSearchInput}
              placeholder="Search professor by name..."
              placeholderTextColor="#999"
              value={professorSearchQuery}
              onChangeText={handleProfessorSearchChange}
              onFocus={() => {
                if (isSearchFocused && professorSearchQuery.trim() === "") {
                  setIsSearchFocused(false);
                  setProfessorSearchResults([]);
                } else {
                  setIsSearchFocused(true);
                }
              }}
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

          {isSearchFocused &&
            professorSearchQuery.trim() &&
            professorSearchResults.length > 0 && (
              <View
                style={styles.searchResultsDropdown}
                pointerEvents="box-none"
              >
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
                          <Text style={styles.searchResultDesignation}>
                            {item.DESIGNATION}
                          </Text>
                        )}
                        <View style={styles.searchResultDetails}>
                          {item.building && (
                            <Text style={styles.searchResultBuilding}>
                              📍 {item.building.name}
                            </Text>
                          )}
                          {item.OFFICE && (
                            <Text style={styles.searchResultOffice}>
                              🚪 {item.OFFICE}
                            </Text>
                          )}
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}
                />
              </View>
            )}

          {isSearchFocused &&
            professorSearchQuery.trim() &&
            professorSearchResults.length === 0 && (
              <View
                style={styles.searchResultsDropdown}
                pointerEvents="box-none"
              >
                <View style={styles.noResultsContainer}>
                  <Text style={styles.noResultsText}>No professors found</Text>
                </View>
              </View>
            )}
        </View>
      )}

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

      {!activePicker && !isSearchFocused && (
        <View style={styles.pickerContainer}>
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
              <Text
                style={[
                  styles.pickerValue,
                  !selectedOrigin && styles.placeholder,
                ]}
                numberOfLines={1}
              >
                {selectedOrigin?.name || "Select starting point"}
              </Text>
            </View>
            <ChevronDownIcon color="#666" size={20} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.pickerButton}
            onPress={() => openPicker("destination")}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: "#E8F5E9" }]}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: AUI_COLORS.primaryGreen },
                ]}
              />
            </View>
            <View style={styles.pickerTextContainer}>
              <Text style={styles.pickerLabel}>To</Text>
              <Text
                style={[
                  styles.pickerValue,
                  !selectedDestination && styles.placeholder,
                ]}
                numberOfLines={1}
              >
                {selectedDestination?.name || "Select destination"}
              </Text>
            </View>
            <ChevronDownIcon color="#666" size={20} />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          mapType="satellite"
          initialRegion={{
            latitude: 33.53878149774855,
            longitude: -5.105949411231093,
            latitudeDelta: 0.0025,
            longitudeDelta: 0.0025,
          }}
        >
          {displayedMarkers.map((building) => {
            const isOrigin =
              selectedOrigin && building.id === selectedOrigin.id;
            const isDestination =
              selectedDestination && building.id === selectedDestination.id;
            const isRoutingMarker = isOrigin || isDestination;

            return (
              <Marker
                key={building.id}
                coordinate={{
                  latitude: building.latitude,
                  longitude: building.longitude,
                }}
                title={building.name}
                anchor={{ x: 0.5, y: 0.5 }}
                centerOffset={{ x: 0, y: 0 }}
                onPress={() => handleMarkerPress(building)}
              >
                {isRoutingMarker ? (
                  <View
                    style={{
                      width: isOrigin ? 26 : 30,
                      height: isOrigin ? 26 : 30,
                      backgroundColor: isOrigin ? "#60a5fa" : "#2563eb",
                      borderRadius: isOrigin ? 13 : 15,
                      borderWidth: 3,
                      borderColor: "#fff",
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.3,
                      shadowRadius: 3,
                      elevation: 6,
                    }}
                  />
                ) : (
                  <View
                    style={{
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        backgroundColor: "#fff",
                        borderRadius: 16,
                        borderWidth: 2,
                        borderColor: "#2563eb",
                        alignItems: "center",
                        justifyContent: "center",
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.3,
                        shadowRadius: 3,
                        elevation: 6,
                      }}
                    >
                      <Text style={{ fontSize: 18 }}>🏢</Text>
                    </View>
                    <View
                      style={{
                        width: 0,
                        height: 0,
                        borderLeftWidth: 6,
                        borderRightWidth: 6,
                        borderTopWidth: 8,
                        borderLeftColor: "transparent",
                        borderRightColor: "transparent",
                        borderTopColor: "#2563eb",
                        marginTop: -2,
                      }}
                    />
                  </View>
                )}
              </Marker>
            );
          })}
          {routeCoordinates.length > 0 && (
            <Polyline
              coordinates={routeCoordinates}
              strokeColor="#2563eb"
              strokeWidth={6}
              lineCap="round"
              lineJoin="round"
            />
          )}
        </MapView>
      </View>

      <Modal
        visible={!!activePicker}
        transparent
        animationType="none"
        onRequestClose={closePicker}
        statusBarTranslucent
      >
        <View style={styles.modalContainer}>
          <Animated.View
            style={[styles.modalOverlay, { opacity: opacityAnim }]}
          >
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
              <View style={styles.sheetHeader}>
                <View style={styles.dragHandle} />
                <View style={styles.headerTopRow}>
                  <Text style={styles.sheetTitle}>{pickerTitle}</Text>
                  <TouchableOpacity
                    onPress={closePicker}
                    style={styles.closeButton}
                  >
                    <Text style={styles.closeText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </View>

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

              <FlatList
                data={filteredBuildings}
                keyExtractor={(item) => item.id.toString()}
                style={styles.list}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => {
                  const isOriginPicker = activePicker === "origin";
                  const isHub = item.isHub === true;

                  if (isOriginPicker && !isHub) return null;

                  if (
                    !isOriginPicker &&
                    !ROUTES_FROM_B4.hasOwnProperty(item.id)
                  )
                    return null;

                  const isSelected =
                    (isOriginPicker && selectedOrigin?.id === item.id) ||
                    (!isOriginPicker && selectedDestination?.id === item.id);

                  const isDisabled = item.isDisabled === true;

                  return (
                    <TouchableOpacity
                      style={[
                        styles.sheetItem,
                        isSelected && styles.sheetItemSelected,
                        isDisabled && { opacity: 0.6 },
                      ]}
                      onPress={() => !isDisabled && selectBuilding(item)}
                      activeOpacity={isDisabled ? 1 : 0.7}
                      disabled={isDisabled}
                    >
                      <Text
                        style={[
                          styles.sheetItemText,
                          { fontSize: 16, paddingLeft: 8 },
                          isSelected && {
                            fontWeight: "700",
                            color: AUI_COLORS.primaryGreen,
                          },
                          isDisabled && { color: "#999", fontStyle: "italic" },
                        ]}
                        numberOfLines={2}
                      >
                        {item.name}
                      </Text>

                      <View style={{ marginLeft: "auto", paddingRight: 12 }}>
                        {isSelected && (
                          <Text style={{ fontSize: 20 }}>Checkmark</Text>
                        )}
                        {isDisabled && (
                          <Text
                            style={{
                              color: "#999",
                              fontSize: 12,
                              fontStyle: "italic",
                            }}
                          >
                            Coming soon
                          </Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                }}
              />
            </KeyboardAvoidingView>
          </Animated.View>
        </View>
      </Modal>

      <Modal
        visible={showOfficesModal}
        transparent
        animationType="none"
        onRequestClose={closeOfficesModal}
        statusBarTranslucent
      >
        <View style={styles.modalContainer}>
          <Animated.View
            style={[styles.modalOverlay, { opacity: officesOpacityAnim }]}
          >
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
                transform: [{ translateY: officesSlideAnim }],
              },
            ]}
          >
            {selectedProfessor ? (
              <View style={{ flex: 1 }}>
                <View style={styles.officesHeader}>
                  <View style={styles.dragHandle} />
                  <View style={styles.headerTopRow}>
                    <View style={styles.headerTitleContainer}>
                      <Text style={styles.officesTitle}>Professor Details</Text>
                    </View>
                    <TouchableOpacity
                      onPress={closeOfficesModal}
                      style={styles.closeButton}
                    >
                      <Text style={styles.closeText}>Close</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={{ padding: 24 }}>
                  <View style={styles.officeCard}>
                    <View style={styles.officeCardHeader}>
                      <View style={styles.officeIcon}>
                        <Text style={styles.officeIconText}>👤</Text>
                      </View>
                      <View style={styles.officeInfo}>
                        <Text style={styles.officeName}>
                          {selectedProfessor.NAME}
                        </Text>
                        {selectedProfessor.DESIGNATION && (
                          <Text style={styles.officeDesignation}>
                            {selectedProfessor.DESIGNATION}
                          </Text>
                        )}
                      </View>
                    </View>

                    <View style={styles.officeDetails}>
                      {selectedProfessor.building && (
                        <View style={styles.officeDetailRow}>
                          <Text style={styles.officeDetailLabel}>
                            📍 Building:
                          </Text>
                          <Text style={styles.officeDetailValue}>
                            {selectedProfessor.building.name}
                          </Text>
                        </View>
                      )}
                      {selectedProfessor.EXT && (
                        <View style={styles.officeDetailRow}>
                          <Text style={styles.officeDetailLabel}>📞 Ext:</Text>
                          <Text style={styles.officeDetailValue}>
                            {selectedProfessor.EXT}
                          </Text>
                        </View>
                      )}
                      {selectedProfessor.OFFICE && (
                        <View style={styles.officeDetailRow}>
                          <Text style={styles.officeDetailLabel}>
                            🚪 Office:
                          </Text>
                          <Text style={styles.officeDetailValue}>
                            {selectedProfessor.OFFICE}
                          </Text>
                        </View>
                      )}
                      {selectedProfessor.Email && (
                        <View style={styles.officeDetailRow}>
                          <Text style={styles.officeDetailLabel}>
                            ✉️ Email:
                          </Text>
                          <Text style={styles.officeDetailValue}>
                            {selectedProfessor.Email}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>

                  <TouchableOpacity
                    style={{
                      backgroundColor: "#2563eb",
                      paddingVertical: 16,
                      borderRadius: 16,
                      alignItems: "center",
                      marginTop: 24,
                      marginBottom: 24,
                      shadowColor: "#2563eb",
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.3,
                      shadowRadius: 8,
                      elevation: 8,
                    }}
                    onPress={() => {
                      console.log("Path will be displayed");
                      closeOfficesModal();
                    }}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontWeight: "700",
                        fontSize: 18,
                      }}
                    >
                      Go
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <>
                <View style={styles.officesHeader}>
                  <View style={styles.dragHandle} />
                  <View style={styles.headerTopRow}>
                    <View style={styles.headerTitleContainer}>
                      <Text style={styles.officesTitle}>
                        {selectedBuilding?.name || "Offices"}
                      </Text>
                      <Text style={styles.officesSubtitle}>
                        {Object.values(buildingOffices).reduce(
                          (sum, items) => sum + items.length,
                          0
                        )}{" "}
                        offices found
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={closeOfficesModal}
                      style={styles.closeButton}
                    >
                      <Text style={styles.closeText}>Close</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <FlatList
                  data={Object.entries(buildingOffices)}
                  keyExtractor={([category]) => category}
                  style={styles.officesList}
                  contentContainerStyle={styles.officesListContent}
                  showsVerticalScrollIndicator={false}
                  renderItem={({ item }) => {
                    const [category, offices] = item;

                    return (
                      <View style={styles.categorySection}>
                        <View style={styles.categoryHeader}>
                          <Text style={styles.categoryTitle}>{category}</Text>
                          <Text style={styles.categoryCount}>
                            {offices.length}
                          </Text>
                        </View>
                        {offices.map((office, index) => (
                          <View key={index} style={styles.officeCard}>
                            <View style={styles.officeCardHeader}>
                              <View style={styles.officeIcon}>
                                <Text style={styles.officeIconText}>👤</Text>
                              </View>
                              <View style={styles.officeInfo}>
                                <Text style={styles.officeName}>
                                  {office.NAME}
                                </Text>
                                {office.DESIGNATION && (
                                  <Text style={styles.officeDesignation}>
                                    {office.DESIGNATION}
                                  </Text>
                                )}
                              </View>
                            </View>

                            <View style={styles.officeDetails}>
                              {office.OFFICE && (
                                <View style={styles.officeDetailRow}>
                                  <Text style={styles.officeDetailLabel}>
                                    🚪 Office:
                                  </Text>
                                  <Text style={styles.officeDetailValue}>
                                    {office.OFFICE}
                                  </Text>
                                </View>
                              )}
                              {office.EXT && (
                                <View style={styles.officeDetailRow}>
                                  <Text style={styles.officeDetailLabel}>
                                    📞 Ext:
                                  </Text>
                                  <Text style={styles.officeDetailValue}>
                                    {office.EXT}
                                  </Text>
                                </View>
                              )}
                              {office.Email && (
                                <View style={styles.officeDetailRow}>
                                  <Text style={styles.officeDetailLabel}>
                                    ✉️ Email:
                                  </Text>
                                  <Text style={styles.officeDetailValue}>
                                    {office.Email}
                                  </Text>
                                </View>
                              )}
                            </View>
                          </View>
                        ))}
                      </View>
                    );
                  }}
                />
              </>
            )}
          </Animated.View>
        </View>
      </Modal>

      <Modal visible={!!professorDetailCard} transparent animationType="none">
        <View style={styles.modalContainer}>
          <Animated.View
            style={[styles.modalOverlay, { opacity: profCardOpacity }]}
            pointerEvents={professorDetailCard ? "auto" : "none"}
          >
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => {
                Animated.parallel([
                  Animated.timing(profCardSlide, {
                    toValue: SCREEN_HEIGHT,
                    duration: 300,
                    useNativeDriver: true,
                  }),
                  Animated.timing(profCardOpacity, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                  }),
                ]).start(() => setProfessorDetailCard(null));
              }}
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.officesSheet,
              {
                transform: [{ translateY: profCardSlide }],
              },
            ]}
          >
            {professorDetailCard && (
              <View style={{ flex: 1, padding: 24, paddingTop: 12 }}>
                <View style={styles.dragHandle} />

                <Text style={styles.officesTitle}>
                  {professorDetailCard.NAME}
                </Text>
                {professorDetailCard.DESIGNATION && (
                  <Text
                    style={{ fontSize: 16, color: "#666", marginBottom: 16 }}
                  >
                    {professorDetailCard.DESIGNATION}
                  </Text>
                )}

                <View style={{ marginBottom: 24 }}>
                  <Text
                    style={{ fontSize: 15, color: "#444", marginBottom: 6 }}
                  >
                    Location: {professorDetailCard.building?.name || "Unknown"}
                  </Text>
                  {professorDetailCard.OFFICE && (
                    <Text style={{ fontSize: 15, color: "#444" }}>
                      Office: {professorDetailCard.OFFICE}
                    </Text>
                  )}
                </View>

                <TouchableOpacity
                  style={{
                    backgroundColor: AUI_COLORS.primaryGreen,
                    paddingVertical: 18,
                    borderRadius: 20,
                    alignItems: "center",
                  }}
                  onPress={handleGoFromProfessorCard}
                >
                  <Text
                    style={{ color: "#fff", fontSize: 20, fontWeight: "700" }}
                  >
                    Go Now
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{ marginTop: 16, alignItems: "center" }}
                  onPress={() => {
                    Animated.parallel([
                      Animated.timing(profCardSlide, {
                        toValue: SCREEN_HEIGHT,
                        duration: 300,
                        useNativeDriver: true,
                      }),
                      Animated.timing(profCardOpacity, {
                        toValue: 0,
                        duration: 250,
                        useNativeDriver: true,
                      }),
                    ]).start(() => setProfessorDetailCard(null));
                  }}
                >
                  <Text style={{ color: "#999", fontSize: 16 }}>Cancel</Text>
                </TouchableOpacity>
              </View>
            )}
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
  map: { width: "100%", height: "105%", flex: 1 },

  modalContainer: {
    flex: 1,
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  pickerSheet: {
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
  officesSheet: {
    position: "absolute",
    bottom: 0,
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
    maxHeight: "85%",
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
  sheetItemDisabled: {
    backgroundColor: "#f9f9f9",
  },
  sheetItemTextDisabled: {
    color: "#aaa",
    fontStyle: "italic",
  },
});
