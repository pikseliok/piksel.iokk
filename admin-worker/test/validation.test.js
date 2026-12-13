import test from "node:test";
import assert from "node:assert/strict";
import worker, { renderPackage, toCatalog, toSearchEntry, updateSearchData, validatePackage } from "../src/index.js";

function packageData(overrides = {}) {
  return {
    id: "numune-paketi",
    title: "Nümunə paket",
    type: "nhn",
    date: "2026-03-10",
    icon: "",
    sections: [{
      name: "1-ci tur",
      groups: [{
        name: "Sual bloku",
        author: "A. Müəllif",
        questions: [{
          question: "Sual",
          answer: "Cavab",
          comment: "",
          source: "",
          criteria: "",
          handout: "",
          reqImg: "",
          extraImage: "",
          author: "",
        }],
      }],
    }],
    ...overrides,
  };
}

function memoryNotifications(initial = [], keyName = "site-notifications") {
  let value = JSON.stringify(initial);
  return {
    async get(key) {
      assert.equal(key, keyName);
      return value;
    },
    async put(key, next) {
      assert.equal(key, keyName);
      value = next;
    },
    read() {
      return JSON.parse(value);
    },
  };
}

test("validates and normalizes a standard package", () => {
  const pkg = validatePackage(packageData());
  assert.equal(pkg.id, "numune-paketi");
  assert.equal(pkg.authorName, "");
  assert.equal(pkg.authorInstagram, "");
  assert.equal(pkg.sections[0].groups[0].questions[0].author, "A. Müəllif");
});

test("normalizes the optional package creator Instagram handle", () => {
  const pkg = validatePackage(packageData({ authorName: "Paket müəllifi", authorInstagram: "/@peaksel.iok" }));
  assert.equal(pkg.authorName, "Paket müəllifi");
  assert.equal(pkg.authorInstagram, "peaksel.iok");
  assert.throws(() => validatePackage(packageData({ authorInstagram: "https://instagram.com/peaksel" })), /Instagram/);
});

test("rejects malformed slugs and impossible dates", () => {
  assert.throws(() => validatePackage(packageData({ id: "../bad" })), /Slug/);
  assert.throws(() => validatePackage(packageData({ date: "2026-02-30" })), /YYYY-MM-DD/);
  assert.throws(() => validatePackage(packageData({ icon: "https://example.test/\" onerror=alert(1)" })), /Şəkil linki/);
});

test("requires exactly five authored questions in each Xəmsə topic", () => {
  const topic = packageData({
    type: "xemse",
    sections: [{
      name: "I raund",
      groups: [{
        name: "Mövzu",
        author: "Müəllif",
        questions: Array.from({ length: 5 }, () => ({ question: "Sual", answer: "Cavab" })),
      }],
    }],
  });
  assert.equal(validatePackage(topic).sections[0].groups[0].questions.length, 5);
  topic.sections[0].groups[0].questions.pop();
  assert.throws(() => validatePackage(topic), /dəqiq 5/);
  topic.sections[0].groups[0].questions.push({ question: "Sual", answer: "Cavab" });
  topic.sections[0].groups[0].author = "";
  assert.throws(() => validatePackage(topic), /müəllifi/);
});

test("keeps the author page search data in its expected tour-array shape", () => {
  const pkg = validatePackage(packageData());
  const search = toSearchEntry(pkg);
  assert.equal(search.tours["1"][0].author, "A. Müəllif");
  assert.equal(search.link, "/numune-paketi");
});

test("groups Xəmsə and Fərdi search entries by topic and strips rich markup", () => {
  const pkg = validatePackage(packageData({
    type: "xemse",
    sections: [{
      name: "I raund",
      groups: [
        { name: "Birinci <b>mövzu</b>", author: "A", questions: Array.from({ length: 5 }, () => ({ question: "<b>Sual</b>", answer: "Cavab" })) },
        { name: "İkinci mövzu", author: "B", questions: Array.from({ length: 5 }, () => ({ question: "<script>alert(1)</script>Təhlükəsiz", answer: "Cavab" })) },
      ],
    }],
  }));
  const search = toSearchEntry(pkg);
  assert.deepEqual(Object.keys(search.tours), ["1", "2"]);
  assert.equal(search.topics["1"], "Birinci mövzu");
  assert.equal(search.tours["1"][0].question, "Sual");
  assert.equal(search.tours["2"][0].question, "Təhlükəsiz");
});

