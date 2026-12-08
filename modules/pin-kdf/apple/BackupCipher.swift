import CommonCrypto
import CryptoKit
import Foundation

enum BackupError: Error { case invalidInput, unavailable }

enum BackupCipher {
  static func decode(_ hex: String, count: Int) throws -> [UInt8] {
    let chars = Array(hex.utf8)
    guard chars.count == count * 2 else { throw BackupError.invalidInput }
    return try stride(from: 0, to: chars.count, by: 2).map { i in
      guard let b = UInt8(String(decoding: chars[i...i+1], as: UTF8.self), radix: 16)
        else { throw BackupError.invalidInput }
      return b
    }
  }

  private static func derive(_ phrase: String, _ salt: [UInt8]) throws -> SymmetricKey {
    var key = Data(count: 32)
    defer { key.resetBytes(in: 0..<32) }
    let status = key.withUnsafeMutableBytes { (buffer: UnsafeMutableRawBufferPointer) in
      phrase.withCString { password in
        CCKeyDerivationPBKDF(CCPBKDFAlgorithm(kCCPBKDF2), password, phrase.utf8.count,
          salt, salt.count, CCPseudoRandomAlgorithm(kCCPRFHmacAlgSHA256), 600_000,
          buffer.bindMemory(to: UInt8.self).baseAddress!, 32)
      }
    }
    guard status == kCCSuccess else { throw BackupError.unavailable }
    return SymmetricKey(data: key)
  }

  static func seal(_ phrase: String, _ saltHex: String, _ nonceHex: String,
                   _ header: String, _ payload: String) throws -> String {
    let salt = try decode(saltHex, count: 16)
    let nonce = try AES.GCM.Nonce(data: Data(decode(nonceHex, count: 12)))
    let box = try AES.GCM.seal(Data(payload.utf8), using: derive(phrase, salt),
      nonce: nonce, authenticating: Data(header.utf8))
    return (box.ciphertext + box.tag).base64EncodedString()
  }

  static func unseal(_ phrase: String, _ saltHex: String, _ nonceHex: String,
                     _ header: String, _ ciphertext: String) throws -> String {
    let key = try derive(phrase, decode(saltHex, count: 16))
    let nonce = try AES.GCM.Nonce(data: Data(decode(nonceHex, count: 12)))
    guard let blob = Data(base64Encoded: ciphertext), blob.count >= 16 else { throw BackupError.invalidInput }
    let box = try AES.GCM.SealedBox(nonce: nonce, ciphertext: blob.dropLast(16), tag: blob.suffix(16))
    let plain = try AES.GCM.open(box, using: key, authenticating: Data(header.utf8))
    guard let text = String(data: plain, encoding: .utf8) else { throw BackupError.invalidInput }
    return text
  }
}
