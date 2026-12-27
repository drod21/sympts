import SwiftUI

// MARK: - Design System Tokens (synced with src/constants/theme.ts)

struct OnboardingPalette {
  let colorScheme: ColorScheme

  var background: Color {
    colorScheme == .dark ? Color(hex: 0x000000) : Color(hex: 0xFFFFFF)
  }

  var backgroundElement: Color {
    colorScheme == .dark ? Color(hex: 0x212225) : Color(hex: 0xF0F0F3)
  }

  var backgroundSelected: Color {
    colorScheme == .dark ? Color(hex: 0x2E3135) : Color(hex: 0xE0E1E6)
  }

  var text: Color {
    colorScheme == .dark ? Color(hex: 0xFFFFFF) : Color(hex: 0x000000)
  }

  var textSecondary: Color {
    colorScheme == .dark ? Color(hex: 0xB0B4BA) : Color(hex: 0x60646C)
  }

  var onAccent: Color {
    Color(hex: 0x111214)
  }
}

extension Color {
  init(hex: UInt32, alpha: Double = 1.0) {
    let r = Double((hex >> 16) & 0xFF) / 255.0
    let g = Double((hex >> 8) & 0xFF) / 255.0
    let b = Double(hex & 0xFF) / 255.0
    self.init(.sRGB, red: r, green: g, blue: b, opacity: alpha)
  }
}

// MARK: - Domain Value Types

enum Quadrant: String, CaseIterable, Identifiable, Sendable {
  case highUnpleasant = "high-unpleasant"
  case highPleasant = "high-pleasant"
  case lowUnpleasant = "low-unpleasant"
  case lowPleasant = "low-pleasant"

  var id: String { rawValue }

  var title: String {
    switch self {
    case .highUnpleasant: "High Energy\nUnpleasant"
    case .highPleasant: "High Energy\nPleasant"
    case .lowUnpleasant: "Low Energy\nUnpleasant"
    case .lowPleasant: "Low Energy\nPleasant"
    }
  }

  var accessibilityTitle: String {
    switch self {
    case .highUnpleasant: "High Energy, Unpleasant"
    case .highPleasant: "High Energy, Pleasant"
    case .lowUnpleasant: "Low Energy, Unpleasant"
    case .lowPleasant: "Low Energy, Pleasant"
    }
  }

  var shortLabel: String {
    switch self {
    case .highUnpleasant: "Tense"
    case .highPleasant: "Energized"
    case .lowUnpleasant: "Drained"
    case .lowPleasant: "Calm"
    }
  }

  var color: Color {
    switch self {
    case .highUnpleasant: Color(hex: 0xF0444C)
    case .highPleasant: Color(hex: 0xF7C948)
    case .lowUnpleasant: Color(hex: 0x5A9CF8)
    case .lowPleasant: Color(hex: 0x4CD994)
    }
  }

  var centerGrid: (col: Int, row: Int) {
    switch self {
    case .highUnpleasant: (1, 1)
    case .highPleasant: (4, 1)
    case .lowUnpleasant: (1, 4)
    case .lowPleasant: (4, 4)
    }
  }
}

struct Emotion: Identifiable, Equatable, Sendable {
  let id: String
  let label: String
  let definition: String
  let quadrant: Quadrant
  let col: Int
  let row: Int

  func toDictionary() -> [String: Any] {
    [
      "id": id,
      "label": label,
      "definition": definition,
      "quadrant": quadrant.rawValue,
      "col": col,
      "row": row,
    ]
  }
}

struct OnboardingGoal: Identifiable, Sendable {
  enum ShapeKind: Sendable {
    case leaf, orbit, shield, twin
  }

  let id: String
  let label: String
  let accent: Color
  let shape: ShapeKind
}

struct StoryPatternBar: Identifiable, Sendable {
  let id: String
  let label: String
  let count: Int
  let ratio: Double
  let color: Color
}

struct ReminderSlot: Equatable, Sendable {
  var label: String
  var hour: Int
  var minute: Int

  var formattedTime: String {
    String(format: "%02d:%02d", hour, minute)
  }

  func toDictionary() -> [String: Any] {
    [
      "label": label,
      "hour": hour,
      "minute": minute,
    ]
  }
}

struct FrequencyOption: Identifiable, Sendable {
  let value: Int
  let title: String
  let subtitle: String
  var id: Int { value }
}

