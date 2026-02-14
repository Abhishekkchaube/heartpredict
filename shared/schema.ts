
import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === Users Table (Handles Patients, Doctors, and Admins) ===
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["patient", "doctor", "admin"] }).notNull().default("patient"),
  fullName: text("full_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  // Doctor specific fields
  specialization: text("specialization"),
  // Patient specific fields
  age: integer("age"),
  gender: text("gender"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === Heart Disease Predictions ===
export const predictions = pgTable("predictions", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").references(() => users.id).notNull(),
  // Medical Parameters
  age: integer("age").notNull(),
  sex: integer("sex").notNull(), // 1 = male, 0 = female
  cp: integer("cp").notNull(), // Chest pain type
  trestbps: integer("trestbps").notNull(), // Resting blood pressure
  chol: integer("chol").notNull(), // Cholesterol
  fbs: integer("fbs").notNull(), // Fasting blood sugar > 120 mg/dl
  restecg: integer("restecg").notNull(), // Resting electrocardiographic results
  thalach: integer("thalach").notNull(), // Maximum heart rate achieved
  exang: integer("exang").notNull(), // Exercise induced angina
  oldpeak: decimal("oldpeak").notNull(), // ST depression induced by exercise
  slope: integer("slope").notNull(), // Slope of the peak exercise ST segment
  ca: integer("ca").notNull(), // Number of major vessels (0-3) colored by flourosopy
  thal: integer("thal").notNull(), // 3 = normal; 6 = fixed defect; 7 = reversable defect
  
  // Result
  predictionResult: text("prediction_result").notNull(), // "Low Risk", "High Risk", etc.
  confidenceScore: decimal("confidence_score"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === Feedback ===
export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === Datasets (Admin uploaded) ===
export const datasets = pgTable("datasets", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  description: text("description"),
  uploadDate: timestamp("upload_date").defaultNow(),
});

// === RELATIONS ===
// (Defined implicitly via references for now)

// === ZOD SCHEMAS ===
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertPredictionSchema = createInsertSchema(predictions).omit({ id: true, createdAt: true });
export const insertFeedbackSchema = createInsertSchema(feedback).omit({ id: true, createdAt: true });
export const insertDatasetSchema = createInsertSchema(datasets).omit({ id: true, uploadDate: true });

// === TYPES ===
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Prediction = typeof predictions.$inferSelect;
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;
export type Feedback = typeof feedback.$inferSelect;
export type Dataset = typeof datasets.$inferSelect;

// API Request Types
export type LoginRequest = { username: string; password: string };
export type CreatePredictionRequest = Omit<InsertPrediction, "patientId" | "predictionResult" | "confidenceScore">;

