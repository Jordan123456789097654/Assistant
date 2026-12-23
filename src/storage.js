import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");
const SETTINGS_PATH = join(DATA_DIR, "settings.json");

const DEFAULT_SETTINGS = {
  customReply: null,
  preferPlain: false,
  activePreset: "default",
  awayUntil: null,
  responseEta: null,
  repliesSent: 0,
  lastUsedAt: null,
  theme: {
    color: null,
    footer: null,
    thumbnailUrl: null,
  },
  customPresets: {},
  snippets: {},
  notes: [],
  todos: [],
};

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadSettings() {
  try {
    if (!existsSync(SETTINGS_PATH)) {
      return structuredClone(DEFAULT_SETTINGS);
    }
    const raw = readFileSync(SETTINGS_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_SETTINGS),
      ...parsed,
      theme: { ...DEFAULT_SETTINGS.theme, ...(parsed.theme || {}) },
    };
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

export function saveSettings(partial) {
  ensureDataDir();
  const current = loadSettings();
  const next = {
    ...current,
    ...partial,
    theme: partial.theme ? { ...current.theme, ...partial.theme } : current.theme,
  };
  writeFileSync(SETTINGS_PATH, JSON.stringify(next, null, 2), "utf8");
  return next;
}

export function getEffectivePreset(settings = loadSettings()) {
  if (settings.awayUntil && Date.now() > new Date(settings.awayUntil).getTime()) {
    saveSettings({ activePreset: "default", awayUntil: null });
    return "default";
  }
  return settings.activePreset || "default";
}

export function recordReplySent() {
  const current = loadSettings();
  return saveSettings({
    repliesSent: (current.repliesSent || 0) + 1,
    lastUsedAt: new Date().toISOString(),
  });
}
