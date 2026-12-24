/**
 * Framework types for a Muse Space event tracker.
 * Subject = one tracked thing (anime IP, band, artist, ...).
 * See ../../docs/SPEC.md — the spec wins if this file and the spec disagree.
 */

export interface Subject {
  slug: string;
  /** Official styling, exact capitalisation/punctuation (e.g. "Steins;Gate"). */
  name: string;
  originalName?: string | null;
  /** Local-language names / extra search terms for regional search. */
  searchTerms?: string | null;
  /** Series/artist colour; tabs render as a tint, deep solid when selected. */
  color: string;
  imageUrl?: string | null;
  sortOrder: number;
}

export interface TrackerEvent {
  /** Stable identity: `${subjectSlug}|${normalisedTitle}|${startDate}`. */
  dedupeKey: string;
  subjectSlug: string;
  region: string; // e.g. "japan" | "hong-kong" | "shanghai"
  kind: string; // instance event type, e.g. "live" | "pop-up" | "collab-cafe"
  title: string;
  titleOriginal?: string | null;
  startDate: string; // ISO date
  endDate?: string | null;
  dateLabel?: string | null; // irregular schedules
  venue?: string | null;
  city?: string | null;
  summary: string;
  ticketNote?: string | null;
  sourceName: string;
  /** Must be this event's own specific page — never a section/index page. */
  sourceUrl: string;
  imageUrl?: string | null;
  saved: boolean; // starred; starring turns on ticket alerts
}

export type AlertKind = "new-event" | "ticket-new" | "ticket-changed";

export interface TrackerAlert {
  id: number;
  kind: AlertKind;
  dedupeKey: string;
  subjectSlug: string;
  eventTitle: string;
  message: string;
  sourceUrl: string;
  notified: boolean;
  createdAt: string;
}

export interface RefreshStatus {
  asOf: string | null;
  attemptedAt: string | null;
  running: boolean;
  error: string | null;
}

export interface TrackerData {
  subjects: Subject[];
  events: TrackerEvent[];
  alerts: TrackerAlert[];
  status: RefreshStatus;
}

export interface PlaceConfig {
  slug: string; // "japan"
  label: string; // "Japan"
  /** Search keywords in the region's own language/script. */
  searchKeywords: string[];
}

export interface InstanceConfig {
  spaceName: string;
  spaceSlug: string;
  /** User-facing terminology, e.g. { subject: "IP", addLabel: "Add IP" }. */
  terms: { subject: string; addLabel: string };
  eventTypes: string[];
  places: PlaceConfig[];
  /** Example starting subjects only — personal lists live in the Space. */
  exampleSubjects: Array<Pick<Subject, "name" | "originalName" | "color">>;
}

/** Published Space actions the UI drives — mirrors the real instances'
 *  action surface exactly (verified against both live Spaces). Names adapt
 *  per instance (addIp/addArtist, saveIpImage/saveArtistImage,
 *  restyleTrackedIps/restyleTrackedArtists); keep this shape. */
export interface SaveImageInput {
  imageBase64: string; // max 8,000,000 chars in the real actions
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  sourceUrl: string;
}

export interface EventTrackerApi {
  getEvents(): Promise<TrackerData>;
  refreshEvents(): Promise<TrackerData>;
  addSubject(input: {
    name: string;
    /** Required by the real action schema; pass "" when unknown. */
    originalName: string;
    searchTerms: string;
  }): Promise<TrackerData>;
  removeSubject(slug: string): Promise<TrackerData>;
  /** Explicit target state, as in the real action (not a bare toggle). */
  toggleSaved(dedupeKey: string, saved: boolean): Promise<TrackerData>;
  markAlertRead(id: number): Promise<void>;
  markAllAlertsRead(): Promise<void>;
  markAlertsNotified(ids: number[]): Promise<void>;
  /** Background artwork pipeline (called by image-fetch tasks, not the UI). */
  backfillEventImages(): Promise<void>;
  saveEventImage(input: SaveImageInput & { dedupeKey: string }): Promise<void>;
  saveSubjectImage(input: SaveImageInput & { slug: string }): Promise<void>;
  restyleTrackedSubjects(): Promise<TrackerData>;
}
