import ExpoModulesCore
import SwiftData
import SwiftUI

// MARK: - Expo Modules 2.0 View Event Payloads & Props

@Record
public struct CalendarDateChangeEvent {
  public var timestampMs: Double = 0
  public var isoDate: String = ""
  public var entryCount: Int = 0
}

@Record
public struct CalendarEntryChangeEvent {
  public var action: String = ""
  public var title: String = ""
  public var kind: EntryKind = .symptom
}

@ViewProps
public struct CalendarTimelineViewProps {
  /// Navigation bar title shown at the top of the Calendar screen.
  public var navigationTitle: String = "Health Log"
  /// Optional Unix timestamp in milliseconds to highlight initially.
  public var initialDateMs: Double?
  /// Fires whenever the user selects a date on the calendar.
  public var onSelectDate: (CalendarDateChangeEvent) -> Void
  /// Fires when an entry is added or deleted inside the native view.
  public var onEntryChange: (CalendarEntryChangeEvent) -> Void
}

// MARK: - Expo Modules 2.0 Imperative ViewState (accessible via React ref)

@ViewState
public final class CalendarTimelineViewState: ViewState<CalendarTimelineViewProps> {
  @Published var jumpToTodayTrigger: Int = 0
  @Published var openQuickLogTrigger: Int = 0

  @JS
  func jumpToToday() {
    jumpToTodayTrigger += 1
  }

  @JS
  func openQuickLog() {
    openQuickLogTrigger += 1
  }
}

// MARK: - Expo Modules 2.0 Entry Point SwiftUI View

@ExpoView<CalendarTimelineViewProps, CalendarTimelineViewState>
public struct CalendarTimelineView: View {
  public var body: some View {
    if #available(iOS 17.0, *) {
      CalendarTimelineContentView(props: props, viewState: state)
        .modelContainer(HealthDataStore.shared.container)
    } else {
      VStack(spacing: 8) {
        Image(systemName: "calendar")
          .font(.largeTitle)
          .foregroundStyle(AppTheme.accent)
        Text("Calendar requires iOS 17 or later.")
          .font(.subheadline)
          .foregroundStyle(AppTheme.textSecondary)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity)
      .background(AppTheme.background.ignoresSafeArea())
    }
  }
}

// MARK: - Native SwiftUI + SwiftData Calendar Timeline View

@available(iOS 17.0, *)
private struct CalendarTimelineContentView: View {
  let props: CalendarTimelineViewProps
  @ObservedObject var viewState: CalendarTimelineViewState

  @Environment(\.modelContext) private var modelContext
  @Query(sort: \LogEntry.timestamp, order: .forward) private var allEntries: [LogEntry]

  @State private var displayedMonth: Date
  @State private var selectedDate: Date
  @State private var showingQuickLog = false

  private let calendar = Calendar.current
  private let columns = Array(repeating: GridItem(.flexible(), spacing: 4), count: 7)

  init(props: CalendarTimelineViewProps, viewState: CalendarTimelineViewState) {
    self.props = props
    self.viewState = viewState

    let baseDate: Date = if let ms = props.initialDateMs {
      Date(timeIntervalSince1970: ms / 1000.0)
    } else {
      .now
    }
    _displayedMonth = State(initialValue: Calendar.current.startOfMonth(for: baseDate))
    _selectedDate = State(initialValue: Calendar.current.startOfDay(for: baseDate))
  }

  var body: some View {
    NavigationStack {
      ZStack(alignment: .bottomTrailing) {
        ScrollView {
          VStack(spacing: AppTheme.Spacing.lg) {
            calendarCard
            dayDetailSection
          }
          .padding(AppTheme.Spacing.md)
          .padding(.bottom, 84)
        }
        .background(AppTheme.background.ignoresSafeArea())

        floatingAddButton
      }
      .navigationTitle(props.navigationTitle)
      .navigationBarTitleDisplayMode(.inline)
      .toolbar {
        ToolbarItem(placement: .topBarTrailing) {
          Button("Today") {
            goToToday()
          }
          .font(.subheadline.weight(.medium))
          .foregroundStyle(AppTheme.accent)
        }
      }
      .sheet(isPresented: $showingQuickLog) {
        QuickLogSheet(defaultDate: selectedDate) { saved in
          props.onEntryChange(
            CalendarEntryChangeEvent(
              action: "added",
              title: saved.title,
              kind: saved.kind
            )
          )
        }
      }
      .onChange(of: viewState.jumpToTodayTrigger) { _, _ in
        goToToday()
      }
      .onChange(of: viewState.openQuickLogTrigger) { _, _ in
        showingQuickLog = true
      }
    }
  }

  // MARK: - Monthly Calendar Grid

