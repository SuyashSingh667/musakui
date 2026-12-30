import AppIntents
import SwiftUI
import WidgetKit

private let appGroupId = "group.com.suyash.musakui"
private let daySeconds: TimeInterval = 24 * 60 * 60
private let repeatSeconds: TimeInterval = 10 * 60

struct PracticedKanjiCard: Codable, Equatable {
    let c: String
    let l: String?
    let m: String
    let r: String
    let q: Double?
}

struct GrammarPatternWidgetItem: Codable, Equatable {
    let id: String
    let l: String
    let g: String?
    let p: String
    let m: String
    let j: String
    let e: String
}

enum WidgetReviewStore {
    static func defaults() -> UserDefaults? {
        UserDefaults(suiteName: appGroupId)
    }

    static func loadPracticedCards() -> [PracticedKanjiCard] {
        guard let data = defaults()?.data(forKey: "practicedCards"),
              let decoded = try? JSONDecoder().decode([PracticedKanjiCard].self, from: data) else {
            return []
        }
        return decoded
    }

    static func loadCooldowns() -> [String: TimeInterval] {
        guard let data = defaults()?.data(forKey: "widgetCooldowns"),
              let decoded = try? JSONDecoder().decode([String: TimeInterval].self, from: data) else {
            return [:]
        }
        return decoded
    }

    static func saveCooldowns(_ map: [String: TimeInterval]) {
        if let data = try? JSONEncoder().encode(map) {
            defaults()?.set(data, forKey: "widgetCooldowns")
        }
    }

    static func eligibleCards(now: TimeInterval = Date().timeIntervalSince1970) -> [PracticedKanjiCard] {
        let cards = loadPracticedCards()
        let cooldowns = loadCooldowns()
        return cards.filter { card in
            let appCooldownEnd = (card.q ?? 0) > 0 ? (card.q! / 1000.0) : 0
            let widgetCooldownEnd = cooldowns[card.c] ?? 0
            return max(appCooldownEnd, widgetCooldownEnd) <= now
        }
    }

    static func pickCurrentCard(forceNew: Bool = false) -> PracticedKanjiCard? {
        let allPracticed = loadPracticedCards()
        guard !allPracticed.isEmpty else {
            defaults()?.removeObject(forKey: "currentReviewKanji")
            defaults()?.set(false, forKey: "isReviewRevealed")
            return nil
        }

        let eligible = eligibleCards()
        let candidates = eligible.isEmpty ? allPracticed : eligible

        if !forceNew,
           let savedChar = defaults()?.string(forKey: "currentReviewKanji"),
           let match = candidates.first(where: { $0.c == savedChar }) {
            return match
        }

        let currentChar = defaults()?.string(forKey: "currentReviewKanji")
        let pool = candidates.count > 1 ? candidates.filter { $0.c != currentChar } : candidates
        let chosen = pool.randomElement() ?? candidates[0]
        defaults()?.set(chosen.c, forKey: "currentReviewKanji")
        defaults()?.set(false, forKey: "isReviewRevealed")
        return chosen
    }

    // MARK: - Grammar Patterns Widget Store

    static func selectedGrammarLevel() -> String {
        defaults()?.string(forKey: "grammarWidgetLevel") ?? "N5"
    }

    static func loadGrammarPatterns() -> [GrammarPatternWidgetItem] {
        guard let data = defaults()?.data(forKey: "grammarPatterns"),
              let decoded = try? JSONDecoder().decode([GrammarPatternWidgetItem].self, from: data) else {
            return []
        }
        let level = selectedGrammarLevel()
        return decoded.filter { $0.l == level }
    }

    static func loadGrammarCooldowns() -> [String: TimeInterval] {
        guard let data = defaults()?.data(forKey: "grammarCooldowns"),
              let decoded = try? JSONDecoder().decode([String: TimeInterval].self, from: data) else {
            return [:]
        }
        return decoded
    }

