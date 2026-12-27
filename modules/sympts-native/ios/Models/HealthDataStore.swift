import Foundation
import SwiftData

/// Shared SwiftData container so Calendar, QuickLog, and future native pages
/// (Home, Insights, Export) all observe and persist to the exact same local store.
@available(iOS 17.0, *)
@MainActor
public final class HealthDataStore {
  public static let shared = HealthDataStore()

  public let container: ModelContainer

  private init() {
    let schema = Schema([LogEntry.self, SavedPreset.self])
    let configuration = ModelConfiguration("SymptsHealthV2", schema: schema, isStoredInMemoryOnly: false)

    do {
      container = try ModelContainer(for: schema, configurations: [configuration])
    } catch {
      let fallback = ModelConfiguration(schema: schema, isStoredInMemoryOnly: true)
      container = try! ModelContainer(for: schema, configurations: [fallback])
    }

    seedSampleDataIfNeeded()
  }

  public func seedSampleDataIfNeeded() {
    let context = container.mainContext
    let descriptor = FetchDescriptor<LogEntry>()
    let existingCount = (try? context.fetchCount(descriptor)) ?? 0
    guard existingCount == 0 else { return }

    let calendar = Calendar.current
    let now = Date()

    func dateOffset(days: Int, hour: Int, minute: Int) -> Date {
      let baseDay = calendar.date(byAdding: .day, value: days, to: now) ?? now
      return calendar.date(
        bySettingHour: hour,
        minute: minute,
        second: 0,
        of: baseDay
      ) ?? baseDay
    }

    let sampleEntries: [LogEntry] = [
      // Today
      LogEntry(
        kind: .medication,
        title: "Magnesium Glycinate",
        timestamp: dateOffset(days: 0, hour: 8, minute: 15),
        notes: "1 capsule with a full glass of water.",
        dosage: "200mg"
      ),
      LogEntry(
        kind: .food,
        title: "Oatmeal with Berries & Matcha",
        timestamp: dateOffset(days: 0, hour: 9, minute: 5),
        notes: "Felt steady energy afterwards."
      ),
      LogEntry(
        kind: .symptom,
        title: "Tension Headache",
        timestamp: dateOffset(days: 0, hour: 11, minute: 20),
        notes: "Dull pressure behind temples; eased after stepping outside.",
        severity: .moderate,
        contextActivity: "Morning reading · Screen time"
      ),
      // Yesterday
      LogEntry(
        kind: .period,
        title: "Period Flow",
        timestamp: dateOffset(days: -1, hour: 8, minute: 30),
        notes: "Mild lower back tightness in the morning.",
        flow: .medium
      ),
      LogEntry(
        kind: .activity,
        title: "25m Morning Walk",
        timestamp: dateOffset(days: -1, hour: 12, minute: 10),
        notes: "Fresh air helped clear brain fog.",
        contextActivity: "Neighborhood loop"
      ),
      // 2 days ago
      LogEntry(
        kind: .symptom,
        title: "Afternoon Fatigue",
        timestamp: dateOffset(days: -2, hour: 14, minute: 45),
        notes: "Hydrated and took a 10-minute stretch break.",
        severity: .mild,
        contextActivity: "Post-lunch desk work"
      ),
      LogEntry(
        kind: .medication,
        title: "Vitamin D3 + K2",
        timestamp: dateOffset(days: -2, hour: 9, minute: 0),
        notes: "Taken with breakfast.",
        dosage: "2000 IU"
      ),
      // 4 days ago
      LogEntry(
        kind: .food,
        title: "Ginger Chamomile Tea",
        timestamp: dateOffset(days: -4, hour: 19, minute: 30),
        notes: "Calming before bed."
      ),
    ]

    for entry in sampleEntries {
      context.insert(entry)
    }

    let samplePresets: [SavedPreset] = [
      SavedPreset(kind: .medication, name: "Magnesium Glycinate", defaultDosage: "200mg"),
      SavedPreset(kind: .medication, name: "Vitamin D3 + K2", defaultDosage: "2000 IU"),
      SavedPreset(kind: .food, name: "Oatmeal with Berries"),
      SavedPreset(kind: .activity, name: "Morning Walk"),
    ]

    for preset in samplePresets {
      context.insert(preset)
    }

    try? context.save()
  }
}
