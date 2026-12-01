import { create } from "zustand";

import { fetchJson } from "@/lib/fetch-json";

export type SessionUser = { name: string; email: string };

type SessionState = {
  // undefined: we have not asked the server yet. null: we asked, and nobody is logged in.
  user: SessionUser | null | undefined;
  refresh: () => Promise<void>;
  logIn: (email: string, password: string) => Promise<void>;
  logOut: () => Promise<void>;
};

// Who is logged in, as the server says. It is not saved in the browser: the session
// cookie is the only proof of login, and the page cannot read it. This store is just a
// copy of the server's answer, so every component can show the same thing.
export const useSessionStore = create<SessionState>()((set, get) => ({
  user: undefined,

  refresh: async () => {
    try {
      const { user } = await fetchJson<{ user: SessionUser | null }>("/api/me");
      set({ user });
    } catch {
      // Offline or a server problem: keep what we knew. If we knew nothing, show
      // the logged-out view rather than waiting forever. The next visit asks again.
      set({ user: get().user ?? null });
    }
  },

  logIn: async (email, password) => {
    // Errors are left for the form to show: the caller knows how to explain them.
    const { user } = await fetchJson<{ user: SessionUser }>("/api/login", {
      method: "POST",
      json: { email, password },
    });
    set({ user });
  },

  logOut: async () => {
    await fetchJson("/api/logout", { method: "POST" });
    set({ user: null });
  },
}));
