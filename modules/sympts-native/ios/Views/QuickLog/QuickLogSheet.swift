import ExpoModulesCore
import SwiftData
import SwiftUI

// MARK: - Expo Modules 2.0 View Props & Events for Standalone QuickLogView

@Record
public struct QuickLogSavedEvent {
  public var id: String = ""
  public var kind: EntryKind = .symptom
  public var title: String = ""
  public var timestampMs: Double = 0
}

@Record
public struct QuickLogDismissEvent {}

@ViewProps
public struct QuickLogViewProps {
  /// Initial category pre-selected when opening Quick Log.
  public var initialKind: EntryKind = .symptom
  /// Optional Unix timestamp in milliseconds for the entry date.
  public var defaultDateMs: Double?
  /// Fires after a new LogEntry is saved to SwiftData.
  public var onSaved: (QuickLogSavedEvent) -> Void
  /// Fires when the user taps Cancel or completes saving.
  public var onDismiss: (QuickLogDismissEvent) -> Void
}

/// Expo Modules 2.0 wrapper so `QuickLogSheet` can be rendered both natively from
/// SwiftUI `.sheet` (e.g. inside `CalendarTimelineView`) AND directly from React Native
/// inside a `<Host>` (e.g. a dedicated Log tab or sheet).
@ExpoView<QuickLogViewProps>
public struct QuickLogView: View {
  public var body: some View {
    if #available(iOS 17.0, *) {
      let defaultDate: Date = if let ms = props.defaultDateMs {
        Date(timeIntervalSince1970: ms / 1000.0)
      } else {
        .now
      }
      QuickLogSheet(
        defaultDate: defaultDate,
        initialKind: props.initialKind,
        onSaved: { entry in
          props.onSaved(
            QuickLogSavedEvent(
              id: entry.id.uuidString,
              kind: entry.kind,
              title: entry.title,
              timestampMs: entry.timestamp.timeIntervalSince1970 * 1000.0
            )
          )
        },
        onCancel: {
          props.onDismiss(QuickLogDismissEvent())
        }
      )
      .modelContainer(HealthDataStore.shared.container)
    } else {
      VStack(spacing: 8) {
        Text("Quick Log requires iOS 17 or later.")
          .font(.subheadline)
          .foregroundStyle(AppTheme.textSecondary)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity)
      .background(AppTheme.background.ignoresSafeArea())
    }
  }
}

// MARK: - Native SwiftUI + SwiftData QuickLogSheet

@available(iOS 17.0, *)
struct QuickLogSheet: View {
  @Environment(\.modelContext) private var modelContext
  @Environment(\.dismiss) private var dismiss
  @Query(sort: \SavedPreset.lastUsed, order: .reverse) private var presets: [SavedPreset]

  let defaultDate: Date
  var onSaved: ((LogEntry) -> Void)?
  var onCancel: (() -> Void)?

  @State private var selectedKind: EntryKind
  @State private var title: String = ""
  @State private var timestamp: Date
  @State private var severity: SeverityLevel = .moderate
  @State private var contextActivity: String = ""
  @State private var dosage: String = ""
  @State private var flow: FlowLevel = .medium
  @State private var notes: String = ""

  private let starterSymptoms = ["Headache", "Fatigue", "Nausea", "Cramps", "Brain Fog", "Dizziness"]
  private let quickContexts = ["At Work", "Post-Meal", "Waking Up", "Exercise", "Resting", "Commuting"]

  init(
    defaultDate: Date = .now,
    initialKind: EntryKind = .symptom,
    onSaved: ((LogEntry) -> Void)? = nil,
    onCancel: (() -> Void)? = nil
  ) {
    self.defaultDate = defaultDate
    self.onSaved = onSaved
    self.onCancel = onCancel
    _selectedKind = State(initialValue: initialKind)
    _timestamp = State(initialValue: Self.mergedDateWithCurrentTime(defaultDate))
  }

  var body: some View {
    NavigationStack {
      ScrollView {
        VStack(alignment: .leading, spacing: AppTheme.Spacing.md) {
          categoryPicker

          if selectedKind == .period {
            flowSelector
          } else {
            titleSection
          }

          if selectedKind == .symptom {
            severitySection
            contextSection
          }

          if selectedKind == .medication {
            dosageSection
          }

          timeAndNotesSection
        }
        .padding(AppTheme.Spacing.md)
        .padding(.bottom, AppTheme.Spacing.md)
      }
      .background(AppTheme.background.ignoresSafeArea())
      .navigationTitle("Log \(selectedKind.displayName)")
      .navigationBarTitleDisplayMode(.inline)
      .toolbar {
        ToolbarItem(placement: .cancellationAction) {
          Button("Cancel") {
            onCancel?()
            dismiss()
          }
          .foregroundStyle(AppTheme.textSecondary)
        }
      }
      .safeAreaInset(edge: .bottom) {
        saveBar
      }
    }
    .presentationDetents([.fraction(0.62), .large])
    .presentationDragIndicator(.visible)
  }

