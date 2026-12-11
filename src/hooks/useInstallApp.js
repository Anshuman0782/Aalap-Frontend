import { useEffect, useState } from "react";
import { canPromptInstall, isIOS, isStandalone, promptInstall, subscribe } from "../lib/pwa";

// installed: already running as an app; canInstall: one-tap install available
// (Android / Chrome / Edge); needsManual: iPhone/iPad, where Safari's Share menu is used.
export default function useInstallApp() {
  const [, force] = useState(0);
  useEffect(() => subscribe(() => force((n) => n + 1)), []);

  const installed = isStandalone();
  const canInstall = !installed && canPromptInstall();
  const needsManual = !installed && !canInstall && isIOS();

  return { installed, canInstall, needsManual, available: canInstall || needsManual, install: promptInstall };
}
