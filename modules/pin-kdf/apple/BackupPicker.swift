import ExpoModulesCore
import UIKit
import UniformTypeIdentifiers

@MainActor
final class BackupPicker: NSObject, UIDocumentPickerDelegate {
  static let shared = BackupPicker()
  private var pending: Promise?
  private var limit = 0

  func pick(limit: Int, host: UIViewController?, promise: Promise) {
    guard pending == nil, let host, host.viewIfLoaded?.window != nil else { promise.resolve(nil); return }
    self.limit = min(limit, 16 * 1024 * 1024)
    pending = promise
    let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.data], asCopy: false)
    picker.delegate = self
    picker.modalPresentationStyle = .fullScreen
    host.present(picker, animated: true)
  }
  func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
    pending?.resolve(nil)
    pending = nil
  }
  func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
    guard let promise = pending else { return }
    pending = nil
    do {
      guard let url = urls.first, url.pathExtension.lowercased() == "kpc" else { throw BackupError.invalidInput }
      let access = url.startAccessingSecurityScopedResource()
      defer { if access { url.stopAccessingSecurityScopedResource() } }
      let handle = try FileHandle(forReadingFrom: url)
      defer { try? handle.close() }
      guard try handle.seekToEnd() <= UInt64(limit) else { throw BackupError.invalidInput }
      try handle.seek(toOffset: 0)
      guard let data = try handle.read(upToCount: limit + 1), data.count <= limit,
            let text = String(data: data, encoding: .utf8) else { throw BackupError.invalidInput }
      promise.resolve(text)
    } catch { promise.reject("INVALID_BACKUP", "Pilih berkas .kpc hingga 16 MiB.") }
  }
}
