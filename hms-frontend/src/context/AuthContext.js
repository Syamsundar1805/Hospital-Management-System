import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import API from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState({ role: "GUEST" });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    setUser({ role: "GUEST" });
    navigate("/login");
  }, [navigate]); // Include navigate as a dependency

  // Fetch profile dynamically based on role
  const fetchProfile = useCallback(async (role) => {
    try {
      let endpoint = "/patient/profile";
      if (role === "DOCTOR") endpoint = "/doctor/profile";
      else if (role === "ADMIN") endpoint = "/admin/profile";
      else if (role === "PHARMACY") endpoint = "/pharmacy/profile";
      
      const res = await API.get(endpoint);
      if (res.data) {
        setUser({ ...res.data, role });
      }
    } catch (err) {
      console.error("Failed to fetch profile", err);
      // For pharmacy, set minimal user data if profile fails
      if (role === "PHARMACY") {
        setUser({ role: "PHARMACY" });
      } else {
        logout();
      }
    }
  }, [logout]); // Include logout as a dependency

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.exp && decoded.exp * 1000 < Date.now()) {
          logout();
        } else {
          const role = Array.isArray(decoded.roles)
            ? decoded.roles[0]
            : decoded.roles;
          fetchProfile(role);
        }
      } catch (err) {
        console.error("Invalid token, clearing auth", err);
        logout();
      }
    }
    setLoading(false);
  }, [fetchProfile, logout]); // Include fetchProfile and logout in the dependency array

  const login = async (accessToken, refreshToken) => {
    localStorage.setItem("token", accessToken);
    if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
    try {
      const decoded = jwtDecode(accessToken);
      const role = Array.isArray(decoded.roles)
        ? decoded.roles[0]
        : decoded.roles;
      await fetchProfile(role); // get user info
    } catch (err) {
      console.error("Failed to decode token after login", err);
    }
  };

  const authValue = {
    user,
    setUser,
    login,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={authValue}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);