// MARK: - Catalog Data

enum OnboardingCatalog {
  static let emotions: [Emotion] = [
    // High Energy · Unpleasant (cols 0..2, rows 0..2)
    Emotion(id: "overwhelmed", label: "Overwhelmed", definition: "Feeling stretched past your current capacity", quadrant: .highUnpleasant, col: 0, row: 0),
    Emotion(id: "stressed", label: "Stressed", definition: "Strained under pressure or demanding tasks", quadrant: .highUnpleasant, col: 1, row: 0),
    Emotion(id: "restless", label: "Restless", definition: "Unable to settle, mind or body pacing", quadrant: .highUnpleasant, col: 2, row: 0),
    Emotion(id: "frustrated", label: "Frustrated", definition: "Blocked from moving forward the way you hoped", quadrant: .highUnpleasant, col: 0, row: 1),
    Emotion(id: "anxious", label: "Anxious", definition: "On edge about something uncertain ahead", quadrant: .highUnpleasant, col: 1, row: 1),
    Emotion(id: "tense", label: "Tense", definition: "Holding tightness in your thoughts or body", quadrant: .highUnpleasant, col: 2, row: 1),
    Emotion(id: "irritated", label: "Irritated", definition: "Prickly or worn thin by small frictions", quadrant: .highUnpleasant, col: 0, row: 2),
    Emotion(id: "concerned", label: "Concerned", definition: "Carrying quiet worry about something that matters", quadrant: .highUnpleasant, col: 1, row: 2),
    Emotion(id: "uneasy", label: "Uneasy", definition: "Sensing something feels slightly off balance", quadrant: .highUnpleasant, col: 2, row: 2),

    // High Energy · Pleasant (cols 3..5, rows 0..2)
    Emotion(id: "energized", label: "Energized", definition: "Full of momentum and ready to move", quadrant: .highPleasant, col: 3, row: 0),
    Emotion(id: "excited", label: "Excited", definition: "Eagerly looking forward to what comes next", quadrant: .highPleasant, col: 4, row: 0),
    Emotion(id: "inspired", label: "Inspired", definition: "Sparked with fresh ideas and creative pull", quadrant: .highPleasant, col: 5, row: 0),
    Emotion(id: "curious", label: "Curious", definition: "Drawn to explore and learn more closely", quadrant: .highPleasant, col: 3, row: 1),
    Emotion(id: "focused", label: "Focused", definition: "Engaged in one clear idea or activity", quadrant: .highPleasant, col: 4, row: 1),
    Emotion(id: "motivated", label: "Motivated", definition: "Driven with clear purpose toward a goal", quadrant: .highPleasant, col: 5, row: 1),
    Emotion(id: "pleasant", label: "Pleasant", definition: "Light, warm, and quietly enjoying the moment", quadrant: .highPleasant, col: 3, row: 2),
    Emotion(id: "playful", label: "Playful", definition: "Open to humor, curiosity, and spontaneity", quadrant: .highPleasant, col: 4, row: 2),
    Emotion(id: "upbeat", label: "Upbeat", definition: "Optimistic with a steady lift in mood", quadrant: .highPleasant, col: 5, row: 2),

    // Low Energy · Unpleasant (cols 0..2, rows 3..5)
    Emotion(id: "tired", label: "Tired", definition: "Low on physical or mental battery right now", quadrant: .lowUnpleasant, col: 0, row: 3),
    Emotion(id: "bored", label: "Bored", definition: "Unengaged and missing a spark of interest", quadrant: .lowUnpleasant, col: 1, row: 3),
    Emotion(id: "disconnected", label: "Disconnected", definition: "Feeling at a distance from people or surroundings", quadrant: .lowUnpleasant, col: 2, row: 3),
    Emotion(id: "drained", label: "Drained", definition: "Depleted after giving a lot of effort", quadrant: .lowUnpleasant, col: 0, row: 4),
    Emotion(id: "down", label: "Down", definition: "Carrying a heavier, quieter low mood", quadrant: .lowUnpleasant, col: 1, row: 4),
    Emotion(id: "lonely", label: "Lonely", definition: "Wishing for closer connection or company", quadrant: .lowUnpleasant, col: 2, row: 4),
    Emotion(id: "burnout", label: "Burned Out", definition: "Deeply fatigued from sustained strain", quadrant: .lowUnpleasant, col: 0, row: 5),
    Emotion(id: "discouraged", label: "Discouraged", definition: "Losing confidence after setbacks or effort", quadrant: .lowUnpleasant, col: 1, row: 5),
    Emotion(id: "numb", label: "Numb", definition: "Muted or flat, with feelings hard to reach", quadrant: .lowUnpleasant, col: 2, row: 5),

    // Low Energy · Pleasant (cols 3..5, rows 3..5)
    Emotion(id: "calm", label: "Calm", definition: "Steady, unhurried, and grounded inside", quadrant: .lowPleasant, col: 3, row: 3),
    Emotion(id: "at-ease", label: "At Ease", definition: "Relaxed without tension or urgency", quadrant: .lowPleasant, col: 4, row: 3),
    Emotion(id: "content", label: "Content", definition: "Satisfied with things just as they are", quadrant: .lowPleasant, col: 5, row: 3),
    Emotion(id: "thoughtful", label: "Thoughtful", definition: "Reflective and quietly taking things in", quadrant: .lowPleasant, col: 3, row: 4),
    Emotion(id: "peaceful", label: "Peaceful", definition: "Still, clear, and gently restored", quadrant: .lowPleasant, col: 4, row: 4),
    Emotion(id: "grateful", label: "Grateful", definition: "Noticing and appreciating what feels good", quadrant: .lowPleasant, col: 5, row: 4),
    Emotion(id: "relaxed", label: "Relaxed", definition: "Unwound in both mind and body", quadrant: .lowPleasant, col: 3, row: 5),
    Emotion(id: "balanced", label: "Balanced", definition: "Centered and able to meet what comes", quadrant: .lowPleasant, col: 4, row: 5),
    Emotion(id: "rested", label: "Rested", definition: "Recharged and gently ready for the day", quadrant: .lowPleasant, col: 5, row: 5),
  ]

