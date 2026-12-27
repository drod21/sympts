import SwiftUI

// MARK: - Step 1/8: Setup Intro (00:17–00:18.5)

struct SetupIntroStepView: View {
  let palette: OnboardingPalette
  let onNext: () -> Void
  let onSkip: () -> Void

  var body: some View {
    VStack(spacing: 0) {
      VStack(alignment: .leading, spacing: 10) {
        Text("Hi and welcome!")
          .font(.system(size: 30, weight: .semibold, design: .serif))
          .foregroundStyle(palette.text)
          .accessibilityAddTraits(.isHeader)
          .staggeredEntrance(delay: 0.04, travel: 22)

        Text("Let's take a minute to get you set up with your first check-in and a gentle rhythm that fits your day.")
          .font(.system(size: 15))
          .lineSpacing(4)
          .foregroundStyle(palette.textSecondary)
          .staggeredEntrance(delay: 0.14, travel: 20)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(.horizontal, 24)
      .padding(.top, 16)

      Spacer()

      SetupDuoView(strokeColor: palette.text)

      Spacer()

      VStack(spacing: 8) {
        PrimaryPillButton(label: "Continue", palette: palette, action: onNext)
        SecondaryTextButton(label: "Skip setup", palette: palette, action: onSkip)
      }
      .padding(.horizontal, 24)
      .padding(.bottom, 24)
      .staggeredEntrance(delay: 0.36, travel: 18)
    }
  }
}

// MARK: - Step 2/8: Goals Selection (00:19.5–00:24.5)

struct GoalsStepView: View {
  let palette: OnboardingPalette
  @Binding var selectedGoals: Set<String>
  let onNext: () -> Void

  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  var body: some View {
    VStack(spacing: 0) {
      ScrollView(showsIndicators: false) {
        VStack(alignment: .leading, spacing: 24) {
          Text("Before jumping in, what brings you here?")
            .font(.system(size: 30, weight: .semibold, design: .serif))
            .foregroundStyle(palette.text)
            .accessibilityAddTraits(.isHeader)
            .staggeredEntrance(delay: 0.04, travel: 22)

          VStack(spacing: 12) {
            ForEach(Array(OnboardingCatalog.goals.enumerated()), id: \.element.id) { idx, goal in
              let isSelected = selectedGoals.contains(goal.id)
              Button {
                OnboardingHaptics.selection()
                withAnimation(reduceMotion ? nil : .spring(response: 0.32, dampingFraction: 0.72)) {
                  if isSelected {
                    selectedGoals.remove(goal.id)
                  } else {
                    selectedGoals.insert(goal.id)
                  }
                }
              } label: {
                HStack(spacing: 14) {
                  ZStack {
                    Circle()
                      .strokeBorder(isSelected ? palette.text : palette.textSecondary, lineWidth: 2)
                      .background(Circle().fill(isSelected ? palette.text : .clear))
                      .frame(width: 22, height: 22)

                    Circle()
                      .fill(palette.background)
                      .frame(width: 8, height: 8)
                      .scaleEffect(isSelected ? 1.0 : 0.01)
                      .opacity(isSelected ? 1.0 : 0.0)
                  }

                  Text(goal.label)
                    .font(.system(size: 15, weight: .medium))
                    .foregroundStyle(palette.text)
                    .multilineTextAlignment(.leading)
                    .frame(maxWidth: .infinity, alignment: .leading)

                  GoalGlyphView(shape: goal.shape, color: goal.accent, selected: isSelected)
                }
                .padding(.vertical, 14)
                .padding(.horizontal, 16)
                .frame(minHeight: 64)
                .background(
                  RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .fill(isSelected ? palette.backgroundSelected : palette.backgroundElement)
                )
                .overlay(
                  RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .strokeBorder(isSelected ? palette.text : .clear, lineWidth: 1.5)
                )
              }
              .buttonStyle(PillPressStyle())
              .accessibilityAddTraits(isSelected ? .isSelected : [])
              .staggeredEntrance(delay: 0.14 + Double(idx) * 0.10, travel: 24)
            }
          }
        }
        .padding(.horizontal, 24)
        .padding(.top, 16)
        .padding(.bottom, 24)
      }

      PrimaryPillButton(
        label: "Continue",
        disabled: selectedGoals.isEmpty,
        palette: palette,
        action: onNext
      )
      .padding(.horizontal, 24)
      .padding(.bottom, 24)
      .staggeredEntrance(delay: 0.46, travel: 16)
    }
  }
}

// MARK: - Step 3/8: Value Highlights

struct HighlightsStepView: View {
  let palette: OnboardingPalette
  let onNext: () -> Void

