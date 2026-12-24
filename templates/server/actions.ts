import type {
  EventTrackerApi,
  InstanceConfig,
  Subject,
  TrackerData,
} from "../react/types";
import { backfillEventImages, fetchSubjectArtwork, type ArtworkDeps } from "./artwork";
import { refreshAll, type FetcherDeps } from "./fetcher";

/**
 * Server action surface — the same twelve actions the real instances
 * publish (instance names adapt: addIp/addArtist, saveIpImage/
 * saveArtistImage, restyleTrackedIps/restyleTrackedArtists).
 * The host runtime supplies storage + search; behaviour rules that are
 * easy to get wrong are spelled out per action.
 */

export interface Store {
  load(): Promise<TrackerData>;
  saveSubject(subject: Subject): Promise<void>;
  /** Deletes the subject's events/alerts; starred events are kept so
   *  re-adding the subject restores them. */
  removeSubject(slug: string): Promise<void>;
  setSaved(dedupeKey: string, saved: boolean): Promise<void>;
  markAlertRead(id: number): Promise<void>;
  markAllAlertsRead(): Promise<void>;
  markAlertsNotified(ids: number[]): Promise<void>;
  saveSubjectImage(slug: string, imageUrl: string): Promise<void>;
  saveEventImage(dedupeKey: string, imageUrl: string): Promise<void>;
}

export interface ServerDeps {
  config: InstanceConfig;
  store: Store;
  fetcher: FetcherDeps;
  artwork: ArtworkDeps;
  /**
   * Official-name lookup: restyle a typed name to its official form
   * ("steins gate" -> "Steins;Gate"), fill original/local names, and
   * recognise an already-tracked subject instead of duplicating it.
   * Keep the typed name when no official form can be confirmed — adding
   * must never fail because of the lookup.
   */
  restyleSubject(input: {
    name: string;
    originalName: string;
    searchTerms: string;
    tracked: Subject[];
  }): Promise<{ subject: Omit<Subject, "sortOrder" | "imageUrl">; alreadyTracked: boolean }>;
  /** Persist a base64 image, return its served URL. */
  storeImage(input: { imageBase64: string; mimeType: string }): Promise<string>;
  /** Fire-and-forget background task starter (artwork fetches). */
  spawnBackground(task: () => Promise<void>): void;
}

export function createServerActions(deps: ServerDeps): EventTrackerApi {
  const { config, store } = deps;
  return {
    getEvents: () => store.load(),

    refreshEvents: async () => {
      await refreshAll(config, deps.fetcher);
      deps.spawnBackground(async () => void (await backfillEventImages(deps.artwork)));
      return store.load();
    },

    addSubject: async (input) => {
      const data = await store.load();
      const { subject, alreadyTracked } = await deps.restyleSubject({
        ...input,
        tracked: data.subjects,
      });
      if (!alreadyTracked) {
        const full: Subject = {
          ...subject,
          imageUrl: null,
          sortOrder: data.subjects.length,
        };
        await store.saveSubject(full);
        // Immediate event search, silent alert baseline for existing
        // events, official artwork fetched in the background.
        await refreshAll(config, deps.fetcher);
        deps.spawnBackground(async () => void (await fetchSubjectArtwork(full, deps.artwork)));
      }
      return store.load();
    },

    removeSubject: async (slug) => {
      await store.removeSubject(slug);
      return store.load();
    },

    toggleSaved: async (dedupeKey, saved) => {
      // Starring baselines current ticket info; unstarring clears the
      // event's unread ticket alerts (store's job, see schema).
      await store.setSaved(dedupeKey, saved);
      return store.load();
    },

    markAlertRead: (id) => store.markAlertRead(id),
    markAllAlertsRead: () => store.markAllAlertsRead(),
    markAlertsNotified: (ids) => store.markAlertsNotified(ids),

    backfillEventImages: async () => {
      deps.spawnBackground(async () => void (await backfillEventImages(deps.artwork)));
    },
    saveEventImage: async ({ dedupeKey, ...image }) => {
      await store.saveEventImage(dedupeKey, await deps.storeImage(image));
    },
    saveSubjectImage: async ({ slug, ...image }) => {
      await store.saveSubjectImage(slug, await deps.storeImage(image));
    },

    restyleTrackedSubjects: async () => {
      const data = await store.load();
      for (const tracked of data.subjects) {
        const { subject } = await deps.restyleSubject({
          name: tracked.name,
          originalName: tracked.originalName ?? "",
          searchTerms: tracked.searchTerms ?? "",
          tracked: data.subjects,
        });
        // Slugs, colours, artwork and events are preserved; only the
        // display name / original name may change.
        await store.saveSubject({ ...tracked, ...subject, slug: tracked.slug });
      }
      return store.load();
    },
  };
}
