import SwiftUI

// MARK: - Scroll Offset Preference

private struct CheckInScrollOffsetKey: PreferenceKey {
  static var defaultValue: CGFloat = 0
  static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) {
    value = nextValue()
  }
}

// MARK: - Flow Chip Layout (iOS 16+ Layout protocol)

struct FlowChipLayout: Layout {
  var spacing: CGFloat = 8

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let maxWidth = proposal.width ?? .infinity
    var x: CGFloat = 0
    var y: CGFloat = 0
    var rowHeight: CGFloat = 0

    for subview in subviews {
      let size = subview.sizeThatFits(.unspecified)
      if x + size.width > maxWidth && x > 0 {
        x = 0
        y += rowHeight + spacing
        rowHeight = 0
      }
      x += size.width + spacing
      rowHeight = max(rowHeight, size.height)
    }
    return CGSize(width: maxWidth.isFinite ? maxWidth : x, height: y + rowHeight)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    var x = bounds.minX
    var y = bounds.minY
    var rowHeight: CGFloat = 0

    for subview in subviews {
      let size = subview.sizeThatFits(.unspecified)
      if x + size.width > bounds.maxX && x > bounds.minX {
        x = bounds.minX
        y += rowHeight + spacing
        rowHeight = 0
      }
      subview.place(at: CGPoint(x: x, y: y), proposal: ProposedViewSize(size))
      x += size.width + spacing
      rowHeight = max(rowHeight, size.height)
    }
  }
}

// MARK: - Step 5/8: Check-in Context Sheet (Vessel Hero + Scroll Collapse)

struct CheckInContextStepView: View {
  let palette: OnboardingPalette
  let emotion: Emotion
  @Binding var note: String
  @Binding var activities: Set<String>
  @Binding var companions: Set<String>
  @Binding var locations: Set<String>
  @Binding var scrollOffset: CGFloat
  let onComplete: () -> Void

  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var appeared = false

  var body: some View {
    VStack(spacing: 0) {
      ScrollView(showsIndicators: false) {
        VStack(spacing: 24) {
          // Scroll offset tracker
          GeometryReader { geo in
            Color.clear
              .preference(
                key: CheckInScrollOffsetKey.self,
                value: -geo.frame(in: .named("checkin-scroll")).minY
              )
          }
          .frame(height: 0)

          // Anchored Vessel Hero
          let collapseProgress = min(max((scrollOffset - 20) / 120, 0), 1)
          EmotionVesselView(quadrant: emotion.quadrant, size: 156)
            .scaleEffect(
              (appeared || reduceMotion ? 1.0 : 0.72) * (reduceMotion ? 1.0 : (1.0 - collapseProgress * 0.28))
            )
            .opacity((appeared ? 1.0 : 0.0) * (1.0 - collapseProgress * 0.85))
            .padding(.top, 4)

          VStack(spacing: 2) {
            Text("I'm feeling")
              .font(.system(size: 28, weight: .semibold, design: .serif))
              .foregroundStyle(palette.text)
            Text(emotion.label.lowercased())
              .font(.system(size: 30, weight: .semibold, design: .serif))
              .foregroundStyle(emotion.quadrant.color)
          }
          .accessibilityElement(children: .combine)
          .accessibilityAddTraits(.isHeader)
          .staggeredEntrance(delay: 0.08)

          // Journal Note Card
          TextField("Add Journal Entry (optional)", text: $note, axis: .vertical)
            .lineLimit(2...5)
            .font(.system(size: 15))
            .foregroundStyle(palette.text)
            .padding(.horizontal, 16)
            .padding(.vertical, 14)
            .frame(minHeight: 74, alignment: .topLeading)
            .background(
              RoundedRectangle(cornerRadius: 20, style: .continuous)
                .fill(palette.backgroundElement)
            )
            .overlay(
              RoundedRectangle(cornerRadius: 20, style: .continuous)
                .strokeBorder(palette.backgroundSelected, lineWidth: 1)
            )
            .staggeredEntrance(delay: 0.13)

          // Context Chip Groups
          VStack(alignment: .leading, spacing: 24) {
            chipGroup(title: "What are you doing?", options: OnboardingCatalog.activities, selection: $activities)
            chipGroup(title: "Who are you with?", options: OnboardingCatalog.companions, selection: $companions)
            chipGroup(title: "Where are you?", options: OnboardingCatalog.locations, selection: $locations)
          }
          .staggeredEntrance(delay: 0.18)
        }
        .padding(.horizontal, 24)
        .padding(.bottom, 32)
      }
      .coordinateSpace(name: "checkin-scroll")
      .scrollDismissesKeyboard(.interactively)
      .onPreferenceChange(CheckInScrollOffsetKey.self) { value in
        scrollOffset = max(0, value)
      }

      PrimaryPillButton(label: "Complete check-in", palette: palette, action: onComplete)
        .padding(.horizontal, 24)
        .padding(.top, 10)
        .padding(.bottom, 24)
        .background(palette.background)
    }
    .task {
      scrollOffset = 0
      if reduceMotion {
        appeared = true
        return
      }
      try? await Task.sleep(for: .milliseconds(40))
      guard !Task.isCancelled else { return }
      withAnimation(.spring(response: 0.44, dampingFraction: 0.86)) {
        appeared = true
      }
    }
  }

