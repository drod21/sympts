import SwiftUI

#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

// MARK: - Nordic Mist & Teal Design Tokens

enum AppTheme {
    // MARK: Surfaces
    static let background = Color.adaptive(light: 0xF4F7F9, dark: 0x121821)
    static let surface = Color.adaptive(light: 0xFFFFFF, dark: 0x1D2532)
    static let surfaceSecondary = Color.adaptive(light: 0xEBF0F4, dark: 0x252F3F)
    static let border = Color.adaptive(light: 0xDCE3EA, dark: 0x2E3A4D)

    // MARK: Typography
    static let textPrimary = Color.adaptive(light: 0x1A2433, dark: 0xF1F5F9)
    static let textSecondary = Color.adaptive(light: 0x526277, dark: 0x94A3B8)
    static let textTertiary = Color.adaptive(light: 0x7B8B9E, dark: 0x64748B)

    // MARK: Primary Accent
    static let accent = Color.adaptive(light: 0x2E8B8B, dark: 0x47B5B5)
    static let accentSoft = Color.adaptive(light: 0xE3F2F2, dark: 0x1A353B)
    static let onAccent = Color.adaptive(light: 0xFFFFFF, dark: 0x0D141C)

    // MARK: Severity Scale
    enum Severity {
        static let mild = Color.adaptive(light: 0x2E8B8B, dark: 0x47B5B5)
        static let mildFill = Color.adaptive(light: 0xE6F4F4, dark: 0x172F34)

        static let moderate = Color.adaptive(light: 0x6C63AC, dark: 0x8F86D4)
        static let moderateFill = Color.adaptive(light: 0xEFEDF8, dark: 0x25233B)

        static let severe = Color.adaptive(light: 0xD46A6A, dark: 0xE58080)
        static let severeFill = Color.adaptive(light: 0xFAEDED, dark: 0x362026)
    }

    // MARK: Tracker Categories (Calendar Dots & Timeline Badges)
    enum Category {
        static let symptom = Color.adaptive(light: 0x2E8B8B, dark: 0x47B5B5)
        static let symptomFill = Color.adaptive(light: 0xE6F4F4, dark: 0x172F34)

        static let medication = Color.adaptive(light: 0x6C63AC, dark: 0x8F86D4)
        static let medicationFill = Color.adaptive(light: 0xEFEDF8, dark: 0x25233B)

        static let food = Color.adaptive(light: 0xD69E36, dark: 0xE5B352)
        static let foodFill = Color.adaptive(light: 0xFBF4E4, dark: 0x332B1A)

        static let activity = Color.adaptive(light: 0x4A7C9B, dark: 0x68A0C2)
        static let activityFill = Color.adaptive(light: 0xE9F1F6, dark: 0x1B2B38)

        static let period = Color.adaptive(light: 0xA35C7A, dark: 0xC77A9B)
        static let periodFill = Color.adaptive(light: 0xF7ECF1, dark: 0x331E29)
    }

    // MARK: Layout Tokens
    enum Spacing {
        static let xs: CGFloat = 4
        static let sm: CGFloat = 8
        static let md: CGFloat = 16
        static let lg: CGFloat = 24
    }

    enum Radius {
        static let control: CGFloat = 12
        static let card: CGFloat = 16
        static let sheet: CGFloat = 24
    }
}

// MARK: - Model Convenience Extensions

extension EntryKind {
    var accentColor: Color {
        switch self {
        case .symptom: return AppTheme.Category.symptom
        case .medication: return AppTheme.Category.medication
        case .food: return AppTheme.Category.food
        case .activity: return AppTheme.Category.activity
        case .period: return AppTheme.Category.period
        }
    }

    var badgeFill: Color {
        switch self {
        case .symptom: return AppTheme.Category.symptomFill
        case .medication: return AppTheme.Category.medicationFill
        case .food: return AppTheme.Category.foodFill
        case .activity: return AppTheme.Category.activityFill
        case .period: return AppTheme.Category.periodFill
        }
    }
}

extension SeverityLevel {
    var accentColor: Color {
        switch self {
        case .mild: return AppTheme.Severity.mild
        case .moderate: return AppTheme.Severity.moderate
        case .severe: return AppTheme.Severity.severe
        }
    }

    var fillColor: Color {
        switch self {
        case .mild: return AppTheme.Severity.mildFill
        case .moderate: return AppTheme.Severity.moderateFill
        case .severe: return AppTheme.Severity.severeFill
        }
    }
}

// MARK: - Reusable Card Surface Modifier

struct ThemeCardModifier: ViewModifier {
    var padding: CGFloat = AppTheme.Spacing.md

    func body(content: Content) -> some View {
        content
            .padding(padding)
            .background(AppTheme.surface)
            .clipShape(RoundedRectangle(cornerRadius: AppTheme.Radius.card, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: AppTheme.Radius.card, style: .continuous)
                    .strokeBorder(AppTheme.border, lineWidth: 1)
            )
    }
}

extension View {
    func themeCard(padding: CGFloat = AppTheme.Spacing.md) -> some View {
        modifier(ThemeCardModifier(padding: padding))
    }
}

// MARK: - Adaptive Hex Color Helpers

extension Color {
    static func adaptive(light lightHex: UInt32, dark darkHex: UInt32) -> Color {
        #if canImport(UIKit)
        return Color(
            UIColor { traits in
                traits.userInterfaceStyle == .dark
                    ? UIColor(hex: darkHex)
                    : UIColor(hex: lightHex)
            }
        )
        #elseif canImport(AppKit)
        return Color(
            NSColor(name: nil) { appearance in
                let isDark = appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua
                return isDark ? NSColor(hex: darkHex) : NSColor(hex: lightHex)
            }
        )
        #else
        return Color(hex: lightHex)
        #endif
    }

    init(hex: UInt32, alpha: Double = 1.0) {
        let r = Double((hex >> 16) & 0xFF) / 255.0
        let g = Double((hex >> 8) & 0xFF) / 255.0
        let b = Double(hex & 0xFF) / 255.0
        self.init(.sRGB, red: r, green: g, blue: b, opacity: alpha)
    }
}

#if canImport(UIKit)
private extension UIColor {
    convenience init(hex: UInt32, alpha: CGFloat = 1.0) {
        let r = CGFloat((hex >> 16) & 0xFF) / 255.0
        let g = CGFloat((hex >> 8) & 0xFF) / 255.0
        let b = CGFloat(hex & 0xFF) / 255.0
        self.init(red: r, green: g, blue: b, alpha: alpha)
    }
}
#elseif canImport(AppKit)
private extension NSColor {
    convenience init(hex: UInt32, alpha: CGFloat = 1.0) {
        let r = CGFloat((hex >> 16) & 0xFF) / 255.0
        let g = CGFloat((hex >> 8) & 0xFF) / 255.0
        let b = CGFloat(hex & 0xFF) / 255.0
        self.init(srgbRed: r, green: g, blue: b, alpha: alpha)
    }
}
#endif
