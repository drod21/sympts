import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryPillButton } from "@/components/onboarding/onboarding-primitives";
import { useOnboarding } from "@/components/onboarding/onboarding-store";
import { CircularProgressRing, EmotionVesselSvg } from "@/components/onboarding/organic-shapes";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { WebBadge } from "@/components/web-badge";
import { QUADRANTS } from "@/constants/onboarding-data";
import { BottomTabInset, Fonts, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export default function HomeScreen() {
  const theme = useTheme();
  const { lastCheckIn, resetOnboarding } = useOnboarding();

  const emotion = lastCheckIn?.emotion ?? null;
  const quad = emotion ? QUADRANTS[emotion.quadrant] : QUADRANTS["high-pleasant"];
  const allTags = [
    ...(lastCheckIn?.activities ?? []),
    ...(lastCheckIn?.companions ?? []),
    ...(lastCheckIn?.location ?? []),
  ];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroHeader}>
            <Text
              accessibilityRole="header"
              style={[styles.heroTitle, { color: theme.text, fontFamily: Fonts.serif }]}
            >
              How are you feeling right now?
            </Text>
          </View>

          {/* Main check-in ring (inspired by 0:57 post-onboarding home view) */}
          <Pressable
            onPress={resetOnboarding}
            accessibilityRole="button"
            accessibilityLabel="Start a new check-in or replay onboarding"
            style={styles.ringWrapper}
          >
            <CircularProgressRing
              size={220}
              strokeWidth={22}
              progress={emotion ? 0.68 : 0.25}
              color={quad.color}
              trackColor={theme.backgroundElement}
              animateOnMount={false}
            />
            <View style={styles.ringCenterContent} pointerEvents="none">
              <View style={[styles.plusCircle, { backgroundColor: theme.text }]}>
                <Text style={[styles.plusGlyph, { color: theme.background }]}>+</Text>
              </View>
              <ThemedText type="smallBold">Check in</ThemedText>
            </View>
          </Pressable>

          {/* Latest check-in summary card */}
          {emotion ? (
            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.backgroundSelected,
                },
              ]}
            >
              <View style={styles.summaryTopRow}>
                <EmotionVesselSvg quadrant={emotion.quadrant} color={quad.color} size={44} />
                <View style={styles.summaryTitleCol}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Latest check-in
                  </ThemedText>
                  <Text
                    style={[styles.summaryEmotion, { color: theme.text, fontFamily: Fonts.serif }]}
                  >
                    {emotion.label}
                  </Text>
                </View>
              </View>

              <ThemedText type="small" themeColor="textSecondary">
                {emotion.definition}
              </ThemedText>

              {lastCheckIn?.note ? (
                <Text
                  selectable
                  style={[styles.summaryNote, { color: theme.text, fontFamily: Fonts.sans }]}
                >
                  “{lastCheckIn.note}”
                </Text>
              ) : null}

              {allTags.length > 0 ? (
                <View style={styles.tagRow}>
                  {allTags.map((tag) => (
                    <View
                      key={tag}
                      style={[styles.tagPill, { backgroundColor: theme.backgroundSelected }]}
                    >
                      <Text style={[styles.tagText, { color: theme.text, fontFamily: Fonts.sans }]}>
                        {tag}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={styles.replayWrap}>
            <PrimaryPillButton label="Replay Onboarding" onPress={resetOnboarding} />
          </View>

          {Platform.OS === "web" && <WebBadge />}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
  },
  safeArea: {
    flex: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.four,
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.four,
  },
  heroHeader: {
    width: "100%",
    alignItems: "center",
  },
  heroTitle: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: -0.4,
    maxWidth: 320,
  },
  ringWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  ringCenterContent: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  plusCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  plusGlyph: {
    fontSize: 24,
    fontWeight: "600",
    lineHeight: 26,
  },
  summaryCard: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 24,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  summaryTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
  },
  summaryTitleCol: {
    flex: 1,
  },
  summaryEmotion: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: "600",
  },
  summaryNote: {
    fontSize: 14,
    lineHeight: 20,
    fontStyle: "italic",
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    paddingTop: Spacing.one,
  },
  tagPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "600",
  },
  replayWrap: {
    width: "100%",
    maxWidth: 420,
  },
});