  private func chipGroup(title: String, options: [String], selection: Binding<Set<String>>) -> some View {
    VStack(alignment: .leading, spacing: 10) {
      Text(title)
        .font(.system(size: 15, weight: .semibold))
        .foregroundStyle(palette.text)

      FlowChipLayout(spacing: 8) {
        ForEach(options, id: \.self) { option in
          let isSelected = selection.wrappedValue.contains(option)
          Button {
            OnboardingHaptics.selection()
            if isSelected {
              selection.wrappedValue.remove(option)
            } else {
              selection.wrappedValue.insert(option)
            }
          } label: {
            Text(option)
              .font(.system(size: 13, weight: .semibold))
              .foregroundStyle(isSelected ? palette.onAccent : palette.text)
              .padding(.horizontal, 14)
              .padding(.vertical, 10)
              .frame(minHeight: 40)
              .background(
                Capsule()
                  .fill(isSelected ? emotion.quadrant.color : palette.backgroundElement)
              )
              .overlay(
                Capsule()
                  .strokeBorder(isSelected ? emotion.quadrant.color : palette.backgroundSelected, lineWidth: 1)
              )
          }
          .buttonStyle(.plain)
          .accessibilityAddTraits(isSelected ? .isSelected : [])
        }
      }
    }
  }
}

// MARK: - Step 6/8: First Check-in Complete

struct CheckInCompleteStepView: View {
  let palette: OnboardingPalette
  let emotion: Emotion?
  let onNext: () -> Void

  var body: some View {
    let accent = emotion?.quadrant.color ?? Quadrant.highPleasant.color

    VStack(spacing: 0) {
      VStack(alignment: .leading, spacing: 10) {
        Text("First check-in complete")
          .font(.system(size: 30, weight: .semibold, design: .serif))
          .foregroundStyle(palette.text)
          .accessibilityAddTraits(.isHeader)
          .staggeredEntrance(delay: 0.02)

        Text("Checking in regularly helps you spot subtle shifts and patterns over time.")
          .font(.system(size: 15))
          .lineSpacing(4)
          .foregroundStyle(palette.textSecondary)
          .staggeredEntrance(delay: 0.08)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(.horizontal, 24)
      .padding(.top, 16)

      Spacer()

      ZStack {
        CircularProgressRingView(
          size: 224,
          lineWidth: 22,
          progress: 0.62,
          color: accent,
          trackColor: palette.backgroundElement
        )

        VStack(spacing: 2) {
          Text("1")
            .font(.system(size: 44, weight: .semibold, design: .serif).monospacedDigit())
            .foregroundStyle(palette.text)
          Text(emotion?.label ?? "Checked in")
            .font(.system(size: 14, weight: .semibold))
            .foregroundStyle(palette.textSecondary)
        }
      }

      Spacer()

      PrimaryPillButton(label: "Continue", palette: palette, action: onNext)
        .padding(.horizontal, 24)
        .padding(.bottom, 24)
    }
    .onAppear {
      OnboardingHaptics.success()
    }
  }
}

// MARK: - Step 7/8: Check-in Cadence

struct CadenceStepView: View {
  let palette: OnboardingPalette
  @Binding var frequency: Int?
  let onNext: () -> Void
  let onSkip: () -> Void

  private let columns = [
    GridItem(.fixed(148), spacing: 14),
    GridItem(.fixed(148), spacing: 14),
  ]

