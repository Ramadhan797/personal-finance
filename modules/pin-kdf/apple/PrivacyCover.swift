import UIKit

// Semua akses terjadi pada antrean utama. UIKit menutup jendela sebelum snapshot sistem.
@MainActor
final class PrivacyCover: NSObject {
  static let shared = PrivacyCover(center: .default)
  private var covers: [UIView] = []
  private var epoch = 0
  private var backgroundCount = 0
  private var leftAt: Date?
  private var leftUptime: TimeInterval = 0

  private init(center: NotificationCenter) {
    super.init()
    center.addObserver(self, selector: #selector(hide),
      name: UIApplication.willResignActiveNotification, object: nil)
    center.addObserver(self, selector: #selector(background),
      name: UIApplication.didEnterBackgroundNotification, object: nil)
    if UIApplication.shared.applicationState != .active { hide() }
  }

  @objc private func background() {
    backgroundCount += 1
    hide()
  }

  @objc private func hide() {
    if leftAt == nil {
      leftAt = Date()
      leftUptime = ProcessInfo.processInfo.systemUptime
    }
    epoch += 1
    for scene in UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }) {
      for window in scene.windows where !window.isHidden {
        if let cover = covers.first(where: { $0.superview === window }) {
          window.bringSubviewToFront(cover)
        } else {
          let cover = UIView(frame: window.bounds)
          cover.backgroundColor = .black
          cover.autoresizingMask = [.flexibleWidth, .flexibleHeight]
          window.addSubview(cover)
          covers.append(cover)
        }
      }
    }
  }

  var current: [String: Double] {
    let wall = leftAt.map { -$0.timeIntervalSinceNow } ?? 0
    let uptime = leftAt == nil ? 0 : ProcessInfo.processInfo.systemUptime - leftUptime
    let elapsed = wall < 0 ? Double.greatestFiniteMagnitude : max(wall, uptime) * 1000
    return ["epoch": Double(epoch), "background": Double(backgroundCount), "elapsed": elapsed]
  }
  func reveal(_ expected: Int) {
    guard epoch == expected, UIApplication.shared.applicationState == .active else { return }
    covers.forEach { $0.removeFromSuperview() }
    covers.removeAll()
    leftAt = nil
  }
}
