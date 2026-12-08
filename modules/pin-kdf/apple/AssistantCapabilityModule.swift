import ExpoModulesCore
import Foundation
#if canImport(FoundationModels)
import FoundationModels
#endif

public final class AssistantCapabilityModule: Module {
  public func definition() -> ModuleDefinition {
    Name("AssistantCapability")
    AsyncFunction("capability") { () -> String in
      #if canImport(FoundationModels)
      if #available(iOS 26.0, *) {
        let model = SystemLanguageModel.default
        switch model.availability {
        case .available:
          return model.supportsLocale(Locale(identifier: "id-ID")) ? "capable" : "unsupported-language"
        case .unavailable(.deviceNotEligible): return "ineligible-device"
        case .unavailable(.appleIntelligenceNotEnabled): return "disabled"
        case .unavailable(.modelNotReady): return "model-not-ready"
        default: return "unknown"
        }
      }
      #else
      if #available(iOS 26.0, *) { return "unknown" }
      #endif
      return "unsupported-system"
    }
  }
}
