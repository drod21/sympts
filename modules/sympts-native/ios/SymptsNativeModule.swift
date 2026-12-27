import ExpoModulesCore
import Foundation
import SwiftData

// MARK: - Expo Modules 2.0 Records

@Record
public struct LogEntryRecord {
  public var id: String = ""
  public var kind: EntryKind = .symptom
  public var title: String = ""
  public var timestampMs: Double = 0
  public var severity: SeverityLevel?
  public var dosage: String = ""
  public var flow: FlowLevel?
  public var contextActivity: String = ""
  public var notes: String = ""
}

@Record
public struct NewLogEntryInput {
  public var kind: EntryKind = .symptom
  public var title: String = ""
  public var timestampMs: Double?
  public var severity: SeverityLevel?
  public var dosage: String = ""
  public var flow: FlowLevel?
  public var contextActivity: String = ""
  public var notes: String = ""
}

// MARK: - Expo Modules 2.0 Module

@ExpoModule("SymptsNative", views: [CalendarTimelineView.self, QuickLogView.self])
public final class SymptsNativeModule: Module {
  /// Returns true when SwiftData persistence is available on this device (iOS 17+).
  @JS(.cached)
  var supportsSwiftData: Bool {
    if #available(iOS 17.0, *) {
      return true
    }
    return false
  }

  /// Fetches all persisted SwiftData log entries sorted newest-first.
  @JS
  @MainActor
  func listEntriesAsync() async -> [LogEntryRecord] {
    guard #available(iOS 17.0, *) else { return [] }
    let context = HealthDataStore.shared.container.mainContext
    let descriptor = FetchDescriptor<LogEntry>(
      sortBy: [SortDescriptor(\.timestamp, order: .reverse)]
    )
    let entries = (try? context.fetch(descriptor)) ?? []
    return entries.map { entry in
      LogEntryRecord(
        id: entry.id.uuidString,
        kind: entry.kind,
        title: entry.title,
        timestampMs: entry.timestamp.timeIntervalSince1970 * 1000.0,
        severity: entry.severity,
        dosage: entry.dosage,
        flow: entry.flow,
        contextActivity: entry.contextActivity,
        notes: entry.notes
      )
    }
  }
  /// Inserts a new LogEntry into the shared SwiftData store from JavaScript.
  @JS
  @MainActor
  func addEntryAsync(_ input: NewLogEntryInput) async -> LogEntryRecord? {
    guard #available(iOS 17.0, *) else { return nil }
    let trimmed = input.title.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !trimmed.isEmpty else { return nil }

    let date: Date = if let ms = input.timestampMs {
      Date(timeIntervalSince1970: ms / 1000.0)
    } else {
      .now
    }

    let entry = LogEntry(
      kind: input.kind,
      title: trimmed,
      timestamp: date,
      notes: input.notes,
      severity: input.kind == .symptom ? input.severity : nil,
      contextActivity: input.contextActivity,
      dosage: input.kind == .medication ? input.dosage : "",
      flow: input.kind == .period ? input.flow : nil
    )

    let context = HealthDataStore.shared.container.mainContext
    context.insert(entry)
    try? context.save()

    return LogEntryRecord(
      id: entry.id.uuidString,
      kind: entry.kind,
      title: entry.title,
      timestampMs: entry.timestamp.timeIntervalSince1970 * 1000.0,
      severity: entry.severity,
      dosage: entry.dosage,
      flow: entry.flow,
      contextActivity: entry.contextActivity,
      notes: entry.notes
    )
  }

  /// Deletes a LogEntry by UUID string from the shared SwiftData store.
  @JS
  @MainActor
  func deleteEntryAsync(_ id: String) async -> Bool {
    guard #available(iOS 17.0, *), let uuid = UUID(uuidString: id) else { return false }
    let context = HealthDataStore.shared.container.mainContext
    let descriptor = FetchDescriptor<LogEntry>(
      predicate: #Predicate { $0.id == uuid }
    )
    guard let match = try? context.fetch(descriptor).first else { return false }
    context.delete(match)
    try? context.save()
    return true
  }
}