  private var calendarCard: some View {
    VStack(spacing: AppTheme.Spacing.md) {
      HStack {
        Text(displayedMonth, format: .dateTime.month(.wide).year())
          .font(.title3.weight(.bold))
          .foregroundStyle(AppTheme.textPrimary)

        Spacer()

        HStack(spacing: 16) {
          Button { shiftMonth(by: -1) } label: {
            Image(systemName: "chevron.left")
              .font(.subheadline.weight(.semibold))
              .foregroundStyle(AppTheme.textSecondary)
          }
          Button { shiftMonth(by: 1) } label: {
            Image(systemName: "chevron.right")
              .font(.subheadline.weight(.semibold))
              .foregroundStyle(AppTheme.textSecondary)
          }
        }
      }

      // Weekday headers
      LazyVGrid(columns: columns, spacing: 6) {
        ForEach(Array(calendar.veryShortWeekdaySymbols.enumerated()), id: \.offset) { _, symbol in
          Text(symbol)
            .font(.caption2.weight(.semibold))
            .foregroundStyle(AppTheme.textTertiary)
            .frame(maxWidth: .infinity)
        }
      }

      // Date cells
      LazyVGrid(columns: columns, spacing: 10) {
        ForEach(Array(monthDays().enumerated()), id: \.offset) { _, day in
          if let day {
            dayCell(for: day)
          } else {
            Color.clear.frame(height: 40)
          }
        }
      }
    }
    .themeCard()
  }

  private func dayCell(for date: Date) -> some View {
    let isSelected = calendar.isDate(date, inSameDayAs: selectedDate)
    let isToday = calendar.isDateInToday(date)
    let kinds = uniqueKinds(on: date)

    return Button {
      selectDate(date)
    } label: {
      VStack(spacing: 4) {
        Text("\(calendar.component(.day, from: date))")
          .font(.subheadline.weight(isSelected || isToday ? .bold : .regular))
          .foregroundStyle(
            isSelected ? AppTheme.onAccent :
            isToday ? AppTheme.accent : AppTheme.textPrimary
          )
          .frame(width: 30, height: 30)
          .background(
            Circle()
              .fill(isSelected ? AppTheme.accent : (isToday ? AppTheme.accentSoft : .clear))
          )

        // Up to 4 tiny category dots
        HStack(spacing: 3) {
          ForEach(kinds.prefix(4), id: \.self) { kind in
            Circle()
              .fill(kind.accentColor)
              .frame(width: 5, height: 5)
          }
        }
        .frame(height: 6)
      }
      .frame(maxWidth: .infinity)
    }
    .buttonStyle(.plain)
  }

  // MARK: - Unified Day Detail ("What did I have going on that day?")

  private var dayDetailSection: some View {
    let dayEntries = entries(on: selectedDate)

    return VStack(alignment: .leading, spacing: AppTheme.Spacing.md) {
      HStack {
        Text("Day Detail · \(selectedDate.formatted(.dateTime.weekday(.wide).month(.abbreviated).day()))")
          .font(.subheadline.weight(.semibold))
          .foregroundStyle(AppTheme.textSecondary)

        Spacer()

        if !dayEntries.isEmpty {
          Text("\(dayEntries.count) \(dayEntries.count == 1 ? "entry" : "entries")")
            .font(.caption.weight(.medium))
            .foregroundStyle(AppTheme.textTertiary)
        }
      }

      if dayEntries.isEmpty {
        emptyDayCard
      } else {
        VStack(spacing: AppTheme.Spacing.sm) {
          ForEach(dayEntries) { entry in
            timelineRow(for: entry)
          }
        }
      }
    }
  }

  private func timelineRow(for entry: LogEntry) -> some View {
    HStack(alignment: .top, spacing: 12) {
      // Category icon badge
      Image(systemName: entry.kind.symbolName)
        .font(.footnote.weight(.semibold))
        .foregroundStyle(entry.kind.accentColor)
        .frame(width: 32, height: 32)
        .background(entry.kind.badgeFill)
        .clipShape(Circle())

      VStack(alignment: .leading, spacing: 6) {
        HStack(alignment: .firstTextBaseline) {
          Text(entry.title)
            .font(.subheadline.weight(.semibold))
            .foregroundStyle(AppTheme.textPrimary)

          Spacer()

          Text(entry.timestamp, format: .dateTime.hour().minute())
            .font(.caption.monospacedDigit())
            .foregroundStyle(AppTheme.textTertiary)
        }

        // Semantic metadata pill
        if let severity = entry.severity {
          Text("\(severity.label) · \(severity.subtitle)")
            .font(.caption.weight(.medium))
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(severity.fillColor)
            .foregroundStyle(severity.accentColor)
            .clipShape(Capsule())
        } else if !entry.dosage.isEmpty {
          Text(entry.dosage)
            .font(.caption.weight(.medium))
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(entry.kind.badgeFill)
            .foregroundStyle(entry.kind.accentColor)
            .clipShape(Capsule())
        } else if let flow = entry.flow {
          Text("\(flow.rawValue.capitalized) flow")
            .font(.caption.weight(.medium))
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(entry.kind.badgeFill)
            .foregroundStyle(entry.kind.accentColor)
            .clipShape(Capsule())
        }

        if !entry.contextActivity.isEmpty {
          Label(entry.contextActivity, systemImage: "clock.arrow.circlepath")
            .font(.caption)
            .foregroundStyle(AppTheme.textSecondary)
        }

        if !entry.notes.isEmpty {
          Text(entry.notes)
            .font(.caption)
            .foregroundStyle(AppTheme.textSecondary)
        }
      }
    }
    .themeCard(padding: 14)
    .contextMenu {
      Button(role: .destructive) {
        let deletedTitle = entry.title
        let deletedKind = entry.kind
        modelContext.delete(entry)
        try? modelContext.save()
        props.onEntryChange(
          CalendarEntryChangeEvent(
            action: "deleted",
            title: deletedTitle,
            kind: deletedKind
          )
        )
      } label: {
        Label("Delete Entry", systemImage: "trash")
      }
    }
  }

