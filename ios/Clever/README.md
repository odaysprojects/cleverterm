# CleverTerm iOS App

A native iOS app for CleverTerm with on-device OCR using Apple's Vision framework.

## Features

- **Camera Scanner**: Capture contract pages directly
- **Photo Library**: Import existing photos
- **PDF Support**: Import and analyze PDF documents
- **On-Device OCR**: Uses Vision framework for text extraction (no server-side OCR needed)
- **Secure Auth**: Supabase authentication with token persistence

## Requirements

- iOS 16.0+
- Xcode 15+
- Swift 5.9+

## Setup

1. Open `Clever.xcodeproj` in Xcode

2. Update configuration in `Services/`:

   **AuthService.swift** (line 36-37):
   ```swift
   private let supabaseURL = "https://your-project.supabase.co"
   private let supabaseAnonKey = "your-supabase-anon-key"
   ```

   **APIClient.swift** (line 35):
   ```swift
   private let baseURL = "http://localhost:4000"  // or your production URL
   ```

3. Build and run on simulator or device

## Architecture

```
Clever/
├── CleverApp.swift          # App entry point
├── ContentView.swift        # Tab navigation
├── Theme/
│   └── Theme.swift          # Design system
├── Models/
│   └── Models.swift         # Data models
├── Services/
│   ├── OCRService.swift     # Vision + PDFKit
│   ├── APIClient.swift      # API communication
│   └── AuthService.swift    # Supabase auth
└── Views/
    ├── ScannerView.swift    # Document capture
    ├── AnalysisView.swift   # Processing progress
    ├── ReportView.swift     # Results display
    ├── HistoryView.swift    # Past reports
    ├── AuthView.swift       # Sign in/up
    └── SettingsView.swift   # Account settings
```

## How It Works

1. User captures or imports a document
2. On-device OCR extracts text using Vision framework
3. Text is sent to the `/analyze` API endpoint
4. App polls for processing status
5. Report is displayed with flags and recommendations

## Mobile API

The iOS app uses a dedicated endpoint that skips server-side OCR:

```
POST /analyze
{
  "text": "extracted contract text...",
  "persona": "EMPLOYEE",
  "jurisdiction": "US-CA"
}
```

This provides faster processing since OCR happens on-device.

## License

MIT License - see [LICENSE](../../LICENSE)
