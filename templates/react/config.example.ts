import type { InstanceConfig } from "./types";

/** Example configs. Replace exampleSubjects with the user's own list at
 *  deploy time; never commit a personal tracked list to this repo. */

const places = [
  { slug: "japan", label: "Japan", searchKeywords: ["イベント", "ライブ", "展覧会"] },
  {
    slug: "hong-kong",
    label: "Hong Kong",
    searchKeywords: ["活動", "聯動咖啡", "主題咖啡", "快閃店", "展覽", "演唱會", "見面會", "粉絲見面會"],
  },
  {
    slug: "shanghai",
    label: "Shanghai",
    searchKeywords: ["活动", "联动咖啡", "主题咖啡", "快闪店", "展览", "演唱会", "见面会", "粉丝见面会"],
  },
];

export const animeEventsConfig: InstanceConfig = {
  spaceName: "Anime Events",
  spaceSlug: "anime-events",
  terms: { subject: "IP", addLabel: "Add IP" },
  eventTypes: ["exhibition", "pop-up", "collab-cafe", "collab", "live", "screening", "fan-meeting"],
  places,
  exampleSubjects: [
    { name: "Girls Band Cry", originalName: "ガールズバンドクライ", color: "#d92332" },
    { name: "KanColle", originalName: "艦隊これくしょん", color: "#0e7c86" },
    { name: "Steins;Gate", originalName: "シュタインズ・ゲート", color: "#c77400" },
  ],
};

export const bandArtistEventsConfig: InstanceConfig = {
  spaceName: "Band & Artist Events",
  spaceSlug: "band-artist-events",
  terms: { subject: "Artist", addLabel: "Add Artist" },
  eventTypes: ["live", "tour", "festival", "fan-meeting", "pop-up", "exhibition", "collab-cafe"],
  places,
  // Starts empty/add-your-own unless the user names starting artists.
  exampleSubjects: [],
};
