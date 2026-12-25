// Data for the "Piece rates at Lincoln Electric and Roy's machine shop" case study.
//
// Sources
// - Roy, D. (1952). Quota restriction and goldbricking in a machine shop.
//   American Journal of Sociology, 57(5), 427-442. Tables 1-4 are transcribed exactly.
// - Fast, N. and Berg, N. (1975). The Lincoln Electric Company. HBS case 9-376-028.
//   Exhibit 5B is transcribed exactly. Exhibits 3A, 3C and 5A are printed charts with no
//   underlying table, so those series were digitised by eye from the chart. Treat them as
//   approximate (roughly ±3 index points / ±0.1 percentage points).

const years = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/* ------------------------------------------------------------------ Roy */

export const ROY_BASE_RATE = 0.85; // guaranteed day rate, $ per hour
export const ROY_QUOTA = 1.25; // informal ceiling enforced by the work group, $ per hour

// Table 1 (all ten months) and Table 2 (two diary periods): production-piecework hours by
// 10-cent hourly earnings interval. Percent of piecework hours. Bins with no hours are 0.
export const earningsBins = [
  "5–14", "15–24", "25–34", "35–44", "45–54", "55–64", "65–74", "75–84",
  "85–94", "95–104", "105–114", "115–124", "125–134", "135–144", "145–154", "155–164", "165–174",
];
// Bin floor in cents, used to colour each bar by zone.
export const binFloor = [5, 15, 25, 35, 45, 55, 65, 75, 85, 95, 105, 115, 125, 135, 145, 155, 165];

export const earningsDist = {
  all: {
    label: "All ten months",
    note: "Nov 1944 – Aug 1945 · 1,350.9 piecework hours",
    hours: [3.0, 51.0, 49.8, 150.1, 144.5, 57.7, 63.8, 57.7, 51.2, 19.5, 17.9, 83.0, 496.3, 0, 0, 0, 1.5],
    pct: [0.2, 3.8, 3.7, 11.1, 10.7, 4.3, 4.7, 4.3, 3.8, 1.5, 1.3, 6.1, 36.7, 0, 0, 0, 0.1],
    unknownPct: 7.7,
    belowBasePct: 50.4,
  },
  p1: {
    label: "Learning: Nov – Feb",
    note: "Period 1 · 580.4 piecework hours",
    hours: [3.0, 13.5, 37.8, 93.0, 74.0, 43.1, 36.8, 49.0, 39.1, 9.7, 3.8, 18.0, 93.2, 0, 0, 0, 0],
    pct: [0.5, 2.3, 6.5, 16.0, 12.8, 7.4, 6.3, 8.5, 6.7, 1.7, 0.7, 3.1, 16.1, 0, 0, 0, 0],
    unknownPct: 11.4,
    belowBasePct: 71.7,
  },
  p2: {
    label: "Skilled: Mar – Aug",
    note: "Period 2 · 770.5 piecework hours",
    hours: [0, 37.5, 12.0, 57.1, 70.5, 14.6, 27.0, 8.7, 12.1, 9.8, 14.1, 65.0, 403.1, 0, 0, 0, 1.5],
    pct: [0, 4.9, 1.6, 7.4, 9.1, 1.9, 3.5, 1.1, 1.6, 1.3, 1.8, 8.4, 52.3, 0, 0, 0, 0.2],
    unknownPct: 4.9,
    belowBasePct: 34.4,
  },
} as const;
export type PeriodKey = keyof typeof earningsDist;

