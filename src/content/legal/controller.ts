/** Who answers for the data. Both pages stay off the site until the two are filled in. */
export const CONTROLLER = { name: "", contact: "" };

export const isLegalReady = Boolean(CONTROLLER.name && CONTROLLER.contact);

/** Shown on both pages and in the sitemap. Changes with the text. */
export const LEGAL_DATE = "2026-12-15";
