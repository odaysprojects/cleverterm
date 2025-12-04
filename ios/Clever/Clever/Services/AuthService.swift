//
//  AuthService.swift
//  Clever
//
//  Authentication using Supabase
//

import Foundation
import AuthenticationServices

enum AuthError: Error, LocalizedError {
    case invalidEmail
    case invalidPassword
    case signInFailed(String)
    case signUpFailed(String)
    case noSession
    case signOutFailed

    var errorDescription: String? {
        switch self {
        case .invalidEmail: return "Please enter a valid email"
        case .invalidPassword: return "Password must be at least 6 characters"
        case .signInFailed(let msg): return msg
        case .signUpFailed(let msg): return msg
        case .noSession: return "No active session"
        case .signOutFailed: return "Could not sign out"
        }
    }
}

@MainActor
class AuthService: ObservableObject {
    static let shared = AuthService()

    // MARK: - Configuration
    // Update these with your Supabase credentials from your project dashboard
    // Get these values from: https://supabase.com/dashboard/project/_/settings/api
    private let supabaseURL = "https://your-project.supabase.co"
    private let supabaseAnonKey = "your-supabase-anon-key"

    @Published var isAuthenticated = false
    @Published var isLoading = false
    @Published var currentUser: User?
    @Published var error: String?

    private var accessToken: String? {
        get { UserDefaults.standard.string(forKey: "access_token") }
        set {
            UserDefaults.standard.set(newValue, forKey: "access_token")
            APIClient.shared.setAccessToken(newValue ?? "")
        }
    }

    private var refreshToken: String? {
        get { UserDefaults.standard.string(forKey: "refresh_token") }
        set { UserDefaults.standard.set(newValue, forKey: "refresh_token") }
    }

    init() {
        // Check for existing session on launch
        if accessToken != nil {
            Task {
                await refreshSession()
            }
        }
    }

    // MARK: - Sign Up
    func signUp(email: String, password: String) async throws {
        guard isValidEmail(email) else { throw AuthError.invalidEmail }
        guard password.count >= 6 else { throw AuthError.invalidPassword }

        isLoading = true
        error = nil
        defer { isLoading = false }

        let endpoint = "\(supabaseURL)/auth/v1/signup"

        guard let url = URL(string: endpoint) else {
            throw AuthError.signUpFailed("Invalid URL")
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(supabaseAnonKey, forHTTPHeaderField: "apikey")

        let body: [String: String] = [
            "email": email,
            "password": password
        ]
        request.httpBody = try JSONEncoder().encode(body)

        do {
            let (data, response) = try await URLSession.shared.data(for: request)

            guard let httpResponse = response as? HTTPURLResponse else {
                throw AuthError.signUpFailed("Invalid response")
            }

            if httpResponse.statusCode >= 400 {
                if let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                   let msg = json["error_description"] as? String ?? json["msg"] as? String {
                    throw AuthError.signUpFailed(msg)
                }
                throw AuthError.signUpFailed("Sign up failed")
            }

            let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]

            if let token = json?["access_token"] as? String,
               let refresh = json?["refresh_token"] as? String {
                self.accessToken = token
                self.refreshToken = refresh
                self.isAuthenticated = true

                if let userJson = json?["user"] as? [String: Any] {
                    self.currentUser = User(
                        id: userJson["id"] as? String ?? "",
                        email: userJson["email"] as? String ?? email,
                        createdAt: userJson["created_at"] as? String
                    )
                }
            }
        } catch let authError as AuthError {
            self.error = authError.localizedDescription
            throw authError
        } catch {
            self.error = error.localizedDescription
            throw AuthError.signUpFailed(error.localizedDescription)
        }
    }

