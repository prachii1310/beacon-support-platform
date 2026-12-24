import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(
    () => JSON.parse(localStorage.getItem("beacon_company") || "null")
  );
  const [loading, setLoading] = useState(true);

  const saveSession = (data) => {
    localStorage.setItem("beacon_token", data.token);
    localStorage.setItem("beacon_company", JSON.stringify(data.company));
    setUser(data.user);
    setCompany(data.company);
  };

  const logout = () => {
    localStorage.removeItem("beacon_token");
    localStorage.removeItem("beacon_company");
    setUser(null);
    setCompany(null);
  };

  // On page load: if a token exists, check it with the server
  useEffect(() => {
    const token = localStorage.getItem("beacon_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => {
        const u = res.data.user;
        setUser({ id: u._id, name: u.name, email: u.email, role: u.role });
      })
      .catch(logout)
      .finally(() => setLoading(false));
  }, []);

  const login = async (companySlug, email, password) => {
    const { data } = await api.post("/auth/login", { companySlug, email, password });
    saveSession(data);
  };

  const registerCompany = async (form) => {
    const { data } = await api.post("/auth/register-company", form);
    saveSession(data);
  };

  return (
    <AuthContext.Provider value={{ user, company, loading, login, registerCompany, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);