(function () {
  "use strict";

  var API_BASE = "https://peaksel-admin-publisher.pikseliok.workers.dev";
  var search = document.querySelector(".search-wrap");
  if (!search) return;

  var styles = document.createElement("link");
  styles.rel = "stylesheet";
  styles.href = "/package-contribute.css?v=3";
  document.head.appendChild(styles);

  var addButton = document.createElement("button");
  addButton.className = "add-package-button";
  addButton.type = "button";
  addButton.textContent = "Paket əlavə et";
  search.parentNode.insertBefore(addButton, search);

  var dialog = document.createElement("dialog");
  dialog.className = "community-package-dialog";
  dialog.setAttribute("aria-labelledby", "communityPackageTitle");
  dialog.innerHTML = [
    '<div class="community-package-header"><h2 id="communityPackageTitle">Yeni paket əlavə et</h2>',
    '<button class="community-package-close" type="button" aria-label="Pəncərəni bağla">×</button></div>',
    '<div class="community-package-body"><p class="community-package-intro">Paket yoxlanıldıqdan sonra saytda yayımlanacaq. Xəmsə mövzularında dəqiq 5 sual və müəllif tələb olunur.</p>',
    '<form class="community-package-form">',
    '<div class="community-package-grid">',
    '<label class="community-package-field">Paketin adı<input name="title" maxlength="200" required></label>',
    '<label class="community-package-field">Slug (URL)<input name="id" maxlength="80" pattern="[a-z0-9]+(-[a-z0-9]+)*" required></label>',
    '<label class="community-package-field">Format<select name="type" required><option value="nhn">Nə? Harada? Nə Zaman?</option><option value="breyn">Breyn Rinq</option><option value="xemse">Xəmsə</option><option value="ferdi">Fərdi Oyun</option></select></label>',
    '<label class="community-package-field">Oynandığı tarix<input name="date" type="date" required></label>',
    '<label class="community-package-field">Təşkilatçı<input name="organizer" maxlength="120"></label>',
    '<label class="community-package-field">Redaktor<input name="editor" maxlength="120" placeholder="Rüfət Əlizadə"></label>',
    '<label class="community-package-field wide">Müəllif(lər)<input name="authors" maxlength="300" placeholder="Bir neçə müəllif vergüllə ayrılsın"></label>',
    '<label class="community-package-field wide">Şəkil linki (istəyə görə)<input name="icon" maxlength="2000" placeholder="https://... və ya /images/..."></label>',
    '<label class="community-package-field wide">Instagram (istəyə görə)<input name="authorInstagram" maxlength="40" placeholder="@istifadeci"></label>',
    '<div class="community-package-author">Paketi əlavə etdi:<strong id="communityPackageAuthor"></strong></div>',
    '</div>',
    '<div id="communityPackageSections"></div>',
    '<div class="community-package-actions"><button class="community-package-button" type="button" data-action="add-section">+ Tur/bölmə</button></div>',
    '<p class="community-package-status" id="communityPackageStatus" role="status" aria-live="polite"></p>',
    '<button class="community-package-button primary" data-submit type="submit">Paketi yayımla</button>',
    '</form></div>'
  ].join("");
  document.body.appendChild(dialog);

  var form = dialog.querySelector("form");
  var sectionsNode = document.getElementById("communityPackageSections");
  var statusNode = document.getElementById("communityPackageStatus");
  var authorNode = document.getElementById("communityPackageAuthor");
  var addSectionButton = dialog.querySelector('[data-action="add-section"]');
  var submitButton = dialog.querySelector("[data-submit]");
  var titleInput = form.elements.title;
  var slugInput = form.elements.id;
  var typeInput = form.elements.type;
  var slugManuallyEdited = false;
  var pendingOpen = false;
  var cleanSnapshot = "";
  var closeTimer = null;
  var closeAnimationEnd = null;
  var draft;

  function emptyQuestion() {
    return {
      kind: "sade", hostNote: "", question: "", answer: "", criteria: "", comment: "",
      source: "", handout: "", reqImg: "", extraImage: "", author: ""
    };
  }

  function newGroup(type, index) {
    return {
      name: type === "nhn" ? "Sual bloku" : type === "breyn" ? `${index + 1}-ci döyüş` : "",
      author: "",
      questions: [emptyQuestion()]
    };
  }

  function newSection(index, type) {
    return { name: `${index + 1}-ci tur`, groups: [newGroup(type, 0)] };
  }

  function resetDraft(profile) {
    var today = new Date();
    draft = {
      title: "",
      id: "",
      type: "nhn",
      date: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
      icon: "",
      authorInstagram: "",
      sections: [newSection(0, "nhn")]
    };
    form.reset();
    form.elements.date.value = draft.date;
    slugManuallyEdited = false;
    authorNode.textContent = profile.name || "";
    setStatus("");
    renderSections();
    cleanSnapshot = editorSnapshot();
  }

  function editorSnapshot() {
    return JSON.stringify({
      draft: draft,
      values: Array.from(form.querySelectorAll("input, textarea, select"), function (field) {
        return field.value;
      })
    });
  }

  function closeDialog(skipConfirmation, onClosed) {
    if (!dialog.open) {
      if (onClosed) onClosed();
      return;
    }
    if (dialog.classList.contains("is-closing")) return;
    if (!skipConfirmation && cleanSnapshot !== editorSnapshot() &&
      !window.confirm("Yadda saxlanmamış dəyişikliklər var. Pəncərəni bağlasanız, onlar itəcək. Çıxmaq istədiyinizə əminsiniz?")) {
      return;
    }

    dialog.classList.add("is-closing");
    var finish = function () {
      if (!dialog.open || !dialog.classList.contains("is-closing")) return;
      if (closeTimer !== null) window.clearTimeout(closeTimer);
      closeTimer = null;
      if (closeAnimationEnd) dialog.removeEventListener("animationend", closeAnimationEnd);
      closeAnimationEnd = null;
      dialog.classList.remove("is-closing");
      dialog.close();
      if (onClosed) onClosed();
    };
    closeAnimationEnd = function (event) {
      if (event.target === dialog && event.animationName === "community-dialog-out") finish();
    };
    dialog.addEventListener("animationend", closeAnimationEnd);
    closeTimer = window.setTimeout(
      finish,
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280
    );
  }

  function setStatus(message, kind) {
    statusNode.textContent = message;
    statusNode.dataset.kind = kind || "";
  }

  function button(text, handler, kind) {
    var node = document.createElement("button");
    node.type = "button";
    node.className = `community-package-button${kind ? ` ${kind}` : ""}`;
    node.textContent = text;
    node.addEventListener("click", handler);
    return node;
  }

  function addField(parent, label, value, onInput, options) {
    options = options || {};
    var wrapper = document.createElement("label");
    wrapper.className = `community-package-field${options.wide ? " wide" : ""}`;
    wrapper.appendChild(document.createTextNode(label));
    var control = document.createElement(options.multiline ? "textarea" : "input");
    if (options.type) control.type = options.type;
    control.value = value || "";
    control.required = !!options.required;
    if (options.maxLength) control.maxLength = options.maxLength;
    control.addEventListener("input", function () { onInput(control.value); });
    wrapper.appendChild(control);
    parent.appendChild(wrapper);
  }

  function renderQuestion(section, group, question, questionIndex) {
    var card = document.createElement("div");
    card.className = "community-package-question";
    var heading = document.createElement("div");
    heading.className = "community-package-card-head";
    var type = draft.type;
    heading.appendChild(document.createTextNode(`Sual ${questionIndex + 1}`));
    if (group.questions.length > 1) {
      heading.appendChild(button("Sil", function () {
        group.questions.splice(group.questions.indexOf(question), 1);
        renderSections();
      }, "danger"));
    }
    card.appendChild(heading);
    var grid = document.createElement("div");
    grid.className = "community-package-grid";
    addField(grid, "Aparıcı üçün qeyd", question.hostNote, function (value) { question.hostNote = value; }, { multiline: true, wide: true });
    if (type === "nhn") {
      var kindLabel = document.createElement("label");
      kindLabel.className = "community-package-field";
      kindLabel.appendChild(document.createTextNode("Sualın növü"));
      var kind = document.createElement("select");
      [["sade", "Sadə"], ["blits", "Blits"], ["duplet", "Duplet"]].forEach(function (item) {
        var option = document.createElement("option");
        option.value = item[0];
        option.textContent = item[1];
        kind.appendChild(option);
      });
      kind.value = question.kind || "sade";
      kind.addEventListener("change", function () { question.kind = kind.value; });
      kindLabel.appendChild(kind);
      grid.appendChild(kindLabel);
    }
    addField(grid, "Sual", question.question, function (value) { question.question = value; }, { multiline: true, required: true, wide: true });
    addField(grid, "Cavab", question.answer, function (value) { question.answer = value; }, { multiline: true, required: true, wide: true });
    addField(grid, "Qəbul meyarı", question.criteria, function (value) { question.criteria = value; }, { multiline: true });
    addField(grid, "Şərh", question.comment, function (value) { question.comment = value; }, { multiline: true });
    addField(grid, "Mənbə", question.source, function (value) { question.source = value; }, { multiline: true });
    addField(grid, "Paylama materialı", question.handout, function (value) { question.handout = value; }, { multiline: true });
    addField(grid, "Rekvizit şəkli", question.reqImg, function (value) { question.reqImg = value.trim(); });
    addField(grid, "Cavab üçün əlavə şəkil", question.extraImage, function (value) { question.extraImage = value.trim(); });
    if (type !== "xemse") {
      addField(grid, "Sual müəllifi (istəyə görə)", question.author, function (value) { question.author = value; });
    }
    card.appendChild(grid);
    return card;
  }

  function renderSections() {
    sectionsNode.replaceChildren();
    draft.sections.forEach(function (section, sectionIndex) {
      var sectionCard = document.createElement("section");
      sectionCard.className = "community-package-section";
      var sectionHead = document.createElement("div");
      sectionHead.className = "community-package-card-head";
      sectionHead.appendChild(document.createTextNode(`Tur/bölmə ${sectionIndex + 1}`));
      if (draft.sections.length > 1) {
        sectionHead.appendChild(button("Bölməni sil", function () {
          draft.sections.splice(sectionIndex, 1);
          renderSections();
        }, "danger"));
      }
      sectionCard.appendChild(sectionHead);
      var sectionGrid = document.createElement("div");
      sectionGrid.className = "community-package-grid";
      addField(sectionGrid, "Turun/bölmənin adı", section.name, function (value) { section.name = value; }, { required: true, wide: true });
      sectionCard.appendChild(sectionGrid);

      section.groups.forEach(function (group, groupIndex) {
        var groupCard = document.createElement("div");
        groupCard.className = "community-package-group";
        var groupHead = document.createElement("div");
        groupHead.className = "community-package-card-head";
        groupHead.appendChild(document.createTextNode(
          draft.type === "nhn" ? "Sual bloku" : `${draft.type === "breyn" ? "Döyüş" : "Mövzu"} ${groupIndex + 1}`
        ));
        if (draft.type !== "nhn" && section.groups.length > 1) {
          groupHead.appendChild(button("Silmək", function () {
            section.groups.splice(groupIndex, 1);
            renderSections();
          }, "danger"));
        }
        groupCard.appendChild(groupHead);

        if (draft.type !== "nhn") {
          var groupGrid = document.createElement("div");
          groupGrid.className = "community-package-grid";
          addField(groupGrid, draft.type === "breyn" ? "Döyüşün adı" : "Mövzunun adı", group.name, function (value) { group.name = value; }, { required: true });
          if (draft.type === "xemse" || draft.type === "ferdi") {
            addField(groupGrid, draft.type === "xemse" ? "Müəllif (vacibdir)" : "Müəllif (istəyə görə)", group.author, function (value) { group.author = value; }, { required: draft.type === "xemse" });
          }
          groupCard.appendChild(groupGrid);
        }

        group.questions.forEach(function (question, questionIndex) {
          groupCard.appendChild(renderQuestion(section, group, question, questionIndex));
        });
        var groupActions = document.createElement("div");
        groupActions.className = "community-package-actions";
        groupActions.appendChild(button("+ Sual", function () {
          group.questions.push(emptyQuestion());
          renderSections();
        }));
        groupCard.appendChild(groupActions);
        sectionCard.appendChild(groupCard);
      });

      if (draft.type !== "nhn") {
        var groupActions = document.createElement("div");
        groupActions.className = "community-package-actions";
        groupActions.appendChild(button(draft.type === "breyn" ? "+ Döyüş" : "+ Mövzu", function () {
          section.groups.push(newGroup(draft.type, section.groups.length));
          renderSections();
        }));
        sectionCard.appendChild(groupActions);
      }
      sectionsNode.appendChild(sectionCard);
    });
  }

  function slugify(value) {
    return value.toLocaleLowerCase("az")
      .replace(/[ə]/g, "e").replace(/[ı]/g, "i").replace(/[ş]/g, "s")
      .replace(/[ç]/g, "c").replace(/[ğ]/g, "g").replace(/[ö]/g, "o").replace(/[ü]/g, "u")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function packagePayload(profile) {
    var data = JSON.parse(JSON.stringify(draft));
    data.title = form.elements.title.value.trim();
    data.id = form.elements.id.value.trim().toLowerCase();
    data.type = form.elements.type.value;
    data.date = form.elements.date.value;
    data.icon = form.elements.icon.value.trim();
    data.authorInstagram = form.elements.authorInstagram.value.trim();
    data.organizer = form.elements.organizer.value.trim();
    data.editor = form.elements.editor.value.trim();
    data.authors = form.elements.authors.value.trim();
    data.authorName = profile.name;
    data.sections.forEach(function (section) {
      if (data.type === "nhn") {
        section.groups = [{
          name: "Sual bloku",
          author: "",
          questions: section.groups.flatMap(function (group) { return group.questions; })
        }];
      } else {
        section.groups.forEach(function (group) {
          if (data.type === "breyn") group.author = "";
          if (data.type !== "nhn") {
            group.questions.forEach(function (question) { delete question.kind; });
          }
        });
      }
    });
    return data;
  }

  function accountApi() {
    return window.PikselAccount &&
      typeof window.PikselAccount.getProfile === "function" &&
      typeof window.PikselAccount.getAuthContext === "function"
      ? window.PikselAccount
      : null;
  }

  function openForProfile(profile, reset) {
    if (reset) resetDraft(profile);
    else authorNode.textContent = profile.name || "";
    if (!dialog.open) {
      dialog.classList.remove("is-closing");
      dialog.showModal();
    }
  }

  function signInThenOpen(reset) {
    var account = accountApi();
    if (!account) {
      pendingOpen = true;
      return;
    }
    account.openSignIn("Paket əlavə etmək üçün Google hesabınızla qeydiyyatdan keçin və ya hesabınıza daxil olun.", function (profile) {
      openForProfile(profile, reset);
    });
  }

  function startAddFlow() {
    var account = accountApi();
    if (!account) {
      pendingOpen = true;
      return;
    }
    var profile = account.getProfile();
    var auth = account.getAuthContext();
    if (!profile || !auth) {
      signInThenOpen(true);
      return;
    }
    openForProfile(profile, true);
  }

  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(function () { toast.classList.remove("show"); }, 3500);
  }

  function switchToSignIn() {
    var account = accountApi();
    if (!account) {
      setStatus("Hesab xidməti hələ yüklənməyib. Bir az sonra yenidən cəhd edin.", "error");
      return;
    }
    closeDialog(true, function () { signInThenOpen(false); });
  }

  async function submitPackage() {
    var account = accountApi();
    var profile = account && account.getProfile();
    var auth = account && account.getAuthContext();
    if (!profile || !auth) {
      switchToSignIn();
      return;
    }
    if (draft.type === "xemse" && draft.sections.some(function (section) {
      return section.groups.some(function (group) { return group.questions.length !== 5; });
    })) {
      setStatus("Xəmsə formatında hər mövzuda dəqiq 5 sual olmalıdır.", "error");
      return;
    }

    submitButton.disabled = true;
    setStatus("Paket yoxlanılır və yayımlanır...");
    try {
      var result = await fetch(`${API_BASE}/api/community/packages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ accountId: auth.uid, package: packagePayload(profile) })
      });
      var data = await result.json().catch(function () { return {}; });
      if (result.status === 401) {
        switchToSignIn();
        return;
      }
      if (!result.ok) throw new Error(data.error || `Paket yayımlanmadı (${result.status}).`);
      closeDialog(true);
      showToast("Paket uğurla yayıma göndərildi. Saytda görünməsi bir az vaxt ala bilər.");
    } catch (error) {
      setStatus(error.message || "Paket yayımlanmadı. Yenidən cəhd edin.", "error");
    } finally {
      submitButton.disabled = false;
    }
  }

  titleInput.addEventListener("input", function () {
    if (!slugManuallyEdited) slugInput.value = slugify(titleInput.value);
  });
  slugInput.addEventListener("input", function () { slugManuallyEdited = true; });
  typeInput.addEventListener("change", function () {
    var nextType = typeInput.value;
    if (nextType === "nhn" && draft.type !== "nhn") {
      draft.sections.forEach(function (section) {
        section.groups = [{
          name: "Sual bloku",
          author: "",
          questions: section.groups.flatMap(function (group) { return group.questions; })
        }];
      });
    } else if (draft.type === "nhn" && nextType !== "nhn") {
      draft.sections.forEach(function (section) {
        section.groups = [{
          name: nextType === "breyn" ? "1-ci döyüş" : "",
          author: "",
          questions: section.groups.flatMap(function (group) { return group.questions; })
        }];
      });
    }
    draft.type = nextType;
    renderSections();
  });
  addSectionButton.addEventListener("click", function () {
    draft.sections.push(newSection(draft.sections.length, draft.type));
    renderSections();
  });
  dialog.querySelector(".community-package-close").addEventListener("click", function () {
    closeDialog(false);
  });
  dialog.addEventListener("cancel", function (event) { event.preventDefault(); });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (form.reportValidity()) submitPackage();
  });
  addButton.addEventListener("click", startAddFlow);
  window.addEventListener("piksel:account-ready", function () {
    if (!pendingOpen) return;
    pendingOpen = false;
    startAddFlow();
  });

  var accountScript = document.getElementById("piksel-account-script");
  if (!accountScript) {
    accountScript = document.createElement("script");
    accountScript.id = "piksel-account-script";
    accountScript.src = "/account.js?v=20261214-community-packages";
    document.head.appendChild(accountScript);
  }
})();
