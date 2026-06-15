import "dotenv/config";
import cors from "cors";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const PORT = Number(process.env.PORT || 8002);
const SPRING_API_URL = (process.env.SPRING_API_URL || "http://localhost:8080/api").replace(/\/$/, "");
const MONGODB_PORT = process.env.MONGODB_PORT || "atlas";
const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://admin:admin@cluster0.ayji9ke.mongodb.net/plandb?retryWrites=true&w=majority&appName=Cluster0";
const APP_JWT_SECRET = process.env.APP_JWT_SECRET || "local-development-jwt-secret-key-32-chars-minimum";

const app = express();
let mongoStatus = "disconnected";

app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  credentials: true
}));
app.use(express.json());

const planDescriptionSchema = new mongoose.Schema({
  planId: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  benefits: [String],
  idealFor: [String],
  keywords: [String]
}, { collection: "plan_descriptions", timestamps: true });

const planEmbeddingSchema = new mongoose.Schema({
  planId: { type: Number, required: true, unique: true },
  terms: { type: Map, of: Number, required: true },
  sourceText: { type: String, required: true }
}, { collection: "plan_embeddings", timestamps: true });

const subscriptionLogSchema = new mongoose.Schema({
  userId: Number,
  subscriptionId: Number,
  action: { type: String, required: true },
  message: { type: String, required: true },
  source: { type: String, default: "node-server" },
  createdAt: { type: Date, default: Date.now }
}, { collection: "subscription_logs" });

const PlanDescription = mongoose.model("PlanDescription", planDescriptionSchema);
const PlanEmbedding = mongoose.model("PlanEmbedding", planEmbeddingSchema);
const MongoSubscriptionLog = mongoose.model("MongoSubscriptionLog", subscriptionLogSchema);

const seedDescriptions = [
  {
    planId: 1,
    name: "Monthly Plan",
    description: "Flexible monthly access for users who want a low-commitment subscription.",
    benefits: ["Affordable entry price", "Monthly renewal", "Easy cancellation"],
    idealFor: ["students", "individuals", "short term users"],
    keywords: ["affordable", "basic", "monthly", "flexible", "low cost"]
  },
  {
    planId: 2,
    name: "6 Months Plan",
    description: "Balanced plan for users who want premium value without paying for a full year.",
    benefits: ["Better value", "Plan changes", "Medium term commitment"],
    idealFor: ["families", "regular users", "premium users"],
    keywords: ["popular", "premium", "benefits", "six months", "value"]
  },
  {
    planId: 3,
    name: "Yearly Plan",
    description: "Maximum benefits and best long-term value for committed users.",
    benefits: ["Maximum savings", "Priority options", "Detailed activity logs"],
    idealFor: ["business users", "power users", "long term users"],
    keywords: ["maximum benefits", "yearly", "best value", "premium", "savings"]
  }
];

function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

function tokenize(text = "") {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((term) => term.length > 1);
}

function vectorize(text) {
  return tokenize(text).reduce((terms, term) => {
    terms[term] = (terms[term] || 0) + 1;
    return terms;
  }, {});
}

function cosineSimilarity(left, right) {
  const leftEntries = Object.entries(left);
  const rightEntries = Object.entries(right);
  const rightMap = new Map(rightEntries);
  const dot = leftEntries.reduce((sum, [term, weight]) => sum + weight * (rightMap.get(term) || 0), 0);
  const leftNorm = Math.sqrt(leftEntries.reduce((sum, [, weight]) => sum + weight * weight, 0));
  const rightNorm = Math.sqrt(rightEntries.reduce((sum, [, weight]) => sum + weight * weight, 0));
  return leftNorm && rightNorm ? dot / (leftNorm * rightNorm) : 0;
}

function termsToObject(terms) {
  if (!terms) {
    return {};
  }
  if (terms instanceof Map) {
    return Object.fromEntries(terms);
  }
  return terms;
}

function descriptionText(description) {
  return [
    description.name,
    description.description,
    ...(description.benefits || []),
    ...(description.idealFor || []),
    ...(description.keywords || [])
  ].join(" ");
}

