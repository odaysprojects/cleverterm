//
//  ScannerView.swift
//  Clever
//
//  Camera scanner with document detection + PDF import
//

import SwiftUI
import VisionKit
import PhotosUI
import UniformTypeIdentifiers

struct ScannerView: View {
    @StateObject private var ocrService = OCRService()
    @State private var showDocumentScanner = false
    @State private var showPhotoPicker = false
    @State private var showFilePicker = false
    @State private var selectedPhotos: [PhotosPickerItem] = []
    @State private var scannedImages: [UIImage] = []
    @State private var pdfText: String? = nil
    @State private var showAnalysis = false
    @State private var selectedPersona: Persona = .employee
    @State private var selectedJurisdiction = Jurisdiction.all[0]

    var body: some View {
        NavigationStack {
            VStack(spacing: 24) {
                // Header
                VStack(spacing: 8) {
                    Text("Scan Contract")
                        .font(.ctTitle)
                        .foregroundColor(.ctTextPrimary)

                    Text("Take a photo or scan your contract")
                        .font(.ctBody)
                        .foregroundColor(.ctTextSecondary)
                }
                .padding(.top, 24)

                Spacer()

                // Scan Options
                VStack(spacing: 16) {
                    // Camera Scan Button
                    Button {
                        showDocumentScanner = true
                    } label: {
                        HStack(spacing: 16) {
                            Image(systemName: "doc.viewfinder")
                                .font(.system(size: 28))
                            VStack(alignment: .leading, spacing: 4) {
                                Text("Scan Document")
                                    .font(.ctHeadline)
                                Text("Use camera to scan pages")
                                    .font(.ctFootnote)
                                    .foregroundColor(.ctTextSecondary)
                            }
                            Spacer()
                            Image(systemName: "chevron.right")
                                .foregroundColor(.ctTextTertiary)
                        }
                        .foregroundColor(.ctTextPrimary)
                        .padding(20)
                        .ctCard()
                    }

                    // Photo Library Button
                    PhotosPicker(selection: $selectedPhotos,
                                 maxSelectionCount: 20,
                                 matching: .images) {
                        HStack(spacing: 16) {
                            Image(systemName: "photo.on.rectangle")
                                .font(.system(size: 28))
                            VStack(alignment: .leading, spacing: 4) {
                                Text("Choose Photos")
                                    .font(.ctHeadline)
                                Text("Select from photo library")
                                    .font(.ctFootnote)
                                    .foregroundColor(.ctTextSecondary)
                            }
                            Spacer()
                            Image(systemName: "chevron.right")
                                .foregroundColor(.ctTextTertiary)
                        }
                        .foregroundColor(.ctTextPrimary)
                        .padding(20)
                        .ctCard()
                    }
                    .onChange(of: selectedPhotos) { _, newValue in
                        Task {
                            await loadPhotos(from: newValue)
                        }
                    }

                    // PDF Import Button
                    Button {
                        showFilePicker = true
                    } label: {
                        HStack(spacing: 16) {
                            Image(systemName: "doc.fill")
                                .font(.system(size: 28))
                            VStack(alignment: .leading, spacing: 4) {
                                Text("Import PDF")
                                    .font(.ctHeadline)
                                Text("Select PDF from files")
                                    .font(.ctFootnote)
                                    .foregroundColor(.ctTextSecondary)
                            }
                            Spacer()
                            Image(systemName: "chevron.right")
                                .foregroundColor(.ctTextTertiary)
                        }
                        .foregroundColor(.ctTextPrimary)
                        .padding(20)
                        .ctCard()
                    }
                }
                .padding(.horizontal, 24)

                Spacer()

                // Settings Section
                VStack(spacing: 16) {
                    // Persona Picker
                    VStack(alignment: .leading, spacing: 8) {
                        Text("I am a...")
                            .font(.ctFootnote)
                            .foregroundColor(.ctTextSecondary)

                        Picker("Persona", selection: $selectedPersona) {
                            ForEach(Persona.allCases, id: \.self) { persona in
                                Label(persona.displayName, systemImage: persona.icon)
                                    .tag(persona)
                            }
                        }
                        .pickerStyle(.segmented)
                    }

                    // Jurisdiction Picker
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Location")
                            .font(.ctFootnote)
                            .foregroundColor(.ctTextSecondary)

                        Picker("Jurisdiction", selection: $selectedJurisdiction) {
                            ForEach(Jurisdiction.all) { jurisdiction in
                                Text(jurisdiction.name).tag(jurisdiction)
                            }
                        }
                        .pickerStyle(.menu)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding()
                        .background(Color.ctBackgroundSecondary)
                        .cornerRadius(12)
                    }
                }
                .padding(.horizontal, 24)
                .padding(.bottom, 32)
            }
            .background(Color.ctBackground)
            .sheet(isPresented: $showDocumentScanner) {
                DocumentScannerView { images in
                    scannedImages = images
                    pdfText = nil
                    processImages()
                }
            }
            .sheet(isPresented: $showFilePicker) {
                DocumentPickerView { url in
                    Task {
                        await loadPDF(from: url)
                    }
                }
            }
            .navigationDestination(isPresented: $showAnalysis) {
                AnalysisView(
                    images: pdfText == nil ? scannedImages : [],
                    preExtractedText: pdfText,
                    persona: selectedPersona,
                    jurisdiction: selectedJurisdiction
                )
            }
        }
    }

    private func loadPDF(from url: URL) async {
        // Start accessing the security-scoped resource
        guard url.startAccessingSecurityScopedResource() else {
            return
        }
        defer { url.stopAccessingSecurityScopedResource() }

        if let text = await ocrService.extractText(from: url) {
            pdfText = text
            scannedImages = []
            showAnalysis = true
        }
    }

    private func loadPhotos(from items: [PhotosPickerItem]) async {
        var images: [UIImage] = []

        for item in items {
            if let data = try? await item.loadTransferable(type: Data.self),
               let image = UIImage(data: data) {
                images.append(image)
            }
        }

        if !images.isEmpty {
            scannedImages = images
            pdfText = nil
            processImages()
        }
    }

    private func processImages() {
        guard !scannedImages.isEmpty else { return }
        showAnalysis = true
    }
}

