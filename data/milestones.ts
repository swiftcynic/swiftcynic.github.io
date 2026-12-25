// Milestones on the hero timeline (components/MilestoneSpiral.tsx), in date order.
// `at` is the date as a decimal year; whole or half years are used where only the year is documented.
// `short` is the label on the chart. Keep it under about 16 characters, or it can run into the next one.

export type Field = "origin" | "data" | "ai";

export type Milestone = {
  at: number;
  field: Field;
  short: string;
  title: string;
  text: string;
  /** Put the chart label before the dot when the next milestone is too close behind it. */
  labelBefore?: boolean;
};

export const milestones: Milestone[] = [
  { at: 1945.94, field: "origin", short: "ENIAC", title: "ENIAC starts work", text: "The first general-purpose electronic computer runs its first practical calculations in Pennsylvania." },
  { at: 1950.8, field: "ai", short: "Turing test", title: "Alan Turing asks if machines can think", text: "His paper proposes a conversation test for machine intelligence that people still argue about." },
  { at: 1951.45, field: "data", short: "Magnetic tape", title: "UNIVAC I stores data on tape", text: "It is the first commercial computer with tape storage, so data no longer has to live on punched cards." },
  { at: 1956.5, field: "ai", short: "Dartmouth", title: "Artificial intelligence gets its name", text: "A summer workshop at Dartmouth College brings the founders of the field together." },
  { at: 1956.7, field: "data", short: "Hard disk", title: "IBM ships the first hard disk drive", text: "RAMAC can jump straight to any record, where tape had to be read from start to finish." },
  { at: 1958.5, field: "ai", short: "Perceptron", title: "Frank Rosenblatt builds the perceptron", text: "This early neural network learns from examples and becomes an ancestor of modern deep learning." },
  { at: 1964.5, field: "data", short: "First DBMS", title: "Charles Bachman's database is released", text: "The Integrated Data Store lets many programs at General Electric share one managed set of data." },
  { at: 1966.0, field: "ai", short: "ELIZA", title: "ELIZA holds a conversation", text: "Joseph Weizenbaum's chatbot at MIT convinces some people that it understands them." },
  { at: 1970.45, field: "data", short: "Relational model", title: "Edgar Codd describes the relational model", text: "Data can now be organised in tables and queried without knowing how it is stored." },
  { at: 1974.4, field: "data", short: "SQL", title: "SQL is introduced as SEQUEL", text: "Donald Chamberlin and Raymond Boyce design a query language that reads almost like English." },
  { at: 1979.5, field: "data", short: "Oracle", title: "Oracle sells the first commercial SQL database", text: "Relational databases leave the research lab and start running businesses." },
  { at: 1986.77, field: "ai", short: "Backpropagation", title: "Backpropagation becomes popular", text: "Rumelhart, Hinton and Williams show how networks with many layers can learn from their errors." },
  { at: 1988.1, field: "data", short: "Data warehouse", title: "The data warehouse is described at IBM", text: "Barry Devlin and Paul Murphy propose one place where business data is kept for analysis." },
  { at: 1989.5, field: "ai", short: "Convolutional nets", title: "Convolutional networks read handwriting", text: "Yann LeCun and colleagues teach a network to recognise digits directly from images." },
  { at: 1996.1, field: "data", short: "Star schema", title: "Ralph Kimball publishes his warehouse toolkit", text: "Facts and dimensions become the everyday vocabulary of analytics teams." },
  { at: 1997.36, field: "ai", short: "Deep Blue", title: "Deep Blue beats Garry Kasparov", text: "IBM's machine wins a chess match against the reigning world champion." },
  { at: 2001.8, field: "ai", short: "Random forests", title: "Leo Breiman introduces random forests", text: "Combining many decision trees gives a dependable method that data scientists still reach for." },
  { at: 2004.93, field: "data", short: "MapReduce", title: "Google publishes MapReduce", text: "The paper explains how to process huge datasets across thousands of ordinary machines.", labelBefore: true },
  { at: 2006.25, field: "data", short: "Hadoop", title: "Hadoop has its first release", text: "Open-source software brings large-scale data processing to every company." },
  { at: 2009.47, field: "ai", short: "ImageNet", title: "ImageNet is released", text: "Fei-Fei Li's team labels millions of pictures and gives computer vision a shared benchmark." },
  { at: 2010.2, field: "data", short: "Spark", title: "Apache Spark becomes open source", text: "A Berkeley research project makes distributed processing much faster by working in memory." },
  { at: 2011.03, field: "data", short: "Kafka", title: "LinkedIn open-sources Kafka", text: "Companies can now treat their data as a continuous stream of events." },
  { at: 2012.75, field: "ai", short: "AlexNet", title: "AlexNet wins the ImageNet challenge", text: "A deep neural network trained on graphics cards beats every rival by a wide margin." },
  { at: 2014.45, field: "ai", short: "GANs", title: "Ian Goodfellow invents GANs", text: "Two networks compete with each other, and computers begin to generate believable images." },
  { at: 2015.48, field: "data", short: "Snowflake", title: "Snowflake opens to everyone", text: "Its cloud warehouse separates storage from computing, so each can grow independently.", labelBefore: true },
  { at: 2016.2, field: "ai", short: "AlphaGo", title: "AlphaGo beats Lee Sedol", text: "DeepMind's system wins at Go, a game long considered too intuitive for computers." },
  { at: 2016.21, field: "data", short: "dbt", title: "Work on dbt begins", text: "Analysts start building data models with version control and tests, as software engineers do." },
  { at: 2017.45, field: "ai", short: "Transformer", title: "Google introduces the transformer", text: "A paper called Attention Is All You Need lays the foundation for today's language models." },
  { at: 2019.31, field: "data", short: "Delta Lake", title: "Databricks open-sources Delta Lake", text: "Reliable transactions arrive for the files that sit in a data lake." },
  { at: 2020.4, field: "ai", short: "GPT-3", title: "OpenAI releases GPT-3", text: "With 175 billion parameters, it can handle new tasks after seeing only a few examples." },
  { at: 2021.05, field: "data", short: "Lakehouse", title: "The lakehouse is set out in a paper", text: "Researchers argue that one open platform can serve both analytics and machine learning." },
  { at: 2022.91, field: "ai", short: "ChatGPT", title: "ChatGPT reaches the public", text: "Anyone with a browser can now talk to a large language model." },
  { at: 2024.7, field: "ai", short: "Reasoning models", title: "OpenAI previews its o1 reasoning model", text: "Models begin to spend time thinking through a problem before they answer." },
  { at: 2024.9, field: "data", short: "MCP", title: "Anthropic opens the Model Context Protocol", text: "AI systems get one standard way to reach the files, databases and tools that hold our data." },
];
