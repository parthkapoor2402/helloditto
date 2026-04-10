/**
 * CommonJS mirror of `js/data.js` `DASHBOARD_DATA` for Jest (`require` / `createRequire`).
 * Keep in sync when editing `js/data.js`.
 */
const DASHBOARD_DATA = {
  kpis: {
    totalLeads: 12480,
    conversionRate: 4.7,
    cpl: 45,
    revenue: 4268160,
    leadsGrowth: 12.3,
    conversionGrowth: 0.8,
    cplChange: -5.2,
    revenueGrowth: 18.1,
  },

  monthlyLeads: [
    { month: "Jan", leads: 920, forecast: 900 },
    { month: "Feb", leads: 880, forecast: 910 },
    { month: "Mar", leads: 1010, forecast: 980 },
    { month: "Apr", leads: 990, forecast: 1000 },
    { month: "May", leads: 1050, forecast: 1030 },
    { month: "Jun", leads: 1080, forecast: 1060 },
    { month: "Jul", leads: 1120, forecast: 1100 },
    { month: "Aug", leads: 1090, forecast: 1110 },
    { month: "Sep", leads: 1150, forecast: 1130 },
    { month: "Oct", leads: 1180, forecast: 1160 },
    { month: "Nov", leads: 1210, forecast: 1190 },
    { month: "Dec", leads: 1240, forecast: 1220 },
  ],

  budgetAllocation: [
    { channel: "Google Ads", budget: 283000, percentage: 51 },
    { channel: "Meta", budget: 187000, percentage: 33 },
    { channel: "SEO", budget: 62000, percentage: 11 },
    { channel: "Direct", budget: 28000, percentage: 5 },
  ],

  budgetPerformance: [
    {
      channel: "Google Ads",
      budget: 283000,
      leadsGenerated: 6360,
      cpl: 44,
    },
    {
      channel: "Meta",
      budget: 187000,
      leadsGenerated: 3320,
      cpl: 56,
    },
    { channel: "SEO", budget: 62000, leadsGenerated: 1890, cpl: 33 },
    {
      channel: "Direct",
      budget: 28000,
      leadsGenerated: 910,
      cpl: 31,
    },
  ],

  campaigns: [
    {
      name: "Term Life — Search",
      channel: "Google Ads",
      spend: 185000,
      leads: 4120,
      ctr: 3.2,
      cpl: 45,
      roas: 4.8,
      status: "Active",
    },
    {
      name: "Health Plus — Meta",
      channel: "Meta",
      spend: 142000,
      leads: 2980,
      ctr: 2.1,
      cpl: 48,
      roas: 4.2,
      status: "Active",
    },
    {
      name: "Motor Renewals",
      channel: "Google Ads",
      spend: 98000,
      leads: 2240,
      ctr: 2.8,
      cpl: 44,
      roas: 5.1,
      status: "Active",
    },
    {
      name: "Organic SEO Hub",
      channel: "SEO",
      spend: 62000,
      leads: 1890,
      ctr: null,
      cpl: 33,
      roas: 6.2,
      status: "Active",
    },
    {
      name: "Referral Direct",
      channel: "Direct",
      spend: 28000,
      leads: 910,
      ctr: null,
      cpl: 31,
      roas: 7.4,
      status: "Active",
    },
    {
      name: "Legacy Display",
      channel: "Meta",
      spend: 45000,
      leads: 340,
      ctr: 0.9,
      cpl: 132,
      roas: 1.9,
      status: "Paused",
    },
  ],

  geoVsPaid: [
    { month: "Jan", geoTraffic: 4200, paidTraffic: 5100, totalLeads: 930 },
    { month: "Feb", geoTraffic: 4050, paidTraffic: 4880, totalLeads: 893 },
    { month: "Mar", geoTraffic: 4380, paidTraffic: 5520, totalLeads: 990 },
    { month: "Apr", geoTraffic: 4310, paidTraffic: 5340, totalLeads: 965 },
    { month: "May", geoTraffic: 4520, paidTraffic: 5680, totalLeads: 1020 },
    { month: "Jun", geoTraffic: 4680, paidTraffic: 5820, totalLeads: 1050 },
    { month: "Jul", geoTraffic: 4810, paidTraffic: 6010, totalLeads: 1082 },
    { month: "Aug", geoTraffic: 4720, paidTraffic: 5920, totalLeads: 1064 },
    { month: "Sep", geoTraffic: 4950, paidTraffic: 6180, totalLeads: 1113 },
    { month: "Oct", geoTraffic: 5080, paidTraffic: 6350, totalLeads: 1143 },
    { month: "Nov", geoTraffic: 5210, paidTraffic: 6480, totalLeads: 1169 },
    { month: "Dec", geoTraffic: 5340, paidTraffic: 6620, totalLeads: 1196 },
  ],
};

module.exports = { DASHBOARD_DATA };