  var body: some View {
    VStack(spacing: 0) {
      ScrollView(showsIndicators: false) {
        VStack(alignment: .leading, spacing: 24) {
          Text("Great! Here's how we'll help:")
            .font(.system(size: 30, weight: .semibold, design: .serif))
            .foregroundStyle(palette.text)
            .accessibilityAddTraits(.isHeader)
            .staggeredEntrance(delay: 0.04, travel: 22)

          VStack(alignment: .leading, spacing: 20) {
            ForEach(Array(OnboardingCatalog.highlights.enumerated()), id: \.offset) { idx, text in
              VStack(alignment: .leading, spacing: 14) {
                Rectangle()
                  .fill(palette.backgroundSelected)
                  .frame(height: 0.5)

                Text(text)
                  .font(.system(size: 16, weight: .medium))
                  .foregroundStyle(palette.text)

                HighlightGlyphView(index: idx)
              }
              .staggeredEntrance(delay: 0.14 + Double(idx) * 0.12, travel: 22)
            }
          }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 24)
        .padding(.top, 16)
        .padding(.bottom, 24)
      }

      PrimaryPillButton(label: "Continue", palette: palette, action: onNext)
        .padding(.horizontal, 24)
        .padding(.bottom, 24)
        .staggeredEntrance(delay: 0.42, travel: 16)
    }
  }
}

// MARK: - Step 4/8: Quadrant Picker

struct QuadrantPickerStepView: View {
  let palette: OnboardingPalette
  let onSelectQuadrant: (Quadrant) -> Void

  private let columns = [
    GridItem(.fixed(152), spacing: 14),
    GridItem(.fixed(152), spacing: 14),
  ]

  var body: some View {
    VStack(spacing: 0) {
      VStack(alignment: .leading, spacing: 10) {
        Text("Let's do your first check-in")
          .font(.system(size: 30, weight: .semibold, design: .serif))
          .foregroundStyle(palette.text)
          .accessibilityAddTraits(.isHeader)
          .staggeredEntrance(delay: 0.04, travel: 22)

        Text("Tap the color that best describes how you feel right now")
          .font(.system(size: 15))
          .foregroundStyle(palette.textSecondary)
          .staggeredEntrance(delay: 0.12, travel: 18)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(.horizontal, 24)
      .padding(.top, 16)

      Spacer()

      LazyVGrid(columns: columns, spacing: 14) {
        ForEach(Array(Quadrant.allCases.enumerated()), id: \.element.id) { idx, quadrant in
          Button {
            OnboardingHaptics.impact(.light)
            onSelectQuadrant(quadrant)
          } label: {
            Text(quadrant.title)
              .font(.system(size: 15, weight: .semibold))
              .multilineTextAlignment(.center)
              .foregroundStyle(palette.onAccent)
              .padding(16)
              .frame(width: 152, height: 152)
              .background(
                RoundedRectangle(cornerRadius: 68, style: .continuous)
                  .fill(quadrant.color)
              )
          }
          .buttonStyle(PillPressStyle())
          .accessibilityLabel(quadrant.accessibilityTitle)
          .accessibilityHint("Opens the emotion map centered on this zone")
          .staggeredEntrance(delay: 0.14 + Double(idx) * 0.07, travel: 18)
        }
      }

      Spacer()
      Spacer().frame(height: 24)
    }
  }
}
