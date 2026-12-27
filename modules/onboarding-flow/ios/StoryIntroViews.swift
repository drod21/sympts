import SwiftUI

// MARK: - Welcome (Intro Step 1, 00:00)

struct WelcomeStepView: View {
  let palette: OnboardingPalette
  let onNext: () -> Void

  var body: some View {
    VStack(spacing: 0) {
      Spacer()
      WelcomeMascotsView(strokeColor: palette.text)
      Spacer()
      VStack(spacing: 20) {
        Text("A calmer way to check in with yourself")
          .font(.system(size: 30, weight: .semibold, design: .serif))
          .multilineTextAlignment(.center)
          .foregroundStyle(palette.text)
          .accessibilityAddTraits(.isHeader)
          .staggeredEntrance(delay: 0.14)

        PrimaryPillButton(label: "Get Started", palette: palette, action: onNext)
          .staggeredEntrance(delay: 0.24)
      }
      .padding(.horizontal, 24)
      .padding(.bottom, 24)
    }
  }
}

// MARK: - Story 1: Vocabulary (Intro Step 2, 00:01–00:04)
// 4 glowing quadrant circles bloom outward into an organic drifting emotion cluster.

struct StoryWordsStepView: View {
  let palette: OnboardingPalette
  let onNext: () -> Void

  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var bloomed = false

  private let previewEmotions: [Emotion] = [
    OnboardingCatalog.emotions[2],  // Restless (red)
    OnboardingCatalog.emotions[5],  // Tense (red)
    OnboardingCatalog.emotions[9],  // Energized (yellow)
    OnboardingCatalog.emotions[10], // Excited (yellow)
    OnboardingCatalog.emotions[7],  // Concerned (red)
    OnboardingCatalog.emotions[8],  // Uneasy (red)
    OnboardingCatalog.emotions[13], // Focused (yellow - hero center)
    OnboardingCatalog.emotions[14], // Motivated (yellow)
    OnboardingCatalog.emotions[19], // Bored (blue)
    OnboardingCatalog.emotions[20], // Disconnected (blue)
    OnboardingCatalog.emotions[27], // Calm (green)
    OnboardingCatalog.emotions[28], // At Ease (green)
    OnboardingCatalog.emotions[22], // Down (blue)
    OnboardingCatalog.emotions[23], // Lonely (blue)
    OnboardingCatalog.emotions[31], // Peaceful (green)
    OnboardingCatalog.emotions[32], // Grateful (green)
  ]

  var body: some View {
    VStack(spacing: 0) {
      GeometryReader { geo in
        let center = CGPoint(x: geo.size.width / 2, y: geo.size.height / 2 + 8)
        let spacingX: CGFloat = min(92, (geo.size.width - 32) / 4)
        let spacingY: CGFloat = 86

        TimelineView(.animation(paused: reduceMotion || !bloomed)) { context in
          let t = (reduceMotion || !bloomed) ? 0.0 : context.date.timeIntervalSinceReferenceDate
          let driftX = sin(t * 0.85) * 14
          let driftY = cos(t * 0.72) * 10
          let focalX = center.x + sin(t * 0.9) * 38
          let focalY = center.y + cos(t * 0.75) * 28

          ZStack {
            // Phase 0: 4 quadrant circles clustered tightly in the center (00:01.000)
            if !bloomed && !reduceMotion {
              ForEach(Array(Quadrant.allCases.enumerated()), id: \.element.id) { idx, quad in
                let qx: CGFloat = (idx % 2 == 0) ? -44 : 44
                let qy: CGFloat = (idx < 2) ? -44 : 44
                Circle()
                  .fill(quad.color)
                  .frame(width: 82, height: 82)
                  .position(x: center.x + qx, y: center.y + qy)
                  .transition(.scale(scale: 1.4).combined(with: .opacity))
              }
            }

            // Phase 1: 16 emotion bubbles blooming radially with elastic focal magnification
            ForEach(Array(previewEmotions.enumerated()), id: \.element.id) { idx, emotion in
              let col = idx % 4
              let row = idx / 4
              let staggerX: CGFloat = row.isMultiple(of: 2) ? -8 : 10
              let targetX = center.x + (CGFloat(col) - 1.5) * spacingX + staggerX + driftX
              let targetY = center.y + (CGFloat(row) - 1.5) * spacingY + driftY

              let originOffset = quadrantOrigin(for: emotion.quadrant, center: center)
              let posX = (bloomed || reduceMotion) ? targetX : originOffset.x
              let posY = (bloomed || reduceMotion) ? targetY : originOffset.y

              let dist = hypot(posX - focalX, posY - focalY)
              let proximity = max(0, 1 - dist / 170)
              let isHero = emotion.id == "focused"
              let baseSize: CGFloat = isHero ? 88 : 74
              let dynamicScale: CGFloat = reduceMotion
                ? (isHero ? 1.12 : 1.0)
                : (bloomed ? (0.86 + proximity * 0.30 + (isHero ? 0.08 : 0)) : 0.42)

              ZStack {
                if isHero && (bloomed || reduceMotion) {
                  EmotionVesselView(quadrant: emotion.quadrant, size: baseSize + 6)
                } else {
                  Circle()
                    .fill(emotion.quadrant.color.opacity(palette.colorScheme == .dark ? 0.72 : 0.84))
                    .frame(width: baseSize, height: baseSize)
                }

                Text(emotion.label)
                  .font(.system(size: isHero ? 13 : 11, weight: isHero ? .bold : .semibold))
                  .foregroundStyle(palette.onAccent)
                  .lineLimit(1)
                  .minimumScaleFactor(0.8)
                  .padding(.horizontal, 5)
              }
              .scaleEffect(dynamicScale)
              .opacity(bloomed || reduceMotion ? 1.0 : 0.0)
              .position(x: posX, y: posY)
              .zIndex(isHero ? 15 : Double(proximity * 10))
            }
          }
          .frame(maxWidth: .infinity, maxHeight: .infinity)
          .clipped()
        }
      }
      .allowsHitTesting(false)
      .accessibilityHidden(true)

      VStack(spacing: 20) {
        Text("Find precise words for how you feel")
          .font(.system(size: 30, weight: .semibold, design: .serif))
          .multilineTextAlignment(.center)
          .foregroundStyle(palette.text)
          .accessibilityAddTraits(.isHeader)
          .staggeredEntrance(delay: 0.32)

        PrimaryPillButton(label: "Continue", palette: palette, action: onNext)
          .staggeredEntrance(delay: 0.42)
      }
      .padding(.horizontal, 24)
      .padding(.top, 24)
      .padding(.bottom, 24)
      .background(
        RoundedRectangle(cornerRadius: 28, style: .continuous)
          .fill(palette.background.opacity(0.94))
      )
    }
    .task {
      if reduceMotion {
        bloomed = true
        return
      }
      try? await Task.sleep(for: .milliseconds(260))
      guard !Task.isCancelled else { return }
      withAnimation(.spring(response: 0.64, dampingFraction: 0.78)) {
        bloomed = true
      }
    }
  }

