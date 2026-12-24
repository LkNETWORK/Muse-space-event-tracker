import type { EventTrackerApi, TrackerData } from "./types";

/**
 * Wire the UI to the Space's published actions. `invoke` is whatever the
 * host runtime provides for calling a published action by name; action
 * names adapt per instance (addIp/addArtist, removeIp/removeArtist).
 */
export function createActionApi(
  invoke: (action: string, args: Record<string, unknown>) => Promise<unknown>,
  actionNames: { addSubject: string; removeSubject: string } = {
    addSubject: "addSubject",
    removeSubject: "removeSubject",
  },
): EventTrackerApi {
  const data = async (action: string, args: Record<string, unknown> = {}) =>
    (await invoke(action, args)) as TrackerData;
  return {
    getEvents: () => data("getEvents"),
    refreshEvents: () => data("refreshEvents"),
    addSubject: (input) => data(actionNames.addSubject, { ...input }),
    removeSubject: (slug) => data(actionNames.removeSubject, { slug }),
    toggleSaved: (dedupeKey) => data("toggleSaved", { dedupeKey }),
    markAlertRead: async (id) => void (await invoke("markAlertRead", { id })),
    markAllAlertsRead: async () => void (await invoke("markAllAlertsRead", {})),
    markAlertsNotified: async (ids) => void (await invoke("markAlertsNotified", { ids })),
  };
}
