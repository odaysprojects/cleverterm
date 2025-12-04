//
//  AuthView.swift
//  Clever
//
//  Sign in / Sign up screen
//

import SwiftUI

struct AuthView: View {
    @StateObject private var auth = AuthService.shared
    @State private var email = ""
    @State private var password = ""
    @State private var isSignUp = false
    @State private var showMagicLinkSent = false

    var body: some View {
        VStack(spacing: 0) {
            Spacer()

            // Logo & Title
            VStack(spacing: 16) {
                Image(systemName: "doc.text.magnifyingglass")
                    .font(.system(size: 60))
                    .foregroundColor(.ctBlack)

                Text("Clever Term")
                    .font(.ctLargeTitle)
                    .foregroundColor(.ctTextPrimary)

                Text("Understand contracts before you sign")
                    .font(.ctBody)
                    .foregroundColor(.ctTextSecondary)
            }
            .padding(.bottom, 48)

            // Form
            VStack(spacing: 16) {
                // Email
                VStack(alignment: .leading, spacing: 8) {
                    Text("Email")
                        .font(.ctFootnote)
                        .foregroundColor(.ctTextSecondary)

                    TextField("you@example.com", text: $email)
                        .textInputAutocapitalization(.never)
                        .keyboardType(.emailAddress)
                        .autocorrectionDisabled()
                        .padding()
                        .background(Color.ctBackgroundSecondary)
                        .cornerRadius(12)
                }

                // Password
                VStack(alignment: .leading, spacing: 8) {
                    Text("Password")
                        .font(.ctFootnote)
                        .foregroundColor(.ctTextSecondary)

                    SecureField("••••••••", text: $password)
                        .padding()
                        .background(Color.ctBackgroundSecondary)
                        .cornerRadius(12)
                }

                // Error
                if let error = auth.error {
                    Text(error)
                        .font(.ctFootnote)
                        .foregroundColor(.ctRed)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }

                // Submit Button
                Button {
                    Task {
                        do {
                            if isSignUp {
                                try await auth.signUp(email: email, password: password)
                            } else {
                                try await auth.signIn(email: email, password: password)
                            }
                        } catch {
                            // Error is shown via auth.error
                        }
                    }
                } label: {
                    if auth.isLoading {
                        ProgressView()
                            .tint(.white)
                    } else {
                        Text(isSignUp ? "Create Account" : "Sign In")
                    }
                }
                .buttonStyle(CTPrimaryButtonStyle())
                .disabled(auth.isLoading || email.isEmpty || password.isEmpty)
                .opacity(email.isEmpty || password.isEmpty ? 0.5 : 1)

                // Magic Link
                Button {
                    Task {
                        do {
                            try await auth.sendMagicLink(email: email)
                            showMagicLinkSent = true
                        } catch {
                            // Error shown via auth.error
                        }
                    }
                } label: {
                    Text("Send Magic Link Instead")
                }
                .buttonStyle(CTGhostButtonStyle())
                .disabled(email.isEmpty)
            }
            .padding(.horizontal, 24)

            Spacer()

            // Toggle Sign Up / Sign In
            HStack {
                Text(isSignUp ? "Already have an account?" : "Don't have an account?")
                    .font(.ctSubheadline)
                    .foregroundColor(.ctTextSecondary)

                Button(isSignUp ? "Sign In" : "Sign Up") {
                    withAnimation {
                        isSignUp.toggle()
                        auth.error = nil
                    }
                }
                .font(.ctSubheadline)
                .fontWeight(.semibold)
                .foregroundColor(.ctTextPrimary)
            }
            .padding(.bottom, 32)
        }
        .background(Color.ctBackground)
        .alert("Check Your Email", isPresented: $showMagicLinkSent) {
            Button("OK", role: .cancel) { }
        } message: {
            Text("We sent a magic link to \(email). Click the link to sign in.")
        }
    }
}

#Preview {
    AuthView()
}
