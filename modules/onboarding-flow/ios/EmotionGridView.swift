import SwiftUI

struct EmotionGridStepView: View {
  let palette: OnboardingPalette
  let initialQuadrant: Quadrant
  @Binding var selectedEmotion: Emotion?
  let onConfirmEmotion: (Emotion) -> Void

  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  @State private var activeQuadrant: Quadrant
  @State private var settledOffset: CGSize = .zero
  @State private var dragDelta: CGSize = .zero
  @State private var viewportSize: CGSize = CGSize(width: 375, height: 540)
  @State private var didInitializeOffset = false

  private let cellStep: CGFloat = 104
  private let bubbleBase: CGFloat = 88
  private let gridCols: CGFloat = 6
  private let gridRows: CGFloat = 6

  init(
    palette: OnboardingPalette,
    initialQuadrant: Quadrant,
    selectedEmotion: Binding<Emotion?>,
    onConfirmEmotion: @escaping (Emotion) -> Void
  ) {
    self.palette = palette
    self.initialQuadrant = initialQuadrant
    self._selectedEmotion = selectedEmotion
    self.onConfirmEmotion = onConfirmEmotion
    self._activeQuadrant = State(initialValue: selectedEmotion.wrappedValue?.quadrant ?? initialQuadrant)
  }

  private var gridWidth: CGFloat { gridCols * cellStep + 36 }
  private var gridHeight: CGFloat { gridRows * cellStep + 36 }

  private var minX: CGFloat { min(0, viewportSize.width - gridWidth - 24) }
  private var maxX: CGFloat { 24 }
  private var minY: CGFloat { min(0, viewportSize.height - gridHeight - 110) }
  private var maxY: CGFloat { 24 }

  private var currentOffset: CGSize {
    CGSize(
      width: rubberBand(settledOffset.width + dragDelta.width, min: minX, max: maxX),
      height: rubberBand(settledOffset.height + dragDelta.height, min: minY, max: maxY)
    )
  }

