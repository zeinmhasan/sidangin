"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Level } from "@/lib/config";
import type { Profile, Session, Thesis } from "@/lib/data/types";
import { DEMO_EMAIL, seedProfile, seedSessions, seedThesis } from "@/lib/data/seed";

/**
 * "Database" simulasi. Disimpan di localStorage agar alur demo bertahan saat halaman dimuat ulang.
 * Bentuknya mengikuti tabel di PRD (profiles, theses, weaknesses, sessions) sehingga nanti
 * bisa diganti ke Supabase tanpa mengubah tampilan.
 */
interface DB {
  loggedIn: boolean;
  onboarded: boolean;
  profile: Profile;
  thesis: Thesis | null;
  sessions: Session[];
}

interface Actions {
  login: (email?: string) => void;
  register: (nickname: string, email?: string) => void;
  logout: () => void;
  completeOnboarding: (p: Partial<Profile>) => void;
  updateProfile: (p: Partial<Profile>) => void;
  setThesis: (file?: { name: string; sizeLabel: string }) => void;
  dismissWeakness: (id: string, reason?: string) => void;
  restoreWeaknesses: () => void;
  deleteThesis: () => void;
  createSession: (o: { level: Level; mode: "voice" | "text"; durationMin: number; tensionBefore: number; type?: "full" | "focus" }) => string;
  updateSession: (id: string, patch: Partial<Session>) => void;
  addSession: (s: Session) => void;
  resetDemo: () => void;
  emptyDemo: () => void;
}

const demo = (): DB => ({
  loggedIn: true,
  onboarded: true,
  profile: seedProfile(),
  thesis: seedThesis(),
  sessions: seedSessions(),
});

export const useDB = create<DB & Actions>()(
  persist(
    (set, get) => ({
      ...demo(),
      loggedIn: false,

      login: (email) =>
        set((s) => ({ loggedIn: true, profile: { ...s.profile, email: email || s.profile.email || DEMO_EMAIL } })),

      register: (nickname, email) =>
        set(() => ({
          loggedIn: true,
          onboarded: false,
          thesis: null,
          profile: { ...seedProfile(), nickname: nickname || "Dinda", email: email || DEMO_EMAIL },
          // Riwayat demo tetap ada agar grafik Riwayat menarik saat presentasi (PRD M10).
          sessions: seedSessions(),
        })),

      logout: () => set({ loggedIn: false }),

      completeOnboarding: (p) => set((s) => ({ onboarded: true, profile: { ...s.profile, ...p } })),

      updateProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),

      setThesis: (file) =>
        set(() => ({
          thesis: seedThesis(new Date().toISOString(), file?.name, file?.sizeLabel),
        })),

      dismissWeakness: (id, reason) =>
        set((s) =>
          s.thesis
            ? {
                thesis: {
                  ...s.thesis,
                  weaknesses: s.thesis.weaknesses.map((w) =>
                    w.id === id ? { ...w, dismissedAt: new Date().toISOString(), dismissReason: reason } : w,
                  ),
                },
              }
            : {},
        ),

      restoreWeaknesses: () =>
        set((s) =>
          s.thesis
            ? { thesis: { ...s.thesis, weaknesses: s.thesis.weaknesses.map((w) => ({ ...w, dismissedAt: undefined, dismissReason: undefined })) } }
            : {},
        ),

      // Hapus permanen: skripsi, Peta Rawan, transkrip, dan rapor ikut terhapus (on delete cascade).
      deleteThesis: () => set({ thesis: null, sessions: [] }),

      createSession: ({ level, mode, durationMin, tensionBefore, type = "full" }) => {
        const s = get();
        const id = "s" + Date.now().toString(36);
        const session: Session = {
          id,
          no: s.sessions.length + 1,
          thesisId: s.thesis?.id ?? "t-dinda",
          type,
          level,
          mode,
          durationMin,
          status: "live",
          createdAt: new Date().toISOString(),
          tensionBefore,
          transcript: [],
        };
        set({ sessions: [...s.sessions, session] });
        return id;
      },

      updateSession: (id, patch) =>
        set((s) => ({ sessions: s.sessions.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),

      addSession: (session) => set((s) => ({ sessions: [...s.sessions, { ...session, no: s.sessions.length + 1 }] })),

      resetDemo: () => set({ ...demo() }),

      emptyDemo: () => set({ ...demo(), thesis: null, sessions: [] }),
    }),
    { name: "sidangin-db", version: 1 },
  ),
);

export const activeWeaknesses = (t: Thesis | null) => (t ? t.weaknesses.filter((w) => !w.dismissedAt) : []);

export const closedSessions = (sessions: Session[]) =>
  sessions.filter((s) => s.status === "closed" && s.report).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
