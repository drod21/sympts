import { requireOptionalNative, requireOptionalNativeModule } from 'expo';

import type { NativePackage, SymptsNative } from './native.types';

const localPackage = requireOptionalNative<NativePackage>('$local');

const SymptsNativeModule: SymptsNative | null =
  localPackage?.SymptsNative ?? requireOptionalNativeModule<SymptsNative>('SymptsNative');

export default SymptsNativeModule;
