const BASE = "http://localhost:5000/api";

async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => null) };
}

(async () => {
  const login = await call("POST", "/auth/login", {
    companySlug: "abc-ltd", email: "prachi@abc.com", password: "secret123",
  });
  if (login.status !== 200) return console.log("Admin login failed:", login.data);
  const token = login.data.token;

  const users = [
    { name: "Amit", email: "amit@abc.com", role: "engineer" },
    { name: "Leo", email: "leo@abc.com", role: "lead" },
    { name: "Cara", email: "cara@abc.com", role: "client" },
  ];
  for (const u of users) {
    const r = await call("POST", "/users", { ...u, password: "secret123" }, token);
    console.log(u.email, r.status === 201 ? "created" : `skipped (${r.data?.message})`);
  }
  console.log("\nAll demo users have password: secret123  |  company: abc-ltd");
})();