  static let goals: [OnboardingGoal] = [
    OnboardingGoal(id: "clarity", label: "Put clearer words to how I feel each day", accent: Color(hex: 0x4CD994), shape: .leaf),
    OnboardingGoal(id: "patterns", label: "Notice patterns between habits and mood", accent: Color(hex: 0xF7C948), shape: .orbit),
    OnboardingGoal(id: "stress", label: "Handle stress and anxious moments better", accent: Color(hex: 0xF0444C), shape: .shield),
    OnboardingGoal(id: "relationships", label: "Show up more intentionally with others", accent: Color(hex: 0x5A9CF8), shape: .twin),
  ]

  static let storyPatternBars: [StoryPatternBar] = [
    StoryPatternBar(id: "focused", label: "Focused", count: 5, ratio: 0.92, color: Color(hex: 0xF7C948)),
    StoryPatternBar(id: "calm", label: "Calm", count: 4, ratio: 0.78, color: Color(hex: 0x4CD994)),
    StoryPatternBar(id: "energized", label: "Energized", count: 4, ratio: 0.74, color: Color(hex: 0xF7B733)),
    StoryPatternBar(id: "restless", label: "Restless", count: 3, ratio: 0.56, color: Color(hex: 0xF0444C)),
    StoryPatternBar(id: "drained", label: "Drained", count: 2, ratio: 0.42, color: Color(hex: 0x5A9CF8)),
  ]

  static let highlights: [String] = [
    "Find the right words to describe how you feel",
    "Capture quick context so patterns stand out naturally",
    "Build a calm daily rhythm without noise or pressure",
  ]

  static let activities = ["Working", "Resting", "Eating", "Exercise", "Hobbies", "Commuting"]
  static let companions = ["By Myself", "Friends", "Family", "Co-Workers", "Pets"]
  static let locations = ["Home", "Work", "Outside", "School", "In Transit"]

  static let frequencies: [FrequencyOption] = [
    FrequencyOption(value: 1, title: "1 per day", subtitle: ""),
    FrequencyOption(value: 2, title: "2 per day", subtitle: "(recommended)"),
    FrequencyOption(value: 3, title: "3 per day", subtitle: ""),
    FrequencyOption(value: 4, title: "4 per day", subtitle: ""),
  ]

  static let reminderPresets: [ReminderSlot] = [
    ReminderSlot(label: "Morning", hour: 8, minute: 15),
    ReminderSlot(label: "Afternoon", hour: 14, minute: 0),
    ReminderSlot(label: "Evening", hour: 20, minute: 30),
  ]
}
