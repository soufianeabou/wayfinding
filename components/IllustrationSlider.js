import React, { useRef, useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  ScrollView,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AUI_COLORS } from "../constants/colors";

// Import SVG files - react-native-svg-transformer will convert these to React components
import MapIllustration from "../assets/illustrations/undraw_map_cuix.svg";
import LocationIllustration from "../assets/illustrations/undraw_my-current-location_tudq.svg";
import WalkStatsIllustration from "../assets/illustrations/undraw_walk-stats_g34b.svg";
import DestinationIllustration from "../assets/illustrations/undraw_destination_fkst.svg";

const { width, height } = Dimensions.get("window");
const ILLUSTRATION_HEIGHT = height * 0.6;
const CARD_WIDTH = width * 0.7;
const CARD_SPACING = 8;
const SIDE_PADDING = (width - CARD_WIDTH) / 2;
const AUTO_SLIDE_DELAY = 3000; // 3 seconds

const originalIllustrations = [
  { id: 1, Component: MapIllustration },
  { id: 2, Component: LocationIllustration },
  { id: 3, Component: WalkStatsIllustration },
  { id: 4, Component: DestinationIllustration },
];

// Create infinite loop array: [last, ...original, first]
const illustrations = [
  {
    ...originalIllustrations[originalIllustrations.length - 1],
    id: "clone-last",
  },
  ...originalIllustrations,
  { ...originalIllustrations[0], id: "clone-first" },
];

export default function IllustrationSlider() {
  const scrollViewRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [currentIndex, setCurrentIndex] = useState(1); // Start at first real item
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const autoSlideTimerRef = useRef(null);
  const isJumpingRef = useRef(false);

  const cardWidthWithSpacing = CARD_WIDTH + CARD_SPACING;
  const realStartIndex = 1; // First real item index
  const realEndIndex = originalIllustrations.length; // Last real item index

  const scrollToIndex = (index, animated = true) => {
    const targetX = index * cardWidthWithSpacing;
    scrollViewRef.current?.scrollTo({
      x: targetX,
      animated,
    });
  };

  const jumpToRealItem = (offsetX) => {
    if (isJumpingRef.current) return;

    const index = Math.round(offsetX / cardWidthWithSpacing);

    // If at cloned last item (index 0), jump to real last item
    if (index === 0) {
      isJumpingRef.current = true;
      scrollToIndex(realEndIndex, false);
      setCurrentIndex(realEndIndex);
      setTimeout(() => {
        isJumpingRef.current = false;
      }, 50);
    }
    // If at cloned first item (last index), jump to real first item
    else if (index === illustrations.length - 1) {
      isJumpingRef.current = true;
      scrollToIndex(realStartIndex, false);
      setCurrentIndex(realStartIndex);
      setTimeout(() => {
        isJumpingRef.current = false;
      }, 50);
    }
  };

  const startAutoSlide = () => {
    // Clear any existing timer
    if (autoSlideTimerRef.current) {
      clearInterval(autoSlideTimerRef.current);
    }

    // Set up new auto-slide timer
    autoSlideTimerRef.current = setInterval(() => {
      if (!isUserScrolling && !isJumpingRef.current) {
        setCurrentIndex((prevIndex) => {
          let nextIndex = prevIndex + 1;

          // If we're at the last real item, move to cloned first (which will jump to real first)
          if (prevIndex === realEndIndex) {
            nextIndex = illustrations.length - 1;
          }

          scrollToIndex(nextIndex);
          return nextIndex;
        });
      }
    }, AUTO_SLIDE_DELAY);
  };

  const stopAutoSlide = () => {
    if (autoSlideTimerRef.current) {
      clearInterval(autoSlideTimerRef.current);
      autoSlideTimerRef.current = null;
    }
  };

  useEffect(() => {
    // Start at first real item
    setTimeout(() => {
      scrollToIndex(realStartIndex, false);
    }, 100);

    // Start auto-slide on mount
    startAutoSlide();

    // Cleanup on unmount
    return () => {
      stopAutoSlide();
    };
  }, []);

  useEffect(() => {
    // Restart auto-slide when user stops scrolling
    if (!isUserScrolling) {
      stopAutoSlide();
      startAutoSlide();
    } else {
      stopAutoSlide();
    }
  }, [isUserScrolling]);

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: false,
      listener: (event) => {
        if (isJumpingRef.current) return;

        const offsetX = event.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / cardWidthWithSpacing);
        setCurrentIndex(index);
      },
    }
  );

  const handleScrollBeginDrag = () => {
    setIsUserScrolling(true);
  };

  const handleMomentumScrollEnd = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / cardWidthWithSpacing);

    // Check if we need to jump to real items
    jumpToRealItem(offsetX);

    // If not jumping, snap to current position
    if (!isJumpingRef.current) {
      const targetX = index * cardWidthWithSpacing;
      scrollViewRef.current?.scrollTo({
        x: targetX,
        animated: true,
      });
      setCurrentIndex(index);
    }

    // Resume auto-slide after a short delay
    setTimeout(() => {
      setIsUserScrolling(false);
    }, 500);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled={false}
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBeginDrag}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={cardWidthWithSpacing}
        snapToAlignment="start"
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        {illustrations.map(({ id, Component }, index) => {
          const Illustration = Component?.default || Component;

          const inputRange = [
            (index - 1) * cardWidthWithSpacing,
            index * cardWidthWithSpacing,
            (index + 1) * cardWidthWithSpacing,
          ];

          const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.85, 1, 0.85],
            extrapolate: "clamp",
          });

          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.6, 1, 0.6],
            extrapolate: "clamp",
          });

          if (!Illustration || typeof Illustration !== "function") {
            return (
              <Animated.View
                key={`${id}-${index}`}
                style={[
                  styles.card,
                  {
                    transform: [{ scale }],
                    opacity,
                  },
                ]}
              >
                <View style={styles.placeholder} />
              </Animated.View>
            );
          }

          return (
            <Animated.View
              key={`${id}-${index}`}
              style={[
                styles.card,
                {
                  transform: [{ scale }],
                  opacity,
                },
              ]}
            >
              <LinearGradient
                colors={[AUI_COLORS.white, "#F8FCFA"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={styles.cardGradient}
              >
                <View style={styles.illustrationContainer}>
                  <Illustration
                    width={CARD_WIDTH * 0.9}
                    height={ILLUSTRATION_HEIGHT * 0.65}
                  />
                </View>
              </LinearGradient>
            </Animated.View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: ILLUSTRATION_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingLeft: SIDE_PADDING,
    paddingRight: SIDE_PADDING,
    alignItems: "center",
  },
  card: {
    width: CARD_WIDTH,
    height: ILLUSTRATION_HEIGHT * 0.75,
    marginRight: CARD_SPACING,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: AUI_COLORS.primaryGreen,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  cardGradient: {
    flex: 1,
    borderRadius: 24,
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  illustrationContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  placeholder: {
    width: "100%",
    height: "100%",
    backgroundColor: AUI_COLORS.lightGreen,
    opacity: 0.2,
    borderRadius: 24,
  },
});