  private func quadrantOrigin(for quadrant: Quadrant, center: CGPoint) -> CGPoint {
    switch quadrant {
    case .highUnpleasant: CGPoint(x: center.x - 44, y: center.y - 44)
    case .highPleasant: CGPoint(x: center.x + 44, y: center.y - 44)
    case .lowUnpleasant: CGPoint(x: center.x - 44, y: center.y + 44)
    case .lowPleasant: CGPoint(x: center.x + 44, y: center.y + 44)
    }
  }
}

// MARK: - Story 2: Patterns (Intro Step 3, 00:07–00:09)
// Centered dots -> morph into colored vessels -> slide left as bars expand in cascade.

private struct PatternBarRowView: View {
  let item: StoryPatternBar
  let index: Int
  let phase: Int // 0 = centered dot, 1 = morphed vessel, 2 = slid left + bar expanded
  let palette: OnboardingPalette

  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  private var quadrantForBar: Quadrant {
    switch index {
    case 0, 2: .highPleasant
    case 1: .lowPleasant
    case 3: .highUnpleasant
    default: .lowUnpleasant
    }
  }

  var body: some View {
    let effectivePhase = reduceMotion ? 2 : phase

    HStack(spacing: 12) {
      ZStack {
        if effectivePhase >= 1 {
          EmotionVesselShape(quadrant: quadrantForBar)
            .fill(item.color)
            .frame(width: 28, height: 28)
            .transition(.scale(scale: 0.5).combined(with: .opacity))
        } else {
          Circle()
            .fill(item.color)
            .frame(width: 14, height: 14)
        }
      }
      .frame(width: 28, height: 28)
      .offset(x: effectivePhase < 2 ? 128 : 0)

      GeometryReader { geo in
        ZStack(alignment: .leading) {
          RoundedRectangle(cornerRadius: 10, style: .continuous)
            .fill(palette.backgroundElement)

          RoundedRectangle(cornerRadius: 10, style: .continuous)
            .fill(palette.backgroundSelected)
            .frame(width: effectivePhase >= 2 ? geo.size.width * item.ratio : 0)

          HStack {
            Text(item.label)
              .font(.system(size: 14, weight: .semibold))
              .foregroundStyle(palette.text)
            Spacer()
            Text("\(item.count)")
              .font(.system(size: 13, weight: .semibold).monospacedDigit())
              .foregroundStyle(palette.textSecondary)
          }
          .padding(.horizontal, 12)
        }
        .opacity(effectivePhase >= 2 ? 1 : 0)
        .scaleEffect(x: effectivePhase >= 2 ? 1 : 0.25, y: 1, anchor: .leading)
      }
      .frame(height: 38)
    }
    .animation(
      reduceMotion
        ? nil
        : .spring(response: 0.50, dampingFraction: 0.82).delay(Double(index) * 0.065),
      value: phase
    )
  }
}

