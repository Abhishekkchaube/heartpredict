
import { db } from "./db";
import {
  users, predictions, feedback, datasets,
  type User, type InsertUser, type Prediction, type InsertPrediction,
  type Feedback, type Dataset
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getDoctors(search?: string): Promise<User[]>;
  getPatients(): Promise<User[]>;

  // Predictions
  createPrediction(prediction: InsertPrediction): Promise<Prediction>;
  getPredictionsByPatientId(patientId: number): Promise<Prediction[]>;
  getAllPredictions(): Promise<Prediction[]>;

  // Feedback
  createFeedback(userId: number, message: string): Promise<Feedback>;
  getAllFeedback(): Promise<Feedback[]>;

  // Datasets
  createDataset(dataset: Omit<Dataset, "id" | "uploadDate">): Promise<Dataset>;
  getAllDatasets(): Promise<Dataset[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getDoctors(search?: string): Promise<User[]> {
    // Basic search implementation
    let query = db.select().from(users).where(eq(users.role, "doctor"));
    // Note: full search logic would go here if needed
    return await query;
  }

  async getPatients(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, "patient"));
  }

  // Predictions
  async createPrediction(prediction: InsertPrediction): Promise<Prediction> {
    const [newPrediction] = await db.insert(predictions).values(prediction).returning();
    return newPrediction;
  }

  async getPredictionsByPatientId(patientId: number): Promise<Prediction[]> {
    return await db.select().from(predictions).where(eq(predictions.patientId, patientId)).orderBy(desc(predictions.createdAt));
  }

  async getAllPredictions(): Promise<Prediction[]> {
    return await db.select().from(predictions).orderBy(desc(predictions.createdAt));
  }

  // Feedback
  async createFeedback(userId: number, message: string): Promise<Feedback> {
    const [newFeedback] = await db.insert(feedback).values({ userId, message }).returning();
    return newFeedback;
  }

  async getAllFeedback(): Promise<Feedback[]> {
    return await db.select().from(feedback).orderBy(desc(feedback.createdAt));
  }

  // Datasets
  async createDataset(dataset: Omit<Dataset, "id" | "uploadDate">): Promise<Dataset> {
    const [newDataset] = await db.insert(datasets).values(dataset).returning();
    return newDataset;
  }

  async getAllDatasets(): Promise<Dataset[]> {
    return await db.select().from(datasets).orderBy(desc(datasets.uploadDate));
  }
}

export const storage = new DatabaseStorage();
