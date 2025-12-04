//
//  ReportView.swift
//  Clever
//
//  Shows full contract analysis report
//

import SwiftUI

struct ReportView: View {
    let report: Report

    @State private var selectedFlag: Flag?
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        ScrollView {
            VStack(spacing: 24) {
                // Score Header
                VStack(spacing: 16) {
                    ScoreCircle(score: report.dealScore)

                    if report.allGreenFlag {
                        HStack(spacing: 8) {
                            Image(systemName: "checkmark.seal.fill")
                                .foregroundColor(.ctGreen)
                            Text("All Clear!")
                                .font(.ctHeadline)
                                .foregroundColor(.ctGreen)
                        }
                        .padding(.horizontal, 16)
                        .padding(.vertical, 8)
                        .background(Color.ctGreenLight)
                        .cornerRadius(20)
                    } else {
                        // Flag Summary
                        HStack(spacing: 16) {
                            let summary = report.flagSummary
                            if summary.critical > 0 {
                                FlagCount(count: summary.critical, color: .ctRed, label: "Critical")
                            }
                            if summary.high > 0 {
                                FlagCount(count: summary.high, color: .ctYellow, label: "High")
                            }
                            if summary.medium > 0 {
                                FlagCount(count: summary.medium, color: .ctTextSecondary, label: "Medium")
                            }
                        }
                    }
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 24)
                .background(Color.ctBackgroundSecondary)
                .cornerRadius(20)
                .padding(.horizontal, 16)

                // Flags List
                if let flags = report.flags, !flags.isEmpty {
                    VStack(alignment: .leading, spacing: 16) {
                        Text("Flagged Clauses")
                            .font(.ctTitle3)
                            .foregroundColor(.ctTextPrimary)
                            .padding(.horizontal, 16)

                        ForEach(report.sortedFlags) { flag in
                            FlagCard(flag: flag) {
                                selectedFlag = flag
                            }
                        }
                    }
                }

                // Info Section
                VStack(spacing: 12) {
                    InfoRow(label: "Analyzed as", value: report.persona.capitalized)
                    InfoRow(label: "Jurisdiction", value: report.jurisdiction)
                    InfoRow(label: "Analyzed on", value: formatDate(report.createdAt))
                }
                .padding(16)
                .background(Color.ctBackgroundSecondary)
                .cornerRadius(16)
                .padding(.horizontal, 16)

                // Disclaimer
                Text("This analysis is for informational purposes only and does not constitute legal advice. Consult a licensed attorney for legal guidance.")
                    .font(.ctCaption)
                    .foregroundColor(.ctTextTertiary)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 32)
                    .padding(.bottom, 32)
            }
            .padding(.top, 16)
        }
        .background(Color.ctBackground)
        .navigationTitle("Report")
        .navigationBarTitleDisplayMode(.inline)
        .sheet(item: $selectedFlag) { flag in
            FlagDetailSheet(flag: flag)
        }
    }

    private func formatDate(_ dateString: String) -> String {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]

        guard let date = formatter.date(from: dateString) else {
            return dateString
        }

        let displayFormatter = DateFormatter()
        displayFormatter.dateStyle = .medium
        displayFormatter.timeStyle = .short
        return displayFormatter.string(from: date)
    }
}

// MARK: - Flag Count Bubble
struct FlagCount: View {
    let count: Int
    let color: Color
    let label: String

    var body: some View {
        VStack(spacing: 4) {
            Text("\(count)")
                .font(.ctTitle2)
                .fontWeight(.bold)
                .foregroundColor(color)
            Text(label)
                .font(.ctCaption)
                .foregroundColor(.ctTextSecondary)
        }
    }
}

// MARK: - Flag Card
struct FlagCard: View {
    let flag: Flag
    let onTap: () -> Void

    var body: some View {
        Button(action: onTap) {
            VStack(alignment: .leading, spacing: 12) {
                // Header
                HStack {
                    Text(flag.taxonomyDisplay)
                        .font(.ctHeadline)
                        .foregroundColor(.ctTextPrimary)

                    Spacer()

                    FlagBadge(status: flag.status)
                }

                // Confidence
                HStack(spacing: 4) {
                    Text(flag.confidence)
                        .font(.ctCaption)
                        .foregroundColor(.ctTextSecondary)
                    Text("confidence")
                        .font(.ctCaption)
                        .foregroundColor(.ctTextTertiary)

                    if flag.isDealbreaker == true {
                        Spacer()
                        Text("Dealbreaker")
                            .font(.ctCaption)
                            .fontWeight(.semibold)
                            .foregroundColor(.ctRed)
                    }
                }

                // What it means (first item)
                if let firstMeaning = flag.whatItMeans.first {
                    Text(firstMeaning)
                        .font(.ctSubheadline)
                        .foregroundColor(.ctTextSecondary)
                        .lineLimit(2)
                }

                // Tap for more
                HStack {
                    Spacer()
                    Text("Tap for details")
                        .font(.ctCaption)
                        .foregroundColor(.ctAccent)
                    Image(systemName: "chevron.right")
                        .font(.ctCaption)
                        .foregroundColor(.ctAccent)
                }
            }
            .padding(16)
            .background(Color.white)
            .cornerRadius(16)
            .overlay(
                RoundedRectangle(cornerRadius: 16)
                    .stroke(Color.ctBorder, lineWidth: 1)
            )
        }
        .buttonStyle(.plain)
        .padding(.horizontal, 16)
    }
}