// MARK: - Document Picker for PDFs
struct DocumentPickerView: UIViewControllerRepresentable {
    let completion: (URL) -> Void

    func makeUIViewController(context: Context) -> UIDocumentPickerViewController {
        let picker = UIDocumentPickerViewController(forOpeningContentTypes: [UTType.pdf])
        picker.delegate = context.coordinator
        picker.allowsMultipleSelection = false
        return picker
    }

    func updateUIViewController(_ uiViewController: UIDocumentPickerViewController, context: Context) {}

    func makeCoordinator() -> Coordinator {
        Coordinator(completion: completion)
    }

    class Coordinator: NSObject, UIDocumentPickerDelegate {
        let completion: (URL) -> Void

        init(completion: @escaping (URL) -> Void) {
            self.completion = completion
        }

        func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
            guard let url = urls.first else { return }
            completion(url)
        }

        func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
            // User cancelled
        }
    }
}

// MARK: - Document Scanner
struct DocumentScannerView: UIViewControllerRepresentable {
    let completion: ([UIImage]) -> Void

    func makeUIViewController(context: Context) -> VNDocumentCameraViewController {
        let scanner = VNDocumentCameraViewController()
        scanner.delegate = context.coordinator
        return scanner
    }

    func updateUIViewController(_ uiViewController: VNDocumentCameraViewController, context: Context) {}

    func makeCoordinator() -> Coordinator {
        Coordinator(completion: completion)
    }

    class Coordinator: NSObject, VNDocumentCameraViewControllerDelegate {
        let completion: ([UIImage]) -> Void

        init(completion: @escaping ([UIImage]) -> Void) {
            self.completion = completion
        }

        func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFinishWith scan: VNDocumentCameraScan) {
            var images: [UIImage] = []
            for i in 0..<scan.pageCount {
                images.append(scan.imageOfPage(at: i))
            }
            controller.dismiss(animated: true) {
                self.completion(images)
            }
        }

        func documentCameraViewControllerDidCancel(_ controller: VNDocumentCameraViewController) {
            controller.dismiss(animated: true)
        }

        func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFailWithError error: Error) {
            controller.dismiss(animated: true)
        }
    }
}

#Preview {
    ScannerView()
}