test("HTML-escapes titles sent to the package-card innerHTML renderer", () => {
  const catalog = toCatalog([validatePackage(packageData({ title: "A <script>test</script> & B" }))]);
  assert.match(catalog, /A \\u003cscript\\u003etest\\u003c\/script\\u003e \\u0026 B/);
  assert.doesNotMatch(catalog, /<script>test<\/script>/);
  assert.match(catalog, /Yeni-Proje-2\.png/);
});

test("upserts and removes only the matching generated search-data block", () => {
  const source = "window.SUAL_DATA = window.SUAL_DATA || [];\n";
  const once = updateSearchData(source, "numune-paketi", validatePackage(packageData()));
  const twice = updateSearchData(once, "numune-paketi", validatePackage(packageData({ title: "Yenilənmiş" })));
  assert.equal((twice.match(/CMS_PACKAGE:numune-paketi:START/g) || []).length, 1);
  assert.match(twice, /Yenilənmiş/);
  assert.equal(updateSearchData(twice, "numune-paketi", null).includes("CMS_PACKAGE:numune-paketi"), false);
});

test("renders each package template marker once and escapes HTML content", () => {
  const template = "<title>{{TITLE}}</title>{{INFO_CARD}}{{TOUR_BUTTONS}}<script>const id={{PKG_ID}},tours={{TOURS_DATA}},added={{ADDER}}</script>";
  const html = renderPackage(template, validatePackage(packageData({ title: "</script><script>alert(1)</script>" })));
  assert.match(html, /&lt;\/script&gt;&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
  assert.throws(() => renderPackage("missing marker", validatePackage(packageData())), /TITLE/);
});

test("renders the package creator as a non-underlined strip, not in package details", () => {
  const template = "<title>{{TITLE}}</title>{{INFO_CARD}}{{TOUR_BUTTONS}}<script>const id={{PKG_ID}},tours={{TOURS_DATA}},added={{ADDER}}</script>";
  const html = renderPackage(template, validatePackage(packageData({
    authorName: "Paket müəllifi",
    authorInstagram: "peaksel.iok",
  })));
  const infoCard = html.slice(0, html.indexOf("<script>"));
  const adder = JSON.parse(html.match(/,added=(.*)<\/script>/)[1]);
  assert.doesNotMatch(infoCard, /Paket müəllifi|Paketi əlavə edən/);
  assert.match(adder, /class="added-strip frame"/);
  assert.match(adder, /<span class="rise">Paketi əlavə etdi:/);
  assert.match(adder, /Paketi əlavə etdi:/);
  assert.match(adder, /font-size:var\(--pq\)/);
  assert.doesNotMatch(adder, /text-decoration:\s*underline/);
});

test("requires a registered account session for community package submissions", async () => {
  const result = await worker.fetch(new Request("https://worker.example/api/community/packages", {
    method: "POST",
    headers: {
      Origin: "https://peaksel.az",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ accountId: "12345678901234567890", package: packageData() }),
  }), { ALLOWED_ORIGINS: "https://peaksel.az" });

  assert.equal(result.status, 401);
  assert.match((await result.json()).error, /Google hesabınızla qeydiyyatdan keçin/);
});

test("reports missing account service binding before community package submission", async () => {
  const result = await worker.fetch(new Request("https://worker.example/api/community/packages", {
    method: "POST",
    headers: {
      Origin: "https://peaksel.az",
      Authorization: "Bearer 12345678-1234-1234-1234-123456789012",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ accountId: "12345678901234567890", package: packageData() }),
  }), { ALLOWED_ORIGINS: "https://peaksel.az" });

  assert.equal(result.status, 503);
  assert.match((await result.json()).error, /hesab xidməti konfiqurasiya edilməyib/i);
});

