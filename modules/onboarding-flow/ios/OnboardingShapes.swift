import SwiftUI
import UIKit

// MARK: - Haptics

@MainActor
enum OnboardingHaptics {
  static func selection() {
    let generator = UISelectionFeedbackGenerator()
    generator.selectionChanged()
  }

  static func impact(_ style: UIImpactFeedbackGenerator.FeedbackStyle = .light) {
    let generator = UIImpactFeedbackGenerator(style: style)
    generator.impactOccurred()
  }

  static func success() {
    let generator = UINotificationFeedbackGenerator()
    generator.notificationOccurred(.success)
  }
}

// MARK: - Emotion Vessel Shape

struct EmotionVesselShape: Shape {
  let quadrant: Quadrant

  func path(in rect: CGRect) -> Path {
    let sx = rect.width / 120.0
    let sy = rect.height / 120.0
    func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint {
      CGPoint(x: rect.minX + x * sx, y: rect.minY + y * sy)
    }

    var path = Path()
    switch quadrant {
    case .highPleasant:
      // Tapered luminous chalice
      path.move(to: pt(18, 14))
      path.addCurve(to: pt(28, 8), control1: pt(18, 10), control2: pt(22, 8))
      path.addLine(to: pt(92, 8))
      path.addCurve(to: pt(102, 14), control1: pt(98, 8), control2: pt(102, 10))
      path.addCurve(to: pt(78, 108), control1: pt(102, 64), control2: pt(90, 92))
      path.addCurve(to: pt(66, 114), control1: pt(75, 112), control2: pt(71, 114))
      path.addLine(to: pt(54, 114))
      path.addCurve(to: pt(42, 108), control1: pt(49, 114), control2: pt(45, 112))
      path.addCurve(to: pt(18, 14), control1: pt(30, 92), control2: pt(18, 64))
      path.closeSubpath()

    case .highUnpleasant:
      // Bold faceted prism-vessel
      path.move(to: pt(22, 24))
      path.addLine(to: pt(60, 8))
      path.addLine(to: pt(98, 24))
      path.addLine(to: pt(106, 68))
      path.addLine(to: pt(80, 112))
      path.addLine(to: pt(40, 112))
      path.addLine(to: pt(14, 68))
      path.closeSubpath()

    case .lowUnpleasant:
      // Soft teardrop-arch vessel
      path.move(to: pt(60, 10))
      path.addCurve(to: pt(104, 62), control1: pt(86, 10), control2: pt(104, 34))
      path.addCurve(to: pt(60, 112), control1: pt(104, 92), control2: pt(84, 112))
      path.addCurve(to: pt(16, 62), control1: pt(36, 112), control2: pt(16, 92))
      path.addCurve(to: pt(60, 10), control1: pt(16, 34), control2: pt(34, 10))
      path.closeSubpath()

    case .lowPleasant:
      // Gentle rounded clover-cup
      path.move(to: pt(34, 12))
      path.addCurve(to: pt(60, 22), control1: pt(48, 12), control2: pt(54, 22))
      path.addCurve(to: pt(86, 12), control1: pt(66, 22), control2: pt(72, 12))
      path.addCurve(to: pt(106, 54), control1: pt(100, 12), control2: pt(106, 28))
      path.addCurve(to: pt(60, 112), control1: pt(106, 88), control2: pt(86, 112))
      path.addCurve(to: pt(14, 54), control1: pt(34, 112), control2: pt(14, 88))
      path.addCurve(to: pt(34, 12), control1: pt(14, 28), control2: pt(20, 12))
      path.closeSubpath()
    }
    return path
  }
}

struct EmotionVesselView: View {
  let quadrant: Quadrant
  var size: CGFloat = 148

  var body: some View {
    EmotionVesselShape(quadrant: quadrant)
      .fill(
        LinearGradient(
          colors: [quadrant.color, quadrant.color.opacity(0.78)],
          startPoint: .top,
          endPoint: .bottom
        )
      )
      .frame(width: size, height: size)
  }
}

// MARK: - Brand Emblem

struct BrandEmblemView: View {
  var size: CGFloat = 44

