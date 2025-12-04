//
//  Models.swift
//  Clever
//
//  Data models matching the CleverTerm API
//

import Foundation

// MARK: - Flag
struct Flag: Identifiable, Codable {
    let id: String
    let taxonomy: String
    let status: String // RED, YELLOW, GREEN
    let confidence: String // HIGH, MED, LOW
    let evidenceExcerpt: String
    let rationale: String
    let normHint: String
    let suggestedRiderType: String?
    let whatItMeans: [String]
    let whyItMatters: [String]
    let priority: String? // CRITICAL, HIGH, MEDIUM, LOW
    let negotiationLeverage: [String]?
    let isDealbreaker: Bool?
    let actionRecommendation: String?

    enum CodingKeys: String, CodingKey {
        case id
        case taxonomy
        case status
        case confidence
        case evidenceExcerpt = "evidence_excerpt"
        case rationale
        case normHint = "norm_hint"
        case suggestedRiderType = "suggested_rider_type"
        case whatItMeans = "what_it_means"
        case whyItMatters = "why_it_matters"
        case priority
        case negotiationLeverage = "negotiation_leverage"
        case isDealbreaker = "is_dealbreaker"
        case actionRecommendation = "action_recommendation"
    }

    var taxonomyDisplay: String {
        taxonomy
            .replacingOccurrences(of: "_", with: " ")
            .capitalized
    }

    var priorityLevel: Int {
        switch priority?.uppercased() {
        case "CRITICAL": return 4
        case "HIGH": return 3
        case "MEDIUM": return 2
        case "LOW": return 1
        default: return 0
        }
    }
}

// MARK: - Report
struct Report: Identifiable, Codable {
    let id: String
    let userId: String
    let documentId: String
    let persona: String
    let jurisdiction: String
    let dealScore: Int
    let processingState: String
    let allGreenFlag: Bool
    let createdAt: String
    let flags: [Flag]?

    enum CodingKeys: String, CodingKey {
        case id
        case userId = "user_id"
        case documentId = "document_id"
        case persona
        case jurisdiction
        case dealScore = "deal_score"
        case processingState = "processing_state"
        case allGreenFlag = "all_green_flag"
        case createdAt = "created_at"
        case flags
    }

    var flagSummary: (critical: Int, high: Int, medium: Int, low: Int) {
        guard let flags = flags else { return (0, 0, 0, 0) }
        return (
            critical: flags.filter { $0.priority?.uppercased() == "CRITICAL" }.count,
            high: flags.filter { $0.priority?.uppercased() == "HIGH" }.count,
            medium: flags.filter { $0.priority?.uppercased() == "MEDIUM" }.count,
            low: flags.filter { $0.priority?.uppercased() == "LOW" }.count
        )
    }

    var sortedFlags: [Flag] {
        (flags ?? []).sorted { $0.priorityLevel > $1.priorityLevel }
    }
}

// MARK: - Analysis Request/Response
struct AnalysisRequest: Codable {
    let text: String
    let persona: String
    let jurisdiction: String
}

struct AnalysisResponse: Codable {
    let reportId: String
    let status: String

    enum CodingKeys: String, CodingKey {
        case reportId = "report_id"
        case status
    }
}

// MARK: - Document
struct Document: Identifiable, Codable {
    let id: String
    let fileName: String
    let createdAt: String

    enum CodingKeys: String, CodingKey {
        case id
        case fileName = "file_name"
        case createdAt = "created_at"
    }
}

// MARK: - User
struct User: Codable {
    let id: String
    let email: String
    let createdAt: String?

    enum CodingKeys: String, CodingKey {
        case id
        case email
        case createdAt = "created_at"
    }
}

// MARK: - History Item
struct HistoryItem: Identifiable {
    let id: String
    let fileName: String
    let persona: String
    let jurisdiction: String
    let dealScore: Int
    let allGreen: Bool
    let flagCount: Int
    let createdAt: Date
    let reportId: String
}

// MARK: - Persona
enum Persona: String, CaseIterable {
    case employee = "EMPLOYEE"
    case contractor = "CONTRACTOR"
    case freelancer = "FREELANCER"

    var displayName: String {
        switch self {
        case .employee: return "Employee"
        case .contractor: return "Contractor"
        case .freelancer: return "Freelancer"
        }
    }

    var icon: String {
        switch self {
        case .employee: return "building.2"
        case .contractor: return "hammer"
        case .freelancer: return "laptopcomputer"
        }
    }
}

// MARK: - Jurisdiction
struct Jurisdiction: Identifiable, Hashable {
    let id: String
    let code: String
    let name: String

    static let all: [Jurisdiction] = [
        Jurisdiction(id: "US-CA", code: "US-CA", name: "California, US"),
        Jurisdiction(id: "US-NY", code: "US-NY", name: "New York, US"),
        Jurisdiction(id: "CA-BC", code: "CA-BC", name: "British Columbia, CA"),
        Jurisdiction(id: "CA-ON", code: "CA-ON", name: "Ontario, CA"),
    ]
}

// MARK: - Processing State
enum ProcessingState: String {
    case queued = "QUEUED"
    case ocrStarted = "OCR_STARTED"
    case ocrDone = "OCR_DONE"
    case redacting = "REDACTING"
    case redacted = "REDACTED"
    case extracting = "EXTRACTING"
    case extracted = "EXTRACTED"
    case llmProcessing = "LLM_PROCESSING"
    case llmDone = "LLM_DONE"
    case rulesApplying = "RULES_APPLYING"
    case rulesApplied = "RULES_APPLIED"
    case reportReady = "REPORT_READY"
    case failed = "FAILED"

    var isComplete: Bool {
        self == .reportReady
    }

    var isFailed: Bool {
        self == .failed
    }

    var isProcessing: Bool {
        !isComplete && !isFailed
    }

    var progress: Double {
        switch self {
        case .queued: return 0.05
        case .ocrStarted: return 0.12
        case .ocrDone: return 0.22
        case .redacting: return 0.28
        case .redacted: return 0.35
        case .extracting: return 0.42
        case .extracted: return 0.50
        case .llmProcessing: return 0.65
        case .llmDone: return 0.80
        case .rulesApplying: return 0.88
        case .rulesApplied: return 0.95
        case .reportReady: return 1.0
        case .failed: return 0
        }
    }

    var displayText: String {
        switch self {
        case .queued: return "Queued"
        case .ocrStarted, .ocrDone: return "Scanning"
        case .redacting, .redacted: return "Privacy check"
        case .extracting, .extracted: return "Finding clauses"
        case .llmProcessing, .llmDone: return "Analyzing"
        case .rulesApplying, .rulesApplied: return "Finalizing"
        case .reportReady: return "Complete"
        case .failed: return "Failed"
        }
    }
}