  // MARK: - Category Picker

  private var categoryPicker: some View {
    ScrollView(.horizontal, showsIndicators: false) {
      HStack(spacing: AppTheme.Spacing.sm) {
        ForEach(EntryKind.allCases, id: \.self) { kind in
          let isSelected = selectedKind == kind
          Button {
            withAnimation(.snappy(duration: 0.2)) {
              selectedKind = kind
            }
          } label: {
            HStack(spacing: 6) {
              Image(systemName: kind.symbolName)
                .font(.footnote.weight(.semibold))
              Text(kind.displayName)
                .font(.subheadline.weight(.medium))
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
            .background(isSelected ? kind.badgeFill : AppTheme.surface)
            .foregroundStyle(isSelected ? kind.accentColor : AppTheme.textSecondary)
            .clipShape(Capsule())
            .overlay(
              Capsule()
                .strokeBorder(isSelected ? kind.accentColor : AppTheme.border, lineWidth: 1)
            )
          }
          .buttonStyle(.plain)
        }
      }
    }
  }

  // MARK: - Title & Presets

  private var titleSection: some View {
    VStack(alignment: .leading, spacing: AppTheme.Spacing.sm) {
      Text(titlePrompt)
        .font(.subheadline.weight(.semibold))
        .foregroundStyle(AppTheme.textPrimary)

      TextField(titlePlaceholder, text: $title)
        .textFieldStyle(.plain)
        .padding(12)
        .background(AppTheme.surface)
        .foregroundStyle(AppTheme.textPrimary)
        .clipShape(RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous))
        .overlay(
          RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous)
            .strokeBorder(AppTheme.border, lineWidth: 1)
        )

      if !suggestedPresets.isEmpty {
        ScrollView(.horizontal, showsIndicators: false) {
          HStack(spacing: AppTheme.Spacing.sm) {
            ForEach(suggestedPresets, id: \.self) { suggestion in
              Button {
                title = suggestion
                if selectedKind == .medication,
                   let match = presets.first(where: { $0.name == suggestion && !$0.defaultDosage.isEmpty }) {
                  dosage = match.defaultDosage
                }
              } label: {
                Text(suggestion)
                  .font(.caption.weight(.medium))
                  .padding(.horizontal, 10)
                  .padding(.vertical, 6)
                  .background(title == suggestion ? selectedKind.badgeFill : AppTheme.surfaceSecondary)
                  .foregroundStyle(title == suggestion ? selectedKind.accentColor : AppTheme.textSecondary)
                  .clipShape(Capsule())
              }
              .buttonStyle(.plain)
            }
          }
        }
      }
    }
  }

  // MARK: - Symptom Severity

  private var severitySection: some View {
    VStack(alignment: .leading, spacing: AppTheme.Spacing.sm) {
      Text("How severe is it?")
        .font(.subheadline.weight(.semibold))
        .foregroundStyle(AppTheme.textPrimary)

      VStack(spacing: AppTheme.Spacing.sm) {
        ForEach(SeverityLevel.allCases, id: \.self) { level in
          let isSelected = severity == level
          Button {
            withAnimation(.snappy(duration: 0.18)) {
              severity = level
            }
          } label: {
            HStack(spacing: 12) {
              Circle()
                .fill(level.accentColor)
                .frame(width: 12, height: 12)

              VStack(alignment: .leading, spacing: 2) {
                Text(level.label)
                  .font(.subheadline.weight(.semibold))
                  .foregroundStyle(AppTheme.textPrimary)
                Text(level.subtitle)
                  .font(.caption)
                  .foregroundStyle(AppTheme.textSecondary)
              }

              Spacer()

              Image(systemName: isSelected ? "checkmark.circle.fill" : "circle")
                .font(.title3)
                .foregroundStyle(isSelected ? level.accentColor : AppTheme.border)
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 10)
            .background(isSelected ? level.fillColor : AppTheme.surface)
            .clipShape(RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous))
            .overlay(
              RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous)
                .strokeBorder(isSelected ? level.accentColor : AppTheme.border, lineWidth: isSelected ? 1.5 : 1)
            )
          }
          .buttonStyle(.plain)
        }
      }
    }
  }

  // MARK: - Symptom Context ("What were you doing?")

  private var contextSection: some View {
    VStack(alignment: .leading, spacing: AppTheme.Spacing.sm) {
      Text("What were you doing?")
        .font(.subheadline.weight(.semibold))
        .foregroundStyle(AppTheme.textPrimary)

      TextField("e.g., Working at desk, finished lunch, waking up...", text: $contextActivity, axis: .vertical)
        .lineLimit(2...4)
        .textFieldStyle(.plain)
        .padding(12)
        .background(AppTheme.surface)
        .foregroundStyle(AppTheme.textPrimary)
        .clipShape(RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous))
        .overlay(
          RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous)
            .strokeBorder(AppTheme.border, lineWidth: 1)
        )

      ScrollView(.horizontal, showsIndicators: false) {
        HStack(spacing: AppTheme.Spacing.sm) {
          ForEach(quickContexts, id: \.self) { tag in
            Button {
              if contextActivity.isEmpty {
                contextActivity = tag
              } else if !contextActivity.localizedCaseInsensitiveContains(tag) {
                contextActivity += ", \(tag)"
              }
            } label: {
              Text("#\(tag)")
                .font(.caption.weight(.medium))
                .padding(.horizontal, 10)
                .padding(.vertical, 6)
                .background(AppTheme.surfaceSecondary)
                .foregroundStyle(AppTheme.textSecondary)
                .clipShape(Capsule())
            }
            .buttonStyle(.plain)
          }
        }
      }
    }
  }

  // MARK: - Medication Dosage

  private var dosageSection: some View {
    VStack(alignment: .leading, spacing: AppTheme.Spacing.sm) {
      Text("Dosage (optional)")
        .font(.subheadline.weight(.semibold))
        .foregroundStyle(AppTheme.textPrimary)

      TextField("e.g., 400 mg, 1 tablet", text: $dosage)
        .textFieldStyle(.plain)
        .padding(12)
        .background(AppTheme.surface)
        .foregroundStyle(AppTheme.textPrimary)
        .clipShape(RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous))
        .overlay(
          RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous)
            .strokeBorder(AppTheme.border, lineWidth: 1)
        )
    }
  }

  // MARK: - Period Flow

  private var flowSelector: some View {
    VStack(alignment: .leading, spacing: AppTheme.Spacing.sm) {
      Text("Flow level")
        .font(.subheadline.weight(.semibold))
        .foregroundStyle(AppTheme.textPrimary)

      HStack(spacing: AppTheme.Spacing.sm) {
        ForEach(FlowLevel.allCases, id: \.self) { level in
          let isSelected = flow == level
          Button {
            flow = level
          } label: {
            Text(level.rawValue.capitalized)
              .font(.subheadline.weight(.medium))
              .frame(maxWidth: .infinity)
              .padding(.vertical, 12)
              .background(isSelected ? AppTheme.Category.periodFill : AppTheme.surface)
              .foregroundStyle(isSelected ? AppTheme.Category.period : AppTheme.textSecondary)
              .clipShape(RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous))
              .overlay(
                RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous)
                  .strokeBorder(isSelected ? AppTheme.Category.period : AppTheme.border, lineWidth: isSelected ? 1.5 : 1)
              )
          }
          .buttonStyle(.plain)
        }
      }
    }
  }

  // MARK: - Time & Notes

  private var timeAndNotesSection: some View {
    VStack(alignment: .leading, spacing: AppTheme.Spacing.md) {
      DatePicker("Time", selection: $timestamp, displayedComponents: [.date, .hourAndMinute])
        .font(.subheadline.weight(.semibold))
        .foregroundStyle(AppTheme.textPrimary)
        .tint(AppTheme.accent)
        .themeCard(padding: 12)

      VStack(alignment: .leading, spacing: AppTheme.Spacing.sm) {
        Text("Notes (optional)")
          .font(.subheadline.weight(.semibold))
          .foregroundStyle(AppTheme.textPrimary)

        TextField("Any extra details...", text: $notes, axis: .vertical)
          .lineLimit(2...4)
          .textFieldStyle(.plain)
          .padding(12)
          .background(AppTheme.surface)
          .foregroundStyle(AppTheme.textPrimary)
          .clipShape(RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous))
          .overlay(
            RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous)
              .strokeBorder(AppTheme.border, lineWidth: 1)
          )
      }
    }
  }

  // MARK: - Save Bar

  private var saveBar: some View {
    VStack(spacing: 0) {
      Divider().overlay(AppTheme.border)
      Button(action: saveEntry) {
        Text("Save \(selectedKind.displayName)")
          .font(.headline)
          .frame(maxWidth: .infinity)
          .padding(.vertical, 14)
          .background(canSave ? AppTheme.accent : AppTheme.border)
          .foregroundStyle(canSave ? AppTheme.onAccent : AppTheme.textTertiary)
          .clipShape(RoundedRectangle(cornerRadius: AppTheme.Radius.control, style: .continuous))
      }
      .disabled(!canSave)
      .padding(AppTheme.Spacing.md)
      .background(AppTheme.background.opacity(0.96))
    }
  }

  // MARK: - Helpers & Persistence

  private var canSave: Bool {
    selectedKind == .period || !title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
  }

  private var suggestedPresets: [String] {
    let saved = presets
      .filter { $0.kindRaw == selectedKind.rawValue }
      .map(\.name)
    if !saved.isEmpty { return Array(saved.prefix(8)) }
    return selectedKind == .symptom ? starterSymptoms : []
  }

  private var titlePrompt: String {
    switch selectedKind {
    case .symptom: return "Symptom"
    case .medication: return "Medication"
    case .food: return "What did you eat?"
    case .activity: return "Activity"
    case .period: return "Period"
    }
  }

  private var titlePlaceholder: String {
    switch selectedKind {
    case .symptom: return "e.g., Migraine, Fatigue, Joint pain"
    case .medication: return "e.g., Ibuprofen, Magnesium"
    case .food: return "e.g., Oatmeal with berries, Coffee"
    case .activity: return "e.g., 30 min walk, Poor sleep"
    case .period: return "Period"
    }
  }

  private func saveEntry() {
    let trimmedTitle = selectedKind == .period
      ? "Period Flow"
      : title.trimmingCharacters(in: .whitespacesAndNewlines)

    let entry = LogEntry(
      kind: selectedKind,
      title: trimmedTitle,
      timestamp: timestamp,
      notes: notes.trimmingCharacters(in: .whitespacesAndNewlines),
      severity: selectedKind == .symptom ? severity : nil,
      contextActivity: selectedKind == .symptom ? contextActivity.trimmingCharacters(in: .whitespacesAndNewlines) : "",
      dosage: selectedKind == .medication ? dosage.trimmingCharacters(in: .whitespacesAndNewlines) : "",
      flow: selectedKind == .period ? flow : nil
    )
    modelContext.insert(entry)

    // Update or insert reusable preset for fast autocomplete next time
    if selectedKind != .period {
      if let existing = presets.first(where: {
        $0.kindRaw == selectedKind.rawValue &&
        $0.name.caseInsensitiveCompare(trimmedTitle) == .orderedSame
      }) {
        existing.lastUsed = .now
        if selectedKind == .medication && !dosage.isEmpty {
          existing.defaultDosage = dosage
        }
      } else {
        modelContext.insert(
          SavedPreset(kind: selectedKind, name: trimmedTitle, defaultDosage: dosage)
        )
      }
    }

    try? modelContext.save()
    onSaved?(entry)
    onCancel?()
    dismiss()
  }

  private static func mergedDateWithCurrentTime(_ date: Date) -> Date {
    let calendar = Calendar.current
    let dayParts = calendar.dateComponents([.year, .month, .day], from: date)
    let timeParts = calendar.dateComponents([.hour, .minute], from: .now)
    var merged = DateComponents()
    merged.year = dayParts.year
    merged.month = dayParts.month
    merged.day = dayParts.day
    merged.hour = timeParts.hour
    merged.minute = timeParts.minute
    return calendar.date(from: merged) ?? date
  }
}

// MARK: - EntryKind UI Metadata

extension EntryKind {
  var displayName: String {
    switch self {
    case .symptom: return "Symptom"
    case .medication: return "Medication"
    case .food: return "Food"
    case .activity: return "Activity"
    case .period: return "Period"
    }
  }

  var symbolName: String {
    switch self {
    case .symptom: return "waveform.path.ecg"
    case .medication: return "pills.fill"
    case .food: return "fork.knife"
    case .activity: return "figure.walk"
    case .period: return "drop.fill"
    }
  }
}

#if DEBUG
@available(iOS 17.0, *)
#Preview {
  QuickLogSheet()
    .modelContainer(for: [LogEntry.self, SavedPreset.self], inMemory: true)
}
#endif