  var body: some View {
    ZStack {
      EmotionVesselShape(quadrant: .lowPleasant)
        .fill(Color(hex: 0x4CD994))
      EmotionVesselShape(quadrant: .highPleasant)
        .fill(Color(hex: 0xF7C948).opacity(0.88))
        .scaleEffect(0.78)
        .offset(x: size * 0.08, y: size * 0.04)
      EmotionVesselShape(quadrant: .highUnpleasant)
        .fill(Color(hex: 0xF0444C).opacity(0.82))
        .scaleEffect(0.56)
        .offset(x: size * 0.14, y: size * 0.10)
    }
    .frame(width: size, height: size)
  }
}

// MARK: - Welcome Mascots (TimelineView-driven so UIHostingController never drops the loop)

struct WelcomeMascotsView: View {
  let strokeColor: Color
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var revealed = false

  var body: some View {
    TimelineView(.animation(paused: reduceMotion)) { context in
      let t = reduceMotion ? 0.0 : context.date.timeIntervalSinceReferenceDate
      let y1 = sin(t * 1.9) * 7.5
      let y2 = sin(t * 1.65 + 1.4) * 7.5
      let y3 = sin(t * 1.8 + 2.7) * 6.5
      let y4 = sin(t * 2.0 + 4.1) * 7.0
      let tilt1 = sin(t * 1.4) * 4.5
      let tilt2 = sin(t * 1.2 + 1.1) * 4.0
      let tilt3 = sin(t * 1.5 + 2.2) * 3.5
      let tilt4 = sin(t * 1.3 + 3.4) * 4.5

      ZStack {
        // Top-left coral prism
        VStack(spacing: 0) {
          ZStack {
            RoundedRectangle(cornerRadius: 10, style: .continuous)
              .fill(Color(hex: 0xF0444C))
              .frame(width: 68, height: 58)
              .rotationEffect(.degrees(-7 + tilt1))
            ArcSmileShape(inverted: false)
              .stroke(Color(hex: 0x111214), style: StrokeStyle(lineWidth: 2.2, lineCap: .round))
              .frame(width: 18, height: 8)
              .offset(y: 2)
          }
          MascotLegsView(strokeColor: strokeColor, phase: t * 2.4)
        }
        .scaleEffect(revealed || reduceMotion ? 1.0 : 0.72)
        .opacity(revealed ? 1.0 : 0.0)
        .offset(x: -66, y: -54 + y1)

        // Top-right golden vessel
        VStack(spacing: 0) {
          ZStack {
            EmotionVesselView(quadrant: .highPleasant, size: 68)
            HStack(spacing: 12) {
              Circle().fill(Color(hex: 0x111214)).frame(width: 5, height: 5)
              Circle().fill(Color(hex: 0x111214)).frame(width: 5, height: 5)
            }
            .offset(y: -4)
          }
          .rotationEffect(.degrees(tilt2))
          MascotLegsView(strokeColor: strokeColor, phase: t * 2.1 + 1.2)
        }
        .scaleEffect(revealed || reduceMotion ? 1.0 : 0.72)
        .opacity(revealed ? 1.0 : 0.0)
        .offset(x: 64, y: -64 + y2)

        // Bottom-left periwinkle drop
        VStack(spacing: 0) {
          ZStack {
            EmotionVesselView(quadrant: .lowUnpleasant, size: 68)
            ArcSmileShape(inverted: true)
              .stroke(Color(hex: 0x111214), style: StrokeStyle(lineWidth: 2.2, lineCap: .round))
              .frame(width: 18, height: 7)
              .offset(y: 2)
          }
          .rotationEffect(.degrees(tilt3))
          MascotLegsView(strokeColor: strokeColor, phase: t * 2.0 + 2.4)
        }
        .scaleEffect(revealed || reduceMotion ? 1.0 : 0.72)
        .opacity(revealed ? 1.0 : 0.0)
        .offset(x: -56, y: 60 + y3)

        // Bottom-right mint clover
        VStack(spacing: 0) {
          ZStack {
            EmotionVesselView(quadrant: .lowPleasant, size: 74)
            ArcSmileShape(inverted: false)
              .stroke(Color(hex: 0x111214), style: StrokeStyle(lineWidth: 2.2, lineCap: .round))
              .frame(width: 20, height: 9)
              .offset(y: 4)
          }
          .rotationEffect(.degrees(tilt4))
          MascotLegsView(strokeColor: strokeColor, phase: t * 2.3 + 3.6)
        }
        .scaleEffect(revealed || reduceMotion ? 1.0 : 0.72)
        .opacity(revealed ? 1.0 : 0.0)
        .offset(x: 58, y: 48 + y4)
      }
      .frame(width: 264, height: 248)
    }
    .task {
      guard !revealed else { return }
      try? await Task.sleep(for: .milliseconds(45))
      guard !Task.isCancelled else { return }
      withAnimation(reduceMotion ? .easeOut(duration: 0.16) : .spring(response: 0.56, dampingFraction: 0.76)) {
        revealed = true
      }
    }
    .accessibilityHidden(true)
  }
}