struct StoryPatternsStepView: View {
  let palette: OnboardingPalette
  let onNext: () -> Void

  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var phase = 0

  var body: some View {
    VStack(spacing: 0) {
      Spacer()
      VStack(spacing: 12) {
        ForEach(Array(OnboardingCatalog.storyPatternBars.enumerated()), id: \.element.id) { idx, item in
          PatternBarRowView(item: item, index: idx, phase: phase, palette: palette)
        }
      }
      .frame(maxWidth: 320)
      .padding(.horizontal, 24)
      Spacer()

      VStack(spacing: 20) {
        Text("Spot patterns over time to gain clarity")
          .font(.system(size: 30, weight: .semibold, design: .serif))
          .multilineTextAlignment(.center)
          .foregroundStyle(palette.text)
          .accessibilityAddTraits(.isHeader)
          .staggeredEntrance(delay: 0.42)

        PrimaryPillButton(label: "Continue", palette: palette, action: onNext)
          .staggeredEntrance(delay: 0.52)
      }
      .padding(.horizontal, 24)
      .padding(.bottom, 24)
    }
    .task {
      if reduceMotion {
        phase = 2
        return
      }
      try? await Task.sleep(for: .milliseconds(220))
      guard !Task.isCancelled else { return }
      phase = 1
      try? await Task.sleep(for: .milliseconds(320))
      guard !Task.isCancelled else { return }
      phase = 2
    }
  }
}

// MARK: - Story 3: Privacy Promise

struct StoryPrivacyPromiseStepView: View {
  let palette: OnboardingPalette
  let onNext: () -> Void

  var body: some View {
    VStack(spacing: 0) {
      Spacer()
      PrivacyPromiseView(strokeColor: palette.text)
      Spacer()

      VStack(spacing: 20) {
        Text("Built for reflection — private by design")
          .font(.system(size: 30, weight: .semibold, design: .serif))
          .multilineTextAlignment(.center)
          .foregroundStyle(palette.text)
          .accessibilityAddTraits(.isHeader)
          .staggeredEntrance(delay: 0.24)

        PrimaryPillButton(label: "Continue", palette: palette, action: onNext)
          .staggeredEntrance(delay: 0.34)
      }
      .padding(.horizontal, 24)
      .padding(.bottom, 24)
    }
  }
}

// MARK: - Terms & Privacy

struct TermsPrivacyStepView: View {
  let palette: OnboardingPalette
  let onAccept: () -> Void

  var body: some View {
    VStack(spacing: 0) {
      ScrollView(showsIndicators: false) {
        VStack(alignment: .leading, spacing: 24) {
          BrandEmblemView(size: 44)
            .staggeredEntrance(delay: 0.04)

          Text("Terms & Privacy")
            .font(.system(size: 30, weight: .semibold, design: .serif))
            .foregroundStyle(palette.text)
            .accessibilityAddTraits(.isHeader)
            .staggeredEntrance(delay: 0.10)

          VStack(alignment: .leading, spacing: 8) {
            Text("Your data stays yours")
              .font(.system(size: 18, weight: .semibold))
              .foregroundStyle(palette.text)
            Text("Your check-ins and reflections are kept on your device by default. We never sell your personal entries or share them without your explicit permission.")
              .font(.system(size: 15))
              .lineSpacing(4)
              .foregroundStyle(palette.textSecondary)
          }
          .staggeredEntrance(delay: 0.18)

          VStack(alignment: .leading, spacing: 8) {
            Text("Not a substitute for medical care")
              .font(.system(size: 18, weight: .semibold))
              .foregroundStyle(palette.text)
            Text("This app is designed for personal self-reflection and awareness. It is not medical advice, diagnosis, or therapy, and should not replace guidance from a qualified professional.")
              .font(.system(size: 15))
              .lineSpacing(4)
              .foregroundStyle(palette.textSecondary)
          }
          .staggeredEntrance(delay: 0.26)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 24)
        .padding(.top, 24)
        .padding(.bottom, 24)
      }

      VStack(spacing: 14) {
        Text("By continuing, you acknowledge our Terms of Service and Privacy Policy.")
          .font(.system(size: 12))
          .multilineTextAlignment(.center)
          .foregroundStyle(palette.textSecondary)

        PrimaryPillButton(label: "I Accept", palette: palette, action: onAccept)
      }
      .padding(.horizontal, 24)
      .padding(.bottom, 24)
      .staggeredEntrance(delay: 0.30)
    }
  }
}
