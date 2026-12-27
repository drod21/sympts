import SwiftUI

enum OnboardingStage: Int, Equatable {
  case welcome = 0
  case storyWords = 1
  case storyPatterns = 2
  case storyPrivacyPromise = 3
  case privacy = 4
  case setupIntro = 5
  case goals = 6
  case highlights = 7
  case quadrant = 8
  case emotionGrid = 9
  case checkinContext = 10
  case checkinComplete = 11
  case cadence = 12
  case reminder = 13
  case completeModal = 14

  var stepNumber: Int? {
    switch self {
    case .setupIntro: 1
    case .goals: 2
    case .highlights: 3
    case .quadrant, .emotionGrid: 4
    case .checkinContext: 5
    case .checkinComplete: 6
    case .cadence: 7
    case .reminder: 8
    default: nil
    }
  }

  var usesHorizontalSlide: Bool {
    switch self {
    case .setupIntro, .goals, .highlights, .quadrant, .checkinComplete, .cadence, .reminder:
      true
    default:
      false
    }
  }

  var previous: OnboardingStage? {
    switch self {
    case .welcome, .completeModal: nil
    case .storyWords: .welcome
    case .storyPatterns: .storyWords
    case .storyPrivacyPromise: .storyPatterns
    case .privacy: .storyPrivacyPromise
    case .setupIntro: .privacy
    case .goals: .setupIntro
    case .highlights: .goals
    case .quadrant: .highlights
    case .emotionGrid: .quadrant
    case .checkinContext: .emotionGrid
    case .checkinComplete: .checkinContext
    case .cadence: .checkinComplete
    case .reminder: .cadence
    }
  }
}

struct OnboardingFlowRootView: View {
  let onComplete: ([String: Any]) -> Void
  let onSkip: () -> Void

  @Environment(\.colorScheme) private var colorScheme
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  @State private var stage: OnboardingStage = .welcome
  @State private var isForwardTransition = true
  @State private var selectedGoals: Set<String> = []
  @State private var selectedQuadrant: Quadrant = .highPleasant
  @State private var selectedEmotion: Emotion?
  @State private var note = ""
  @State private var activities: Set<String> = []
  @State private var companions: Set<String> = []
  @State private var locations: Set<String> = []
  @State private var dailyFrequency: Int? = 2
  @State private var reminderSlot: ReminderSlot = OnboardingCatalog.reminderPresets[0]
  @State private var checkInScrollOffset: CGFloat = 0

  private let totalSetupSteps = 8

  private var palette: OnboardingPalette {
    OnboardingPalette(colorScheme: colorScheme)
  }

  private var showTopBar: Bool {
    stage != .welcome && stage != .completeModal
  }

  private var activeTransition: AnyTransition {
    if reduceMotion || !stage.usesHorizontalSlide {
      return .opacity
    }
    return isForwardTransition
      ? .asymmetric(
          insertion: .move(edge: .trailing).combined(with: .opacity),
          removal: .move(edge: .leading).combined(with: .opacity)
        )
      : .asymmetric(
          insertion: .move(edge: .leading).combined(with: .opacity),
          removal: .move(edge: .trailing).combined(with: .opacity)
        )
  }

