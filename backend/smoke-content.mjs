// Section 12 (contact enquiries) and section 13 (blog). Local backend only.
const BASE = process.env.API_URL || "http://localhost:5000";
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE)) {
  console.log(`Refusing to run against ${BASE}. Use a local backend.`);
  process.exit(1);
}

let passed = 0;
let failed = 0;
const run = Date.now();

async function call(method, path, { token, body, ip } = {}) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(ip ? { "x-forwarded-for": ip } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    let json = null;
    try {
      json = await res.json();
    } catch {}
    return { status: res.status, json };
  } catch (e) {
    return { status: 0, json: { message: `network error: ${e.message}` } };
  }
}

function check(name, ok, detail = "") {
  if (ok) passed++;
  else failed++;
  console.log(ok ? `  PASS  ${name}` : `  FAIL  ${name} ${detail}`);
}

async function expectStatus(name, promise, expected) {
  const r = await promise;
  check(
    name,
    r.status === expected,
    `(expected ${expected}, got ${r.status}${r.json?.message ? ": " + r.json.message : ""})`,
  );
  return r;
}

async function login(email, password) {
  const r = await call("POST", "/api/auth/login", {
    body: { email, password },
  });
  if (!r.json?.data?.token) {
    console.log(`Cannot log in as ${email}: ${r.json?.message}`);
    console.log("Start the backend and use a freshly seeded local database.");
    process.exit(1);
  }
  return r.json.data.token;
}

const admin = await login(
  "superadmin@warehouse.local",
  process.env.SEED_SUPERADMIN_PASSWORD || "SuperAdminPass123!",
);
const staff = await login("staff@warehouse.local", "StaffPass123!");

// 12. Contact enquiries
console.log("\n12. Contact enquiries");
const ip = `smoke-${run}`; // a new "visitor" each run
const email = `contact${run}@test.local`;
const message = {
  name: "Smoke Tester",
  email,
  subject: "Smoke test",
  message: "This is a test message.",
};
const send = (body) => call("POST", "/api/public/contact", { body, ip });

await expectStatus("invalid form -> 400", send({ name: "A" }), 400);
await expectStatus(
  "honeypot looks successful -> 201",
  send({ ...message, website: "http://spam.test" }),
  201,
);
for (let i = 1; i <= 3; i++) {
  await expectStatus(`message ${i} -> 201`, send(message), 201);
}
await expectStatus("4th from the same email -> 429", send(message), 429);
for (let i = 4; i <= 5; i++) {
  await expectStatus(
    `message ${i} -> 201`,
    send({ ...message, email: `${i}-${email}` }),
    201,
  );
}
await expectStatus(
  "6th from the same visitor -> 429",
  send({ ...message, email: `6-${email}` }),
  429,
);

await expectStatus(
  "inbox without a token -> 401",
  call("GET", "/api/cms/enquiries"),
  401,
);
await expectStatus(
  "staff cannot open the inbox -> 403",
  call("GET", "/api/cms/enquiries", { token: staff }),
  403,
);
const inbox = await call("GET", "/api/cms/enquiries", { token: admin });
const mine = (inbox.json?.data || []).filter((e) => e.email.endsWith(email));
check(
  "inbox has 5 messages (honeypot not saved)",
  mine.length === 5,
  `(got ${mine.length})`,
);
check(
  "visitor hash is not sent out",
  mine.length > 0 && !("ipHash" in mine[0]),
);
if (mine[0]) {
  const path = `/api/cms/enquiries/${mine[0].id}`;
  await expectStatus(
    "mark handled -> 200",
    call("PUT", path, { token: admin, body: { status: "handled" } }),
    200,
  );
  await expectStatus(
    "unknown status -> 400",
    call("PUT", path, { token: admin, body: { status: "done" } }),
    400,
  );
}
for (const e of mine) {
  await expectStatus(
    "delete test message -> 200",
    call("DELETE", `/api/cms/enquiries/${e.id}`, { token: admin }),
    200,
  );
}

// 13. Blog
console.log("\n13. Blog");
const create = (body) => call("POST", "/api/cms/blog", { token: admin, body });
const title = `Smoke Post ${run}`;
const slug = `smoke-post-${run}`;
const text = "Test **Markdown** text.";

await expectStatus(
  "blog without a token -> 401",
  call("GET", "/api/cms/blog"),
  401,
);
await expectStatus(
  "staff cannot open the blog CMS -> 403",
  call("GET", "/api/cms/blog", { token: staff }),
  403,
);
await expectStatus(
  "publishing without text -> 400",
  create({ title, status: "published" }),
  400,
);
await expectStatus(
  "javascript: cover -> 400",
  create({ title, coverUrl: "javascript:alert(1)" }),
  400,
);
await expectStatus(
  "bad address -> 400",
  create({ title, slug: "Bad Slug!" }),
  400,
);

const draft = await expectStatus("create draft -> 201", create({ title }), 201);
const id = draft.json?.data?.id;
check("address is made from the title", draft.json?.data?.slug === slug);
await expectStatus(
  "draft is not public -> 404",
  call("GET", `/api/public/blog/${slug}`),
  404,
);

const update = (extra) =>
  call("PUT", `/api/cms/blog/${id}`, {
    token: admin,
    body: { title, body: text, status: "published", ...extra },
  });
await expectStatus("publish -> 200", update({}), 200);
const pub = await call("GET", `/api/public/blog/${slug}`);
check(
  "published post is public with its text",
  pub.status === 200 && pub.json?.data?.body === text,
);
const list = await call("GET", "/api/public/blog?limit=50");
const item = (list.json?.data || []).find((p) => p.slug === slug);
check("post is in the public list, without text", !!item && !("body" in item));

const second = await expectStatus(
  "same title again -> 201",
  create({ title }),
  201,
);
check("second address ends in -2", second.json?.data?.slug === `${slug}-2`);
await expectStatus("taken address -> 409", create({ title, slug }), 409);

await expectStatus(
  "set a future date -> 200",
  update({ publishedAt: "2099-01-01T00:00:00Z" }),
  200,
);
await expectStatus(
  "scheduled post is hidden -> 404",
  call("GET", `/api/public/blog/${slug}`),
  404,
);

for (const postId of [id, second.json?.data?.id]) {
  await expectStatus(
    "delete test post -> 200",
    call("DELETE", `/api/cms/blog/${postId}`, { token: admin }),
    200,
  );
}
await expectStatus(
  "deleting again -> 404",
  call("DELETE", `/api/cms/blog/${id}`, { token: admin }),
  404,
);

console.log(`\nResult: ${passed} passed, ${failed} failed\n`);
process.exit(failed ? 1 : 0);