// Table 3: the 20 jobs where Roy found he could earn more than $1.30 an hour.
export type Job = { op: string; hours: number; max: number; waste: number; potential: number; atQuota: number; loss: number };
export const jobs: Job[] = [
  { op: "Pawls", hours: 157.9, max: 1.96, waste: 57.2, potential: 309.48, atQuota: 197.38, loss: 112.1 },
  { op: "Pedestals", hours: 120.5, max: 1.71, waste: 31.6, potential: 206.08, atQuota: 150.63, loss: 55.43 },
  { op: "NT bases", hours: 111.0, max: 2.55, waste: 56.9, potential: 283.05, atQuota: 138.75, loss: 144.3 },
  { op: "Con rods", hours: 94.4, max: 2.33, waste: 43.7, potential: 219.95, atQuota: 118.0, loss: 101.95 },
  { op: "Sockets", hours: 75.8, max: 1.76, waste: 21.8, potential: 133.41, atQuota: 94.75, loss: 38.66 },
  { op: "B. housings", hours: 46.0, max: 1.96, waste: 16.7, potential: 90.16, atQuota: 57.5, loss: 32.66 },
  { op: "Pinholes", hours: 37.7, max: 1.87, waste: 12.3, potential: 70.5, atQuota: 47.13, loss: 23.37 },
  { op: "Casings", hours: 28.5, max: 2.03, waste: 10.7, potential: 57.86, atQuota: 35.63, loss: 22.23 },
  { op: "Gear parts", hours: 24.0, max: 1.83, waste: 7.2, potential: 43.92, atQuota: 30.0, loss: 13.92 },
  { op: "Replacers", hours: 19.3, max: 2.2, waste: 8.4, potential: 42.46, atQuota: 24.13, loss: 18.33 },
  { op: "Spyglasses", hours: 18.0, max: 1.57, waste: 3.4, potential: 28.26, atQuota: 22.5, loss: 5.76 },
  { op: "R. sockets", hours: 14.9, max: 1.48, waste: 2.0, potential: 22.05, atQuota: 18.63, loss: 3.42 },
  { op: "Move. jaw", hours: 9.6, max: 1.99, waste: 3.5, potential: 19.1, atQuota: 12.0, loss: 7.1 },
  { op: "Ped. $8.90", hours: 7.0, max: 2.12, waste: 2.8, potential: 14.84, atQuota: 8.75, loss: 6.09 },
  { op: "Spot J1728", hours: 6.7, max: 1.91, waste: 2.3, potential: 12.8, atQuota: 8.38, loss: 4.42 },
  { op: "G. sockets", hours: 4.5, max: 2.53, waste: 2.3, potential: 11.39, atQuota: 5.63, loss: 5.76 },
  { op: "Ped. $5", hours: 4.3, max: 1.85, waste: 1.4, potential: 7.96, atQuota: 5.38, loss: 2.58 },
  { op: "CB hubs", hours: 4.1, max: 1.65, waste: 1.0, potential: 6.77, atQuota: 5.13, loss: 1.64 },
  { op: "SD cups", hours: 1.5, max: 1.89, waste: 0.5, potential: 2.84, atQuota: 1.88, loss: 0.96 },
  { op: "Bolts", hours: 0.8, max: 1.96, waste: 0.3, potential: 1.57, atQuota: 1.0, loss: 0.57 },
];
export const jobsTotals = { hours: 786.5, waste: 286.0, potential: 1584.43, atQuota: 983.18, loss: 601.25 };

// Table 4: quota hours loafed, March to August 1945.
export const loafing = [
  { month: "March", quotaHours: 69.3, loafed: 7.6, pct: 11.0, perDay: 0.88 },
  { month: "April", quotaHours: 76.3, loafed: 10.35, pct: 13.6, perDay: 1.09 },
  { month: "May", quotaHours: 69.8, loafed: 5.15, pct: 7.4, perDay: 0.59 },
  { month: "June", quotaHours: 83.5, loafed: 15.2, pct: 18.2, perDay: 1.46 },
  { month: "July", quotaHours: 84.8, loafed: 21.4, pct: 25.2, perDay: 2.02 },
  { month: "August", quotaHours: 85.9, loafed: 22.2, pct: 25.8, perDay: 2.06 },
];
export const loafingTotal = { quotaHours: 469.6, loafed: 81.9, pct: 17.4, perDay: 1.39 };

/* -------------------------------------------------------------- Lincoln */

// Exhibit 3C: productivity of production workers, index 1934 = 100 (digitised, approximate).
export const productivityYears = years(1934, 1971);
export const productivity = {
  lincoln: [
    100, 190, 198, 135, 185, 238, 270, 330, 385, 428, 423, 375, 312, 385, 390, 345, 410, 458, 400, 345,
    380, 470, 480, 437, 378, 447, 415, 455, 497, 538, 580, 607, 603, 553, 620, 688, 652, 718,
  ],
  manufacturing: [
    100, 108, 112, 104, 115, 125, 135, 148, 145, 150, 155, 148, 132, 135, 140, 145, 158, 160, 160, 165,
    170, 185, 192, 195, 200, 213, 220, 225, 235, 247, 258, 275, 278, 285, 288, 295, 305, 315,
  ],
  durable: [
    100, 110, 120, 108, 118, 128, 140, 150, 148, 160, 152, 140, 122, 128, 135, 140, 155, 160, 162, 182,
    178, 188, 190, 193, 205, 215, 222, 224, 232, 240, 268, 270, 282, 280, 282, 292, 302, 305,
  ],
};

// Exhibit 3A: selling price of Lincoln's 3/16" electrode vs wholesale price indexes, 1934 = 100
// (digitised, approximate).
export const prices = {
  lincoln: [
    100, 81, 78, 75, 69, 63, 57, 50, 49, 49, 49, 49, 55, 61, 67, 73, 68, 88, 89, 93,
    104, 105, 119, 121, 124, 127, 134, 127, 127, 126, 126, 118, 118, 118, 119, 125, 131, 138,
  ],
  commodities: [
    100, 115, 118, 127, 118, 115, 116, 128, 145, 152, 155, 158, 175, 205, 240, 232, 245, 268, 263, 258,
    258, 262, 275, 282, 284, 282, 282, 281, 282, 280, 282, 290, 298, 297, 303, 312, 322, 335,
  ],
  metals: [
    100, 102, 105, 115, 112, 110, 110, 112, 112, 113, 114, 118, 135, 175, 182, 190, 200, 215, 218, 222,
    228, 240, 255, 262, 265, 270, 272, 270, 270, 272, 278, 290, 295, 300, 305, 320, 340, 358,
  ],
};

