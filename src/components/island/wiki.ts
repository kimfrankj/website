/** The things on the island that open a Wikipedia article: only ones from Frank's own life. The ids match `spots` in scene.js. */
export const things = [
  { id: "yale", name: "Yale Law School", article: "Yale_Law_School" },
  { id: "stan", name: "Stanford GSB", article: "Stanford_Graduate_School_of_Business" },
  { id: "nav", name: "Naval Academy", article: "United_States_Naval_Academy" },
  { id: "hou", name: "Houston", article: "Houston" },
  { id: "empire", name: "New York City", article: "New_York_City" },
  { id: "wtc", name: "New York City", article: "New_York_City" },
  { id: "court", name: "US District Court, SDNY", article: "United_States_District_Court_for_the_Southern_District_of_New_York" },
  { id: "gate", name: "San Francisco", article: "San_Francisco" },
  { id: "newport", name: "Irvine", article: "Irvine,_California" },
  { id: "base", name: "Pearl Harbor", article: "Pearl_Harbor" },
  { id: "submarine", name: "Los Angeles-class submarine", article: "Los_Angeles-class_submarine" },
  { id: "diver", name: "Navy diver", article: "Navy_diver_(United_States_Navy)" },
  { id: "korea", name: "Korea", article: "South_Korea" },
  { id: "oahu", name: "Oahu", article: "Oahu" },
] as const;

/** "ibiza" is the rave, which links to what Frank is playing on Spotify. */
export type ThingId = (typeof things)[number]["id"] | "ibiza";