private struct MascotLegsView: View {
  let strokeColor: Color
  var phase: Double = 0

  var body: some View {
    let swing = sin(phase) * 7
    HStack(spacing: 14) {
      Capsule()
        .fill(strokeColor)
        .frame(width: 2.2, height: 16)
        .rotationEffect(.degrees(swing), anchor: .top)
      Capsule()
        .fill(strokeColor)
        .frame(width: 2.2, height: 16)
        .rotationEffect(.degrees(-swing), anchor: .top)
    }
    .offset(y: -3)
  }
}

private struct ArcSmileShape: Shape {
  let inverted: Bool
  func path(in rect: CGRect) -> Path {
    var path = Path()
    if inverted {
      path.move(to: CGPoint(x: rect.minX, y: rect.maxY))
      path.addQuadCurve(
        to: CGPoint(x: rect.maxX, y: rect.maxY),
        control: CGPoint(x: rect.midX, y: rect.minY)
      )
    } else {
      path.move(to: CGPoint(x: rect.minX, y: rect.minY))
      path.addQuadCurve(
        to: CGPoint(x: rect.maxX, y: rect.minY),
        control: CGPoint(x: rect.midX, y: rect.maxY)
      )
    }
    return path
  }
}

// MARK: - Privacy Promise View (hand-drawn cradle reveal)

struct PrivacyPromiseView: View {
  let strokeColor: Color
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var emblemScale: CGFloat = 0.74
  @State private var emblemOpacity: Double = 0
  @State private var trimEnd: CGFloat = 0

  var body: some View {
    ZStack {
      EmotionVesselShape(quadrant: .lowPleasant)
        .fill(
          LinearGradient(
            colors: [Color(hex: 0x65E6A6), Color(hex: 0x2FC27B)],
            startPoint: .top,
            endPoint: .bottom
          )
        )
        .frame(width: 132, height: 132)
        .scaleEffect(reduceMotion ? 1 : emblemScale)
        .opacity(emblemOpacity)
        .offset(y: -14)

      CradleStrokeShape()
        .trim(from: 0, to: reduceMotion ? 1 : trimEnd)
        .stroke(strokeColor, style: StrokeStyle(lineWidth: 2.6, lineCap: .round))
        .frame(width: 210, height: 60)
        .offset(y: 44)
    }
    .frame(width: 220, height: 190)
    .task {
      if reduceMotion {
        emblemScale = 1
        emblemOpacity = 1
        trimEnd = 1
        return
      }
      try? await Task.sleep(for: .milliseconds(50))
      guard !Task.isCancelled else { return }
      withAnimation(.spring(response: 0.52, dampingFraction: 0.78)) {
        emblemScale = 1
        emblemOpacity = 1
      }
      try? await Task.sleep(for: .milliseconds(190))
      guard !Task.isCancelled else { return }
      withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.74)) {
        trimEnd = 1
      }
    }
    .accessibilityHidden(true)
  }
}

private struct CradleStrokeShape: Shape {
  func path(in rect: CGRect) -> Path {
    var path = Path()
    path.move(to: CGPoint(x: rect.minX + 8, y: rect.midY + 6))
    path.addCurve(
      to: CGPoint(x: rect.maxX - 8, y: rect.minY + 6),
      control1: CGPoint(x: rect.width * 0.36, y: rect.maxY + 8),
      control2: CGPoint(x: rect.width * 0.76, y: rect.maxY - 2)
    )
    return path
  }
}

// MARK: - Setup Duo Illustration (Step 1/8 — animated stair draw + stepping characters)

private struct SetupStairsShape: Shape {
  func path(in rect: CGRect) -> Path {
    let sx = rect.width / 240.0
    let sy = rect.height / 190.0
    func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint {
      CGPoint(x: rect.minX + x * sx, y: rect.minY + y * sy)
    }
    var path = Path()
    path.move(to: pt(34, 162))
    path.addLine(to: pt(86, 162))
    path.addLine(to: pt(86, 138))
    path.addLine(to: pt(142, 138))
    path.addLine(to: pt(142, 114))
    path.addLine(to: pt(206, 114))
    return path
  }
}

