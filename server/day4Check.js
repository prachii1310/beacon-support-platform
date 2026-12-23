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
  // Two new companies
  const a = await call("POST", "/auth/register-company", {
    companyName: `Alpha ${id}`, name: "Alice", email: `alice${id}@a.com`, password: "secret123",
  });
  const b = await call("POST", "/auth/register-company", {
    companyName: `Beta ${id}`, name: "Bob", email: `bob${id}@b.com`, password: "secret123",
  });
  check("Company A registered", a.status, 201);
  check("Company B registered", b.status, 201);
  const tokenA = a.data.token;
  const tokenB = b.data.token;
  const slugA = a.data.company.slug;

  // 1. Admin A creates an engineer
  const eng = await call("POST", "/users",
    { name: "Eve", email: `eve${id}@a.com`, password: "secret123", role: "engineer" }, tokenA);
  check("Test 1: admin creates engineer", eng.status, 201);

  // 2. A sees 2 users
  const listA = await call("GET", "/users", null, tokenA);
  check("Test 2: company A sees 2 users", listA.data.length, 2);

  // 3. B sees only 1 user
  const listB = await call("GET", "/users", null, tokenB);
  check("Test 3: company B sees only 1 user", listB.data.length, 1);

  // 4. B tries to open A's user by id
  const steal = await call("GET", `/users/${eng.data.id}`, null, tokenB);
  check("Test 4: B cannot open A's user (404)", steal.status, 404);

  // 5. Engineer cannot create users
  const engLogin = await call("POST", "/auth/login",
    { companySlug: slugA, email: `eve${id}@a.com`, password: "secret123" });
  const blocked = await call("POST", "/users",
    { name: "X", email: `x${id}@a.com`, password: "secret123", role: "client" }, engLogin.data.token);
  check("Test 5: engineer blocked (403)", blocked.status, 403);

  // 6. No token
  const noToken = await call("GET", "/users");
  check("Test 6: no token (401)", noToken.status, 401);

  console.log("\nDone.");
})();