    static func saveGrammarCooldowns(_ map: [String: TimeInterval]) {
        if let data = try? JSONEncoder().encode(map) {
            defaults()?.set(data, forKey: "grammarCooldowns")
        }
    }

    static func pickCurrentGrammar(forceNew: Bool = false) -> GrammarPatternWidgetItem? {
        let allForLevel = loadGrammarPatterns()
        guard !allForLevel.isEmpty else {
            defaults()?.removeObject(forKey: "currentGrammarId")
            defaults()?.set(false, forKey: "isGrammarRevealed")
            return nil
        }

        let now = Date().timeIntervalSince1970
        let cooldowns = loadGrammarCooldowns()
        let eligible = allForLevel.filter { ($0.id).isEmpty ? false : (cooldowns[$0.id] ?? 0) <= now }
        let candidates = eligible.isEmpty ? allForLevel : eligible

        if !forceNew,
           let savedId = defaults()?.string(forKey: "currentGrammarId"),
           let match = candidates.first(where: { $0.id == savedId }) {
            return match
        }

        let currentId = defaults()?.string(forKey: "currentGrammarId")
        let pool = candidates.count > 1 ? candidates.filter { $0.id != currentId } : candidates
        let chosen = pool.randomElement() ?? candidates[0]
        defaults()?.set(chosen.id, forKey: "currentGrammarId")
        defaults()?.set(false, forKey: "isGrammarRevealed")
        return chosen
    }
}

// MARK: - Kanji Review Intents

struct RevealKanjiIntent: AppIntent {
    static var title: LocalizedStringResource = "Show Kanji Answer"

