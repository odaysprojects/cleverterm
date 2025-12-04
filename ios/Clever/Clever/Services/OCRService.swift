//
//  OCRService.swift
//  Clever
//
//  On-device OCR using Vision framework + PDF text extraction
//

import Foundation
import Vision
import UIKit
import PDFKit

@MainActor
class OCRService: ObservableObject {
    @Published var isProcessing = false
    @Published var progress: Double = 0
    @Published var extractedText: String = ""
    @Published var error: String?

    func extractText(from image: UIImage) async -> String? {
        isProcessing = true
        progress = 0
        error = nil
        extractedText = ""

        guard let cgImage = image.cgImage else {
            error = "Could not process image"
            isProcessing = false
            return nil
        }

        return await withCheckedContinuation { continuation in
            let request = VNRecognizeTextRequest { [weak self] request, error in
                DispatchQueue.main.async {
                    if let error = error {
                        self?.error = error.localizedDescription
                        self?.isProcessing = false
                        continuation.resume(returning: nil)
                        return
                    }

                    guard let observations = request.results as? [VNRecognizedTextObservation] else {
                        self?.error = "No text found in image"
                        self?.isProcessing = false
                        continuation.resume(returning: nil)
                        return
                    }

                    let text = observations.compactMap { observation in
                        observation.topCandidates(1).first?.string
                    }.joined(separator: "\n")

                    self?.extractedText = text
                    self?.progress = 1.0
                    self?.isProcessing = false
                    continuation.resume(returning: text)
                }
            }

            request.recognitionLevel = .accurate
            request.recognitionLanguages = ["en-US"]
            request.usesLanguageCorrection = true

            // Progress reporting
            request.progressHandler = { [weak self] _, progress, _ in
                DispatchQueue.main.async {
                    self?.progress = Double(progress)
                }
            }

            let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])

            DispatchQueue.global(qos: .userInitiated).async {
                do {
                    try handler.perform([request])
                } catch {
                    DispatchQueue.main.async {
                        self.error = error.localizedDescription
                        self.isProcessing = false
                        continuation.resume(returning: nil)
                    }
                }
            }
        }
    }

    func extractText(from images: [UIImage]) async -> String? {
        isProcessing = true
        progress = 0
        error = nil

        var allText: [String] = []
        let total = Double(images.count)

        for (index, image) in images.enumerated() {
            if let text = await extractTextFromSingleImage(image) {
                allText.append(text)
            }
            progress = Double(index + 1) / total
        }

        isProcessing = false
        let combined = allText.joined(separator: "\n\n---PAGE BREAK---\n\n")
        extractedText = combined
        return combined.isEmpty ? nil : combined
    }

    private func extractTextFromSingleImage(_ image: UIImage) async -> String? {
        guard let cgImage = image.cgImage else { return nil }

        return await withCheckedContinuation { continuation in
            let request = VNRecognizeTextRequest { request, error in
                if error != nil {
                    continuation.resume(returning: nil)
                    return
                }

                guard let observations = request.results as? [VNRecognizedTextObservation] else {
                    continuation.resume(returning: nil)
                    return
                }

                let text = observations.compactMap { observation in
                    observation.topCandidates(1).first?.string
                }.joined(separator: "\n")

                continuation.resume(returning: text)
            }

            request.recognitionLevel = .accurate
            request.recognitionLanguages = ["en-US"]
            request.usesLanguageCorrection = true

            let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])

            DispatchQueue.global(qos: .userInitiated).async {
                try? handler.perform([request])
            }
        }
    }

    // MARK: - PDF Text Extraction

    /// Extract text from a PDF file URL using PDFKit
    func extractText(from pdfURL: URL) async -> String? {
        isProcessing = true
        progress = 0
        error = nil
        extractedText = ""

        guard let document = PDFDocument(url: pdfURL) else {
            error = "Could not open PDF file"
            isProcessing = false
            return nil
        }

        let pageCount = document.pageCount
        guard pageCount > 0 else {
            error = "PDF has no pages"
            isProcessing = false
            return nil
        }

        var allText: [String] = []

        for i in 0..<pageCount {
            if let page = document.page(at: i), let pageText = page.string {
                allText.append(pageText)
            }
            progress = Double(i + 1) / Double(pageCount)
        }

        let combined = allText.joined(separator: "\n\n---PAGE BREAK---\n\n")

        // If PDF has no selectable text (scanned PDF), try OCR on rendered pages
        if combined.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            return await extractTextFromScannedPDF(document)
        }

        extractedText = combined
        isProcessing = false
        return combined.isEmpty ? nil : combined
    }

    /// For scanned PDFs without selectable text - render pages and OCR them
    private func extractTextFromScannedPDF(_ document: PDFDocument) async -> String? {
        let pageCount = document.pageCount
        var allText: [String] = []

        for i in 0..<pageCount {
            guard let page = document.page(at: i) else { continue }

            // Render PDF page to image
            let pageRect = page.bounds(for: .mediaBox)
            let scale: CGFloat = 2.0 // Higher resolution for better OCR
            let size = CGSize(width: pageRect.width * scale, height: pageRect.height * scale)

            let renderer = UIGraphicsImageRenderer(size: size)
            let image = renderer.image { context in
                context.cgContext.setFillColor(UIColor.white.cgColor)
                context.cgContext.fill(CGRect(origin: .zero, size: size))
                context.cgContext.scaleBy(x: scale, y: scale)
                page.draw(with: .mediaBox, to: context.cgContext)
            }

            if let text = await extractTextFromSingleImage(image) {
                allText.append(text)
            }
            progress = Double(i + 1) / Double(pageCount)
        }

        let combined = allText.joined(separator: "\n\n---PAGE BREAK---\n\n")
        extractedText = combined
        isProcessing = false
        return combined.isEmpty ? nil : combined
    }

    /// Extract text from PDF Data (for file picker results)
    func extractText(from pdfData: Data) async -> String? {
        // Write to temp file since PDFDocument prefers URLs
        let tempURL = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".pdf")

        do {
            try pdfData.write(to: tempURL)
            let result = await extractText(from: tempURL)
            try? FileManager.default.removeItem(at: tempURL)
            return result
        } catch {
            self.error = "Could not process PDF"
            isProcessing = false
            return nil
        }
    }
}
