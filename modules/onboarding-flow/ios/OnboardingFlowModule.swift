import ExpoModulesCore

public class OnboardingFlowModule: Module {
  public func definition() -> ModuleDefinition {
    Name("OnboardingFlow")

    View(OnboardingFlowView.self) {
      Events("onComplete", "onSkip")
    }
  }
}