    func perform() async throws -> some IntentResult {
        if let defaults = WidgetReviewStore.defaults() {
            defaults.set(true, forKey: "isReviewRevealed")
        }
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

struct RepeatKanjiIntent: AppIntent {
    static var title: LocalizedStringResource = "Repeat Kanji Later"

    func perform() async throws -> some IntentResult {
        if let defaults = WidgetReviewStore.defaults(),
           let current = defaults.string(forKey: "currentReviewKanji") {
            var cooldowns = WidgetReviewStore.loadCooldowns()
            cooldowns[current] = Date().timeIntervalSince1970 + repeatSeconds
            WidgetReviewStore.saveCooldowns(cooldowns)
            defaults.set(false, forKey: "isReviewRevealed")
            _ = WidgetReviewStore.pickCurrentCard(forceNew: true)
        }
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

struct KnewItIntent: AppIntent {
    static var title: LocalizedStringResource = "Knew It"

    func perform() async throws -> some IntentResult {
        if let defaults = WidgetReviewStore.defaults(),
           let current = defaults.string(forKey: "currentReviewKanji") {
            var cooldowns = WidgetReviewStore.loadCooldowns()
            cooldowns[current] = Date().timeIntervalSince1970 + daySeconds
            WidgetReviewStore.saveCooldowns(cooldowns)
            defaults.set(false, forKey: "isReviewRevealed")
            _ = WidgetReviewStore.pickCurrentCard(forceNew: true)
        }
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

struct NextReviewKanjiIntent: AppIntent {
    static var title: LocalizedStringResource = "Next Review Kanji"

    func perform() async throws -> some IntentResult {
        _ = WidgetReviewStore.pickCurrentCard(forceNew: true)
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

// MARK: - Grammar Review Intents

struct RevealGrammarIntent: AppIntent {
    static var title: LocalizedStringResource = "Show Grammar Answer"

    func perform() async throws -> some IntentResult {
        if let defaults = WidgetReviewStore.defaults() {
            defaults.set(true, forKey: "isGrammarRevealed")
        }
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

struct RepeatGrammarIntent: AppIntent {
    static var title: LocalizedStringResource = "Repeat Grammar Later"

    func perform() async throws -> some IntentResult {
        if let defaults = WidgetReviewStore.defaults(),
           let current = defaults.string(forKey: "currentGrammarId") {
            var cooldowns = WidgetReviewStore.loadGrammarCooldowns()
            cooldowns[current] = Date().timeIntervalSince1970 + repeatSeconds
            WidgetReviewStore.saveGrammarCooldowns(cooldowns)
            defaults.set(false, forKey: "isGrammarRevealed")
            _ = WidgetReviewStore.pickCurrentGrammar(forceNew: true)
        }
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

struct KnewGrammarIntent: AppIntent {
    static var title: LocalizedStringResource = "Knew Grammar Pattern"

    func perform() async throws -> some IntentResult {
        if let defaults = WidgetReviewStore.defaults(),
           let current = defaults.string(forKey: "currentGrammarId") {
            var cooldowns = WidgetReviewStore.loadGrammarCooldowns()
            cooldowns[current] = Date().timeIntervalSince1970 + daySeconds
            WidgetReviewStore.saveGrammarCooldowns(cooldowns)
            defaults.set(false, forKey: "isGrammarRevealed")
            _ = WidgetReviewStore.pickCurrentGrammar(forceNew: true)
        }
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

struct NextGrammarIntent: AppIntent {
    static var title: LocalizedStringResource = "Next Grammar Pattern"

    func perform() async throws -> some IntentResult {
        _ = WidgetReviewStore.pickCurrentGrammar(forceNew: true)
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

// MARK: - Kanji Review Widget

struct MusakuiEntry: TimelineEntry {
    let date: Date
    let learnedCount: Int
    let streakDays: Int
    let activeCard: PracticedKanjiCard?
    let revealed: Bool
    let totalPracticed: Int
}

struct MusakuiProvider: TimelineProvider {
    func placeholder(in context: Context) -> MusakuiEntry {
        MusakuiEntry(
            date: Date(),
            learnedCount: 14,
            streakDays: 3,
            activeCard: PracticedKanjiCard(c: "会", l: "N4", m: "meeting, meet", r: "カイ", q: 0),
            revealed: false,
            totalPracticed: 14
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (MusakuiEntry) -> Void) {
        completion(loadEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<MusakuiEntry>) -> Void) {
        let defaults = WidgetReviewStore.defaults()
        let learned = defaults?.integer(forKey: "learnedCount") ?? 0
        let streak = defaults?.integer(forKey: "streakDays") ?? 0
        let practiced = WidgetReviewStore.loadPracticedCards()
        let currentCard = WidgetReviewStore.pickCurrentCard(forceNew: false)
        let revealed = defaults?.bool(forKey: "isReviewRevealed") ?? false
        let now = Date()

        guard practiced.count > 1 else {
            let entry = MusakuiEntry(
                date: now,
                learnedCount: max(learned, practiced.count),
                streakDays: streak,
                activeCard: currentCard,
                revealed: revealed,
                totalPracticed: practiced.count
            )
            let nextUpdate = Calendar.current.date(byAdding: .hour, value: 2, to: now) ?? now.addingTimeInterval(7200)
            completion(Timeline(entries: [entry], policy: .after(nextUpdate)))
            return
        }

        let startIndex = currentCard.flatMap { cur in practiced.firstIndex(where: { $0.c == cur.c }) } ?? 0
        var entries: [MusakuiEntry] = []
        for slot in 0..<12 {
            let entryDate = Calendar.current.date(byAdding: .hour, value: slot * 2, to: now) ?? now.addingTimeInterval(TimeInterval(slot * 7200))
            let card = slot == 0 ? (currentCard ?? practiced[0]) : practiced[(startIndex + slot) % practiced.count]
            entries.append(
                MusakuiEntry(
                    date: entryDate,
                    learnedCount: max(learned, practiced.count),
                    streakDays: streak,
                    activeCard: card,
                    revealed: slot == 0 ? revealed : false,
                    totalPracticed: practiced.count
                )
            )
        }
        completion(Timeline(entries: entries, policy: .atEnd))
    }

    private func loadEntry() -> MusakuiEntry {
        let defaults = WidgetReviewStore.defaults()
        let learned = defaults?.integer(forKey: "learnedCount") ?? 0
        let streak = defaults?.integer(forKey: "streakDays") ?? 0
        let practiced = WidgetReviewStore.loadPracticedCards()
        let card = WidgetReviewStore.pickCurrentCard(forceNew: false)
        let revealed = defaults?.bool(forKey: "isReviewRevealed") ?? false

        return MusakuiEntry(
            date: Date(),
            learnedCount: max(learned, practiced.count),
            streakDays: streak,
            activeCard: card,
            revealed: revealed,
            totalPracticed: practiced.count
        )
    }
}

struct MusakuiWidgetEntryView: View {
    var entry: MusakuiEntry
    @Environment(\.widgetFamily) var family

    private let bgColor = Color(red: 0.992, green: 0.855, blue: 0.325)
    private let surfaceColor = Color.white
    private let inkColor = Color(red: 0.102, green: 0.086, blue: 0.188)
    private let mutedColor = Color(red: 0.392, green: 0.376, blue: 0.478)
    private let vermilion = Color(red: 0.961, green: 0.314, blue: 0.157)
    private let matcha = Color(red: 0.133, green: 0.604, blue: 0.396)

    var body: some View {
        Group {
            switch family {
            case .systemMedium:
                mediumView
            case .accessoryCircular:
                let rawMeaning = entry.activeCard?.m ?? ""
                let firstPart = rawMeaning.split(separator: ",").first.map(String.init)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
                let displayMeaning = firstPart.isEmpty ? "sun" : firstPart
                VStack(spacing: 1) {
                    Text(entry.activeCard?.c ?? "日")
                        .font(.system(size: 22, weight: .bold, design: .serif))
                    Text(displayMeaning)
                        .font(.system(size: 10, weight: .semibold))
                        .lineLimit(1)
                        .minimumScaleFactor(0.6)
                        .padding(.horizontal, 2)
                }
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 2) {
                    if let card = entry.activeCard {
                        Text(card.c)
                            .font(.headline.bold())
                        Text(card.m)
                            .font(.caption)
                            .lineLimit(1)
                    } else {
                        Text("Practice kanji in Musakui")
                            .font(.caption)
                    }
                }
            default:
                smallView
            }
        }
        .containerBackground(for: .widget) {
            if family == .accessoryCircular || family == .accessoryRectangular {
                Color.clear
            } else {
                bgColor
            }
        }
    }

    private var smallView: some View {
        VStack(spacing: 6) {
            HStack {
                Text(entry.activeCard?.l ?? "REVIEW")
                    .font(.system(size: 9, weight: .heavy))
                    .tracking(1.1)
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(vermilion, in: Capsule())
                    .foregroundStyle(.white)
                Spacer()
                Text("🔥 \(entry.streakDays)d")
                    .font(.system(size: 10, weight: .bold))
                    .foregroundStyle(inkColor)
            }

            Spacer(minLength: 0)

            if let card = entry.activeCard {
                Text(card.c)
                    .font(.system(size: 40, weight: .bold, design: .serif))
                    .foregroundStyle(inkColor)

                if entry.revealed {
                    if !card.r.isEmpty {
                        Text(card.r)
                            .font(.system(size: 10, weight: .bold))
                            .foregroundStyle(vermilion)
                            .lineLimit(1)
                    }
                    Text(card.m)
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(inkColor)
                        .lineLimit(1)

                    Spacer(minLength: 0)

                    HStack(spacing: 6) {
                        Button(intent: RepeatKanjiIntent()) {
                            Text("Repeat")
                                .font(.system(size: 11, weight: .bold))
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 5)
                                .background(surfaceColor, in: Capsule())
                                .overlay(Capsule().stroke(inkColor.opacity(0.25), lineWidth: 1))
                                .foregroundStyle(inkColor)
                        }
                        .buttonStyle(.plain)

                        Button(intent: KnewItIntent()) {
                            Text("Got it")
                                .font(.system(size: 11, weight: .bold))
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 5)
                                .background(matcha, in: Capsule())
                                .foregroundStyle(.white)
                        }
                        .buttonStyle(.plain)
                    }
                } else {
                    Spacer(minLength: 0)

                    HStack(spacing: 6) {
                        Button(intent: RevealKanjiIntent()) {
                            Text("Show")
                                .font(.system(size: 11, weight: .bold))
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 5)
                                .background(surfaceColor, in: Capsule())
                                .overlay(Capsule().stroke(inkColor.opacity(0.25), lineWidth: 1))
                                .foregroundStyle(inkColor)
                        }
                        .buttonStyle(.plain)

                        Button(intent: KnewItIntent()) {
                            Text("Knew it")
                                .font(.system(size: 11, weight: .bold))
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 5)
                                .background(matcha, in: Capsule())
                                .foregroundStyle(.white)
                        }
                        .buttonStyle(.plain)
                    }
                }
            } else {
                emptyStateView
            }
        }
        .padding(2)
    }

    private var mediumView: some View {
        Group {
            if let card = entry.activeCard {
                HStack(spacing: 14) {
                    ZStack(alignment: .topLeading) {
                        Text(card.c)
                            .font(.system(size: 50, weight: .bold, design: .serif))
                            .foregroundStyle(inkColor)
                            .frame(width: 96, height: 96)

                        if let lvl = card.l, !lvl.isEmpty {
                            Text(lvl)
                                .font(.system(size: 9, weight: .heavy))
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(vermilion, in: Capsule())
                                .foregroundStyle(.white)
                                .padding(7)
                        }
                    }
                    .frame(width: 96, height: 96)
                    .background(surfaceColor, in: RoundedRectangle(cornerRadius: 18))
                    .overlay(
                        RoundedRectangle(cornerRadius: 18)
                            .stroke(inkColor.opacity(0.22), lineWidth: 1.5)
                    )

                    VStack(alignment: .leading, spacing: 6) {
                        HStack {
                            Text("REVIEW KANJI")
                                .font(.system(size: 9, weight: .heavy))
                                .tracking(1.1)
                                .foregroundStyle(vermilion)
                            Spacer()
                            Text("\(entry.learnedCount) in jar")
                                .font(.system(size: 10, weight: .semibold))
                                .foregroundStyle(mutedColor)
                        }

                        if entry.revealed {
                            if !card.r.isEmpty {
                                Text(card.r)
                                    .font(.system(size: 12, weight: .bold))
                                    .foregroundStyle(vermilion)
                                    .lineLimit(1)
                            }
                            Text(card.m)
                                .font(.system(size: 13, weight: .semibold))
                                .foregroundStyle(inkColor)
                                .lineLimit(2)
                            Text("Repeats again in 10 min")
                                .font(.system(size: 10, weight: .medium))
                                .foregroundStyle(mutedColor)
                        } else {
                            Text("Do you remember this kanji?")
                                .font(.system(size: 12, weight: .medium))
                                .foregroundStyle(mutedColor)
                                .lineLimit(2)
                        }

                        Spacer(minLength: 0)

                        if entry.revealed {
                            HStack(spacing: 8) {
                                Button(intent: RepeatKanjiIntent()) {
                                    Text("Repeat (10m)")
                                        .font(.system(size: 11, weight: .bold))
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, 6)
                                        .background(surfaceColor, in: Capsule())
                                        .overlay(Capsule().stroke(inkColor.opacity(0.25), lineWidth: 1))
                                        .foregroundStyle(inkColor)
                                }
                                .buttonStyle(.plain)

                                Button(intent: KnewItIntent()) {
                                    Text("Got it (1d)")
                                        .font(.system(size: 11, weight: .bold))
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, 6)
                                        .background(matcha, in: Capsule())
                                        .foregroundStyle(.white)
                                }
                                .buttonStyle(.plain)
                            }
                        } else {
                            HStack(spacing: 8) {
                                Button(intent: RevealKanjiIntent()) {
                                    Text("Show")
                                        .font(.system(size: 12, weight: .bold))
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, 6)
                                        .background(surfaceColor, in: Capsule())
                                        .overlay(Capsule().stroke(inkColor.opacity(0.25), lineWidth: 1))
                                        .foregroundStyle(inkColor)
                                }
                                .buttonStyle(.plain)

                                Button(intent: KnewItIntent()) {
                                    Text("Knew it")
                                        .font(.system(size: 12, weight: .bold))
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, 6)
                                        .background(matcha, in: Capsule())
                                        .foregroundStyle(.white)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }
            } else {
                emptyStateView
            }
        }
        .padding(2)
    }

    private var emptyStateView: some View {
        VStack(spacing: 4) {
            Text("Practice kanji in Musakui")
                .font(.system(size: 13, weight: .bold, design: .serif))
                .foregroundStyle(inkColor)
            Text("Learned kanji will appear here for quick review.")
                .font(.system(size: 10, weight: .medium))
                .foregroundStyle(mutedColor)
                .multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

// MARK: - Grammar Patterns Widget

struct GrammarEntry: TimelineEntry {
    let date: Date
    let level: String
    let item: GrammarPatternWidgetItem?
    let revealed: Bool
}

struct GrammarProvider: TimelineProvider {
    func placeholder(in context: Context) -> GrammarEntry {
        GrammarEntry(
            date: Date(),
            level: "N5",
            item: GrammarPatternWidgetItem(
                id: "n5-1",
                l: "N5",
                g: "Lesson 1",
                p: "〜は〜です",
                m: "A is B (polite copula)",
                j: "わたしは がくせいです。",
                e: "I am a student."
            ),
            revealed: false
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (GrammarEntry) -> Void) {
        completion(loadEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<GrammarEntry>) -> Void) {
        let entry = loadEntry()
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 10, to: Date()) ?? Date().addingTimeInterval(600)
        completion(Timeline(entries: [entry], policy: .after(nextUpdate)))
    }

    private func loadEntry() -> GrammarEntry {
        let defaults = WidgetReviewStore.defaults()
        let level = WidgetReviewStore.selectedGrammarLevel()
        let item = WidgetReviewStore.pickCurrentGrammar(forceNew: false)
        let revealed = defaults?.bool(forKey: "isGrammarRevealed") ?? false
        return GrammarEntry(date: Date(), level: level, item: item, revealed: revealed)
    }
}

struct GrammarWidgetEntryView: View {
    var entry: GrammarEntry
    @Environment(\.widgetFamily) var family

    private let bgColor = Color(red: 0.937, green: 0.929, blue: 0.976)
    private let surfaceColor = Color.white
    private let inkColor = Color(red: 0.102, green: 0.086, blue: 0.188)
    private let mutedColor = Color(red: 0.365, green: 0.349, blue: 0.455)
    private let vermilion = Color(red: 0.961, green: 0.314, blue: 0.157)
    private let cobalt = Color(red: 0.110, green: 0.306, blue: 0.847)
    private let matcha = Color(red: 0.133, green: 0.604, blue: 0.396)

    var body: some View {
        Group {
            if let item = entry.item {
                if family == .systemMedium {
                    mediumView(item)
                } else {
                    smallView(item)
                }
            } else {
                VStack(spacing: 4) {
                    Text("\(entry.level) Grammar")
                        .font(.system(size: 13, weight: .bold, design: .serif))
                        .foregroundStyle(inkColor)
                    Text(
                        (entry.level == "N2" || entry.level == "N1")
                            ? "Coming soon. Switch level in Musakui Settings."
                            : "Open Musakui once to load grammar patterns."
                    )
                    .font(.system(size: 10, weight: .medium))
                    .foregroundStyle(mutedColor)
                    .multilineTextAlignment(.center)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
        .containerBackground(for: .widget) {
            ZStack {
                bgColor
                Canvas { context, size in
                    let step: CGFloat = 16
                    var path = Path()
                    var x: CGFloat = 0
                    while x <= size.width {
                        path.move(to: CGPoint(x: x, y: 0))
                        path.addLine(to: CGPoint(x: x, y: size.height))
                        x += step
                    }
                    var y: CGFloat = 0
                    while y <= size.height {
                        path.move(to: CGPoint(x: 0, y: y))
                        path.addLine(to: CGPoint(x: size.width, y: y))
                        y += step
                    }
                    context.stroke(path, with: .color(matcha.opacity(0.08)), lineWidth: 0.7)
                }
                RoundedRectangle(cornerRadius: 20)
                    .stroke(inkColor.opacity(0.12), lineWidth: 1)
                    .padding(6)
            }
        }
    }

    private func smallView(_ item: GrammarPatternWidgetItem) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 5) {
                Text(entry.level)
                    .font(.system(size: 9, weight: .heavy))
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(vermilion, in: Capsule())
                    .foregroundStyle(.white)
                Text("GRAMMAR")
                    .font(.system(size: 9, weight: .heavy))
                    .tracking(0.8)
                    .foregroundStyle(mutedColor)
                Spacer()
                Button(intent: NextGrammarIntent()) {
                    Image(systemName: "arrow.clockwise")
                        .font(.system(size: 10, weight: .bold))
                        .foregroundStyle(mutedColor)
                }
                .buttonStyle(.plain)
            }

            VStack(alignment: .leading, spacing: 3) {
                Text(item.p)
                    .font(.system(size: 16, weight: .bold, design: .serif))
                    .foregroundStyle(inkColor)
                    .lineLimit(2)
                    .minimumScaleFactor(0.75)

                if entry.revealed {
                    Text(item.m)
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(matcha)
                        .lineLimit(2)
                    if !item.j.isEmpty {
                        Text(item.j)
                            .font(.system(size: 10, weight: .medium))
                            .foregroundStyle(inkColor)
                            .lineLimit(1)
                    }
                } else {
                    Text("Tap Show to check meaning")
                        .font(.system(size: 10, weight: .medium))
                        .foregroundStyle(mutedColor)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .padding(8)
            .background(surfaceColor, in: RoundedRectangle(cornerRadius: 12))
            .overlay(
                RoundedRectangle(cornerRadius: 12)
                    .stroke(inkColor.opacity(0.14), lineWidth: 1)
            )

            actionButtons(item, compact: true)
        }
        .padding(2)
    }

    private func mediumView(_ item: GrammarPatternWidgetItem) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 6) {
                Text(entry.level)
                    .font(.system(size: 9, weight: .heavy))
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(vermilion, in: Capsule())
                    .foregroundStyle(.white)
                Text("GRAMMAR")
                    .font(.system(size: 9, weight: .heavy))
                    .tracking(1.0)
                    .foregroundStyle(inkColor)
                if let grp = item.g, !grp.isEmpty {
                    Text("· \(grp)")
                        .font(.system(size: 9, weight: .semibold))
                        .foregroundStyle(mutedColor)
                        .lineLimit(1)
                }
                Spacer()
                Button(intent: NextGrammarIntent()) {
                    Image(systemName: "arrow.clockwise")
                        .font(.system(size: 11, weight: .bold))
                        .foregroundStyle(inkColor.opacity(0.7))
                        .padding(4)
                        .background(surfaceColor, in: Circle())
                }
                .buttonStyle(.plain)
            }

            VStack(alignment: .leading, spacing: 4) {
                Text(item.p)
                    .font(.system(size: 19, weight: .bold, design: .serif))
                    .foregroundStyle(inkColor)
                    .lineLimit(1)
                    .minimumScaleFactor(0.75)

                if entry.revealed {
                    Text(item.m)
                        .font(.system(size: 12.5, weight: .bold))
                        .foregroundStyle(cobalt)
                        .lineLimit(1)
                        .minimumScaleFactor(0.8)

                    if !item.j.isEmpty {
                        Text(item.j)
                            .font(.system(size: 11, weight: .semibold))
                            .foregroundStyle(inkColor)
                            .lineLimit(1)
                    }
                    if !item.e.isEmpty {
                        Text(item.e)
                            .font(.system(size: 10, weight: .medium))
                            .foregroundStyle(mutedColor)
                            .lineLimit(1)
                    }
                } else {
                    Text("Tap Show to reveal meaning & example")
                        .font(.system(size: 11.5, weight: .medium))
                        .foregroundStyle(mutedColor)
                        .lineLimit(1)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 10)
            .padding(.vertical, 8)
            .background(surfaceColor, in: RoundedRectangle(cornerRadius: 14))
            .overlay(
                RoundedRectangle(cornerRadius: 14)
                    .stroke(inkColor.opacity(0.16), lineWidth: 1.2)
            )

            Spacer(minLength: 0)

            actionButtons(item, compact: false)
        }
        .padding(2)
    }

    @ViewBuilder
    private func actionButtons(_ item: GrammarPatternWidgetItem, compact: Bool) -> some View {
        if entry.revealed {
            HStack(spacing: 6) {
                Button(intent: RepeatGrammarIntent()) {
                    Text(compact ? "Repeat" : "Repeat (10m)")
                        .font(.system(size: 11, weight: .bold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 6)
                        .background(surfaceColor, in: Capsule())
                        .overlay(Capsule().stroke(inkColor.opacity(0.25), lineWidth: 1))
                        .foregroundStyle(inkColor)
                }
                .buttonStyle(.plain)

                Button(intent: KnewGrammarIntent()) {
                    Text(compact ? "Got it" : "Got it (1d)")
                        .font(.system(size: 11, weight: .bold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 6)
                        .background(matcha, in: Capsule())
                        .foregroundStyle(.white)
                }
                .buttonStyle(.plain)
            }
        } else {
            HStack(spacing: 6) {
                Button(intent: RevealGrammarIntent()) {
                    Text("Show")
                        .font(.system(size: 11, weight: .bold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 6)
                        .background(surfaceColor, in: Capsule())
                        .overlay(Capsule().stroke(inkColor.opacity(0.25), lineWidth: 1))
                        .foregroundStyle(inkColor)
                }
                .buttonStyle(.plain)

                Button(intent: KnewGrammarIntent()) {
                    Text("Knew it")
                        .font(.system(size: 11, weight: .bold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 6)
                        .background(matcha, in: Capsule())
                        .foregroundStyle(.white)
                }
                .buttonStyle(.plain)
            }
        }
    }
}

@main
struct MusakuiWidgetBundle: WidgetBundle {
    var body: some Widget {
        MusakuiWidget()
        MusakuiGrammarWidget()
    }
}

struct MusakuiWidget: Widget {
    let kind: String = "MusakuiWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: MusakuiProvider()) { entry in
            MusakuiWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Review Kanji")
        .description("Review practiced kanji right from your Home Screen with Show & Knew it.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular])
    }
}

struct MusakuiGrammarWidget: Widget {
    let kind: String = "MusakuiGrammarWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: GrammarProvider()) { entry in
            GrammarWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Grammar Patterns")
        .description("Quiz yourself on JLPT grammar patterns (choose N5–N1 in Settings).")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