async function seedMongoCollections() {
  if (!isMongoConnected()) {
    return;
  }

  for (const description of seedDescriptions) {
    await PlanDescription.updateOne(
      { planId: description.planId },
      { $setOnInsert: description },
      { upsert: true }
    );

    const sourceText = descriptionText(description);
    await PlanEmbedding.updateOne(
      { planId: description.planId },
      { $set: { terms: vectorize(sourceText), sourceText } },
      { upsert: true }
    );
  }
}

async function springRequest(method, path, { body, headers = {}, query } = {}) {
  const url = new URL(`${SPRING_API_URL}${path}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value));
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...headers
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (error) {
    const unavailable = new Error(`Spring Boot backend unavailable: ${error.message}`);
    unavailable.status = 503;
    throw unavailable;
  }

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!response.ok) {
    const message = data?.detail || data?.message || data?.error || text || "Request failed";
    const requestError = new Error(message);
    requestError.status = response.status;
    throw requestError;
  }
  return data;
}

function authHeaders(req) {
  const authorization = req.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) {
    const error = new Error("Missing bearer token");
    error.status = 401;
    throw error;
  }

  const token = authorization.slice("Bearer ".length);
  try {
    jwt.verify(token, APP_JWT_SECRET);
  } catch {
    const error = new Error("Invalid or expired bearer token");
    error.status = 401;
    throw error;
  }

  return { Authorization: authorization };
}

async function mergePlanDescriptions(plans) {
  if (!isMongoConnected()) {
    const byPlanId = new Map(seedDescriptions.map((description) => [description.planId, description]));
    return plans.map((plan) => {
      const description = byPlanId.get(Number(plan.id));
      if (!description) {
        return plan;
      }
      return {
        ...plan,
        longDescription: description.description || plan.longDescription,
        features: description.benefits?.length ? description.benefits : plan.features,
        tags: description.keywords?.length ? description.keywords : plan.tags,
        idealFor: description.idealFor || []
      };
    });
  }

  const descriptions = await PlanDescription.find({
    planId: { $in: plans.map((plan) => Number(plan.id)) }
  }).lean();
  const byPlanId = new Map(descriptions.map((description) => [description.planId, description]));

  return plans.map((plan) => {
    const description = byPlanId.get(Number(plan.id));
    if (!description) {
      return plan;
    }
    return {
      ...plan,
      longDescription: description.description || plan.longDescription,
      features: description.benefits?.length ? description.benefits : plan.features,
      tags: description.keywords?.length ? description.keywords : plan.tags,
      idealFor: description.idealFor || []
    };
  });
}

async function semanticPlanSearch(query) {
  const plans = await springRequest("GET", "/plans");
  if (!query.trim()) {
    return mergePlanDescriptions(plans);
  }

  const queryVector = vectorize(query);
  const embeddings = isMongoConnected()
    ? await PlanEmbedding.find().lean()
    : seedDescriptions.map((description) => ({
        planId: description.planId,
        terms: vectorize(descriptionText(description))
      }));
  const rankedIds = embeddings
    .map((embedding) => ({
      planId: embedding.planId,
      score: cosineSimilarity(queryVector, termsToObject(embedding.terms))
    }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .map((item) => item.planId);

  const fallbackMatches = await springRequest("GET", "/plans/search", { query: { q: query } });
  const byId = new Map(plans.map((plan) => [Number(plan.id), plan]));
  fallbackMatches.forEach((plan) => byId.set(Number(plan.id), plan));

  const ordered = [
    ...rankedIds.map((planId) => byId.get(planId)).filter(Boolean),
    ...fallbackMatches.filter((plan) => !rankedIds.includes(Number(plan.id)))
  ];

  return mergePlanDescriptions(ordered);
}

async function saveServerLog(action, message, payload = {}) {
  if (!isMongoConnected()) {
    return;
  }

  await MongoSubscriptionLog.create({
    action,
    message,
    userId: payload.user?.id,
    subscriptionId: payload.id
  });
}

app.get("/health", async (req, res) => {
  res.json({
    status: "ok",
    port: PORT,
    springApiUrl: SPRING_API_URL,
    mongodbPort: MONGODB_PORT,
    mongodbMode: MONGODB_URI.startsWith("mongodb+srv://") ? "atlas" : "local",
    mongo: mongoStatus,
    jwtSecretConfigured: APP_JWT_SECRET !== "local-development-jwt-secret-key-32-chars-minimum"
  });
});

app.post("/auth/register", async (req, res, next) => {
  try {
    res.json(await springRequest("POST", "/auth/register", { body: req.body }));
  } catch (error) {
    next(error);
  }
});

app.post("/auth/login", async (req, res, next) => {
  try {
    res.json(await springRequest("POST", "/auth/login", { body: req.body }));
  } catch (error) {
    next(error);
  }
});

app.get("/me", async (req, res, next) => {
  try {
    res.json(await springRequest("GET", "/auth/me", { headers: authHeaders(req) }));
  } catch (error) {
    next(error);
  }
});

app.get("/plans", async (req, res, next) => {
  try {
    const plans = await springRequest("GET", "/plans");
    res.json(await mergePlanDescriptions(plans));
  } catch (error) {
    next(error);
  }
});

app.get("/plans/search", async (req, res, next) => {
  try {
    res.json(await semanticPlanSearch(String(req.query.q || "")));
  } catch (error) {
    next(error);
  }
});

app.get("/subscriptions", async (req, res, next) => {
  try {
    const data = await springRequest("GET", "/subscriptions", { headers: authHeaders(req) });
    const active = data.find((subscription) => subscription.status === "ACTIVE");
    if (active) {
      await saveServerLog("STATUS_CHECKED", "Subscription status viewed.", active);
    }
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.post("/subscriptions", async (req, res, next) => {
  try {
    const data = await springRequest("POST", "/subscriptions", { body: req.body, headers: authHeaders(req) });
    await saveServerLog("CREATED", `Subscribed to ${data.plan?.name || "selected plan"}.`, data);
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.put("/subscriptions/change", async (req, res, next) => {
  try {
    const data = await springRequest("PUT", "/subscriptions/change", { body: req.body, headers: authHeaders(req) });
    await saveServerLog("PLAN_CHANGED", `Changed active plan to ${data.plan?.name || "selected plan"}.`, data);
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.put("/subscriptions/cancel", async (req, res, next) => {
  try {
    const data = await springRequest("PUT", "/subscriptions/cancel", { headers: authHeaders(req) });
    await saveServerLog("CANCELLED", "Subscription cancelled by user.", data);
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.get("/subscriptions/logs", async (req, res, next) => {
  try {
    if (!isMongoConnected()) {
      res.json([]);
      return;
    }

    const user = await springRequest("GET", "/auth/me", { headers: authHeaders(req) });
    const mongoLogs = await MongoSubscriptionLog.find({ userId: user.id }).sort({ createdAt: -1 }).limit(20).lean();
    res.json(
      mongoLogs.map((log) => ({
        id: log._id.toString(),
        subscriptionId: log.subscriptionId,
        action: log.action,
        message: log.message,
        createdAt: log.createdAt
      }))
    );
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, _next) => {
  res.status(error.status || 500).json({ message: error.message || "Request failed" });
});

async function connectMongo() {
  mongoStatus = "connecting";
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    mongoStatus = "connected";
    await seedMongoCollections();
    console.log(`MongoDB connected (${MONGODB_URI.startsWith("mongodb+srv://") ? "Atlas SRV" : `port ${MONGODB_PORT}`})`);
  } catch (error) {
    mongoStatus = "disconnected";
    console.warn(`MongoDB unavailable (${MONGODB_URI.startsWith("mongodb+srv://") ? "Atlas SRV" : `port ${MONGODB_PORT}`}): ${error.message}`);
  }
}

async function start() {
  app.listen(PORT, () => {
    console.log(`Node.js server running on http://localhost:${PORT}`);
  });
  await connectMongo();
}

start().catch((error) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
