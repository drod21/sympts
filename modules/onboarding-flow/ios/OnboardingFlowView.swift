import ExpoModulesCore
import SwiftUI
import UIKit

final class OnboardingFlowView: ExpoView {
  let onComplete = EventDispatcher()
  let onSkip = EventDispatcher()

  private var hostingController: UIHostingController<OnboardingFlowRootView>?
  private weak var attachedParentController: UIViewController?

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    clipsToBounds = true
    backgroundColor = .clear
  }

  override func didMoveToWindow() {
    super.didMoveToWindow()

    if window != nil {
      ensureHostingControllerMounted()
      attachToParentViewControllerIfNeeded()
    } else {
      detachFromParentViewController()
    }
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    if window != nil {
      attachToParentViewControllerIfNeeded()
    }
  }

  private func ensureHostingControllerMounted() {
    guard hostingController == nil else { return }

    let rootView = OnboardingFlowRootView(
      onComplete: { [weak self] payload in
        self?.onComplete(payload)
      },
      onSkip: { [weak self] in
        self?.onSkip([:])
      }
    )

    let controller = UIHostingController(rootView: rootView)
    controller.view.backgroundColor = .clear
    controller.view.translatesAutoresizingMaskIntoConstraints = false
    addSubview(controller.view)

    NSLayoutConstraint.activate([
      controller.view.leadingAnchor.constraint(equalTo: leadingAnchor),
      controller.view.trailingAnchor.constraint(equalTo: trailingAnchor),
      controller.view.topAnchor.constraint(equalTo: topAnchor),
      controller.view.bottomAnchor.constraint(equalTo: bottomAnchor),
    ])

    hostingController = controller
  }

  private func attachToParentViewControllerIfNeeded() {
    guard let controller = hostingController, controller.parent == nil else { return }
    guard let parent = findNearestViewController() else { return }
    parent.addChild(controller)
    controller.didMove(toParent: parent)
    attachedParentController = parent
  }

  private func detachFromParentViewController() {
    guard let controller = hostingController, controller.parent != nil else { return }
    controller.willMove(toParent: nil)
    controller.removeFromParent()
    attachedParentController = nil
  }

  private func findNearestViewController() -> UIViewController? {
    var responder: UIResponder? = next
    while let current = responder {
      if let viewController = current as? UIViewController {
        return viewController
      }
      responder = current.next
    }
    return nil
  }
}