test("publishes community packages using the verified account name", async () => {
  const originalFetch = globalThis.fetch;
  let treeRequest;
  let commitRequest;
  let refUpdated = false;
  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(input);
    if (url.hostname === "piksel-nhn.pikseliok.workers.dev") {
      assert.equal(url.pathname, "/account/12345678901234567890");
      assert.equal(options.headers.Authorization, "Bearer 12345678-1234-1234-1234-123456789012");
      return Response.json({ profile: { id: "12345678901234567890", name: "Google User" } });
    }
    if (url.hostname !== "api.github.com") throw new Error("Unexpected network request");
    if (url.pathname.endsWith("/git/ref/heads/main") && options.method !== "PATCH") {
      return Response.json({ object: { sha: "head-sha" } });
    }
    if (url.pathname.endsWith("/git/commits/head-sha")) {
      return Response.json({ tree: { sha: "base-tree" } });
    }
    if (url.pathname.endsWith("/git/trees/base-tree")) {
      return Response.json({
        truncated: false,
        tree: [
          { path: "admin/package-template.html", type: "blob", sha: "template" },
          { path: "suallar-data.js", type: "blob", sha: "search" },
        ],
      });
    }
    if (url.pathname.endsWith("/git/blobs/template") || url.pathname.endsWith("/git/blobs/search")) {
      const sha = url.pathname.endsWith("/template") ? "template" : "search";
      const content = sha === "template" ? "<head><!-- PACKAGE_DATA --></head>" : "window.SUAL_DATA = window.SUAL_DATA || [];\n";
      return Response.json({ encoding: "base64", content: Buffer.from(content).toString("base64") });
    }
    if (url.pathname.endsWith("/git/trees") && options.method === "POST") {
      treeRequest = JSON.parse(options.body);
      return Response.json({ sha: "new-tree" });
    }
    if (url.pathname.endsWith("/git/commits") && options.method === "POST") {
      commitRequest = JSON.parse(options.body);
      return Response.json({ sha: "new-commit" });
    }
    if (url.pathname.endsWith("/git/refs/heads/main") && options.method === "PATCH") {
      refUpdated = true;
      return Response.json({ object: { sha: "new-commit" } });
    }
    throw new Error(`Unexpected GitHub request: ${options.method || "GET"} ${url.pathname}`);
  };

  try {
    const result = await worker.fetch(new Request("https://worker.example/api/community/packages", {
      method: "POST",
      headers: {
        Origin: "https://peaksel.az",
        Authorization: "Bearer 12345678-1234-1234-1234-123456789012",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        accountId: "12345678901234567890",
        package: packageData({ id: "community-sample", authorName: "Unverified Name" }),
      }),
    }), {
      ALLOWED_ORIGINS: "https://peaksel.az",
      ACCOUNT_API: { fetch: (input, options) => globalThis.fetch(input, options) },
      GITHUB_TOKEN: "test-token",
      REPO_OWNER: "owner",
      REPO_NAME: "repo",
      REPO_BRANCH: "main",
    });

    assert.equal(result.status, 201);
    assert.equal((await result.json()).packageId, "community-sample");
    assert.equal(refUpdated, true);
    assert.equal(commitRequest.message, "Add community package community-sample");
    const pkgFile = treeRequest.tree.find((entry) => entry.path === "admin/packages/community-sample.json");
    assert.ok(pkgFile);
    assert.equal(JSON.parse(pkgFile.content).authorName, "Google User");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("community submissions cannot overwrite an existing package slug", async () => {
  const originalFetch = globalThis.fetch;
  let githubWrites = 0;
  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(input);
    if (url.hostname === "piksel-nhn.pikseliok.workers.dev") {
      return Response.json({ profile: { id: "12345678901234567890", name: "Google User" } });
    }
    if (url.hostname !== "api.github.com") throw new Error("Unexpected network request");
    if (url.pathname.endsWith("/git/ref/heads/main")) return Response.json({ object: { sha: "head-sha" } });
    if (url.pathname.endsWith("/git/commits/head-sha")) return Response.json({ tree: { sha: "base-tree" } });
    if (url.pathname.endsWith("/git/trees/base-tree")) {
      return Response.json({
        truncated: false,
        tree: [{ path: "admin/packages/numune-paketi.json", type: "blob", sha: "existing" }],
      });
    }
    githubWrites += 1;
    throw new Error(`Unexpected GitHub write: ${options.method || "GET"} ${url.pathname}`);
  };

  try {
    const result = await worker.fetch(new Request("https://worker.example/api/community/packages", {
      method: "POST",
      headers: {
        Origin: "https://peaksel.az",
        Authorization: "Bearer 12345678-1234-1234-1234-123456789012",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ accountId: "12345678901234567890", package: packageData() }),
    }), {
      ALLOWED_ORIGINS: "https://peaksel.az",
      ACCOUNT_API: { fetch: (input, options) => globalThis.fetch(input, options) },
      GITHUB_TOKEN: "test-token",
      REPO_OWNER: "owner",
      REPO_NAME: "repo",
      REPO_BRANCH: "main",
    });

    assert.equal(result.status, 409);
    assert.match((await result.json()).error, /başqa slug seçin/i);
    assert.equal(githubWrites, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("health endpoint is public and returns service status", async () => {
  const result = await worker.fetch(new Request("https://worker.example/api/health"), {});
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { ok: true, service: "peaksel-admin-publisher" });
});

test("keeps notification drafts private while publishing only active notifications", async () => {
  const notifications = memoryNotifications([
    { id: "notification-active", title: "Public", body: "Public message", image: "", type: "yenilik", active: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
    { id: "notification-draft", title: "Draft", body: "Private message", image: "", type: "umumi", active: false, createdAt: "2026-01-02T00:00:00.000Z", updatedAt: "2026-01-02T00:00:00.000Z" },
  ]);
  const env = {
    GOOGLE_CLIENT_ID: "public-client-id",
    ADMIN_EMAILS: "admin@example.test",
    ALLOWED_ORIGINS: "https://peaksel.az",
    NOTIFICATIONS: notifications,
  };
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    requests.push(url.hostname);
    if (url.hostname === "oauth2.googleapis.com") {
      return Response.json({
        aud: "public-client-id",
        iss: "https://accounts.google.com",
        exp: String(Math.floor(Date.now() / 1000) + 3600),
        email_verified: "true",
        email: "admin@example.test",
      });
    }
    throw new Error(`Unexpected request: ${url.hostname}${url.pathname}`);
  };
  try {
    const publicResponse = await worker.fetch(new Request("https://worker.example/api/public/notifications"), env);
    assert.equal(publicResponse.status, 200);
    assert.deepEqual((await publicResponse.json()).notifications.map((item) => item.id), ["notification-active"]);

    const denied = await worker.fetch(new Request("https://worker.example/api/notifications"), env);
    assert.equal(denied.status, 401);

    const headers = { Origin: "https://peaksel.az", Authorization: "Bearer test-id-token" };
    const adminRead = await worker.fetch(new Request("https://worker.example/api/notifications", { headers }), env);
    assert.equal(adminRead.status, 200);
    assert.deepEqual((await adminRead.json()).notifications.map((item) => item.id), ["notification-draft", "notification-active"]);

    const createDraft = await worker.fetch(new Request("https://worker.example/api/notifications", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ id: "notification-draft-new", title: "New draft", body: "Private message", type: "umumi", active: false }),
    }), env);
    assert.equal(createDraft.status, 201);
    assert.equal((await createDraft.json()).notification.id, "notification-draft-new");
    assert.equal(notifications.read().length, 3);

    const publicAfterSave = await worker.fetch(new Request("https://worker.example/api/public/notifications"), env);
    assert.deepEqual((await publicAfterSave.json()).notifications.map((item) => item.id), ["notification-active"]);
    assert.equal(requests.includes("api.github.com"), false);

    const removeDraft = await worker.fetch(new Request("https://worker.example/api/notifications/notification-draft-new", {
      method: "DELETE",
      headers,
    }), env);
    assert.equal(removeDraft.status, 200);
    assert.equal(notifications.read().some((item) => item.id === "notification-draft-new"), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("allows configured additional Google OAuth audiences without relaxing admin allowlisting", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    if (url.hostname === "oauth2.googleapis.com") {
      return Response.json({
        aud: "secondary-client-id",
        iss: "accounts.google.com",
        exp: String(Math.floor(Date.now() / 1000) + 3600),
        email_verified: "true",
        email: "admin@example.test",
      });
    }
    if (url.hostname === "api.github.com" && url.pathname.endsWith("/git/ref/heads/main")) return Response.json({ object: { sha: "head-sha" } });
    if (url.hostname === "api.github.com" && url.pathname.endsWith("/git/commits/head-sha")) return Response.json({ tree: { sha: "base-tree" } });
    if (url.hostname === "api.github.com" && url.pathname.endsWith("/git/trees/base-tree")) return Response.json({ truncated: false, tree: [] });
    throw new Error(`Unexpected request: ${url.hostname}${url.pathname}`);
  };
  try {
    const request = new Request("https://worker.example/api/notifications", {
      headers: { Authorization: "Bearer token" },
    });
    const env = {
      GOOGLE_CLIENT_ID: "primary-client-id",
      GOOGLE_CLIENT_IDS: "secondary-client-id",
      ADMIN_EMAILS: "admin@example.test",
      GITHUB_TOKEN: "test-token",
      REPO_OWNER: "owner",
      REPO_NAME: "repo",
      REPO_BRANCH: "main",
      NOTIFICATIONS: memoryNotifications(),
    };
    const result = await worker.fetch(request, env);
    assert.equal(result.status, 200);
    assert.deepEqual((await result.json()).notifications, []);
    const denied = await worker.fetch(request, { ...env, ADMIN_EMAILS: "other@example.test" });
    assert.equal(denied.status, 403);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("rejects unconfigured OAuth audiences with an explicit compatibility error", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({
    aud: "unexpected-client-id",
    iss: "accounts.google.com",
    exp: String(Math.floor(Date.now() / 1000) + 3600),
    email_verified: "true",
    email: "admin@example.test",
  });
  try {
    const result = await worker.fetch(new Request("https://worker.example/api/notifications", {
      headers: { Authorization: "Bearer token" },
    }), {
      GOOGLE_CLIENT_ID: "primary-client-id",
      ADMIN_EMAILS: "admin@example.test",
    });
    assert.equal(result.status, 401);
    assert.match((await result.json()).error, /Google API uyğun deyil/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("proxies admin announcement reads and writes to the existing Google Sheets endpoint", async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(input);
    if (url.hostname === "oauth2.googleapis.com") {
      return Response.json({
        aud: "public-client-id",
        iss: "https://accounts.google.com",
        exp: String(Math.floor(Date.now() / 1000) + 3600),
        email_verified: "true",
        email: "admin@example.test",
      });
    }
    if (url.hostname === "script.google.com") {
      calls.push({ method: options.method || "GET", url, body: options.body ? JSON.parse(options.body) : null });
      if (options.method === "GET") return Response.json({ contests: [], ads: [{ id: "old-ad", type: "komanda", name: "Komanda", game: "NHN" }] });
      if (calls.length === 2) return Response.json({ ok: true, id: "new-ad" });
      return Response.json({ ok: true });
    }
    throw new Error(`Unexpected request: ${url.hostname}`);
  };
  const env = {
    GOOGLE_CLIENT_ID: "public-client-id",
    ADMIN_EMAILS: "admin@example.test",
    ALLOWED_ORIGINS: "https://peaksel.az",
  };
  const headers = { Origin: "https://peaksel.az", Authorization: "Bearer test-id-token" };
  try {
    const read = await worker.fetch(new Request("https://worker.example/api/announcements", { headers }), env);
    assert.equal(read.status, 200);
    assert.equal((await read.json()).announcements[0].id, "old-ad");
    assert.equal(calls[0].url.searchParams.get("dev"), "00000000-0000-4000-8000-000000000001");

    const update = await worker.fetch(new Request("https://worker.example/api/announcements", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ id: "old-ad", type: "komanda", name: "Yenilənmiş", game: "NHN", phone: "+994501234567" }),
    }), env);
    assert.equal(update.status, 201);
    assert.equal((await update.json()).announcement.id, "new-ad");
    assert.equal(calls[1].body.action, "add");
    assert.equal(calls[1].body.name, "Yenilənmiş");
    assert.equal(calls[2].body.action, "delete");
    assert.equal(calls[2].body.id, "old-ad");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("stores event announcements privately and publishes only active events", async () => {
  const announcements = memoryNotifications([], "site-announcement-events");
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    if (url.hostname === "oauth2.googleapis.com") {
      return Response.json({
        aud: "public-client-id",
        iss: "https://accounts.google.com",
        exp: String(Math.floor(Date.now() / 1000) + 3600),
        email_verified: "true",
        email: "admin@example.test",
      });
    }
    throw new Error(`Unexpected request: ${url.hostname}`);
  };
  const env = {
    GOOGLE_CLIENT_ID: "public-client-id",
    ADMIN_EMAILS: "admin@example.test",
    ALLOWED_ORIGINS: "https://peaksel.az",
    NOTIFICATIONS: announcements,
  };
  const headers = { Origin: "https://peaksel.az", Authorization: "Bearer test-id-token", "Content-Type": "application/json" };
  const event = {
    eventType: "turnir",
    title: "Payız kuboku",
    game: "Breyn Rinq",
    image: "https://images.example.test/kubok.jpg",
    about: "Komandalar arasında intellektual turnir.",
    date: "2026-12-20",
    venue: "Bakı",
    fee: "20 AZN",
    author: "Təşkilatçı",
    phone: "+994501234567",
    insta: "@peaksel.iok",
    active: true,
  };
  try {
    const create = await worker.fetch(new Request("https://worker.example/api/announcement-events", {
      method: "POST",
      headers,
      body: JSON.stringify(event),
    }), env);
    assert.equal(create.status, 201);
    const created = (await create.json()).announcement;
    assert.equal(created.eventType, "turnir");
    assert.match(created.id, /^event-[0-9a-f-]{36}$/i);
    assert.equal(created.insta, "peaksel.iok");

    const update = await worker.fetch(new Request("https://worker.example/api/announcement-events", {
      method: "POST",
      headers,
      body: JSON.stringify({ ...event, id: created.id, title: "Payız kuboku yenilənib" }),
    }), env);
    assert.equal(update.status, 201);
    assert.equal((await update.json()).announcement.id, created.id);

    const draft = await worker.fetch(new Request("https://worker.example/api/announcement-events", {
      method: "POST",
      headers,
      body: JSON.stringify({ ...event, title: "Qaralama", active: false }),
    }), env);
    assert.equal(draft.status, 201);

    const publicResponse = await worker.fetch(new Request("https://worker.example/api/public/announcement-events", {
      headers: { Origin: "https://peaksel.az" },
    }), env);
    assert.equal(publicResponse.status, 200);
    assert.equal(publicResponse.headers.get("Access-Control-Allow-Origin"), "https://peaksel.az");
    assert.deepEqual((await publicResponse.json()).announcements.map((item) => item.title), ["Payız kuboku yenilənib"]);

    const invalid = await worker.fetch(new Request("https://worker.example/api/announcement-events", {
      method: "POST",
      headers,
      body: JSON.stringify({ ...event, date: "2026-02-31" }),
    }), env);
    assert.equal(invalid.status, 400);

    const remove = await worker.fetch(new Request(`https://worker.example/api/announcement-events/${created.id}`, {
      method: "DELETE",
      headers,
    }), env);
    assert.equal(remove.status, 200);
    assert.equal(announcements.read().some((item) => item.id === created.id), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("admin CMS can edit a community package and regenerate its public surfaces", async () => {
  const originalFetch = globalThis.fetch;
  const communityPackage = packageData({ authorName: "Community User" });
  const blobs = {
    template: "<html><head><!-- PACKAGE_DATA --></head></html>",
    search: "window.SUAL_DATA = window.SUAL_DATA || [];\n",
    community: JSON.stringify(communityPackage),
  };
  let treeRequest;
  let refUpdated = false;
  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(input);
    if (url.hostname === "oauth2.googleapis.com") {
      return Response.json({
        aud: "public-client-id",
        iss: "https://accounts.google.com",
        exp: String(Math.floor(Date.now() / 1000) + 3600),
        email_verified: "true",
        email: "admin@example.test",
      });
    }
    if (url.hostname !== "api.github.com") throw new Error("Unexpected network request");
    if (url.pathname.endsWith("/git/ref/heads/main") && options.method !== "PATCH") {
      return Response.json({ object: { sha: "head-sha" } });
    }
    if (url.pathname.endsWith("/git/commits/head-sha")) {
      return Response.json({ tree: { sha: "base-tree" } });
    }
    if (url.pathname.endsWith("/git/trees/base-tree")) {
      return Response.json({
        truncated: false,
        tree: [
          { path: "admin/package-template.html", type: "blob", sha: "template" },
          { path: "admin/packages/numune-paketi.json", type: "blob", sha: "community" },
          { path: "suallar-data.js", type: "blob", sha: "search" },
        ],
      });
    }
    if (url.pathname.endsWith("/git/blobs/template") || url.pathname.endsWith("/git/blobs/search") || url.pathname.endsWith("/git/blobs/community")) {
      const sha = url.pathname.endsWith("/template") ? "template"
        : url.pathname.endsWith("/search") ? "search" : "community";
      return Response.json({ encoding: "base64", content: Buffer.from(blobs[sha]).toString("base64") });
    }
    if (url.pathname.endsWith("/git/trees") && options.method === "POST") {
      treeRequest = JSON.parse(options.body);
      return Response.json({ sha: "new-tree" });
    }
    if (url.pathname.endsWith("/git/commits") && options.method === "POST") {
      return Response.json({ sha: "new-commit" });
    }
    if (url.pathname.endsWith("/git/refs/heads/main") && options.method === "PATCH") {
      refUpdated = true;
      return Response.json({ object: { sha: "new-commit" } });
    }
    throw new Error(`Unexpected GitHub request: ${options.method || "GET"} ${url.pathname}`);
  };

  try {
    const request = new Request("https://worker.example/api/packages", {
      method: "POST",
      headers: {
        Origin: "https://peaksel.az",
        Authorization: "Bearer test-id-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(packageData({
        title: "Test <script>not executable</script>",
        authorName: "Community User",
      })),
    });
    const result = await worker.fetch(request, {
      GOOGLE_CLIENT_ID: "public-client-id",
      ADMIN_EMAILS: "admin@example.test",
      GITHUB_TOKEN: "test-token",
      REPO_OWNER: "owner",
      REPO_NAME: "repo",
      REPO_BRANCH: "main",
      ALLOWED_ORIGINS: "https://peaksel.az",
    });
    assert.equal(result.status, 201);
    assert.equal((await result.json()).commit, "new-commit");
    assert.equal(refUpdated, true);
    assert.deepEqual(treeRequest.tree.map((entry) => entry.path).sort(), [
      "admin/packages/numune-paketi.json",
      "numune-paketi.html",
      "published-packages.js",
      "suallar-data.js",
    ]);
    const updatedPackage = treeRequest.tree.find((entry) => entry.path === "admin/packages/numune-paketi.json").content;
    assert.equal(JSON.parse(updatedPackage).title, "Test <script>not executable</script>");
    assert.equal(JSON.parse(updatedPackage).authorName, "Community User");
    const catalog = treeRequest.tree.find((entry) => entry.path === "published-packages.js").content;
    assert.match(catalog, /\\u003cscript\\u003e/);
    assert.doesNotMatch(catalog, /<script>not executable<\/script>/);
    const search = treeRequest.tree.find((entry) => entry.path === "suallar-data.js").content;
    assert.match(search, /window\.SUAL_DATA\.push/);
    assert.match(search, /not executable/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
