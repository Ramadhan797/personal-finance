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

  static func seal(_ phrase: String, _ saltHex: String, _ nonceHex: String,
                   _ header: String, _ payload: String) throws -> String {
    let salt = try decode(saltHex, count: 16)
    let nonce = try AES.GCM.Nonce(data: Data(decode(nonceHex, count: 12)))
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
    let box = try AES.GCM.seal(Data(payload.utf8), using: SymmetricKey(data: key),
      nonce: nonce, authenticating: Data(header.utf8))
    return (box.ciphertext + box.tag).base64EncodedString()
  }
}
