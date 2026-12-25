// Copy for the RetailIQ animation on the home page (components/RetailIQFlow.tsx).
// It follows one made-up product through the pipeline, in the same order as `pipeline` in data/projects.ts.
// The steps match https://github.com/swiftcynic/retailiq and the figures agree from one step to the next.
// The last week sells 4, 5, 5, 4, 6, 9 and 9 units (42 in total, 6 a day) and the forecast is 49 units, or 7 a day.
// The order is one week of delivery (49) plus three days of safety stock (21), less 20 on the shelf, which makes 50.

export type StageCopy = {
  title: string;
  phases: [string, string, string]; // what comes in, what changes, what comes out
};

export const phaseNames = ["What comes in", "What changes", "What comes out"] as const;

export const retailiqStages: StageCopy[] = [
  {
    title: "The sales files are turned into a simple daily list",
    phases: [
      "The original file keeps each product on one very long row, with a separate column for every day of sales.",
      "Each of those columns is turned into its own row, and codes such as d_1 are replaced with real calendar dates.",
      "The result is a tidy list that shows how many units each product sold in each store on each day.",
    ],
  },
  {
    title: "The daily list is stored safely in Snowflake",
    phases: [
      "The list arrives in small batches, and the Snowflake table may already hold older rows for the same product.",
      "Each batch waits in a temporary table while the older rows for that product are cleared out.",
      "The new rows take their place, so loading the same file twice never counts a sale twice.",
    ],
  },
  {
    title: "The data has to pass four checks before it is used",
    phases: [
      "The stored sales are read exactly as they are, and nothing is edited at this step.",
      "Snowflake looks through every row for gaps, impossible numbers and days that appear twice.",
      "The data moves on only when all four checks pass. If one fails, the whole run stops here.",
    ],
  },
  {
    title: "Past sales are summarised into useful clues",
    phases: [
      "The step begins with the daily sales of one product over the last 28 days.",
      "Snowpark looks back over those days to find averages and earlier sales, and it never looks at the future.",
      "Each product now has a short set of clues that describe how it has been selling lately.",
    ],
  },
  {
    title: "A model learns to turn those clues into a forecast",
    phases: [
      "The model studies clues from past days together with what was really sold in the week that followed.",
      "XGBoost adds up 250 small decision trees, and each one corrects a little of the error left by the others.",
      "It predicts the total for the next seven days, which is then compared with a simple guess based on last week.",
    ],
  },
  {
    title: "Every forecast is saved with a record of its origin",
    phases: [
      "The model hands over one number for each product in each store.",
      "The dates it covers and a fingerprint of the exact model that made it are attached to the number.",
      "The forecasts are saved in Snowflake, and running the same model again updates the row instead of copying it.",
    ],
  },
  {
    title: "The forecast becomes something a store can act on",
    phases: [
      "The dashboard reads the saved forecast for a product straight from Snowflake.",
      "It draws the forecast beside recent weeks of real sales, so anyone can judge whether it looks sensible.",
      "Enter the stock you have and the delivery time, and it suggests how many units to order.",
    ],
  },
];
