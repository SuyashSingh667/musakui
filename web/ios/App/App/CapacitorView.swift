import SwiftUI
import AVFoundation
import Capacitor
import WebKit
import WidgetKit

final class MusakuiSpeechMessageHandler: NSObject, WKScriptMessageHandler {
    private let synthesizer = AVSpeechSynthesizer()

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any],
              let text = body["text"] as? String,
              !text.isEmpty else {
            return
        }
        let lang = (body["lang"] as? String) ?? "ja-JP"
        let rate = (body["rate"] as? Double) ?? 0.48

        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
        } catch {}

        if synthesizer.isSpeaking {
            synthesizer.stopSpeaking(at: .immediate)
        }

        let utterance = AVSpeechUtterance(string: text)
        utterance.voice = AVSpeechSynthesisVoice(language: lang)
        utterance.rate = Float(rate)
        utterance.pitchMultiplier = 1.02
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
        webView?.configuration.userContentController.add(widgetHandler, name: "musakuiWidget")
        webView?.configuration.userContentController.add(speechHandler, name: "musakuiSpeech")
    }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        MusakuiBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
