//
//  AnalysisView.swift
//  Clever
//
//  Shows OCR + analysis progress
//

import SwiftUI

struct AnalysisView: View {
    let images: [UIImage]
    let preExtractedText: String?  // For PDFs - skip OCR if provided
    let persona: Persona
    let jurisdiction: Jurisdiction

    @StateObject private var ocrService = OCRService()
    @State private var analysisState: AnalysisState = .ocr
    @State private var reportId: String?
    @State private var report: Report?
    @State private var error: String?
    @State private var pollTimer: Timer?

    enum AnalysisState {
        case ocr
        case uploading
        case processing(ProcessingState)
        case complete
        case failed
    }

    var body: some View {
        VStack(spacing: 24) {
            Spacer()

            // Progress Indicator
            ZStack {
                Circle()
                    .stroke(Color.ctBorder, lineWidth: 6)
                    .frame(width: 100, height: 100)

                Circle()
                    .trim(from: 0, to: progress)
                    .stroke(progressColor, style: StrokeStyle(lineWidth: 6, lineCap: .round))
                    .frame(width: 100, height: 100)
                    .rotationEffect(.degrees(-90))
                    .animation(.easeInOut(duration: 0.3), value: progress)

                if case .complete = analysisState {
                    Image(systemName: "checkmark")
                        .font(.system(size: 36, weight: .bold))
                        .foregroundColor(.ctGreen)
                } else if case .failed = analysisState {
                    Image(systemName: "xmark")
                        .font(.system(size: 36, weight: .bold))
                        .foregroundColor(.ctRed)
                } else {
                    Text("\(Int(progress * 100))%")
                        .font(.ctTitle3)
                        .fontWeight(.bold)
                        .foregroundColor(.ctTextPrimary)
                }
            }

            // Status Text
            VStack(spacing: 8) {
                Text(statusTitle)
                    .font(.ctTitle3)
                    .foregroundColor(.ctTextPrimary)

                Text(statusSubtitle)
                    .font(.ctBody)
                    .foregroundColor(.ctTextSecondary)
                    .multilineTextAlignment(.center)
            }
            .padding(.horizontal, 32)

            // Pipeline Stages
            if case .processing(let currentState) = analysisState {
                PipelineStagesView(currentState: currentState)
                    .padding(.horizontal, 24)
                    .padding(.top, 8)
            }

            if let error = error {
                Text(error)
                    .font(.ctFootnote)
                    .foregroundColor(.ctRed)
                    .padding(.horizontal, 32)
            }

            Spacer()

            // Pages indicator (only show for images, not PDFs)
            if case .ocr = analysisState, !images.isEmpty {
                Text("\(images.count) page\(images.count == 1 ? "" : "s") to scan")
                    .font(.ctFootnote)
                    .foregroundColor(.ctTextTertiary)
            }

            // Action Button (for complete/failed states)
            if case .complete = analysisState, let report = report {
                NavigationLink(destination: ReportView(report: report)) {
                    Text("View Report")
                }
                .buttonStyle(CTPrimaryButtonStyle())
                .padding(.horizontal, 24)
            }

            if case .failed = analysisState {
                Button("Try Again") {
                    Task { await startAnalysis() }
                }
                .buttonStyle(CTPrimaryButtonStyle())
                .padding(.horizontal, 24)
            }
        }
        .padding(.bottom, 32)
        .background(Color.ctBackground)
        .navigationBarBackButtonHidden(analysisState != .failed)
        .task {
            await startAnalysis()
        }
        .onDisappear {
            pollTimer?.invalidate()
        }
    }

    private var progress: Double {
        switch analysisState {
        case .ocr:
            return ocrService.progress * 0.2 // 0-20%
        case .uploading:
            return 0.25
        case .processing(let state):
            return 0.3 + (state.progress * 0.65) // 30-95%
        case .complete:
            return 1.0
        case .failed:
            return 0
        }
    }

    private var progressColor: Color {
        switch analysisState {
        case .failed: return .ctRed
        case .complete: return .ctGreen
        default: return .ctAccent
        }
    }

    private var statusTitle: String {
        switch analysisState {
        case .ocr: return "Scanning Document"
        case .uploading: return "Sending for Analysis"
        case .processing(let state): return state.displayText
        case .complete: return "Analysis Complete"
        case .failed: return "Analysis Failed"
        }
    }

    private var statusSubtitle: String {
        switch analysisState {
        case .ocr: return "Reading text from your contract..."
        case .uploading: return "Securely uploading to our servers..."
        case .processing: return "Our AI is reviewing your contract..."
        case .complete:
            if let report = report, report.allGreenFlag {
                return "No issues found!"
            }
            return "Tap below to see your results"
        case .failed: return error ?? "Something went wrong"
        }
    }

