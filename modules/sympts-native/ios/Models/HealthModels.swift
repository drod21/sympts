import ExpoModulesCore
import Foundation
import SwiftData

// MARK: - Domain Enums (Shared between SwiftUI, SwiftData & Expo Modules 2.0)

public enum EntryKind: String, Codable, CaseIterable, Hashable, Identifiable, Sendable, Enumerable {
  case symptom
  case medication
  case food
  case activity
  case period

  public var id: String { rawValue }
}

public enum SeverityLevel: String, Codable, CaseIterable, Hashable, Identifiable, Sendable, Enumerable {
  case mild
  case moderate
  case severe

  public var id: String { rawValue }

  var label: String {
    switch self {
    case .mild: return "Mild"
    case .moderate: return "Moderate"
    case .severe: return "Severe"
    }
  }

  var subtitle: String {
    switch self {
    case .mild: return "Noticeable, easy to manage"
    case .moderate: return "Slows focus or pace"
    case .severe: return "Disrupts daily routine"
    }
  }
}

public enum FlowLevel: String, Codable, CaseIterable, Hashable, Identifiable, Sendable, Enumerable {
  case spotting
  case light
  case medium
  case heavy

  public var id: String { rawValue }
}

// MARK: - SwiftData Models (iOS 17+)

@available(iOS 17.0, *)
@Model
public final class LogEntry {
  public var id: UUID
  public var kindRaw: String
  public var title: String
  public var timestamp: Date
  public var notes: String
  public var severityRaw: String?
  public var contextActivity: String
  public var dosage: String
  public var flowRaw: String?

  public var kind: EntryKind {
    get { EntryKind(rawValue: kindRaw) ?? .symptom }
    set { kindRaw = newValue.rawValue }
  }

  public var severity: SeverityLevel? {
    get { severityRaw.flatMap(SeverityLevel.init(rawValue:)) }
    set { severityRaw = newValue?.rawValue }
  }

  public var flow: FlowLevel? {
    get { flowRaw.flatMap(FlowLevel.init(rawValue:)) }
    set { flowRaw = newValue?.rawValue }
  }

  public init(
    id: UUID = UUID(),
    kind: EntryKind,
    title: String,
    timestamp: Date = .now,
    notes: String = "",
    severity: SeverityLevel? = nil,
    contextActivity: String = "",
    dosage: String = "",
    flow: FlowLevel? = nil
  ) {
    self.id = id
    self.kindRaw = kind.rawValue
    self.title = title
    self.timestamp = timestamp
    self.notes = notes
    self.severityRaw = severity?.rawValue
    self.contextActivity = contextActivity
    self.dosage = dosage
    self.flowRaw = flow?.rawValue
  }
}

@available(iOS 17.0, *)
@Model
public final class SavedPreset {
  public var id: UUID
  public var kindRaw: String
  public var name: String
  public var defaultDosage: String
  public var lastUsed: Date

  public init(kind: EntryKind, name: String, defaultDosage: String = "") {
			self.id = UUID()
			self.kindRaw = kind.rawValue
			self.name = name
			self.defaultDosage = defaultDosage
			self.lastUsed = .now
	}
}