private struct SetupHandArcShape: Shape {
  func path(in rect: CGRect) -> Path {
    let sx = rect.width / 240.0
    let sy = rect.height / 190.0
    func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint {
      CGPoint(x: rect.minX + x * sx, y: rect.minY + y * sy)
    }
    var path = Path()
    path.move(to: pt(102, 102))
    path.addQuadCurve(to: pt(134, 90), control: pt(118, 84))
    return path
  }
}

struct SetupDuoView: View {
  let strokeColor: Color
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  @State private var stairsProgress: CGFloat = 0
  @State private var leftLanded = false
  @State private var rightLanded = false
  @State private var handProgress: CGFloat = 0

  var body: some View {
    TimelineView(.animation(paused: reduceMotion)) { context in
      let t = reduceMotion ? 0.0 : context.date.timeIntervalSinceReferenceDate
      let leftBob = leftLanded ? sin(t * 2.4) * 5.0 : 0
      let rightBob = rightLanded ? sin(t * 2.4 + 1.1) * 5.5 : 0
      let leftTilt = leftLanded ? sin(t * 1.8) * 5.0 : -12
      let rightTilt = rightLanded ? sin(t * 1.8 + 1.0) * -4.5 : 10

      ZStack {
        // Animated staircase line draw
        SetupStairsShape()
          .trim(from: 0, to: reduceMotion ? 1 : stairsProgress)
          .stroke(
            strokeColor.opacity(0.38),
            style: StrokeStyle(lineWidth: 2.2, lineCap: .round, lineJoin: .round)
          )

        // Connecting hand line
        SetupHandArcShape()
          .trim(from: 0, to: reduceMotion ? 1 : handProgress)
          .stroke(strokeColor, style: StrokeStyle(lineWidth: 2.2, lineCap: .round))
          .offset(y: (leftBob + rightBob) * 0.35)

        // Left periwinkle character stepping up
        VStack(spacing: 0) {
          ZStack {
            EmotionVesselView(quadrant: .lowUnpleasant, size: 70)
            ArcSmileShape(inverted: false)
              .stroke(Color(hex: 0x111214), style: StrokeStyle(lineWidth: 2.0, lineCap: .round))
              .frame(width: 16, height: 7)
              .offset(x: 4, y: 2)
          }
          .rotationEffect(.degrees(leftTilt))
          MascotLegsView(strokeColor: strokeColor, phase: t * 3.0)
        }
        .scaleEffect(leftLanded || reduceMotion ? 1.0 : 0.65)
        .opacity(leftLanded ? 1.0 : 0.0)
        .offset(
          x: leftLanded || reduceMotion ? -46 : -72,
          y: (leftLanded || reduceMotion ? 14 : 44) + leftBob
        )

        // Right mint character lending a hand
        VStack(spacing: 0) {
          ZStack {
            EmotionVesselView(quadrant: .lowPleasant, size: 76)
            ArcSmileShape(inverted: false)
              .stroke(Color(hex: 0x111214), style: StrokeStyle(lineWidth: 2.0, lineCap: .round))
              .frame(width: 18, height: 8)
              .offset(x: -4, y: 2)
          }
          .rotationEffect(.degrees(rightTilt))
          MascotLegsView(strokeColor: strokeColor, phase: t * 2.6 + 1.4)
        }
        .scaleEffect(rightLanded || reduceMotion ? 1.0 : 0.65)
        .opacity(rightLanded ? 1.0 : 0.0)
        .offset(
          x: rightLanded || reduceMotion ? 44 : 70,
          y: (rightLanded || reduceMotion ? -14 : 18) + rightBob
        )
      }
      .frame(width: 240, height: 190)
    }
    .task {
      if reduceMotion {
        stairsProgress = 1
        leftLanded = true
        rightLanded = true
        handProgress = 1
        return
      }
      try? await Task.sleep(for: .milliseconds(60))
      guard !Task.isCancelled else { return }
      withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.56)) {
        stairsProgress = 1
      }
      try? await Task.sleep(for: .milliseconds(160))
      guard !Task.isCancelled else { return }
      withAnimation(.spring(response: 0.50, dampingFraction: 0.72)) {
        leftLanded = true
      }
      try? await Task.sleep(for: .milliseconds(120))
      guard !Task.isCancelled else { return }
      withAnimation(.spring(response: 0.50, dampingFraction: 0.72)) {
        rightLanded = true
      }
      try? await Task.sleep(for: .milliseconds(140))
      guard !Task.isCancelled else { return }
      withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.34)) {
        handProgress = 1
      }
    }
    .accessibilityHidden(true)
  }
}

