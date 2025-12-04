//
//  ContentView.swift
//  Clever
//
//  Main app container with tab navigation
//

import SwiftUI

struct ContentView: View {
    @StateObject private var auth = AuthService.shared
    @State private var selectedTab = 0

    var body: some View {
        Group {
            if auth.isAuthenticated {
                TabView(selection: $selectedTab) {
                    ScannerView()
                        .tabItem {
                            Label("Scan", systemImage: "doc.viewfinder")
                        }
                        .tag(0)

                    HistoryView()
                        .tabItem {
                            Label("History", systemImage: "clock")
                        }
                        .tag(1)

                    SettingsView()
                        .tabItem {
                            Label("Settings", systemImage: "gear")
                        }
                        .tag(2)
                }
                .tint(.ctBlack)
            } else {
                AuthView()
            }
        }
        .animation(.easeInOut, value: auth.isAuthenticated)
    }
}

#Preview {
    ContentView()
}
