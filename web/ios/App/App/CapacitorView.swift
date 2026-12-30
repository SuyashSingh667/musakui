import SwiftUI
import AVFoundation
import Capacitor
import WebKit
import WidgetKit

final class MusakuiSpeechMessageHandler: NSObject, WKScriptMessageHandler {
    private let synthesizer = AVSpeechSynthesizer()

    private func bestVoice(for lang: String) -> AVSpeechSynthesisVoice? {
        let prefix = String(lang.prefix(2)).lowercased()
        let preferredNames = prefix == "ja"
            ? ["o-ren", "kyoko", "siri"]
            : ["ava", "zoe", "samantha", "allison", "karen", "serena", "siri", "daniel"]

        let candidates = AVSpeechSynthesisVoice.speechVoices().filter {
            $0.language.lowercased().hasPrefix(prefix)
        }

        let sorted = candidates.sorted { a, b in
            if a.quality.rawValue != b.quality.rawValue {
                return a.quality.rawValue > b.quality.rawValue
            }
            let aExact = a.language.lowercased() == lang.lowercased()
            let bExact = b.language.lowercased() == lang.lowercased()
            if aExact != bExact {
                return aExact
            }
            let aName = a.name.lowercased()
            let bName = b.name.lowercased()
            let aIdx = preferredNames.firstIndex { aName.contains($0) } ?? preferredNames.count
            let bIdx = preferredNames.firstIndex { bName.contains($0) } ?? preferredNames.count
            return aIdx < bIdx
        }

        return sorted.first ?? AVSpeechSynthesisVoice(language: lang)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any],
              let text = body["text"] as? String,
              !text.isEmpty else {
            return
        }
        let lang = (body["lang"] as? String) ?? "ja-JP"
        let rate = (body["rate"] as? Double) ?? 0.5

        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
        } catch {}

        if synthesizer.isSpeaking {
            synthesizer.stopSpeaking(at: .immediate)
        }

        let utterance = AVSpeechUtterance(string: text)
        utterance.voice = bestVoice(for: lang)
        utterance.rate = Float(rate)
        utterance.pitchMultiplier = 1.0
        synthesizer.speak(utterance)
    }
}

final class MusakuiWidgetMessageHandler: NSObject, WKScriptMessageHandler {
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any],
              let defaults = UserDefaults(suiteName: "group.com.suyash.musakui") else {
            return
        }
        if let learnedCount = body["learnedCount"] as? Int {
            defaults.set(learnedCount, forKey: "learnedCount")
        }
        if let streakDays = body["streakDays"] as? Int {
            defaults.set(streakDays, forKey: "streakDays")
        }
        if let nextKanji = body["nextKanji"] as? String {
            defaults.set(nextKanji, forKey: "nextKanji")
        }
        if let nextMeaning = body["nextMeaning"] as? String {
            defaults.set(nextMeaning, forKey: "nextMeaning")
        }
        if let nextReading = body["nextReading"] as? String {
            defaults.set(nextReading, forKey: "nextReading")
        }
        if let practicedCards = body["practicedCards"] as? [[String: Any]],
           let jsonData = try? JSONSerialization.data(withJSONObject: practicedCards) {
            defaults.set(jsonData, forKey: "practicedCards")
        }
        if let grammarLevel = body["grammarWidgetLevel"] as? String {
            let previousLevel = defaults.string(forKey: "grammarWidgetLevel")
            defaults.set(grammarLevel, forKey: "grammarWidgetLevel")
            if previousLevel != grammarLevel {
                defaults.removeObject(forKey: "currentGrammarId")
                defaults.set(false, forKey: "isGrammarRevealed")
            }
        }
        if let grammarPatterns = body["grammarPatterns"] as? [[String: Any]],
           let jsonData = try? JSONSerialization.data(withJSONObject: grammarPatterns) {
            defaults.set(jsonData, forKey: "grammarPatterns")
        }
        WidgetCenter.shared.reloadAllTimelines()
    }
}

public final class MusakuiBridgeViewController: CAPBridgeViewController {
    private let widgetHandler = MusakuiWidgetMessageHandler()
    private let speechHandler = MusakuiSpeechMessageHandler()

    public override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.937, green: 0.929, blue: 0.976, alpha: 1)
        webView?.isOpaque = false
        webView?.backgroundColor = .clear
        webView?.scrollView.backgroundColor = .clear
        webView?.configuration.userContentController.add(widgetHandler, name: "musakuiWidget")
        webView?.configuration.userContentController.add(speechHandler, name: "musakuiSpeech")
        webView?.scrollView.minimumZoomScale = 1.0
        webView?.scrollView.maximumZoomScale = 1.0
        webView?.scrollView.bouncesZoom = false
    }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        MusakuiBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
