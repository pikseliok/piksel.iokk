(function () {
  "use strict";

  var hero = document.querySelector(".hero");
  var panel = document.getElementById("heroInstall");
  var installButton = document.getElementById("installApp");
  var laterButton = document.getElementById("installLater");
  var hint = document.getElementById("installHint");
  var installPrompt = null;
  var dismissed = false;
  var hideTimer = 0;

  if (!hero || !panel || !installButton || !laterButton || !hint) return;

  function isInstalled() {
    return window.matchMedia("(display-mode: standalone)").matches ||
      navigator.standalone === true;
  }

  function hidePrompt() {
    window.clearTimeout(hideTimer);
    hero.classList.remove("install-mode");
    panel.inert = true;
    hideTimer = window.setTimeout(function () {
      panel.hidden = true;
      hint.hidden = true;
      hint.textContent = "";
    }, 550);
  }

  if (isInstalled()) return;

  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    installPrompt = event;
  });

  window.addEventListener("appinstalled", function () {
    dismissed = true;
    installPrompt = null;
    hidePrompt();
  });

  window.setTimeout(function () {
    if (dismissed || isInstalled()) return;
    panel.hidden = false;
    panel.inert = false;
    window.requestAnimationFrame(function () {
      hero.classList.add("install-mode");
    });
  }, 3500);

  laterButton.addEventListener("click", function () {
    dismissed = true;
    hidePrompt();
  });

  installButton.addEventListener("click", async function () {
    if (!installPrompt) {
      hint.textContent = /iPad|iPhone|iPod/.test(navigator.userAgent)
        ? "Safari-də Paylaş düyməsinə, sonra “Əsas ekrana əlavə et” seçiminə toxunun."
        : "Brauzerin menyusundan “Tətbiqi quraşdır” və ya “Install app” seçin.";
      hint.hidden = false;
      return;
    }

    var promptEvent = installPrompt;
    installPrompt = null;
    installButton.disabled = true;
    hint.hidden = true;

    try {
      await promptEvent.prompt();
      var choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        dismissed = true;
        hidePrompt();
      } else {
        hint.textContent = "Quraşdırma tamamlanmadı. İstəsəniz, brauzer menyusundan yenidən quraşdıra bilərsiniz.";
        hint.hidden = false;
      }
    } catch (error) {
      console.error("Tətbiqi quraşdırma pəncərəsini açmaq mümkün olmadı.", error);
      hint.textContent = "Brauzerin menyusundan “Tətbiqi quraşdır” və ya “Install app” seçin.";
      hint.hidden = false;
    } finally {
      installButton.disabled = false;
    }
  });
})();
