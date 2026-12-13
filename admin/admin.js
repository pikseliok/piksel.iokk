(() => {
  const config = window.CMS_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const loginPanel = $("loginPanel"), cmsPanel = $("cmsPanel"), signOutButton = $("signOut"), loginStatus = $("loginStatus"), cmsStatus = $("cmsStatus"), packageList = $("packageList");
  const packagesPanel = $("packagesPanel"), notificationsPanel = $("notificationsPanel"), announcementsPanel = $("announcementsPanel");
  const packagesTab = $("packagesTab"), notificationsTab = $("notificationsTab"), announcementsTab = $("announcementsTab");
  const notificationList = $("notificationList"), notificationForm = $("notificationForm"), notificationStatus = $("notificationsStatus"), notificationEditorTitle = $("notificationEditorTitle"), deleteNotificationButton = $("deleteNotification");
  const announcementList = $("announcementList"), announcementForm = $("announcementForm"), announcementStatus = $("announcementsStatus"), announcementEditorTitle = $("announcementEditorTitle"), deleteAnnouncementButton = $("deleteAnnouncement");
  const announcementTeamField = $("announcementTeamField"), announcementLegacyFields = $("announcementLegacyFields"), announcementEventFields = $("announcementEventFields");
  const packageTypeHint = $("packageTypeHint"), sectionsElement = $("sections"), form = $("packageForm"), editorTitle = $("editorTitle"), deleteButton = $("deletePackage"), googleButton = $("googleButton");
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let token = "", packages = [], notifications = [], announcements = [];
  let editingId = "", editingNotificationId = "", editingAnnouncementId = "", editingAnnouncementSource = "";
  let draft = createDraft();

  function showPanel(el) { el.hidden = false; void el.offsetWidth; el.classList.add("is-open"); }
  async function hidePanel(el) { el.classList.remove("is-open"); await wait(500); el.hidden = true; }
  function createDraft() {
    return { id: "", title: "", type: "nhn", date: new Date().toISOString().slice(0, 10), icon: "", authorName: "", authorInstagram: "",
      sections: [{ name: "1-ci tur", groups: [{ name: "Sual bloku", author: "", questions: [emptyQuestion()] }] }] };
  }
  function emptyQuestion() {
    return { kind: "sade", question: "", answer: "", criteria: "", comment: "", source: "", handout: "", reqImg: "", extraImage: "", author: "" };
  }
  function setStatus(element, message, kind = "") {
    element.textContent = String(message).replace(/GitHub/gi, "Platforma");
    element.dataset.kind = kind;
  }
  function apiUrl(path) {
    const base = String(config.apiBaseUrl || "").replace(/\/+$/, "");
    if (!base) throw new Error("admin/config.js faylında Worker URL-i qeyd edilməyib.");
    return `${base}${path}`;
  }
  async function api(path, options = {}) {
    const result = await fetch(apiUrl(path), { ...options, headers: { Authorization: `Bearer ${token}`, ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) } });
    const data = await result.json().catch(() => ({}));
    if (!result.ok) throw new Error(data.error || `Sorğu uğursuz oldu (${result.status}).`);
    return data;
  }
  const post = (path, body) => api(path, { method: "POST", body: JSON.stringify(body) });
  const remove = (path, id) => api(`${path}/${encodeURIComponent(id)}`, { method: "DELETE" });
  function el(tag, className = "", text = "") {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function field(label, value, onInput, multiline = false, required = false, wide = false) {
    const wrapper = el(multiline ? "div" : "label", `field${wide ? " field-wide" : ""}`);
    const control = document.createElement(multiline ? "textarea" : "input");
    if (!multiline) control.type = "text";
    control.value = value || "";
    control.required = required;
    control.setAttribute("aria-label", label);
    control.addEventListener("input", () => onInput(control.value));
    wrapper.append(el("span", "", label), control);
    return wrapper;
  }
  function kindField(question) {
    const wrapper = el("label", "field"), select = el("select");
    [["sade", "Sadə"], ["blits", "Blits"], ["duplet", "Duplet"]].forEach(([v, t]) => select.add(new Option(t, v)));
    select.value = question.kind || "sade";
    select.addEventListener("change", () => { question.kind = select.value; });
    wrapper.append(el("span", "", "Sualın növü"), select);
    return wrapper;
  }
  function actionButton(text, handler, danger = false) {
    const button = el("button", `button button-small${danger ? " button-danger" : ""}`, text);
    button.type = "button";
    button.addEventListener("click", handler);
    return button;
  }
  function heading(text, deleteText, onDelete) {
    const head = el("div", "card-heading");
    head.append(el("strong", "", text));
    if (onDelete) head.append(actionButton(deleteText, () => { onDelete(); renderSections(); }, true));
    return head;
  }
  const isTopic = () => draft.type === "xemse" || draft.type === "ferdi";

  function questionCard(section, group, question, number, canDelete) {
    const card = el("div", "question-card"), grid = el("div", "question-grid");
    const onDelete = canDelete && (() => {
      group.questions.splice(group.questions.indexOf(question), 1);
      if (!group.questions.length) section.groups.splice(section.groups.indexOf(group), 1);
    });
    const add = (label, key, multi = false, required = false) =>
      grid.append(field(label, question[key], (v) => { question[key] = key.endsWith("Img") || key === "extraImage" ? v.trim() : v; }, multi, required, multi));
    if (draft.type === "nhn") { grid.append(kindField(question)); add("Sual müəllifi (istəyə görə)", "author"); }
    add("Sual", "question", true, true);
    add("Cavab", "answer", true, true);
    add("Sayılma meyarı", "criteria", true);
    add("Şərh", "comment", true);
    if (draft.type === "breyn" || draft.type === "ferdi") { add("Sual müəllifi (istəyə görə)", "author"); grid.lastChild.classList.add("field-wide"); }
    add("Paylama materialı", "handout", true);
    add("Rekvizit şəkli (HTTPS və ya / yol)", "reqImg");
    add("Cavab üçün əlavə şəkil", "extraImage");
    card.append(heading(`Sual ${number}`, "Sil", onDelete), grid);
    return card;
  }
  function addButton(text, handler) {
    const row = el("div", "inline-actions");
    row.append(actionButton(text, () => { handler(); renderSections(); }));
    return row;
  }

  function renderSections() {
    sectionsElement.replaceChildren();
    const nhn = draft.type === "nhn", breyn = draft.type === "breyn";
    packageTypeHint.textContent = draft.type === "xemse" ? "Xəmsə paketində hər mövzuda dəqiq 5 sual və müəllif tələb olunur."
      : draft.type === "ferdi" ? "Fərdi Oyun paketində mövzuları ayrıca əlavə edin."
      : breyn ? "Hər tura döyüşlər, hər döyüşə suallar əlavə edin." : "Hər turun suallarını ardıcıl əlavə edin.";
    draft.sections.forEach((section, si) => {
      const card = el("div", "section-card");
      card.append(heading(`Tur ${si + 1}`, "Turu sil", draft.sections.length > 1 && (() => draft.sections.splice(si, 1))),
        field("Turun adı", section.name, (v) => { section.name = v; }, false, true));
      if (nhn) {
        const list = section.groups.flatMap((group) => group.questions.map((q) => [group, q]));
        list.forEach(([group, q], i) => card.append(questionCard(section, group, q, i + 1, list.length > 1)));
        card.append(addButton("+ Sual", () => section.groups.at(-1).questions.push(emptyQuestion())));
      } else {
        section.groups.forEach((group, gi) => {
          const box = el("div", "group-card"), fields = el("div", "form-grid");
          const label = breyn ? "Döyüş" : "Mövzu";
          if (breyn && (!group.name || group.name === "Sual bloku")) group.name = `${ROMAN[gi] || gi + 1} Döyüş`;
          box.append(heading(`${label} ${gi + 1}`, breyn ? "Döyüşü sil" : "Mövzunu sil", section.groups.length > 1 && (() => section.groups.splice(gi, 1))));
          fields.append(field(breyn ? "Döyüşün adı" : "Mövzunun adı", group.name, (v) => { group.name = v; }, false, true, breyn));
          if (!breyn) fields.append(field(draft.type === "xemse" ? "Müəllif (vacibdir)" : "Müəllif (istəyə görə)", group.author, (v) => { group.author = v; }, false, draft.type === "xemse"));
          box.append(fields);
          group.questions.forEach((q, i) => box.append(questionCard(section, group, q, i + 1, group.questions.length > 1)));
          box.append(addButton("+ Sual", () => group.questions.push(emptyQuestion())));
          card.append(box);
        });
        card.append(addButton(breyn ? "+ Döyüş" : "+ Mövzu", () => section.groups.push({ name: "", author: "", questions: [emptyQuestion()] })));
      }
      sectionsElement.append(card);
    });
  }

  function payload() {
    const data = structuredClone(draft);
    data.sections.forEach((section) => {
      if (data.type === "nhn") section.groups = [{ name: "Sual bloku", author: "", questions: section.groups.flatMap((g) => g.questions) }];
      section.groups.forEach((group) => {
        if (data.type === "breyn") group.author = "";
        group.questions.forEach((q) => { if (data.type !== "nhn") delete q.kind; });
      });
    });
    return data;
  }
  function syncDraftFromForm() {
    const values = new FormData(form);
    const get = (name) => String(values.get(name) || "").trim();
    draft = { ...draft, title: get("title"), id: get("id").toLowerCase(), type: get("type") || "nhn", date: get("date"), icon: get("icon"), authorName: get("authorName"), authorInstagram: get("authorInstagram") };
  }
  function fillForm(pkg) {
    draft = structuredClone(pkg);
    editingId = pkg.id;
    ["title", "id", "type", "date", "icon", "authorName", "authorInstagram"].forEach((k) => { form.elements[k].value = pkg[k] || ""; });
    form.elements.id.readOnly = true;
    form.elements.authorName.required = false;
    editorTitle.textContent = "Paketi redaktə et";
    deleteButton.hidden = false;
    renderSections(); renderPackageList(); setStatus(cmsStatus, "");
  }
  function resetForm() {
    editingId = "";
    draft = createDraft();
    form.reset();
    form.elements.id.readOnly = false;
    form.elements.type.value = "nhn";
    form.elements.date.value = draft.date;
    form.elements.authorName.value = "";
    form.elements.authorName.required = true;
    form.elements.authorInstagram.value = "";
    editorTitle.textContent = "Yeni paket";
    deleteButton.hidden = true;
    renderSections(); renderPackageList(); setStatus(cmsStatus, "");
  }
  function empty(list, text) { list.append(el("p", "muted", text)); }
  function listItem(titleText, metaText, current, onClick, className = "package-item") {
    const button = el("button", className);
    button.type = "button";
    button.setAttribute("aria-current", String(current));
    button.append(el("strong", "", titleText), el("small", "", metaText));
    button.addEventListener("click", onClick);
    return button;
  }
  function renderPackageList() {
    packageList.replaceChildren();
    if (!packages.length) return empty(packageList, "Hələ yayımlanmış paket yoxdur.");
    packages.forEach((p) => packageList.append(listItem(p.title, `${p.type.toUpperCase()} · ${p.date}`, p.id === editingId, () => fillForm(p))));
  }
  async function loadPackages() {
    setStatus(cmsStatus, "Paketlər yüklənir…");
    packages = (await api("/api/packages")).packages;
    renderPackageList(); setStatus(cmsStatus, "");
  }
  async function signIn(credential) {
    token = credential;
    try {
      await loadPackages(); await loadNotifications(); await hidePanel(loginPanel);
      resetForm(); showPanel(cmsPanel);
      signOutButton.hidden = false;
      loadAnnouncements().catch((e) => setStatus(announcementStatus, e.message, "error"));
    } catch (error) { token = ""; setStatus(loginStatus, error.message, "error"); }
  }

  form.addEventListener("input", syncDraftFromForm);
  form.elements.type.addEventListener("change", () => {
    const before = isTopic();
    syncDraftFromForm();
    if (before !== isTopic()) draft.sections.forEach((s) => s.groups.forEach((g) => {
      if (g.name === "Sual bloku" || !g.name || /Döyüş$/.test(g.name)) g.name = isTopic() ? "" : "Sual bloku";
    }));
    renderSections();
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    syncDraftFromForm();
    if (!form.reportValidity()) return;
    const saveButton = form.querySelector('[type="submit"]');
    saveButton.disabled = true;
    setStatus(cmsStatus, "Yayımlanır…");
    try {
      await post("/api/packages", payload());
      await loadPackages(); resetForm();
      setStatus(cmsStatus, "Yayımlandı.", "success");
    } catch (error) { setStatus(cmsStatus, error.message, "error"); }
    finally { saveButton.disabled = false; }
  });
  $("newPackage").addEventListener("click", resetForm);
  $("resetForm").addEventListener("click", resetForm);
  $("addSection").textContent = "+ Tur";
  $("addSection").addEventListener("click", () => {
    draft.sections.push({ name: "", groups: [{ name: "", author: "", questions: [emptyQuestion()] }] });
    renderSections();
  });
  deleteButton.addEventListener("click", async () => {
    if (!editingId || !confirm("Bu paketi Platformadan silmək istəyirsiniz?")) return;
    deleteButton.disabled = true;
    setStatus(cmsStatus, "Paket silinir…");
    try {
      await remove("/api/packages", editingId);
      await loadPackages(); resetForm();
      setStatus(cmsStatus, "Silindi.", "success");
    } catch (error) { setStatus(cmsStatus, error.message, "error"); }
    finally { deleteButton.disabled = false; }
  });
  signOutButton.addEventListener("click", async () => {
    token = ""; packages = []; announcements = [];
    signOutButton.hidden = true;
    window.google?.accounts?.id?.disableAutoSelect();
    await hidePanel(cmsPanel);
    renderPackageList(); renderAnnouncements();
    setStatus(loginStatus, "Hesabdan çıxış edildi.");
    showPanel(loginPanel);
  });
  function setAdminTab(name) {
    [["packages", packagesPanel, packagesTab], ["notifications", notificationsPanel, notificationsTab], ["announcements", announcementsPanel, announcementsTab]].forEach(([key, panel, tab]) => {
      panel.hidden = key !== name;
      tab.classList.toggle("is-active", key === name);
      tab.setAttribute("aria-selected", String(key === name));
    });
  }

  function renderNotifications() {
    notificationList.replaceChildren();
    if (!notifications.length) return empty(notificationList, "Hələ bildiriş yaradılmayıb.");
    notifications.forEach((item) => {
      const row = el("div", "notification-admin-item");
      const select = listItem(item.title, `${item.type.toUpperCase()} · ${item.active ? "Aktiv" : "Deaktiv"}`, item.id === editingNotificationId, () => fillNotification(item), "notification-admin-select");
      const toggle = el("button", `button button-small ${item.active ? "button-danger" : "button-secondary"}`, item.active ? "Deaktiv et" : "Dərc et");
      toggle.type = "button";
      toggle.addEventListener("click", async () => {
        toggle.disabled = true;
        setStatus(notificationStatus, item.active ? "Bildiriş deaktiv edilir…" : "Bildiriş dərc olunur…");
        try {
          await post("/api/notifications", { ...item, active: !item.active });
          await loadNotifications();
          setStatus(notificationStatus, item.active ? "Bildiriş deaktiv edildi." : "Bildiriş dərc edildi.", "success");
        } catch (error) { setStatus(notificationStatus, error.message, "error"); }
        finally { toggle.disabled = false; }
      });
      row.append(select, toggle);
      notificationList.append(row);
    });
  }
  function fillNotification(item) {
    editingNotificationId = item.id;
    ["title", "body", "image", "type"].forEach((k) => { notificationForm.elements[k].value = item[k] || ""; });
    notificationForm.elements.active.checked = item.active;
    notificationEditorTitle.textContent = "Bildirişi redaktə et";
    deleteNotificationButton.hidden = false;
    renderNotifications(); setStatus(notificationStatus, "");
  }
  function resetNotificationForm() {
    editingNotificationId = "";
    notificationForm.reset();
    notificationForm.elements.active.checked = true;
    notificationEditorTitle.textContent = "Yeni bildiriş";
    deleteNotificationButton.hidden = true;
    renderNotifications(); setStatus(notificationStatus, "");
  }
  async function loadNotifications() {
    setStatus(notificationStatus, "Bildirişlər yüklənir…");
    const data = await api("/api/notifications");
    notifications = Array.isArray(data.notifications) ? data.notifications : [];
    renderNotifications(); setStatus(notificationStatus, "");
  }
  packagesTab.addEventListener("click", () => setAdminTab("packages"));
  notificationsTab.addEventListener("click", () => setAdminTab("notifications"));
  announcementsTab.addEventListener("click", () => { setAdminTab("announcements"); loadAnnouncements().catch((e) => setStatus(announcementStatus, e.message, "error")); });
  $("newNotification").addEventListener("click", () => { resetNotificationForm(); setAdminTab("notifications"); notificationForm.elements.title.focus(); });
  $("resetNotification").addEventListener("click", resetNotificationForm);
  notificationForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!notificationForm.reportValidity()) return;
    const submit = notificationForm.querySelector('[type="submit"]'), f = notificationForm.elements;
    const item = { id: editingNotificationId || `notification-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, title: f.title.value.trim(), body: f.body.value.trim(), image: f.image.value.trim(), type: f.type.value, active: f.active.checked };
    submit.disabled = true;
    setStatus(notificationStatus, "Bildiriş saxlanılır…");
    try {
      await post("/api/notifications", item);
      await loadNotifications(); resetNotificationForm();
      setStatus(notificationStatus, item.active ? "Bildiriş dərc edildi." : "Draft private saxlanıldı.", "success");
    } catch (error) { setStatus(notificationStatus, error.message, "error"); }
    finally { submit.disabled = false; }
  });
  deleteNotificationButton.addEventListener("click", async () => {
    if (!editingNotificationId || !confirm("Bu bildirişi silmək istəyirsiniz?")) return;
    deleteNotificationButton.disabled = true;
    setStatus(notificationStatus, "Bildiriş silinir…");
    try {
      await remove("/api/notifications", editingNotificationId);
      await loadNotifications(); resetNotificationForm();
      setStatus(notificationStatus, "Bildiriş silindi.", "success");
    } catch (error) { setStatus(notificationStatus, error.message, "error"); }
    finally { deleteNotificationButton.disabled = false; }
  });

  function renderAnnouncements() {
    announcementList.replaceChildren();
    if (!announcements.length) return empty(announcementList, "Hələ elan yaradılmayıb.");
    const kinds = { oyun: "Oyun", yarish: "Yarış", turnir: "Turnir" };
    announcements.forEach((item) => {
      const ev = item.type === "event";
      announcementList.append(listItem(ev ? item.title || "Adsız tədbir" : item.name || "Adsız elan",
        ev ? `${kinds[item.eventType] || "Yarış"} · ${item.game || ""} · ${item.date || ""}${item.active ? "" : " · Qaralama"}`
          : `${item.type === "oyuncu" ? "Oyunçu axtarır" : "Komanda axtarır"} · ${item.game || ""}`,
        item.id === editingAnnouncementId, () => fillAnnouncement(item)));
    });
  }
  async function loadAnnouncements() {
    setStatus(announcementStatus, "Elanlar yüklənir…");
    const results = await Promise.allSettled([api("/api/announcements"), api("/api/announcement-events")]);
    announcements = results.flatMap((r) => r.status === "fulfilled" && Array.isArray(r.value.announcements) ? r.value.announcements : []);
    renderAnnouncements();
    const failed = ["Google Sheets elanları", "oyun/yarış elanları"].filter((_, i) => results[i].status === "rejected");
    if (failed.length === 2) throw new Error("Google Sheets elanları və tədbir elanları yüklənmədi.");
    setStatus(announcementStatus, failed.length ? `${failed[0]} yüklənmədi. Yenidən cəhd edin.` : "", failed.length ? "error" : "");
  }
  const EVENT_KEYS = { eventType: "eventType", title: "title", game: "eventGame", image: "image", about: "about", date: "date", venue: "venue", fee: "fee", author: "author", phone: "eventPhone", insta: "eventInsta" };
  const SHEET_KEYS = ["type", "name", "team", "game", "phone", "insta"];
  function fillAnnouncement(item) {
    const f = announcementForm.elements;
    announcementForm.reset();
    editingAnnouncementId = String(item.id || "");
    const ev = item.type === "event";
    editingAnnouncementSource = ev ? "events" : "sheets";
    if (ev) {
      f.type.value = "event";
      Object.entries(EVENT_KEYS).forEach(([k, name]) => { f[name].value = item[k] || ""; });
      f.active.checked = item.active === true;
    } else SHEET_KEYS.forEach((k) => { f[k].value = item[k] || ""; });
    syncAnnouncementType();
    announcementEditorTitle.textContent = "Elanı redaktə et";
    deleteAnnouncementButton.hidden = false;
    renderAnnouncements(); setStatus(announcementStatus, "");
  }
  function resetAnnouncementForm() {
    editingAnnouncementId = ""; editingAnnouncementSource = "";
    announcementForm.reset();
    announcementForm.elements.type.value = "komanda";
    syncAnnouncementType();
    announcementEditorTitle.textContent = "Yeni elan";
    deleteAnnouncementButton.hidden = true;
    renderAnnouncements(); setStatus(announcementStatus, "");
  }
  function syncAnnouncementType() {
    const f = announcementForm.elements, type = f.type.value, ev = type === "event";
    announcementLegacyFields.hidden = ev;
    announcementEventFields.hidden = !ev;
    announcementTeamField.hidden = type !== "oyuncu";
    f.name.required = f.game.required = f.phone.required = !ev;
    f.team.required = type === "oyuncu";
    ["eventType", "title", "eventGame", "about", "date", "venue", "author", "eventPhone"].forEach((k) => { f[k].required = ev; });
  }
  announcementForm.elements.type.addEventListener("change", syncAnnouncementType);
  syncAnnouncementType();
  $("newAnnouncement").addEventListener("click", () => { resetAnnouncementForm(); announcementForm.elements.name.focus(); });
  $("resetAnnouncement").addEventListener("click", resetAnnouncementForm);
  announcementForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!announcementForm.reportValidity()) return;
    const submit = announcementForm.querySelector('[type="submit"]'), f = announcementForm.elements;
    const ev = f.type.value === "event";
    const item = { id: editingAnnouncementId };
    if (ev) {
      Object.entries(EVENT_KEYS).forEach(([k, name]) => { item[k] = f[name].value.trim(); });
      item.active = f.active.checked;
    } else SHEET_KEYS.forEach((k) => { item[k] = f[k].value.trim(); });
    submit.disabled = true;
    setStatus(announcementStatus, ev ? "Yarış elanı yadda saxlanılır…" : "Elan Google Sheets-ə göndərilir…");
    try {
      const result = await post(ev ? "/api/announcement-events" : "/api/announcements", item);
      await loadAnnouncements(); resetAnnouncementForm();
      setStatus(announcementStatus, `Elan yadda saxlanıldı${result.announcement?.id ? ` (${result.announcement.id})` : ""}.`, "success");
    } catch (error) { setStatus(announcementStatus, error.message, "error"); }
    finally { submit.disabled = false; }
  });
  deleteAnnouncementButton.addEventListener("click", async () => {
    const events = editingAnnouncementSource === "events";
    if (!editingAnnouncementId || !confirm(`Bu elanı ${events ? "saytdan" : "Google Sheets-dən"} silmək istəyirsiniz?`)) return;
    deleteAnnouncementButton.disabled = true;
    setStatus(announcementStatus, "Elan silinir…");
    try {
      await remove(events ? "/api/announcement-events" : "/api/announcements", editingAnnouncementId);
      await loadAnnouncements(); resetAnnouncementForm();
      setStatus(announcementStatus, "Elan silindi.", "success");
    } catch (error) { setStatus(announcementStatus, error.message, "error"); }
    finally { deleteAnnouncementButton.disabled = false; }
  });

  showPanel(loginPanel);
  renderSections();
  if (!config.googleClientId || !config.apiBaseUrl) {
    const warning = $("configWarning");
    warning.hidden = false;
    warning.textContent = "Giriş üçün admin/config.js faylında Google Client ID və Cloudflare Worker URL-i doldurulmalıdır.";
  } else {
    const waitForGoogle = setInterval(() => {
      if (!window.google?.accounts?.id) return;
      clearInterval(waitForGoogle);
      window.google.accounts.id.initialize({ client_id: config.googleClientId, callback: (r) => { if (r.credential) signIn(r.credential); else setStatus(loginStatus, "Google giriş tokeni alınmadı.", "error"); } });
      window.google.accounts.id.renderButton(googleButton, { theme: "outline", size: "large", text: "signin_with", shape: "rectangular", width: 300 });
    }, 100);
    setTimeout(() => { if (!window.google?.accounts?.id) setStatus(loginStatus, "Google giriş xidməti yüklənmədi. Səhifəni yeniləyin.", "error"); }, 10000);
  }
})();

(() => {
  // Sağ klik və Ctrl+U (həmçinin F12, Ctrl+Shift+I/J/C) bloku
  document.addEventListener("contextmenu", e => e.preventDefault());
  document.addEventListener("keydown", e => {
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (k === "f12" || (mod && k === "u") || (mod && e.shiftKey && "ijc".includes(k))) e.preventDefault();
  }, true);

  const OK = ["B","STRONG","I","EM","U","S","STRIKE","BR","FONT","A","SUB","SUP","DIV","P"];
  function clean(html) {
    const doc = new DOMParser().parseFromString(html.replace(/\n/g, "<br>"), "text/html");
    doc.querySelectorAll("script,style,iframe,object").forEach(n => n.remove());
    [...doc.body.querySelectorAll("*")].reverse().forEach(n => {
      if (!OK.includes(n.tagName)) return n.replaceWith(...n.childNodes);
      [...n.attributes].forEach(a => {
        const keep = (n.tagName === "FONT" && a.name === "color") ||
          (n.tagName === "A" && a.name === "href" && /^https?:/i.test(a.value));
        if (!keep) n.removeAttribute(a.name);
      });
    });
    return doc.body.innerHTML;
  }
  const output = html => clean(html)
    .replace(/<(div|p)>/gi, "<br>").replace(/<\/(div|p)>/gi, "")
    .replace(/^(<br>)+|(<br>)+$/g, "");

  const TOOLS = [["bold","<b>B</b>","Qalın"],["italic","<i>I</i>","Kursiv"],["underline","<u>U</u>","Altdan xətt"],
    ["strikeThrough","<s>S</s>","Üstdən xətt"],["superscript","x²","Üst indeks"],["subscript","x₂","Alt indeks"],
    ["createLink","🔗","Link"],["removeFormat","Tx","Formatı təmizlə"]];
  const bar = document.createElement("div");
  bar.className = "rte-bar";
  bar.hidden = true;
  document.body.append(bar);
  let area = null, range = null;
  const hide = () => { bar.hidden = true; };
  const place = () => {
    const s = getSelection();
    if (!s.rangeCount || s.isCollapsed) return hide();
    const r = s.getRangeAt(0), node = r.commonAncestorContainer;
    const host = (node.nodeType === 1 ? node : node.parentElement)?.closest(".rte-area");
    if (!host) return hide();
    area = host; range = r.cloneRange();
    bar.hidden = false;
    const box = r.getBoundingClientRect(), w = bar.offsetWidth, h = bar.offsetHeight;
    const below = box.bottom + 10;
    bar.style.left = Math.max(8, Math.min(box.left + box.width / 2 - w / 2, innerWidth - w - 8)) + "px";
    bar.style.top = Math.max(8, below + h > innerHeight ? box.top - h - 10 : below) + "px";
  };
  document.addEventListener("selectionchange", place);
  addEventListener("scroll", place, true);
  addEventListener("resize", place);
  const run = (cmd, value) => {
    if (!area?.isConnected) return hide();
    area.focus();
    const s = getSelection(); s.removeAllRanges(); s.addRange(range);
    document.execCommand("styleWithCSS", false, false);
    document.execCommand(cmd, false, value);
    area.dispatchEvent(new Event("input", { bubbles: true }));
    place();
  };
  const addTool = (label, title, onClick, color) => {
    const b = document.createElement("button");
    b.type = "button"; b.innerHTML = label; b.title = title; b.setAttribute("aria-label", title);
    if (color) { b.className = "swatch"; b.style.background = color; }
    b.onpointerdown = b.onmousedown = e => e.preventDefault();
    b.onclick = onClick;
    bar.append(b);
  };
  TOOLS.forEach(([cmd, label, title]) => addTool(label, title, () => {
    if (cmd !== "createLink") return run(cmd);
    const url = prompt("Link (https://...)");
    if (/^https?:\/\//i.test(url || "")) run(cmd, url);
  }));
  [["#d92d20","Qırmızı"],["#e8710a","Narıncı"],["#15803d","Yaşıl"],["#1d4ed8","Mavi"],["#7e22ce","Bənövşəyi"],["#000000","Qara"],["#ffffff","Ağ"]]
    .forEach(([c, name]) => addTool("", name, () => run("foreColor", c), c));

  const native = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");

  function enhance(source) {
    if (source.dataset.rte) return;
    source.dataset.rte = "1";
    const box = document.createElement("div"), area = document.createElement("div");
    box.className = "rte"; area.className = "rte-area";
    area.contentEditable = "true";
    area.setAttribute("role", "textbox");
    area.setAttribute("aria-multiline", "true");
    area.setAttribute("aria-label", source.getAttribute("aria-label") || "Mətn");
    const sync = () => {
      native.set.call(source, output(area.innerHTML));
      source.dispatchEvent(new Event("input", { bubbles: true }));
    };

    const load = () => { area.innerHTML = clean(native.get.call(source)); };
    Object.defineProperty(source, "value", {
      configurable: true,
      get: () => native.get.call(source),
      set: v => { native.set.call(source, v); load(); }
    });
    area.addEventListener("input", sync);
    area.addEventListener("paste", e => {
      e.preventDefault();
      document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
    });
    source.addEventListener("focus", () => area.focus());
    source.addEventListener("invalid", () => setTimeout(() => area.focus()));
    source.form?.addEventListener("reset", () => setTimeout(load));
    source.classList.add("rte-source");
    source.tabIndex = -1;
    box.append(area);
    (source.closest("label") || source).after(box);
    load();
  }

  const root = document.getElementById("sections");
  if (!root) return;
  const scan = () => (hide(), root.querySelectorAll("textarea").forEach(enhance));
  new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  scan();
})();
