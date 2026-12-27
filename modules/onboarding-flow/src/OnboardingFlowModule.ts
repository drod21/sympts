import { NativeModule, requireNativeModule } from 'expo';

declare class OnboardingFlowModule extends NativeModule<{}> {}

export default requireNativeModule<OnboardingFlowModule>('OnboardingFlow');