    private func startAnalysis() async {
        error = nil

        var text: String

        // Step 1: Get text (skip OCR if preExtractedText provided)
        if let preExtracted = preExtractedText, !preExtracted.isEmpty {
            // PDF with extracted text - skip OCR
            analysisState = .uploading
            text = preExtracted
        } else {
            // Images - need OCR
            analysisState = .ocr
            guard let ocrText = await ocrService.extractText(from: images) else {
                error = ocrService.error ?? "Could not read text from images"
                analysisState = .failed
                return
            }
            text = ocrText
        }

        if text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            error = "No text found in the document"
            analysisState = .failed
            return
        }

        // Step 2: Upload
        analysisState = .uploading

        do {
            let id = try await APIClient.shared.analyzeText(
                text,
                persona: persona.rawValue,
                jurisdiction: jurisdiction.code
            )
            reportId = id
            analysisState = .processing(.queued)

            // Step 3: Poll for status
            startPolling()
        } catch {
            self.error = error.localizedDescription
            analysisState = .failed
        }
    }

    private func startPolling() {
        pollTimer = Timer.scheduledTimer(withTimeInterval: 2.0, repeats: true) { _ in
            Task { await pollStatus() }
        }
    }

    private func pollStatus() async {
        guard let reportId = reportId else { return }

        do {
            let state = try await APIClient.shared.getReportStatus(id: reportId)
            analysisState = .processing(state)

            if state.isComplete {
                pollTimer?.invalidate()
                let fetchedReport = try await APIClient.shared.getReport(id: reportId)
                report = fetchedReport
                analysisState = .complete

                // Haptic feedback
                let generator = UINotificationFeedbackGenerator()
                generator.notificationOccurred(.success)
            } else if state.isFailed {
                pollTimer?.invalidate()
                error = "Analysis failed"
                analysisState = .failed
            }
        } catch {
            // Don't fail on transient errors, keep polling
        }
    }
}

// MARK: - Pipeline Stages View
struct PipelineStagesView: View {
    let currentState: ProcessingState

    private let stages: [(name: String, icon: String, states: [ProcessingState])] = [
        ("Scan", "doc.text.viewfinder", [.ocrStarted, .ocrDone]),
        ("Privacy", "lock.shield", [.redacting, .redacted]),
        ("Extract", "text.magnifyingglass", [.extracting, .extracted]),
        ("Analyze", "brain", [.llmProcessing, .llmDone]),
        ("Finalize", "checkmark.seal", [.rulesApplying, .rulesApplied, .reportReady]),
    ]

    var body: some View {
        HStack(spacing: 0) {
            ForEach(Array(stages.enumerated()), id: \.offset) { index, stage in
                let status = stageStatus(for: stage.states)

                // Stage indicator
                VStack(spacing: 6) {
                    ZStack {
                        Circle()
                            .fill(status == .active ? Color.ctAccent : (status == .complete ? Color.ctGreen : Color.ctBackgroundSecondary))
                            .frame(width: 36, height: 36)

                        if status == .complete {
                            Image(systemName: "checkmark")
                                .font(.system(size: 14, weight: .bold))
                                .foregroundColor(.white)
                        } else if status == .active {
                            Image(systemName: stage.icon)
                                .font(.system(size: 14, weight: .medium))
                                .foregroundColor(.white)
                        } else {
                            Image(systemName: stage.icon)
                                .font(.system(size: 14, weight: .medium))
                                .foregroundColor(.ctTextTertiary)
                        }
                    }

                    Text(stage.name)
                        .font(.system(size: 10, weight: status == .active ? .semibold : .regular))
                        .foregroundColor(status == .pending ? .ctTextTertiary : .ctTextPrimary)
                }

                // Connector line
                if index < stages.count - 1 {
                    Rectangle()
                        .fill(stageStatus(for: stages[index + 1].states) != .pending ? Color.ctGreen : Color.ctBorder)
                        .frame(height: 2)
                        .frame(maxWidth: .infinity)
                        .padding(.bottom, 20)
                }
            }
        }
    }

    enum StageStatus {
        case pending, active, complete
    }

    private func stageStatus(for states: [ProcessingState]) -> StageStatus {
        let currentIndex = ProcessingState.allStates.firstIndex(of: currentState) ?? 0

        // Find the range of indices for this stage's states
        let stageIndices = states.compactMap { ProcessingState.allStates.firstIndex(of: $0) }
        guard let minIndex = stageIndices.min(), let maxIndex = stageIndices.max() else {
            return .pending
        }

        if currentIndex > maxIndex {
            return .complete
        } else if currentIndex >= minIndex {
            return .active
        } else {
            return .pending
        }
    }
}

// Add allStates to ProcessingState for ordering
extension ProcessingState {
    static let allStates: [ProcessingState] = [
        .queued, .ocrStarted, .ocrDone, .redacting, .redacted,
        .extracting, .extracted, .llmProcessing, .llmDone,
        .rulesApplying, .rulesApplied, .reportReady
    ]
}

#Preview {
    NavigationStack {
        AnalysisView(
            images: [UIImage(systemName: "doc")!],
            preExtractedText: nil,
            persona: .employee,
            jurisdiction: Jurisdiction.all[0]
        )
    }
}

#Preview("Pipeline Stages") {
    PipelineStagesView(currentState: .llmProcessing)
        .padding()
}