  private var emptyDayCard: some View {
    VStack(spacing: AppTheme.Spacing.sm) {
      Image(systemName: "calendar.badge.plus")
        .font(.title2)
        .foregroundStyle(AppTheme.textTertiary)
      Text("Nothing logged for this day")
        .font(.subheadline.weight(.medium))
        .foregroundStyle(AppTheme.textSecondary)
      Button("Add Entry") {
        showingQuickLog = true
      }
      .font(.subheadline.weight(.semibold))
      .foregroundStyle(AppTheme.accent)
      .padding(.top, 2)
    }
    .frame(maxWidth: .infinity)
    .padding(.vertical, AppTheme.Spacing.lg)
    .themeCard()
  }

  // MARK: - Floating "+" Button

  private var floatingAddButton: some View {
    Button {
      showingQuickLog = true
    } label: {
      Image(systemName: "plus")
        .font(.title2.weight(.semibold))
        .foregroundStyle(AppTheme.onAccent)
        .frame(width: 56, height: 56)
        .background(AppTheme.accent)
        .clipShape(Circle())
        .shadow(color: AppTheme.accent.opacity(0.32), radius: 10, y: 5)
    }
    .padding(.trailing, 20)
    .padding(.bottom, 20)
    .accessibilityLabel("Log new health entry")
  }

  // MARK: - Calendar Actions, Queries & Helpers

  private func goToToday() {
    let today = calendar.startOfDay(for: .now)
    withAnimation(.snappy(duration: 0.2)) {
      selectedDate = today
      displayedMonth = calendar.startOfMonth(for: today)
    }
    emitSelectedDate(today)
  }

  private func selectDate(_ date: Date) {
    let start = calendar.startOfDay(for: date)
    withAnimation(.snappy(duration: 0.18)) {
      selectedDate = start
    }
    emitSelectedDate(start)
  }

  private func emitSelectedDate(_ date: Date) {
    let formatter = ISO8601DateFormatter()
    formatter.formatOptions = [.withFullDate]
    props.onSelectDate(
      CalendarDateChangeEvent(
        timestampMs: date.timeIntervalSince1970 * 1000.0,
        isoDate: formatter.string(from: date),
        entryCount: entries(on: date).count
      )
    )
  }

  private func entries(on date: Date) -> [LogEntry] {
    allEntries.filter { calendar.isDate($0.timestamp, inSameDayAs: date) }
  }

  private func uniqueKinds(on date: Date) -> [EntryKind] {
    var seen = Set<EntryKind>()
    return entries(on: date).compactMap { entry in
      seen.insert(entry.kind).inserted ? entry.kind : nil
    }
  }

  private func shiftMonth(by value: Int) {
    if let next = calendar.date(byAdding: .month, value: value, to: displayedMonth) {
      withAnimation(.snappy(duration: 0.2)) {
        displayedMonth = calendar.startOfMonth(for: next)
      }
    }
  }

  private func monthDays() -> [Date?] {
    guard
      let range = calendar.range(of: .day, in: .month, for: displayedMonth),
      let firstOfMonth = calendar.date(
        from: calendar.dateComponents([.year, .month], from: displayedMonth)
      )
    else { return [] }

    let firstWeekday = calendar.component(.weekday, from: firstOfMonth) - calendar.firstWeekday
    let leadingBlanks = (firstWeekday + 7) % 7

    var days: [Date?] = Array(repeating: nil, count: leadingBlanks)
    for day in range {
      if let date = calendar.date(byAdding: .day, value: day - 1, to: firstOfMonth) {
        days.append(date)
      }
    }
    return days
  }
}

private extension Calendar {
  func startOfMonth(for date: Date) -> Date {
    let components = dateComponents([.year, .month], from: date)
    return self.date(from: components) ?? date
  }
}

#if DEBUG
@available(iOS 17.0, *)
#Preview {
  CalendarTimelineContentView(
    props: CalendarTimelineViewProps(),
    viewState: CalendarTimelineViewState()
  )
  .modelContainer(for: [LogEntry.self, SavedPreset.self], inMemory: true)
}
#endif
