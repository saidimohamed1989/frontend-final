import { createSlice } from "@reduxjs/toolkit";

let storedAuth = null;
try {
  const raw = localStorage.getItem("auth");
  if (raw) storedAuth = JSON.parse(raw);
} catch (e) {
  storedAuth = null;
}

const slice = createSlice({
  name: "auth",
  initialState: storedAuth || { user: null, token: null },
  reducers: {
    loginSuccess: (s, a) => {
      s.user = a.payload.user;
      s.token = a.payload.token;
      try {
        localStorage.setItem(
          "auth",
          JSON.stringify({ user: s.user, token: s.token })
        );
      } catch (e) {}
    },
    logout: s => {
      s.user = null;
      s.token = null;
      try {
        localStorage.removeItem("auth");
      } catch (e) {}
    }
  }
});

export const { loginSuccess, logout } = slice.actions;
export default slice.reducer;