  var body: some View {
    ZStack {
      palette.background.ignoresSafeArea()

      VStack(spacing: 0) {
        if showTopBar {
          OnboardingTopBar(
            step: stage.stepNumber ?? 1,
            totalSteps: totalSetupSteps,
            showProgress: stage.stepNumber != nil && stage != .checkinContext,
            palette: palette,
            onBack: stage.previous.map { prev in
              { transition(to: prev) }
            }
          ) {
            if stage == .checkinContext, let emotion = selectedEmotion {
              let badgeOpacity = min(max((checkInScrollOffset - 90) / 60, 0), 1)
              EmotionVesselView(quadrant: emotion.quadrant, size: 26)
                .opacity(badgeOpacity)
                .scaleEffect(reduceMotion ? 1.0 : (0.75 + badgeOpacity * 0.25))
            }
          }
        }

        ZStack {
          switch stage {
          case .welcome:
            WelcomeStepView(palette: palette) {
              transition(to: .storyWords)
            }
            .transition(activeTransition)

          case .storyWords:
            StoryWordsStepView(palette: palette) {
              transition(to: .storyPatterns)
            }
            .transition(activeTransition)

          case .storyPatterns:
            StoryPatternsStepView(palette: palette) {
              transition(to: .storyPrivacyPromise)
            }
            .transition(activeTransition)

          case .storyPrivacyPromise:
            StoryPrivacyPromiseStepView(palette: palette) {
              transition(to: .privacy)
            }
            .transition(activeTransition)

          case .privacy:
            TermsPrivacyStepView(palette: palette) {
              transition(to: .setupIntro)
            }
            .transition(activeTransition)

          case .setupIntro:
            SetupIntroStepView(
              palette: palette,
              onNext: { transition(to: .goals) },
              onSkip: onSkip
            )
            .transition(activeTransition)

          case .goals:
            GoalsStepView(
              palette: palette,
              selectedGoals: $selectedGoals
            ) {
              transition(to: .highlights)
            }
            .transition(activeTransition)

          case .highlights:
            HighlightsStepView(palette: palette) {
              transition(to: .quadrant)
            }
            .transition(activeTransition)

          case .quadrant:
            QuadrantPickerStepView(palette: palette) { quadrant in
              selectedQuadrant = quadrant
              transition(to: .emotionGrid)
            }
            .transition(activeTransition)

          case .emotionGrid:
            EmotionGridStepView(
              palette: palette,
              initialQuadrant: selectedQuadrant,
              selectedEmotion: $selectedEmotion
            ) { emotion in
              selectedEmotion = emotion
              transition(to: .checkinContext)
            }
            .transition(activeTransition)

          case .checkinContext:
            if let emotion = selectedEmotion {
              CheckInContextStepView(
                palette: palette,
                emotion: emotion,
                note: $note,
                activities: $activities,
                companions: $companions,
                locations: $locations,
                scrollOffset: $checkInScrollOffset
              ) {
                transition(to: .checkinComplete)
              }
              .transition(activeTransition)
            }

          case .checkinComplete:
            CheckInCompleteStepView(
              palette: palette,
              emotion: selectedEmotion
            ) {
              transition(to: .cadence)
            }
            .transition(activeTransition)

          case .cadence:
            CadenceStepView(
              palette: palette,
              frequency: $dailyFrequency,
              onNext: { transition(to: .reminder) },
              onSkip: {
                dailyFrequency = nil
                transition(to: .completeModal)
              }
            )
            .transition(activeTransition)

          case .reminder:
            ReminderWidgetStepView(
              palette: palette,
              emotion: selectedEmotion,
              reminderSlot: $reminderSlot,
              onFinish: { transition(to: .completeModal) },
              onSkip: { transition(to: .completeModal) }
            )
            .transition(activeTransition)

          case .completeModal:
            SetupCompleteStepView(
              palette: palette,
              emotion: selectedEmotion
            ) {
              onComplete(buildPayload())
            }
            .transition(activeTransition)
          }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .clipped()
      }
      .frame(maxWidth: 480)
    }
  }

  private func transition(to next: OnboardingStage) {
    isForwardTransition = next.rawValue >= stage.rawValue
    let anim: Animation = reduceMotion
      ? .easeOut(duration: 0.14)
      : (next.usesHorizontalSlide
          ? .spring(response: 0.36, dampingFraction: 0.90)
          : .easeOut(duration: 0.24))
    withAnimation(anim) {
      stage = next
    }
  }

  private func buildPayload() -> [String: Any] {
    var payload: [String: Any] = [
      "goals": Array(selectedGoals).sorted(),
      "note": note.trimmingCharacters(in: .whitespacesAndNewlines),
      "activities": Array(activities).sorted(),
      "companions": Array(companions).sorted(),
      "location": Array(locations).sorted(),
      "completedAt": ISO8601DateFormatter().string(from: Date()),
    ]
    if let emotion = selectedEmotion {
      payload["emotion"] = emotion.toDictionary()
    }
    if let dailyFrequency {
      payload["dailyFrequency"] = dailyFrequency
      payload["reminderSlot"] = reminderSlot.toDictionary()
    }
    return payload
  }
}