  var body: some View {
    VStack(spacing: 0) {
      VStack(alignment: .leading, spacing: 10) {
        Text("How often do you want to check in?")
          .font(.system(size: 30, weight: .semibold, design: .serif))
          .foregroundStyle(palette.text)
          .accessibilityAddTraits(.isHeader)
          .staggeredEntrance(delay: 0.02)

        Text("Building a light rhythm makes it easier to notice what helps you feel your best.")
          .font(.system(size: 15))
          .lineSpacing(4)
          .foregroundStyle(palette.textSecondary)
          .staggeredEntrance(delay: 0.08)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(.horizontal, 24)
      .padding(.top, 16)

      Spacer()

      LazyVGrid(columns: columns, spacing: 14) {
        ForEach(OnboardingCatalog.frequencies) { opt in
          let isSelected = frequency == opt.value
          Button {
            OnboardingHaptics.selection()
            frequency = opt.value
          } label: {
            VStack(spacing: 4) {
              Text(opt.title)
                .font(.system(size: 16, weight: .semibold))
                .foregroundStyle(isSelected ? palette.background : palette.text)
              if !opt.subtitle.isEmpty {
                Text(opt.subtitle)
                  .font(.system(size: 12, weight: .medium))
                  .foregroundStyle(isSelected ? palette.background : palette.textSecondary)
              }
            }
            .frame(width: 148, height: 148)
            .background(
              Circle()
                .fill(isSelected ? palette.text : palette.backgroundElement)
            )
            .overlay(
              Circle()
                .strokeBorder(isSelected ? palette.text : palette.backgroundSelected, lineWidth: 1.5)
            )
          }
          .buttonStyle(PillPressStyle())
          .accessibilityAddTraits(isSelected ? .isSelected : [])
        }
      }
      .staggeredEntrance(delay: 0.12)

      Spacer()

      VStack(spacing: 8) {
        PrimaryPillButton(
          label: "Continue",
          disabled: frequency == nil,
          palette: palette,
          action: onNext
        )
        SecondaryTextButton(label: "Not right now", palette: palette, action: onSkip)
      }
      .padding(.horizontal, 24)
      .padding(.bottom, 24)
    }
  }
}

// MARK: - Step 8/8: Reminder & Widget Preview

struct ReminderWidgetStepView: View {
  let palette: OnboardingPalette
  let emotion: Emotion?
  @Binding var reminderSlot: ReminderSlot
  let onFinish: () -> Void
  let onSkip: () -> Void

  @State private var saving = false

  var body: some View {
    let accent = emotion?.quadrant.color ?? Quadrant.highPleasant.color

    VStack(spacing: 0) {
      ScrollView(showsIndicators: false) {
        VStack(alignment: .leading, spacing: 24) {
          Text("When should we remind you?")
            .font(.system(size: 30, weight: .semibold, design: .serif))
            .foregroundStyle(palette.text)
            .accessibilityAddTraits(.isHeader)
            .staggeredEntrance(delay: 0.02)

          // Preset chips
          HStack(spacing: 8) {
            ForEach(OnboardingCatalog.reminderPresets, id: \.label) { preset in
              let isActive = reminderSlot.label == preset.label
              Button {
                OnboardingHaptics.selection()
                reminderSlot = preset
              } label: {
                Text(preset.label)
                  .font(.system(size: 14, weight: .semibold))
                  .foregroundStyle(isActive ? palette.background : palette.text)
                  .frame(maxWidth: .infinity)
                  .frame(height: 44)
                  .background(
                    Capsule()
                      .fill(isActive ? palette.text : palette.backgroundElement)
                  )
              }
              .buttonStyle(.plain)
              .accessibilityAddTraits(isActive ? .isSelected : [])
            }
          }
          .staggeredEntrance(delay: 0.07)

          // Time Card with accessible -15m / +15m steppers
          HStack {
            VStack(alignment: .leading, spacing: 2) {
              Text(reminderSlot.label)
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(palette.textSecondary)
              Text(reminderSlot.formattedTime)
                .font(.system(size: 32, weight: .semibold).monospacedDigit())
                .foregroundStyle(palette.text)
            }

            Spacer()

            HStack(spacing: 8) {
              stepperButton(label: "−15m", accessibility: "15 minutes earlier", delta: -15)
              stepperButton(label: "+15m", accessibility: "15 minutes later", delta: 15)
            }
          }
          .padding(16)
          .background(
            RoundedRectangle(cornerRadius: 20, style: .continuous)
              .fill(palette.backgroundElement)
          )
          .overlay(
            RoundedRectangle(cornerRadius: 20, style: .continuous)
              .strokeBorder(palette.backgroundSelected, lineWidth: 1)
          )
          .staggeredEntrance(delay: 0.11)

          // Home-screen Widget Preview Card
          HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 6) {
              Text("QUICK CHECK-IN WIDGET")
                .font(.system(size: 11, weight: .bold))
                .tracking(0.6)
                .foregroundStyle(palette.textSecondary)
              Text("How are you feeling this \(reminderSlot.label.lowercased())?")
                .font(.system(size: 18, weight: .semibold, design: .serif))
                .foregroundStyle(palette.text)
            }
            .frame(maxWidth: .infinity, alignment: .leading)

            ZStack {
              CircularProgressRingView(
                size: 76,
                lineWidth: 9,
                progress: 0.72,
                color: accent,
                trackColor: palette.backgroundSelected,
                animateOnAppear: false
              )
              Circle()
                .fill(palette.text)
                .frame(width: 28, height: 28)
                .overlay(
                  Image(systemName: "plus")
                    .font(.system(size: 13, weight: .bold))
                    .foregroundStyle(palette.background)
                )
            }
          }
          .padding(16)
          .background(
            RoundedRectangle(cornerRadius: 24, style: .continuous)
              .fill(palette.backgroundElement)
          )
          .overlay(
            RoundedRectangle(cornerRadius: 24, style: .continuous)
              .strokeBorder(palette.backgroundSelected, lineWidth: 1)
          )
          .staggeredEntrance(delay: 0.16)
        }
        .padding(.horizontal, 24)
        .padding(.top, 16)
        .padding(.bottom, 24)
      }