    // MARK: - Sign In
    func signIn(email: String, password: String) async throws {
        guard isValidEmail(email) else { throw AuthError.invalidEmail }
        guard password.count >= 6 else { throw AuthError.invalidPassword }

        isLoading = true
        error = nil
        defer { isLoading = false }

        let endpoint = "\(supabaseURL)/auth/v1/token?grant_type=password"

        guard let url = URL(string: endpoint) else {
            throw AuthError.signInFailed("Invalid URL")
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(supabaseAnonKey, forHTTPHeaderField: "apikey")

        let body: [String: String] = [
            "email": email,
            "password": password
        ]
        request.httpBody = try JSONEncoder().encode(body)

        do {
            let (data, response) = try await URLSession.shared.data(for: request)

            guard let httpResponse = response as? HTTPURLResponse else {
                throw AuthError.signInFailed("Invalid response")
            }

            if httpResponse.statusCode >= 400 {
                if let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                   let msg = json["error_description"] as? String ?? json["msg"] as? String {
                    throw AuthError.signInFailed(msg)
                }
                throw AuthError.signInFailed("Invalid email or password")
            }

            let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]

            guard let token = json?["access_token"] as? String,
                  let refresh = json?["refresh_token"] as? String else {
                throw AuthError.signInFailed("Invalid response")
            }

            self.accessToken = token
            self.refreshToken = refresh
            self.isAuthenticated = true

            if let userJson = json?["user"] as? [String: Any] {
                self.currentUser = User(
                    id: userJson["id"] as? String ?? "",
                    email: userJson["email"] as? String ?? email,
                    createdAt: userJson["created_at"] as? String
                )
            }
        } catch let authError as AuthError {
            self.error = authError.localizedDescription
            throw authError
        } catch {
            self.error = error.localizedDescription
            throw AuthError.signInFailed(error.localizedDescription)
        }
    }

    // MARK: - Sign Out
    func signOut() {
        accessToken = nil
        refreshToken = nil
        currentUser = nil
        isAuthenticated = false
        APIClient.shared.clearAccessToken()
    }

    // MARK: - Refresh Session
    func refreshSession() async {
        guard let refresh = refreshToken else {
            isAuthenticated = false
            return
        }

        let endpoint = "\(supabaseURL)/auth/v1/token?grant_type=refresh_token"

        guard let url = URL(string: endpoint) else { return }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(supabaseAnonKey, forHTTPHeaderField: "apikey")

        let body = ["refresh_token": refresh]
        request.httpBody = try? JSONEncoder().encode(body)

        do {
            let (data, response) = try await URLSession.shared.data(for: request)

            guard let httpResponse = response as? HTTPURLResponse,
                  httpResponse.statusCode < 400 else {
                signOut()
                return
            }

            let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]

            if let token = json?["access_token"] as? String,
               let newRefresh = json?["refresh_token"] as? String {
                self.accessToken = token
                self.refreshToken = newRefresh
                self.isAuthenticated = true

                if let userJson = json?["user"] as? [String: Any] {
                    self.currentUser = User(
                        id: userJson["id"] as? String ?? "",
                        email: userJson["email"] as? String ?? "",
                        createdAt: userJson["created_at"] as? String
                    )
                }
            }
        } catch {
            signOut()
        }
    }

    // MARK: - Magic Link
    func sendMagicLink(email: String) async throws {
        guard isValidEmail(email) else { throw AuthError.invalidEmail }

        isLoading = true
        error = nil
        defer { isLoading = false }

        let endpoint = "\(supabaseURL)/auth/v1/magiclink"

        guard let url = URL(string: endpoint) else {
            throw AuthError.signInFailed("Invalid URL")
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(supabaseAnonKey, forHTTPHeaderField: "apikey")

        let body = ["email": email]
        request.httpBody = try JSONEncoder().encode(body)

        let (_, response) = try await URLSession.shared.data(for: request)

        guard let httpResponse = response as? HTTPURLResponse,
              httpResponse.statusCode < 400 else {
            throw AuthError.signInFailed("Could not send magic link")
        }
    }

    // MARK: - Helpers
    private func isValidEmail(_ email: String) -> Bool {
        let emailRegex = "[A-Z0-9a-z._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,64}"
        return NSPredicate(format: "SELF MATCHES %@", emailRegex).evaluate(with: email)
    }
}
