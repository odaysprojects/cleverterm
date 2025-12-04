//
//  SettingsView.swift
//  Clever
//
//  App settings and account management
//

import SwiftUI

struct SettingsView: View {
    @StateObject private var auth = AuthService.shared
    @State private var showSignOutAlert = false

    var body: some View {
        NavigationStack {
            List {
                // Account Section
                Section {
                    if let user = auth.currentUser {
                        HStack {
                            ZStack {
                                Circle()
                                    .fill(Color.ctBackgroundSecondary)
                                Text(String(user.email.prefix(1)).uppercased())
                                    .font(.ctHeadline)
                                    .foregroundColor(.ctTextPrimary)
                            }
                            .frame(width: 44, height: 44)

                            VStack(alignment: .leading, spacing: 2) {
                                Text(user.email)
                                    .font(.ctBody)
                                    .foregroundColor(.ctTextPrimary)
                                Text("Free tier")
                                    .font(.ctCaption)
                                    .foregroundColor(.ctTextSecondary)
                            }
                        }
                        .listRowBackground(Color.clear)
                    }
                } header: {
                    Text("Account")
                }

                // Preferences Section
                Section {
                    NavigationLink {
                        Text("Default Settings")
                    } label: {
                        Label("Default Persona & Location", systemImage: "person.crop.circle")
                    }

                    NavigationLink {
                        Text("Notifications")
                    } label: {
                        Label("Notifications", systemImage: "bell")
                    }
                } header: {
                    Text("Preferences")
                }

                // Support Section
                Section {
                    Link(destination: URL(string: "https://cleverterm.com/faq")!) {
                        Label("FAQ", systemImage: "questionmark.circle")
                    }

                    Link(destination: URL(string: "https://cleverterm.com/trust-safety")!) {
                        Label("Trust & Safety", systemImage: "shield")
                    }

                    Link(destination: URL(string: "mailto:hello@cleverterm.com")!) {
                        Label("Contact Support", systemImage: "envelope")
                    }
                } header: {
                    Text("Support")
                }

                // Legal Section
                Section {
                    Link(destination: URL(string: "https://cleverterm.com/terms")!) {
                        Label("Terms of Service", systemImage: "doc.text")
                    }

                    Link(destination: URL(string: "https://cleverterm.com/privacy")!) {
                        Label("Privacy Policy", systemImage: "hand.raised")
                    }
                } header: {
                    Text("Legal")
                }

                // Sign Out Section
                Section {
                    Button(role: .destructive) {
                        showSignOutAlert = true
                    } label: {
                        Label("Sign Out", systemImage: "rectangle.portrait.and.arrow.right")
                            .foregroundColor(.ctRed)
                    }
                }

                // Version
                Section {
                    HStack {
                        Text("Version")
                        Spacer()
                        Text("1.0.0")
                            .foregroundColor(.ctTextSecondary)
                    }
                }
            }
            .navigationTitle("Settings")
            .alert("Sign Out?", isPresented: $showSignOutAlert) {
                Button("Cancel", role: .cancel) { }
                Button("Sign Out", role: .destructive) {
                    auth.signOut()
                }
            } message: {
                Text("You'll need to sign in again to access your reports.")
            }
        }
    }
}

#Preview {
    SettingsView()
}
