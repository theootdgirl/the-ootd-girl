/**
 * Site-wide switches.
 *
 * SHOW_AFFILIATE_NOTICES: the inline affiliate/AI notices on look and shop
 * pages and in the footer. Turned off at the owner's request on 2026-12-10
 * (ADR 0009) while the retailer links carry no affiliate tag. Turn it back on
 * before any affiliate-tagged link goes live: Indian advertising rules and the
 * retailers' affiliate programmes expect a clear disclosure next to the links.
 */
export const SHOW_AFFILIATE_NOTICES = false;

/**
 * HOLIDAY_THEME: the winter holiday edition (ADR 0013). Swaps the palette to
 * pine, holly red and gold, adds the holly band, the greeting ribbon and the
 * falling snow. Set to false to return to the block-print colours; nothing
 * else depends on it.
 */
export const HOLIDAY_THEME = true;
