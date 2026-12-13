export type CompanySystem = {
  company: string;
  role: string;
  dates: string;
  location: string;
  summary: string;
  architecture: string;
  impact: string[];
  tags: string[];
  visual?: {
    logo?: {
      src: string;
      alt: string;
    };
    caption: string;
    products: {
      name: string;
      context: string;
      image?: string;
      accent?: string;
    }[];
  };
};

export type PersonalSystem = {
  name: string;
  status: string;
  summary: string;
  proof: string[];
  tags: string[];
  href?: string;
};

export type GithubLab = {
  area: string;
  intent: string;
  repos: {
    name: string;
    href: string;
    note: string;
    type: "Original" | "Fork / implementation lab";
  }[];
};

export const companySystems: CompanySystem[] = [
  {
    company: "Pets Choice",
    role: "Senior AI Data Engineer",
    dates: "Nov 2024 to present",
    location: "Blackburn, UK",
    summary:
      "I built a Snowflake Iceberg lakehouse that brings together data from 1,389 retail outlets. Sales and finance teams can now ask questions about margins and rebates in plain English.",
    architecture:
      "I used Azure Data Factory and dbt to combine sales, finance, procurement and operations data. I defined the business terms that Snowflake agents use and built evaluations to check their answers.",
    impact: [
      "I built a Snowflake Cortex Document AI pipeline to extract pricing and rebate terms from supplier agreements.",
      "We launched self-service analytics in under eight weeks. Reusable deployment steps and validation checks cut pipeline deployment time from three days to under two hours.",
    ],
    tags: [
      "Snowflake",
      "Iceberg",
      "dbt",
      "Cortex Search",
      "Cortex Analyst",
      "Cortex Agent",
      "Streamlit",
      "Snowflake Intelligence",
    ],
    visual: {
      logo: {
        src: "https://www.petschoice.co.uk/wp-content/themes/petschoice/assets/images/logo.png",
        alt: "Pets Choice logo",
      },
      caption:
        "The platform supports commercial questions across real consumer-product brands, not abstract demo data.",
      products: [
        {
          name: "Webbox",
          context: "Sales, customer, brand and SKU performance",
          image:
            "https://www.petschoice.co.uk/wp-content/uploads/2024/06/logo-webbox-new.png",
        },
        {
          name: "Bob Martin",
          context: "Finance, COGS, royalties and product-division logic",
          image:
            "https://www.petschoice.co.uk/wp-content/uploads/2024/06/logo-bobmartin.png",
        },
        {
          name: "TastyBone",
          context: "Brand-level revenue, margin and trade-spend analysis",
          image:
            "https://www.petschoice.co.uk/wp-content/uploads/2024/06/logo-tastybone.png",
        },
        {
          name: "Felight",
          context: "Product, channel and customer reporting surfaces",
          image:
            "https://www.petschoice.co.uk/wp-content/uploads/2024/06/logo-felight.png",
        },
      ],
    },
  },
  {
    company: "Tenacium DC",
    role: "Data Engineer (Tech Lead)",
    dates: "Jul 2023 to Oct 2024",
    location: "London, UK",
    summary:
      "I led a team of four and designed pipelines that processed over 50 million events a day. Three production machine learning models used the resulting datasets.",
    architecture:
      "I used Kafka and Spark Structured Streaming on Databricks. I added checks with Great Expectations before each dataset went live.",
    impact: [
      "Pipeline failures fell by 90%. Architecture reviews and shared engineering standards helped cut production bugs by 60%.",
    ],
    tags: [
      "Databricks",
      "Delta Lake",
      "Kafka",
      "Spark Streaming",
      "Great Expectations",
    ],
  },
  {
    company: "Everest",
    role: "Data Engineer",
    dates: "Feb 2020 to Aug 2022",
    location: "Chennai, India",
    summary:
      "I built datasets that helped product teams understand when more than 50,000 users activated, returned and converted.",
    architecture:
      "I standardised how the product and marketing teams measured exposure, conversion and retention in A/B tests.",
    impact: [
      "Analysis time fell from weeks to days. The work contributed to a 25% increase in conversion rate.",
    ],
    tags: ["Databricks", "PySpark", "Medallion", "Spark Optimisation"],
  },
  {
    company: "Orkash Services",
    role: "Data Analyst",
    dates: "Aug 2018 to Jan 2020",
    location: "Delhi, India",
    summary:
      "I designed reporting models for pipelines that processed over 100 GB a day. Reports took 60% less time to generate.",
    architecture:
      "I organised the reporting tables into Kimball star schemas and scheduled recurring jobs with Airflow and cron.",
    impact: [],
    tags: ["Kimball", "Star Schema", "Airflow", "SQL"],
  },
];

