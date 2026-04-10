/**
 * Data contracts (documentation only — no runtime exports).
 *
 * @typedef {object} Kpi
 * @property {number} totalLeads
 * @property {number} conversionRate
 * @property {number} cpl
 * @property {number} revenue
 *
 * @typedef {object} LeadForecastSeries
 * @property {string} label
 * @property {number[]} data
 *
 * @typedef {object} LeadForecast
 * @property {string[]} labels
 * @property {LeadForecastSeries[]} datasets
 *
 * @typedef {object} BudgetSegment
 * @property {'google_ads'|'meta'|'seo'|'direct'} channel
 * @property {string} label
 * @property {number} amount
 *
 * @typedef {object} BudgetAllocation
 * @property {BudgetSegment[]} segments
 *
 * @typedef {object} CampaignRow
 * @property {string} channel
 * @property {number} ctr
 * @property {number} cpl
 * @property {number} roas
 *
 * @typedef {object} GeoPaidDataset
 * @property {string} label
 * @property {number[]} data
 *
 * @typedef {object} GeoPaid
 * @property {string[]} labels
 * @property {GeoPaidDataset[]} datasets
 *
 * @typedef {object} DashboardPayload
 * @property {Kpi} kpi
 * @property {LeadForecast} leadForecast
 * @property {BudgetAllocation} budget
 * @property {CampaignRow[]} campaigns
 * @property {GeoPaid} geoPaid
 * @property {string} [asOf]
 */

export {};
