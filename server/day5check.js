const BASE = "http://localhost:5000/api";
const id = Date.now();

async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch {}
  return { status: res.status, data };
}

function check(name, actual, expected) {
  const ok = actual === expected;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}  (got ${actual}, expected ${expected})`);
}

(async () => {
  // Company A with admin
  const a = await call("POST", "/auth/register-company", {
    companyName: `Alpha ${id}`, name: "Alice", email: `alice${id}@a.com`, password: "secret123",
  });
  const adminA = a.data.token;
  const slug = a.data.company.slug;

  // Users in company A: engineer + 2 clients
  const mk = (name, role) =>
    call("POST", "/users", { name, email: `${name}${id}@a.com`, password: "secret123", role }, adminA);
  const eveU = await mk("eve", "engineer");
  await mk("cara", "client");
  await mk("cody", "client");
  const login = async (name) =>
    (await call("POST", "/auth/login", { companySlug: slug, email: `${name}${id}@a.com`, password: "secret123" })).data.token;
  const eve = await login("eve");
  const cara = await login("cara");
  const cody = await login("cody");

  // Company B admin
  const b = await call("POST", "/auth/register-company", {
    companyName: `Beta ${id}`, name: "Bob", email: `bob${id}@b.com`, password: "secret123",
  });
  const adminB = b.data.token;

  // 1. Create tickets
  const t1 = await call("POST", "/tickets", { title: "Invoice sync failing", description: "Sync error 401", priority: "high" }, cara);
  check("1. client creates ticket", t1.status, 201);
  check("1b. ticket number is 1", t1.data.ticketNumber, 1);
  const t2 = await call("POST", "/tickets", { title: "Report slow", description: "Dashboard takes long" }, cara);
  check("2. second ticket number is 2", t2.data.ticketNumber, 2);
  const t3 = await call("POST", "/tickets", { title: "Login issue", description: "Cannot login" }, cody);
  check("3. other client ticket number is 3", t3.data.ticketNumber, 3);

  const bad = await call("POST", "/tickets", { title: "No description" }, cara);
  check("4. missing description gives 400", bad.status, 400);

  // 2. Who sees what
  check("5. Cara sees only her 2 tickets", (await call("GET", "/tickets", null, cara)).data.length, 2);
  check("6. Cody sees only his 1 ticket", (await call("GET", "/tickets", null, cody)).data.length, 1);
  check("7. engineer sees all 3 tickets", (await call("GET", "/tickets", null, eve)).data.length, 3);
  check("8. admin sees all 3 tickets", (await call("GET", "/tickets", null, adminA)).data.length, 3);

  check("9. Cody cannot open Cara's ticket (404)", (await call("GET", `/tickets/${t1.data._id}`, null, cody)).status, 404);
  check("10. Cara can open her ticket", (await call("GET", `/tickets/${t1.data._id}`, null, cara)).status, 200);

  // 3. Updates
  check("11. client cannot update (403)", (await call("PATCH", `/tickets/${t1.data._id}`, { status: "resolved" }, cara)).status, 403);
  const up = await call("PATCH", `/tickets/${t1.data._id}`, { status: "in_progress" }, eve);
  check("12. engineer sets in_progress", up.data.status, "in_progress");
  check("13. engineer cannot assign (403)", (await call("PATCH", `/tickets/${t1.data._id}`, { assignedTo: eveU.data.id }, eve)).status, 403);
  const asg = await call("PATCH", `/tickets/${t1.data._id}`, { assignedTo: eveU.data.id }, adminA);
  check("14. admin assigns to engineer", asg.data.assignedTo && asg.data.assignedTo._id, eveU.data.id);

  // 4. Filter
  check("15. filter status=in_progress gives 1", (await call("GET", "/tickets?status=in_progress", null, adminA)).data.length, 1);

  // 5. Other company
  check("16. Company B cannot see A's ticket (404)", (await call("GET", `/tickets/${t1.data._id}`, null, adminB)).status, 404);
  check("17. Company B list is empty", (await call("GET", "/tickets", null, adminB)).data.length, 0);

  // 6. Delete
  check("18. engineer cannot delete (403)", (await call("DELETE", `/tickets/${t3.data._id}`, null, eve)).status, 403);
  check("19. admin deletes ticket", (await call("DELETE", `/tickets/${t3.data._id}`, null, adminA)).status, 200);
  check("20. admin now sees 2 tickets", (await call("GET", "/tickets", null, adminA)).data.length, 2);

  console.log("\nDone.");
})();