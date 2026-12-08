import ExpoModulesCore
import UIKit

@MainActor
final class BackupExport: NSObject {
  static let shared = BackupExport(center: .default)
  private let directory = FileManager.default.temporaryDirectory.appendingPathComponent("KeuanganBackup", isDirectory: true)
  private var sheet: UIActivityViewController?
  private var pending: Promise?

  private init(center: NotificationCenter) {
    super.init()
    // Pemulihan setelah proses sebelumnya berhenti sebelum completion handler.
    clean()
    center.addObserver(self, selector: #selector(cancel), name: UIApplication.willResignActiveNotification, object: nil)
  }

  private func clean() {
    try? FileManager.default.removeItem(at: directory)
  }

  func present(_ envelope: String, epoch: Int, fileExtension: String = "kpc", from host: UIViewController?, result: Promise) throws {
    guard pending == nil, let host, host.viewIfLoaded?.window != nil,
          UIApplication.shared.applicationState == .active,
          PrivacyCover.shared.current["epoch"] == Double(epoch) else {
      result.resolve(false)
      return
    }
    do {
      try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
      let url = directory.appendingPathComponent("Keuangan-\(UUID().uuidString)").appendingPathExtension(fileExtension)
      let data: Data
      if fileExtension == "pdf" {
        guard let decoded = Data(base64Encoded: envelope) else { throw BackupError.invalidInput }
        data = decoded
      } else {
        data = Data(envelope.utf8)
      }
      try data.write(to: url, options: [.atomic, .completeFileProtection])
      let controller = UIActivityViewController(activityItems: [url], applicationActivities: nil)
      controller.popoverPresentationController?.sourceView = host.view
      controller.completionWithItemsHandler = { [weak self, weak controller] _, completed, _, error in
        Task { @MainActor in
          guard let self, let controller, self.sheet === controller else { return }
          self.finish(completed && error == nil)
        }
      }
      sheet = controller
      pending = result
      host.present(controller, animated: true)
    } catch {
      clean()
      throw error
    }
  }

  private func finish(_ completed: Bool) {
    let result = pending
    pending = nil
    sheet = nil
    clean()
    result?.resolve(completed)
  }

  @objc func cancel() {
    guard let sheet else { return }
    sheet.dismiss(animated: false)
    finish(false)
  }
}
