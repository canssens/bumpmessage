"use strict";

(() => {
  const button = document.getElementById("install-button");
  const help = document.getElementById("install-help");
  const closeButton = document.getElementById("install-help-close");
  const status = document.getElementById("install-status");
  const appMode = window.matchMedia("(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui), (display-mode: window-controls-overlay)");
  const secureWebPage = window.isSecureContext && /^(https?:)$/.test(window.location.protocol);
  const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  let supportsWebInstall = secureWebPage && typeof navigator.install === "function";
  let deferredPrompt = null;
  let installed = false;
  let pending = false;

  function isAppMode() {
    return installed || appMode.matches || navigator.standalone === true;
  }

  function setHelpVisible(visible) {
    help.hidden = !visible;
    button.setAttribute("aria-expanded", String(visible));
  }

  function updateButton() {
    const available = secureWebPage && !isAppMode() &&
      (supportsWebInstall || deferredPrompt !== null || isAppleMobile);
    if (!available) {
      if (document.activeElement === button || document.activeElement === closeButton) {
        // Move focus before hiding a focused control.
        if (status.textContent) status.focus();
        else document.getElementById("smiley-tab").focus();
      }
      setHelpVisible(false);
    }
    button.hidden = !available;
  }

  function finishInstallation() {
    installed = true;
    deferredPrompt = null;
    status.textContent = "BumpMessage was installed or opened.";
    updateButton();
  }

  window.addEventListener("beforeinstallprompt", event => {
    if (!secureWebPage || isAppMode()) return;
    event.preventDefault();
    deferredPrompt = event;
    updateButton();
  });

  window.addEventListener("appinstalled", finishInstallation);
  if (typeof appMode.addEventListener === "function") {
    appMode.addEventListener("change", updateButton);
  } else {
    // Older versions of Safari use the legacy MediaQueryList API.
    appMode.addListener(updateButton);
  }

  closeButton.addEventListener("click", () => {
    setHelpVisible(false);
    if (!button.hidden) button.focus();
  });

  button.addEventListener("click", async () => {
    if (pending || button.hidden || isAppMode()) return;

    if (!supportsWebInstall && !deferredPrompt && isAppleMobile) {
      setHelpVisible(help.hidden);
      status.textContent = "";
      return;
    }
    if (!supportsWebInstall && !deferredPrompt) return;

    pending = true;
    button.setAttribute("aria-disabled", "true");
    status.textContent = "";
    setHelpVisible(false);
    const usedWebInstall = supportsWebInstall;

    try {
      if (usedWebInstall) {
        // Call synchronously from the click to retain transient user activation.
        await navigator.install();
        finishInstallation();
      } else {
        // The legacy event is valid for one prompt only.
        const promptEvent = deferredPrompt;
        deferredPrompt = null;
        await promptEvent.prompt();
        const { outcome } = await promptEvent.userChoice;
        if (outcome === "accepted") finishInstallation();
        else if (!installed) status.textContent = "Installation canceled. You can also use your browser's install menu.";
      }
    } catch (error) {
      if (!installed) {
        if (error?.name === "AbortError") {
          status.textContent = "Installation canceled or unavailable. You can try again from your browser menu.";
        } else {
          // If the newer API fails, allow the captured legacy prompt on the next click.
          if (usedWebInstall && deferredPrompt) supportsWebInstall = false;
          status.textContent = deferredPrompt
            ? "Installation could not start. Tap Install app to try again."
            : "Installation could not start. Try your browser's install menu.";
          console.warn("BumpMessage installation could not start:", error);
        }
      }
    } finally {
      pending = false;
      button.removeAttribute("aria-disabled");
      updateButton();
    }
  });

  updateButton();
})();
