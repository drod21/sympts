import SwiftUI

// MARK: - Press Scale Button Style

struct PillPressStyle: ButtonStyle {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  func makeBody(configuration: Configuration) -> some View {
    configuration.label
      .scaleEffect(!reduceMotion && configuration.isPressed ? 0.97 : 1.0)
      .animation(.spring(response: 0.16, dampingFraction: 1.0), value: configuration.isPressed)
  }
}

// MARK: - Primary Pill CTA

struct PrimaryPillButton: View {
  let label: String
  var disabled: Bool = false
  var loading: Bool = false
  let palette: OnboardingPalette
  let action: () -> Void

  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  var body: some View {
    Button {
      guard !disabled && !loading else { return }
      OnboardingHaptics.impact(.light)
      action()
    } label: {
      ZStack {
        if loading {
          ProgressView()
            .tint(palette.background)
        } else {
          Text(label)
            .font(.system(size: 16, weight: .semibold))
            .tracking(-0.2)
            .foregroundStyle(palette.background)
        }
      }
      .frame(maxWidth: .infinity)
      .frame(height: 54)
      .background(palette.text)
      .clipShape(Capsule())
      .opacity(disabled ? 0.35 : 1.0)
      .animation(reduceMotion ? nil : .easeOut(duration: 0.22), value: disabled)
    }
    .buttonStyle(PillPressStyle())
    .disabled(disabled || loading)
    .accessibilityLabel(label)
  }
}

// MARK: - Secondary Text Button

struct SecondaryTextButton: View {
  let label: String
  let palette: OnboardingPalette
  let action: () -> Void

  var body: some View {
    Button(action: action) {
      Text(label)
        .font(.system(size: 14, weight: .medium))
        .foregroundStyle(palette.textSecondary)
        .frame(minHeight: 44)
        .padding(.horizontal, 16)
    }
    .buttonStyle(.plain)
  }
}

// MARK: - Top Navigation + Progress Bar

struct OnboardingTopBar<CenterContent: View>: View {
  let step: Int
  let totalSteps: Int
  let showProgress: Bool
  let palette: OnboardingPalette
  let onBack: (() -> Void)?
  @ViewBuilder let centerSlot: () -> CenterContent

  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  var body: some View {
    HStack(spacing: 12) {
      // Back button (44x44 target)
      Group {
        if let onBack {
          Button(action: onBack) {
            Image(systemName: "arrow.left")
              .font(.system(size: 18, weight: .medium))
              .foregroundStyle(palette.text)
              .frame(width: 44, height: 44, alignment: .leading)
          }
          .buttonStyle(.plain)
          .accessibilityLabel("Go back")
        } else {
          Color.clear.frame(width: 44, height: 44)
        }
      }
      .frame(width: 48, alignment: .leading)

      // Center progress bar or custom slot (e.g. collapsing vessel badge)
      ZStack {
        centerSlot()

        if showProgress {
          GeometryReader { geo in
            let fraction = max(0, min(1, CGFloat(step) / CGFloat(totalSteps)))
            ZStack(alignment: .leading) {
              Capsule()
                .fill(palette.backgroundSelected)
                .frame(height: 3)
              Capsule()
                .fill(palette.text)
                .frame(width: geo.size.width * fraction, height: 3)
                .animation(
                  reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.34),
                  value: step
                )
            }
            .frame(maxHeight: .infinity)
          }
          .frame(maxWidth: 160, maxHeight: 20)
          .accessibilityElement(children: .ignore)
          .accessibilityLabel("Onboarding progress")
          .accessibilityValue("Step \(step) of \(totalSteps)")
        }
      }
      .frame(maxWidth: .infinity)

      // Tabular step counter
      Group {
        if showProgress {
          Text("\(step)/\(totalSteps)")
            .font(.system(size: 13, weight: .semibold).monospacedDigit())
            .foregroundStyle(palette.textSecondary)
        } else {
          Color.clear
        }
      }
      .frame(width: 48, alignment: .trailing)
    }
    .frame(height: 48)
    .padding(.horizontal, 16)
  }
}

// MARK: - Staggered Entrance Modifier (Task-scheduled so frame 0 always commits first)

struct StaggeredEntranceModifier: ViewModifier {
  let delay: Double
  let travel: CGFloat

  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var appeared = false

  func body(content: Content) -> some View {
    content
      .opacity(appeared ? 1 : 0)
      .offset(y: (appeared || reduceMotion) ? 0 : travel)
      .scaleEffect((appeared || reduceMotion) ? 1 : 0.97)
      .task {
        guard !appeared else { return }
        if reduceMotion {
          try? await Task.sleep(for: .milliseconds(24))
          guard !Task.isCancelled else { return }
          withAnimation(.easeOut(duration: 0.16)) {
            appeared = true
          }
        } else {
          let waitMs = max(36, Int(delay * 1000) + 36)
          try? await Task.sleep(for: .milliseconds(waitMs))
          guard !Task.isCancelled else { return }
          withAnimation(.spring(response: 0.46, dampingFraction: 0.84)) {
            appeared = true
          }
        }
      }
  }
}

extension View {
  func staggeredEntrance(delay: Double = 0, travel: CGFloat = 20) -> some View {
    modifier(StaggeredEntranceModifier(delay: delay, travel: travel))
  }
}