export const personalSystems: PersonalSystem[] = [
  {
    name: "London Nervous System",
    status: "Personal system in progress",
    summary:
      "A broader city-intelligence direction: turning fragmented London signals into local, decision-ready intelligence.",
    proof: [
      "Planned as the umbrella for rental intelligence, postcode-level signals, and future urban data products.",
      "Positioned as independent product-building proof rather than an employer case study.",
    ],
    tags: ["City Intelligence", "Product Thinking", "Data Ingestion"],
  },
  {
    name: "London Rental Intelligence Platform",
    status: "Personal project / london.rent / 2026",
    summary:
      "A rental intelligence platform prototype with 130+ planned/live data ingestors, automated failure recovery, and postcode-level rent pressure scoring across a 500m grid.",
    proof: [
      "Shows live ingestion, recovery paths, local scoring, and product thinking.",
      "Needs deployment/GitHub proof before it becomes a flagship public case study.",
    ],
    tags: [
      "Live Ingestion",
      "Failure Recovery",
      "Scoring",
      "Geospatial Analysis",
    ],
  },
  {
    name: "AI Analytics Systems Lab",
    status: "Applied exploration",
    summary:
      "A practical lab for RAG pipelines, MCP, vector databases, Snowflake Cortex, Snowflake Intelligence, and LLM tooling.",
    proof: [
      "Frame as careful AI systems exploration over trusted data, not production adoption.",
      "Best used to show trajectory into AI engineering once examples are implemented and documented.",
    ],
    tags: ["RAG", "MCP", "Vector Databases", "Snowflake Cortex"],
  },
];

export const githubLabs: GithubLab[] = [
  {
    area: "Data engineering and cloud pipelines",
    intent:
      "Public implementation trail across cloud ingestion, streaming, Spark, dbt, and orchestration.",
    repos: [
      {
        name: "Azure-Databricks-Project",
        href: "https://github.com/karanmrn/Azure-Databricks-Project",
        note: "Azure Data Factory, Data Lake, Databricks, Spark, Synapse, and Power BI pattern.",
        type: "Original",
      },
      {
        name: "Kafka-Real-Time-Stock-Market-Project",
        href: "https://github.com/karanmrn/Kafka-Real-Time-Stock-Market-Project",
        note: "Kafka producer/consumer pattern with AWS S3 and Athena-style analytics.",
        type: "Original",
      },
      {
        name: "TaskDE",
        href: "https://github.com/karanmrn/TaskDE",
        note: "Data cleaning, feature engineering, and gold-standard dataset work.",
        type: "Original",
      },
    ],
  },
  {
    area: "Data science and experimentation",
    intent:
      "Foundational notebooks showing experimentation, EDA, forecasting, and behavioural analysis.",
    repos: [
      {
        name: "A-B-testing",
        href: "https://github.com/karanmrn/A-B-testing",
        note: "Experiment-analysis foundation connected to product analytics interests.",
        type: "Original",
      },
      {
        name: "TimeSeriesForecasting",
        href: "https://github.com/karanmrn/TimeSeriesForecasting",
        note: "ARIMA and SARIMA forecasting practice.",
        type: "Original",
      },
      {
        name: "RedditScrapper",
        href: "https://github.com/karanmrn/RedditScrapper",
        note: "API/data collection and exploratory analysis pattern.",
        type: "Original",
      },
    ],
  },
  {
    area: "Machine learning foundations",
    intent:
      "Classical ML work across classification, anomaly detection, regression, and recommendation patterns.",
    repos: [
      {
        name: "HousePricePrediction",
        href: "https://github.com/karanmrn/HousePricePrediction",
        note: "Regression lifecycle across analysis, feature engineering, feature selection, model building, and deployment framing.",
        type: "Original",
      },
      {
        name: "CreditFraudDetection",
        href: "https://github.com/karanmrn/CreditFraudDetection",
        note: "Imbalanced anomaly detection with fraud data.",
        type: "Original",
      },
      {
        name: "Breast-Cancer-Detection",
        href: "https://github.com/karanmrn/Breast-Cancer-Detection",
        note: "Classification model comparison and evaluation practice.",
        type: "Original",
      },
    ],
  },
  {
    area: "AI systems and implementation labs",
    intent:
      "Forks and experiments that will become implementation proof as they are rebuilt and documented.",
    repos: [
      {
        name: "LLMSeniorDE",
        href: "https://github.com/karanmrn/LLMSeniorDE",
        note: "Early LLM/data-engineering experiment.",
        type: "Original",
      },
      {
        name: "llm-zoomcamp",
        href: "https://github.com/karanmrn/llm-zoomcamp",
        note: "Q&A and LLM systems learning trail.",
        type: "Fork / implementation lab",
      },
      {
        name: "openai-cookbook",
        href: "https://github.com/karanmrn/openai-cookbook",
        note: "Reference implementation base for OpenAI API patterns.",
        type: "Fork / implementation lab",
      },
    ],
  },
];

export const characterNotes = [
  "I finished an MSc in Data Science and Analytics at Cardiff University, which gives the AI and ML work a real analytical base.",
  "I follow systems outside work too: Formula 1 strategy, basketball spacing, music scenes, and how groups coordinate under pressure.",
  "That shows up in how I think about platforms: incentives, feedback loops, constraints, and the decisions a system makes easy or hard.",
];
