import type { SaveImageInput, Subject, TrackerEvent } from "../react/types";

/**
 * Artwork pipeline, as the real instances run it:
 *  - adding a subject kicks off a background fetch of its official artwork
 *    (key visual / artist image), stored via saveSubjectImage
 *  - backfillEventImages starts background fetches for stored events with
 *    no visual yet; until one lands the expanded card shows subject art
 *  - official sources only; never commit artwork to this repo
 */

export interface ArtworkDeps {
  /** Find + download official artwork; return null when none is confirmed. */
  fetchOfficialImage(input: {
    subject: Subject;
    event?: TrackerEvent;
  }): Promise<(SaveImageInput & { sourceUrl: string }) | null>;
  saveSubjectImage(input: SaveImageInput & { slug: string }): Promise<void>;
  saveEventImage(input: SaveImageInput & { dedupeKey: string }): Promise<void>;
  loadStored(): Promise<{ subjects: Subject[]; events: TrackerEvent[] }>;
}

export async function fetchSubjectArtwork(
  subject: Subject,
  deps: ArtworkDeps,
): Promise<boolean> {
  const image = await deps.fetchOfficialImage({ subject });
  if (!image) return false;
  await deps.saveSubjectImage({ slug: subject.slug, ...image });
  return true;
}

export async function backfillEventImages(deps: ArtworkDeps): Promise<number> {
  const { subjects, events } = await deps.loadStored();
  const bySlug = new Map(subjects.map((s) => [s.slug, s]));
  let filled = 0;
  for (const event of events) {
    if (event.imageUrl) continue;
    const subject = bySlug.get(event.subjectSlug);
    if (!subject) continue;
    const image = await deps.fetchOfficialImage({ subject, event });
    if (!image) continue;
    await deps.saveEventImage({ dedupeKey: event.dedupeKey, ...image });
    filled += 1;
  }
  return filled;
}