// MARK: - Small Goal & Highlight Glyphs

struct GoalGlyphView: View {
  let shape: OnboardingGoal.ShapeKind
  let color: Color
  var selected: Bool = false

  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  var body: some View {
    Group {
      switch shape {
      case .leaf:
        EmotionVesselShape(quadrant: .lowPleasant)
          .fill(color)
          .frame(width: 26, height: 26)
      case .orbit:
        ZStack(alignment: .topTrailing) {
          Circle().fill(color).frame(width: 20, height: 20)
          Circle().fill(Color(hex: 0x4CD994)).frame(width: 8, height: 8).offset(x: 4, y: -2)
        }
        .frame(width: 28, height: 28)
      case .shield:
        EmotionVesselShape(quadrant: .highUnpleasant)
          .fill(color)
          .frame(width: 26, height: 26)
      case .twin:
        ZStack {
          Circle().fill(color).frame(width: 15, height: 15).offset(x: -5, y: 2)
          Circle().fill(Color(hex: 0x4CD994).opacity(0.9)).frame(width: 14, height: 14).offset(x: 5, y: -2)
        }
        .frame(width: 28, height: 28)
      }
    }
    .scaleEffect(!reduceMotion && selected ? 1.16 : 1.0)
    .rotationEffect(.degrees(!reduceMotion && selected ? 8 : 0))
    .animation(reduceMotion ? nil : .spring(response: 0.32, dampingFraction: 0.62), value: selected)
    .accessibilityHidden(true)
  }
}

struct HighlightGlyphView: View {
  let index: Int

  var body: some View {
    Group {
      if index == 0 {
        ZStack {
          Capsule().fill(Color(hex: 0xF0444C)).frame(width: 4, height: 26)
          Capsule().fill(Color(hex: 0x5A9CF8)).frame(width: 26, height: 4)
          Circle().fill(Color(hex: 0xF7C948)).frame(width: 7, height: 7)
        }
      } else if index == 1 {
        Path { path in
          path.move(to: CGPoint(x: 6, y: 26))
          path.addLine(to: CGPoint(x: 17, y: 8))
          path.addLine(to: CGPoint(x: 28, y: 26))
        }
        .stroke(Color(hex: 0x4CD994), style: StrokeStyle(lineWidth: 4, lineCap: .round, lineJoin: .round))
        .overlay(
          Capsule()
            .fill(Color(hex: 0xF7C948))
            .frame(width: 14, height: 4)
            .offset(y: 2)
        )
      } else {
        HStack(alignment: .bottom, spacing: 3) {
          Capsule().fill(Color(hex: 0x5A9CF8)).frame(width: 5, height: 12)
          Capsule().fill(Color(hex: 0x4CD994)).frame(width: 5, height: 18)
          Capsule().fill(Color(hex: 0xF7C948)).frame(width: 5, height: 24)
          Capsule().fill(Color(hex: 0xF0444C)).frame(width: 5, height: 16)
        }
      }
    }
    .frame(width: 34, height: 34)
    .accessibilityHidden(true)
  }
}

// MARK: - Circular Progress Ring

struct CircularProgressRingView: View {
  var size: CGFloat = 220
  var lineWidth: CGFloat = 22
  var progress: CGFloat = 0.62
  var color: Color
  var trackColor: Color
  var animateOnAppear: Bool = true

  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var animatedProgress: CGFloat = 0

  var body: some View {
    ZStack {
      Circle()
        .stroke(trackColor, lineWidth: lineWidth)
      Circle()
        .trim(from: 0, to: animateOnAppear && !reduceMotion ? animatedProgress : progress)
        .stroke(color, style: StrokeStyle(lineWidth: lineWidth, lineCap: .round))
        .rotationEffect(.degrees(-90))
    }
    .frame(width: size, height: size)
    .task {
      if !animateOnAppear || reduceMotion {
        animatedProgress = progress
        return
      }
      animatedProgress = 0
      try? await Task.sleep(for: .milliseconds(120))
      guard !Task.isCancelled else { return }
      withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.78)) {
        animatedProgress = progress
      }
    }
  }
}
