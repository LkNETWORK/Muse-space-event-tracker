export { EventTracker } from "./EventTracker";
export { createActionApi } from "./api";
export { animeEventsConfig, bandArtistEventsConfig } from "./config.example";
export * from "./types";
export {
  dedupeKey,
  dominantScript,
  isEventSpecificUrl,
  mergeEvents,
  normaliseTitle,
  regionalQueries,
  validateEventBatch,
} from "./lib/mergeEvents";