  var body: some View {
    VStack(spacing: 8) {
      // Accessible quadrant quick-jump bar (non-gesture alternative to panning)
      HStack(spacing: 8) {
        ForEach(Quadrant.allCases) { quadrant in
          let isActive = activeQuadrant == quadrant
          Button {
            OnboardingHaptics.selection()
            activeQuadrant = quadrant
            let center = quadrant.centerGrid
            centerOn(col: center.col, row: center.row, animated: true)
          } label: {
            HStack(spacing: 6) {
              Circle()
                .fill(quadrant.color)
                .frame(width: 8, height: 8)
              Text(quadrant.shortLabel)
                .font(.system(size: 12, weight: .semibold))
                .foregroundStyle(palette.text)
            }
            .padding(.horizontal, 10)
            .padding(.vertical, 7)
            .background(
              Capsule()
                .fill(isActive ? palette.backgroundSelected : palette.backgroundElement)
            )
            .overlay(
              Capsule()
                .strokeBorder(isActive ? quadrant.color : .clear, lineWidth: 1.5)
            )
          }
          .buttonStyle(.plain)
          .accessibilityLabel("Jump to \(quadrant.shortLabel) zone")
          .accessibilityAddTraits(isActive ? .isSelected : [])
        }
      }
      .padding(.horizontal, 16)

      // 2D Elastic Emotion Canvas
      GeometryReader { geo in
        let size = geo.size
        ZStack(alignment: .bottom) {
          ZStack(alignment: .topLeading) {
            Color.clear

            ForEach(OnboardingCatalog.emotions) { emotion in
              let isSelected = selectedEmotion?.id == emotion.id
              let pos = bubblePosition(col: emotion.col, row: emotion.row)
              let screenX = pos.x + currentOffset.width
              let screenY = pos.y + currentOffset.height
              let dx = screenX - size.width / 2
              let dy = screenY - size.height / 2
              let dist = hypot(dx, dy)
              let proximity = max(0, 1 - dist / 210)
              let scale: CGFloat = reduceMotion
                ? (isSelected ? 1.12 : 1.0)
                : (0.85 + proximity * 0.36 + (isSelected ? 0.08 : 0))

              Button {
                OnboardingHaptics.selection()
                withAnimation(reduceMotion ? .easeOut(duration: 0.16) : .spring(response: 0.36, dampingFraction: 0.8)) {
                  selectedEmotion = emotion
                  activeQuadrant = emotion.quadrant
                }
                centerOn(col: emotion.col, row: emotion.row, animated: true)
              } label: {
                ZStack {
                  if isSelected {
                    EmotionVesselView(quadrant: emotion.quadrant, size: bubbleBase + 12)
                  } else {
                    Circle()
                      .fill(emotion.quadrant.color)
                      .frame(width: bubbleBase, height: bubbleBase)
                  }

                  Text(emotion.label)
                    .font(.system(size: isSelected ? 13 : 12, weight: isSelected ? .bold : .semibold))
                    .foregroundStyle(palette.onAccent)
                    .multilineTextAlignment(.center)
                    .lineLimit(2)
                    .padding(.horizontal, 6)
                }
                .frame(width: bubbleBase + 12, height: bubbleBase + 12)
              }
              .buttonStyle(.plain)
              .scaleEffect(scale)
              .position(x: screenX, y: screenY)
              .zIndex(isSelected ? 20 : Double(proximity * 10))
              .accessibilityLabel("\(emotion.label), \(emotion.quadrant.accessibilityTitle)")
              .accessibilityHint(emotion.definition)
              .accessibilityAddTraits(isSelected ? .isSelected : [])
            }
          }
          .frame(maxWidth: .infinity, maxHeight: .infinity)
          .contentShape(Rectangle())
          .gesture(
            DragGesture(minimumDistance: 6)
              .onChanged { value in
                dragDelta = value.translation
              }
              .onEnded { value in
                let momentum: CGFloat = reduceMotion ? 0 : 0.28
                let projectedX = settledOffset.width + value.translation.width + (value.predictedEndTranslation.width - value.translation.width) * momentum
                let projectedY = settledOffset.height + value.translation.height + (value.predictedEndTranslation.height - value.translation.height) * momentum
                let clamped = CGSize(
                  width: clamp(projectedX, min: minX, max: maxX),
                  height: clamp(projectedY, min: minY, max: maxY)
                )
                withAnimation(reduceMotion ? .easeOut(duration: 0.14) : .spring(response: 0.42, dampingFraction: 0.82)) {
                  settledOffset = clamped
                  dragDelta = .zero
                }
              }
          )

          // Floating bottom summary + confirm pill
          HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
              if let emotion = selectedEmotion {
                Text(emotion.label)
                  .font(.system(size: 15, weight: .bold))
                  .foregroundStyle(palette.text)
                Text(emotion.definition)
                  .font(.system(size: 13))
                  .foregroundStyle(palette.textSecondary)
                  .lineLimit(2)
              } else {
                Text("Pan or tap a bubble that best describes how you feel right now")
                  .font(.system(size: 13))
                  .foregroundStyle(palette.text)
              }
            }
            .frame(maxWidth: .infinity, alignment: .leading)

            Button {
              guard let emotion = selectedEmotion else { return }
              OnboardingHaptics.impact(.medium)
              onConfirmEmotion(emotion)
            } label: {
              Image(systemName: "arrow.right")
                .font(.system(size: 18, weight: .bold))
                .foregroundStyle(selectedEmotion != nil ? palette.background : palette.textSecondary)
                .frame(width: 46, height: 46)
                .background(
                  Circle()
                    .fill(selectedEmotion != nil ? palette.text : palette.backgroundSelected)
                )
            }
            .buttonStyle(PillPressStyle())
            .disabled(selectedEmotion == nil)
            .accessibilityLabel(
              selectedEmotion.map { "Continue with \($0.label)" } ?? "Select an emotion first"
            )
          }
          .padding(.vertical, 12)
          .padding(.leading, 18)
          .padding(.trailing, 12)
          .background(
            RoundedRectangle(cornerRadius: 26, style: .continuous)
              .fill(palette.backgroundElement)
              .shadow(color: .black.opacity(0.22), radius: 16, y: 8)
          )
          .overlay(
            RoundedRectangle(cornerRadius: 26, style: .continuous)
              .strokeBorder(palette.backgroundSelected, lineWidth: 1)
          )
          .padding(.horizontal, 16)
          .padding(.bottom, 16)
        }
        .clipped()
        .onAppear {
          viewportSize = size
          if !didInitializeOffset {
            didInitializeOffset = true
            if let emotion = selectedEmotion {
              centerOn(col: emotion.col, row: emotion.row, animated: false)
            } else {
              let center = initialQuadrant.centerGrid
              centerOn(col: center.col, row: center.row, animated: false)
            }
          }
        }
        .onChange(of: size) { newSize in
          viewportSize = newSize
        }
      }
    }
  }

  private func bubblePosition(col: Int, row: Int) -> CGPoint {
    let x = CGFloat(col) * cellStep + (row.isMultiple(of: 2) ? 0 : 22) + bubbleBase / 2
    let y = CGFloat(row) * cellStep + bubbleBase / 2
    return CGPoint(x: x, y: y)
  }

  private func centerOn(col: Int, row: Int, animated: Bool) {
    let pos = bubblePosition(col: col, row: row)
    let target = CGSize(
      width: clamp(viewportSize.width / 2 - pos.x, min: minX, max: maxX),
      height: clamp(viewportSize.height / 2 - pos.y - 24, min: minY, max: maxY)
    )
    if animated && !reduceMotion {
      withAnimation(.spring(response: 0.42, dampingFraction: 0.82)) {
        settledOffset = target
        dragDelta = .zero
      }
    } else {
      settledOffset = target
      dragDelta = .zero
    }
  }

  private func clamp(_ value: CGFloat, min minVal: CGFloat, max maxVal: CGFloat) -> CGFloat {
    Swift.min(Swift.max(value, minVal), maxVal)
  }

  private func rubberBand(_ value: CGFloat, min minVal: CGFloat, max maxVal: CGFloat) -> CGFloat {
    if value < minVal {
      return minVal + (value - minVal) * 0.28
    }
    if value > maxVal {
      return maxVal + (value - maxVal) * 0.28
    }
    return value
  }
}
