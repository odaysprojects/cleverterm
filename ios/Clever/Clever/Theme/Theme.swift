//
//  Theme.swift
//  Clever
//
//  CleverTerm design system - matches web styling
//

import SwiftUI

// MARK: - Colors
extension Color {
    // Primary
    static let ctBlack = Color(hex: "1D1D1F")
    static let ctWhite = Color.white

    // Text
    static let ctTextPrimary = Color(hex: "1D1D1F")
    static let ctTextSecondary = Color(hex: "86868B")
    static let ctTextTertiary = Color(hex: "A1A1A6")

    // Backgrounds
    static let ctBackground = Color.white
    static let ctBackgroundSecondary = Color(hex: "F5F5F7")
    static let ctBackgroundTertiary = Color(hex: "FBFBFD")

    // Borders
    static let ctBorder = Color.black.opacity(0.08)
    static let ctBorderStrong = Color.black.opacity(0.12)

    // Status - Flags
    static let ctRed = Color(hex: "FF3B30")
    static let ctRedLight = Color(hex: "FF3B30").opacity(0.1)
    static let ctYellow = Color(hex: "FF9F0A")
    static let ctYellowLight = Color(hex: "FF9F0A").opacity(0.1)
    static let ctGreen = Color(hex: "30D158")
    static let ctGreenLight = Color(hex: "30D158").opacity(0.1)

    // Accent
    static let ctAccent = Color(hex: "0A84FF")

    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3:
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6:
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8:
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (1, 1, 1, 0)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

// MARK: - Typography
extension Font {
    static let ctLargeTitle = Font.system(size: 34, weight: .bold, design: .default)
    static let ctTitle = Font.system(size: 28, weight: .semibold, design: .default)
    static let ctTitle2 = Font.system(size: 22, weight: .semibold, design: .default)
    static let ctTitle3 = Font.system(size: 20, weight: .semibold, design: .default)
    static let ctHeadline = Font.system(size: 17, weight: .semibold, design: .default)
    static let ctBody = Font.system(size: 17, weight: .regular, design: .default)
    static let ctCallout = Font.system(size: 16, weight: .regular, design: .default)
    static let ctSubheadline = Font.system(size: 15, weight: .regular, design: .default)
    static let ctFootnote = Font.system(size: 13, weight: .regular, design: .default)
    static let ctCaption = Font.system(size: 12, weight: .regular, design: .default)
}

// MARK: - Button Styles
struct CTPrimaryButtonStyle: ButtonStyle {
    var isLoading: Bool = false

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.ctHeadline)
            .foregroundColor(.white)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 16)
            .background(Color.ctBlack)
            .cornerRadius(14)
            .opacity(configuration.isPressed ? 0.8 : 1.0)
            .scaleEffect(configuration.isPressed ? 0.98 : 1.0)
            .animation(.easeInOut(duration: 0.15), value: configuration.isPressed)
    }
}

struct CTSecondaryButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.ctHeadline)
            .foregroundColor(.ctTextPrimary)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 16)
            .background(Color.ctBackgroundSecondary)
            .cornerRadius(14)
            .overlay(
                RoundedRectangle(cornerRadius: 14)
                    .stroke(Color.ctBorder, lineWidth: 1)
            )
            .opacity(configuration.isPressed ? 0.8 : 1.0)
            .scaleEffect(configuration.isPressed ? 0.98 : 1.0)
            .animation(.easeInOut(duration: 0.15), value: configuration.isPressed)
    }
}

struct CTGhostButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.ctSubheadline)
            .foregroundColor(.ctTextSecondary)
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
            .background(configuration.isPressed ? Color.ctBackgroundSecondary : Color.clear)
            .cornerRadius(10)
    }
}

// MARK: - Card Style
struct CTCard: ViewModifier {
    var padding: CGFloat = 20

    func body(content: Content) -> some View {
        content
            .padding(padding)
            .background(Color.white)
            .cornerRadius(16)
            .overlay(
                RoundedRectangle(cornerRadius: 16)
                    .stroke(Color.ctBorder, lineWidth: 1)
            )
    }
}

extension View {
    func ctCard(padding: CGFloat = 20) -> some View {
        modifier(CTCard(padding: padding))
    }
}

// MARK: - Flag Badge
struct FlagBadge: View {
    let status: String

    var backgroundColor: Color {
        switch status.uppercased() {
        case "RED": return .ctRedLight
        case "YELLOW": return .ctYellowLight
        case "GREEN": return .ctGreenLight
        default: return .ctBackgroundSecondary
        }
    }

    var textColor: Color {
        switch status.uppercased() {
        case "RED": return .ctRed
        case "YELLOW": return .ctYellow
        case "GREEN": return .ctGreen
        default: return .ctTextSecondary
        }
    }

    var body: some View {
        Text(status.capitalized)
            .font(.ctCaption)
            .fontWeight(.semibold)
            .foregroundColor(textColor)
            .padding(.horizontal, 10)
            .padding(.vertical, 5)
            .background(backgroundColor)
            .cornerRadius(20)
    }
}

// MARK: - Score Circle
struct ScoreCircle: View {
    let score: Int

    var scoreColor: Color {
        if score >= 80 { return .ctGreen }
        if score >= 60 { return .ctYellow }
        return .ctRed
    }

    var body: some View {
        ZStack {
            Circle()
                .stroke(Color.ctBorder, lineWidth: 4)

            Circle()
                .trim(from: 0, to: CGFloat(score) / 100)
                .stroke(scoreColor, style: StrokeStyle(lineWidth: 4, lineCap: .round))
                .rotationEffect(.degrees(-90))

            Text("\(score)")
                .font(.ctTitle2)
                .fontWeight(.bold)
                .foregroundColor(.ctTextPrimary)
        }
        .frame(width: 70, height: 70)
    }
}
