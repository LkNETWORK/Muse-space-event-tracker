import type { EventTrackerApi, TrackerData } from "./types";

/**
 * Wire the UI to the Space's published actions. `invoke` is whatever the
 * host runtime provides for calling a published action by name.
 * Instance-specific action names, as in the real Spaces:
 *   anime:  addIp / removeIp / saveIpImage / restyleTrackedIps
 *   artist: addArtist / removeArtist / saveArtistImage / restyleTrackedArtists
 */
export interface ActionNames {
  addSubject: string;
  removeSubject: string;
  saveSubjectImage: string;
  restyleTrackedSubjects: string;
}

export const animeActionNames: ActionNames = {
  addSubject: "addIp",
  removeSubject: "removeIp",
  saveSubjectImage: "saveIpImage",
  restyleTrackedSubjects: "restyleTrackedIps",
};

export const artistActionNames: ActionNames = {
  addSubject: "addArtist",
  removeSubject: "removeArtist",
  saveSubjectImage: "saveArtistImage",
  restyleTrackedSubjects: "restyleTrackedArtists",
};

export function createActionApi(
  invoke: (action: string, args: Record<string, unknown>) => Promise<unknown>,
  names: ActionNames,
): EventTrackerApi {
  const data = async (action: string, args: Record<string, unknown> = {}) =>
    (await invoke(action, args)) as TrackerData;
  const voidCall = async (action: string, args: Record<string, unknown> = {}) =>
    void (await invoke(action, args));
  return {
    getEvents: () => data("getEvents"),
    refreshEvents: () => data("refreshEvents"),
    addSubject: (input) => data(names.addSubject, { ...input }),
    removeSubject: (slug) => data(names.removeSubject, { slug }),
    toggleSaved: (dedupeKey, saved) => data("toggleSaved", { dedupeKey, saved }),
    markAlertRead: (id) => voidCall("markAlertRead", { id }),
    markAllAlertsRead: () => voidCall("markAllAlertsRead"),
    markAlertsNotified: (ids) => voidCall("markAlertsNotified", { ids }),
    backfillEventImages: () => voidCall("backfillEventImages"),
    saveEventImage: (input) => voidCall("saveEventImage", { ...input }),
    saveSubjectImage: (input) => voidCall(names.saveSubjectImage, { ...input }),
    restyleTrackedSubjects: () => data(names.restyleTrackedSubjects),
  };
}