// MARK: - Flag Detail Sheet
struct FlagDetailSheet: View {
    let flag: Flag
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 24) {
                    // Header
                    HStack {
                        Text(flag.taxonomyDisplay)
                            .font(.ctTitle2)
                            .foregroundColor(.ctTextPrimary)
                        Spacer()
                        FlagBadge(status: flag.status)
                    }

                    // What it means
                    VStack(alignment: .leading, spacing: 8) {
                        Text("What this means")
                            .font(.ctHeadline)
                            .foregroundColor(.ctTextPrimary)

                        ForEach(flag.whatItMeans, id: \.self) { item in
                            HStack(alignment: .top, spacing: 8) {
                                Circle()
                                    .fill(Color.ctTextTertiary)
                                    .frame(width: 6, height: 6)
                                    .padding(.top, 6)
                                Text(item)
                                    .font(.ctBody)
                                    .foregroundColor(.ctTextSecondary)
                            }
                        }
                    }

                    // Why it matters
                    if !flag.whyItMatters.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("Why it matters")
                                .font(.ctHeadline)
                                .foregroundColor(.ctTextPrimary)

                            ForEach(flag.whyItMatters, id: \.self) { item in
                                HStack(alignment: .top, spacing: 8) {
                                    Circle()
                                        .fill(Color.ctTextTertiary)
                                        .frame(width: 6, height: 6)
                                        .padding(.top, 6)
                                    Text(item)
                                        .font(.ctBody)
                                        .foregroundColor(.ctTextSecondary)
                                }
                            }
                        }
                    }

                    // What's typical
                    if !flag.normHint.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("What's typical")
                                .font(.ctHeadline)
                                .foregroundColor(.ctTextPrimary)

                            Text(flag.normHint)
                                .font(.ctBody)
                                .foregroundColor(.ctTextSecondary)
                        }
                    }

                    // Evidence
                    VStack(alignment: .leading, spacing: 8) {
                        Text("From your contract")
                            .font(.ctHeadline)
                            .foregroundColor(.ctTextPrimary)

                        Text(flag.evidenceExcerpt)
                            .font(.ctSubheadline)
                            .foregroundColor(.ctTextSecondary)
                            .padding(12)
                            .background(Color.ctBackgroundSecondary)
                            .cornerRadius(8)
                    }

                    // Action Recommendation
                    if let action = flag.actionRecommendation, !action.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("Recommended action")
                                .font(.ctHeadline)
                                .foregroundColor(.ctTextPrimary)

                            Text(action)
                                .font(.ctBody)
                                .foregroundColor(.ctTextSecondary)
                        }
                    }

                    // Negotiation Tips
                    if let tips = flag.negotiationLeverage, !tips.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("Negotiation tips")
                                .font(.ctHeadline)
                                .foregroundColor(.ctTextPrimary)

                            ForEach(tips, id: \.self) { tip in
                                HStack(alignment: .top, spacing: 8) {
                                    Image(systemName: "lightbulb")
                                        .foregroundColor(.ctYellow)
                                        .font(.ctSubheadline)
                                    Text(tip)
                                        .font(.ctBody)
                                        .foregroundColor(.ctTextSecondary)
                                }
                            }
                        }
                    }
                }
                .padding(24)
            }
            .background(Color.ctBackground)
            .navigationTitle("Details")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Done") { dismiss() }
                }
            }
        }
    }
}

// MARK: - Info Row
struct InfoRow: View {
    let label: String
    let value: String

    var body: some View {
        HStack {
            Text(label)
                .font(.ctSubheadline)
                .foregroundColor(.ctTextSecondary)
            Spacer()
            Text(value)
                .font(.ctSubheadline)
                .foregroundColor(.ctTextPrimary)
        }
    }
}

#Preview {
    NavigationStack {
        ReportView(report: Report(
            id: "1",
            userId: "1",
            documentId: "1",
            persona: "EMPLOYEE",
            jurisdiction: "US-CA",
            dealScore: 72,
            processingState: "REPORT_READY",
            allGreenFlag: false,
            createdAt: "2024-01-01T00:00:00Z",
            flags: []
        ))
    }
}