      VStack(spacing: 8) {
        PrimaryPillButton(
          label: saving ? "Saving" : "Save & Continue",
          loading: saving,
          palette: palette
        ) {
          guard !saving else { return }
          saving = true
          Task { @MainActor in
            try? await Task.sleep(for: .milliseconds(340))
            saving = false
            onFinish()
          }
        }
        SecondaryTextButton(label: "Not right now", palette: palette, action: onSkip)
      }
      .padding(.horizontal, 24)
      .padding(.bottom, 24)
    }
  }

  private func stepperButton(label: String, accessibility: String, delta: Int) -> some View {
    Button {
      OnboardingHaptics.selection()
      let total = (reminderSlot.hour * 60 + reminderSlot.minute + delta + 1440) % 1440
      reminderSlot.hour = total / 60
      reminderSlot.minute = total % 60
    } label: {
      Text(label)
        .font(.system(size: 13, weight: .semibold).monospacedDigit())
        .foregroundStyle(palette.text)
        .padding(.horizontal, 14)
        .frame(height: 44)
        .background(Capsule().fill(palette.backgroundSelected))
    }
    .buttonStyle(.plain)
    .accessibilityLabel(accessibility)
  }
}

// MARK: - Setup Complete Card

struct SetupCompleteStepView: View {
  let palette: OnboardingPalette
  let emotion: Emotion?
  let onFinish: () -> Void

  var body: some View {
    let quadrant = emotion?.quadrant ?? .highPleasant

    VStack {
      Spacer()

      VStack(spacing: 16) {
        Text("Setup Complete")
          .font(.system(size: 28, weight: .semibold, design: .serif))
          .foregroundStyle(palette.text)
          .accessibilityAddTraits(.isHeader)

        Text("Remember, you can check in anytime.")
          .font(.system(size: 15))
          .foregroundStyle(palette.textSecondary)

        EmotionVesselView(quadrant: quadrant, size: 120)
          .padding(.vertical, 8)

        Text(
          emotion.map { "Your first check-in (“\($0.label)”) has been saved." }
            ?? "Your preferences are ready whenever you want to log a check-in."
        )
        .font(.system(size: 13))
        .multilineTextAlignment(.center)
        .foregroundStyle(palette.textSecondary)
        .padding(.horizontal, 8)

        PrimaryPillButton(label: "Finish", palette: palette, action: onFinish)
      }
      .padding(24)
      .background(
        RoundedRectangle(cornerRadius: 28, style: .continuous)
          .fill(palette.backgroundElement)
          .shadow(color: .black.opacity(0.24), radius: 20, y: 12)
      )
      .overlay(
        RoundedRectangle(cornerRadius: 28, style: .continuous)
          .strokeBorder(palette.backgroundSelected, lineWidth: 1)
      )
      .padding(.horizontal, 24)
      .staggeredEntrance(delay: 0.04)

      Spacer()
    }
    .onAppear {
      OnboardingHaptics.success()
    }
  }
}