// Exhibit 5A: monthly labour turnover, percent (digitised, approximate).
export const turnoverYears = years(1958, 1970);
export const turnover = {
  lincoln: [0.68, 0.57, 0.45, 0.3, 0.38, 0.37, 0.35, 0.38, 0.53, 0.45, 0.45, 0.62, 0.47],
  electrical: [3.5, 3.2, 3.5, 3.3, 3.3, 3.4, 3.2, 3.1, 3.8, 4.0, 3.8, 4.0, 4.3],
  manufacturing: [4.1, 4.1, 4.3, 4.0, 4.1, 3.9, 3.9, 4.1, 4.6, 4.6, 4.6, 4.9, 4.8],
};

// Exhibit 5B: employees by years of service, 1975 (exact). Total 2,365.
export const tenure = [
  { label: "Under 2 years", n: 464, guaranteed: false }, // 153 under 1 year + 311 with 1 year
  { label: "2–5 years", n: 418, guaranteed: true },
  { label: "6–10 years", n: 545, guaranteed: true },
  { label: "11–20 years", n: 439, guaranteed: true },
  { label: "21+ years", n: 499, guaranteed: true },
];

/* ------------------------------------------------------- comparison levers */

export const levers = [
  {
    key: "ratchet",
    title: "Protection from the ratchet",
    question: "If I show management how fast I can really work, what happens to my rate?",
    lincoln:
      "A piece price could not be cut just because a worker earned too much. It changed only if management changed the method, and workers could challenge any rate and have the job retimed.",
    lincolnCite: "Fast & Berg, pp. 5–6",
    roy:
      "Everyone expected a cut. Workers believed even small tooling changes would be used as a pretext to retime a job, so high output was treated as information that would be used against them.",
    royCite: "Roy, pp. 430–431",
    takeaway: "A rule only protects people who believe the exceptions won't be used against them.",
  },
  {
    key: "margin",
    title: "Reward for the next unit",
    question: "Does one more piece put one more cent in my pocket?",
    lincoln:
      "Most factory workers had no hourly wage at all. Every acceptable piece raised pay, and defective work wasn't paid until it was fixed on the worker's own time.",
    lincolnCite: "Fast & Berg, pp. 5–6",
    roy:
      "Below the 85-cent guarantee, extra output earned nothing. On poorly priced 'stinkers' a small reachable premium often wasn't worth the effort, so workers held back.",
    royCite: "Roy, pp. 436–437",
    takeaway: "A guarantee isn't the problem by itself. It flattens the reward curve wherever prices are set badly.",
  },
  {
    key: "security",
    title: "Job security",
    question: "If we all get more efficient, does someone lose their job?",
    lincoln:
      "Anyone with two years' service was guaranteed at least 30 of 40 hours a week. No layoffs since 1951. In return, workers accepted reassignment and overtime.",
    lincolnCite: "Fast & Berg, pp. 6–7",
    roy:
      "No comparable package is described. Roy's account doesn't show layoff fear as the main motive, but nothing protected workers from efficiency gains either.",
    royCite: "Roy, 1952",
    takeaway: "Efficiency is easier to want when it can't cost you your job.",
  },
  {
    key: "multitask",
    title: "Rewarding more than output",
    question: "Am I paid to help others, keep quality up and suggest ideas?",
    lincoln:
      "The year-end bonus averaged about 90% of wages in 1974, split by merit ratings on dependability, quality, output, and ideas and cooperation. Ratings ranged from 45 to 160.",
    lincolnCite: "Fast & Berg, pp. 6–7",
    roy:
      "Pay depended on pieces alone, so the work group became the only place where cooperation was rewarded, and it rewarded restriction.",
    royCite: "Roy, pp. 437–440",
    takeaway: "Pure output pay solves one incentive problem and creates another when the job has more than one dimension.",
  },
  {
    key: "voice",
    title: "Voice and trust",
    question: "If a rate is wrong, can I fix it without hiding my real output?",
    lincoln:
      "An elected Advisory Board met senior management regularly. Minutes were posted and management replied to each issue, including piecework disputes.",
    lincolnCite: "Fast & Berg, pp. 9, 26–27",
    roy:
      "The only lever was collective: enforce the ceiling, fight low prices by slowing down, and hide capacity from the time-study man.",
    royCite: "Roy, pp. 430–431, 437–440",
    takeaway: "Both groups had solidarity. The incentives decided whether it pushed output up or held it down.",
  },
];
