import CommonCrypto
import ExpoModulesCore
import Foundation

public final class PinKdfModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PinKdf")
    AsyncFunction("pickBackup") { (limit: Int, promise: Promise) in
      MainActor.assumeIsolated {
        BackupPicker.shared.pick(limit: limit, host: self.appContext?.utilities?.currentViewController(), promise: promise)
      }
    }.runOnQueue(.main)
    AsyncFunction("unsealBackup") { (phrase: String, salt: String, nonce: String, header: String, data: String) throws -> String in
      try BackupCipher.unseal(phrase, salt, nonce, header, data)
    }
    AsyncFunction("sealBackup") { (phrase: String, salt: String, nonce: String, header: String, data: String) throws -> String in
      try BackupCipher.seal(phrase, salt, nonce, header, data)
    }
    AsyncFunction("exportBackup") { (envelope: String, epoch: Int, promise: Promise) throws in
      try MainActor.assumeIsolated {
        try BackupExport.shared.present(envelope, epoch: epoch, from: self.appContext?.utilities?.currentViewController(), result: promise)
      }
    }.runOnQueue(.main)
    AsyncFunction("exportCsv") { (envelope: String, epoch: Int, promise: Promise) throws in
      try MainActor.assumeIsolated {
        try BackupExport.shared.present(envelope, epoch: epoch, fileExtension: "csv", from: self.appContext?.utilities?.currentViewController(), result: promise)
      }
    }.runOnQueue(.main)
    AsyncFunction("exportPdf") { (envelope: String, epoch: Int, promise: Promise) throws in
      try MainActor.assumeIsolated {
        try BackupExport.shared.present(envelope, epoch: epoch, fileExtension: "pdf", from: self.appContext?.utilities?.currentViewController(), result: promise)
      }
    }.runOnQueue(.main)
    AsyncFunction("cancelBackup") {
      MainActor.assumeIsolated { BackupExport.shared.cancel() }
    }.runOnQueue(.main)
    AsyncFunction("privacyEpoch") { () -> [String: Double] in
      MainActor.assumeIsolated {
        _ = BackupExport.shared
        return PrivacyCover.shared.current
      }
    }.runOnQueue(.main)
    AsyncFunction("reveal") { (epoch: Int) in
      MainActor.assumeIsolated { PrivacyCover.shared.reveal(epoch) }
    }.runOnQueue(.main)
    AsyncFunction("derive") { (pin: String, saltHex: String) throws -> String in
      let digits = Array(pin.utf8)
      guard digits.count == 6, digits.allSatisfy({ (48...57).contains($0) }),
            saltHex.utf8.count == 32 else { throw KdfError.invalidInput }
      var salt = [UInt8]()
      var i = saltHex.startIndex
      while i < saltHex.endIndex {
        guard let end = saltHex.index(i, offsetBy: 2, limitedBy: saltHex.endIndex),
              let byte = UInt8(saltHex[i..<end], radix: 16) else { throw KdfError.invalidInput }
        salt.append(byte)
        i = end
      }
      var output = [UInt8](repeating: 0, count: 32)
      let status = pin.withCString { password in
        CCKeyDerivationPBKDF(CCPBKDFAlgorithm(kCCPBKDF2), password, digits.count,
                             salt, salt.count, CCPseudoRandomAlgorithm(kCCPRFHmacAlgSHA256),
                             600_000, &output, 32)
      }
      guard status == kCCSuccess else { throw KdfError.failed }
      return output.map { String(format: "%02x", $0) }.joined()
    }
  }
}

private enum KdfError: Error {
  case invalidInput, failed
}
