//
//  HistoryView.swift
//  Clever
//
//  Shows past scans and reports
//

import SwiftUI

struct HistoryView: View {
    @State private var reports: [Report] = []
    @State private var isLoading = true
    @State private var error: String?

    var body: some View {
        NavigationStack {
            Group {
                if isLoading {
                    VStack {
                        Spacer()
                        ProgressView()
                            .scaleEffect(1.2)
                        Text("Loading reports...")
                            .font(.ctSubheadline)
                            .foregroundColor(.ctTextSecondary)
                            .padding(.top, 16)
                        Spacer()
                    }
                } else if let error = error {
                    VStack(spacing: 16) {
                        Spacer()
                        Image(systemName: "exclamationmark.triangle")
                            .font(.system(size: 48))
                            .foregroundColor(.ctTextTertiary)
                        Text(error)
                            .font(.ctBody)
                            .foregroundColor(.ctTextSecondary)
                            .multilineTextAlignment(.center)
                        Button("Retry") {
                            Task { await loadReports() }
                        }
                        .buttonStyle(CTSecondaryButtonStyle())
                        .frame(width: 120)
                        Spacer()
                    }
                    .padding(32)
                } else if reports.isEmpty {
                    VStack(spacing: 16) {
                        Spacer()
                        Image(systemName: "doc.text.magnifyingglass")
                            .font(.system(size: 64))
                            .foregroundColor(.ctTextTertiary)
                        Text("No Reports Yet")
                            .font(.ctTitle3)
                            .foregroundColor(.ctTextPrimary)
                        Text("Scan a contract to get started")
                            .font(.ctBody)
                            .foregroundColor(.ctTextSecondary)
                        Spacer()
                    }
                } else {
                    List {
                        ForEach(reports) { report in
                            NavigationLink(destination: ReportView(report: report)) {
                                ReportRow(report: report)
                            }
                            .listRowBackground(Color.clear)
                            .listRowSeparator(.hidden)
                        }
                    }
                    .listStyle(.plain)
                    .refreshable {
                        await loadReports()
                    }
                }
            }
            .background(Color.ctBackground)
            .navigationTitle("History")
            .task {
                await loadReports()
            }
        }
    }

    private func loadReports() async {
        isLoading = true
        error = nil

        do {
            reports = try await APIClient.shared.getUserReports()
        } catch {
            self.error = error.localizedDescription
        }

        isLoading = false
    }
}

// MARK: - Report Row
struct ReportRow: View {
    let report: Report

    var scoreColor: Color {
        if report.dealScore >= 80 { return .ctGreen }
        if report.dealScore >= 60 { return .ctYellow }
        return .ctRed
    }

    var body: some View {
        HStack(spacing: 16) {
            // Score Circle
            ZStack {
                Circle()
                    .stroke(Color.ctBorder, lineWidth: 3)
                Circle()
                    .trim(from: 0, to: CGFloat(report.dealScore) / 100)
                    .stroke(scoreColor, style: StrokeStyle(lineWidth: 3, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                Text("\(report.dealScore)")
                    .font(.ctFootnote)
                    .fontWeight(.bold)
                    .foregroundColor(.ctTextPrimary)
            }
            .frame(width: 44, height: 44)

            // Info
            VStack(alignment: .leading, spacing: 4) {
                Text(report.persona.capitalized)
                    .font(.ctHeadline)
                    .foregroundColor(.ctTextPrimary)

                HStack(spacing: 8) {
                    Text(report.jurisdiction)
                        .font(.ctCaption)
                        .foregroundColor(.ctTextSecondary)

                    Text("•")
                        .foregroundColor(.ctTextTertiary)

                    Text(formatDate(report.createdAt))
                        .font(.ctCaption)
                        .foregroundColor(.ctTextSecondary)
                }
            }

            Spacer()

            // Status
            if report.allGreenFlag {
                Image(systemName: "checkmark.seal.fill")
                    .foregroundColor(.ctGreen)
            } else {
                let summary = report.flagSummary
                HStack(spacing: 4) {
                    if summary.critical > 0 {
                        Circle()
                            .fill(Color.ctRed)
                            .frame(width: 8, height: 8)
                    }
                    if summary.high > 0 {
                        Circle()
                            .fill(Color.ctYellow)
                            .frame(width: 8, height: 8)
                    }
                }
            }

            Image(systemName: "chevron.right")
                .font(.ctCaption)
                .foregroundColor(.ctTextTertiary)
        }
        .padding(16)
        .background(Color.white)
        .cornerRadius(16)
        .overlay(
            RoundedRectangle(cornerRadius: 16)
                .stroke(Color.ctBorder, lineWidth: 1)
        )
    }

    private func formatDate(_ dateString: String) -> String {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]

        guard let date = formatter.date(from: dateString) else {
            return dateString
        }

        let displayFormatter = DateFormatter()
        displayFormatter.dateStyle = .short
        return displayFormatter.string(from: date)
    }
}

#Preview {
    HistoryView()
}
