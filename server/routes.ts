
import type { Express, Request, Response } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertUserSchema, insertPredictionSchema } from "@shared/schema";

// Simple logic-based prediction (Mocking the ML model)
function calculateHeartDiseaseRisk(data: any): { result: string; confidence: string } {
  // A simplified heuristic based on common risk factors (NOT medical advice)
  let riskScore = 0;
  
  if (data.age > 50) riskScore += 1;
  if (data.sex === 1) riskScore += 1; // Male risk slightly higher in some datasets
  if (data.cp > 2) riskScore += 2; // Chest pain types
  if (data.trestbps > 140) riskScore += 1; // High BP
  if (data.chol > 240) riskScore += 2; // High Cholesterol
  if (data.thalach > 160) riskScore -= 1; // High max heart rate is generally good if induced by exercise, but varies
  if (data.oldpeak > 2.0) riskScore += 2;
  
  if (riskScore >= 5) {
    return { result: "High Probability of Heart Disease", confidence: "0.85" };
  } else if (riskScore >= 3) {
    return { result: "Moderate Risk", confidence: "0.65" };
  } else {
    return { result: "Low Risk", confidence: "0.92" };
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Auth Middleware (Mock)
  const requireAuth = (req: Request, res: Response, next: any) => {
    // In a real app, check session/token
    // For MVP/Demo without full auth setup, we might skip or rely on client sending user ID
    next(); 
  };

  // === Auth Routes ===
  app.post(api.auth.login.path, async (req, res) => {
    const { username, password } = req.body;
    const user = await storage.getUserByUsername(username);
    
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    // In a real app, set session here
    res.json(user);
  });

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existing = await storage.getUserByUsername(userData.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists" });
      }
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // === User/Doctor Routes ===
  app.get(api.users.listDoctors.path, async (req, res) => {
    // Return all users for admin to filter, or just doctors for others
    // For simplicity in MVP, we fetch all and let client filter if needed, 
    // but better to have a generic user list for admin
    const users = await storage.getDoctors(); // This currently only returns doctors
    const patients = await storage.getPatients();
    res.json([...users, ...patients]);
  });

  app.post(api.users.createDoctor.path, async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      // Force role to doctor
      userData.role = "doctor";
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get(api.users.listPatients.path, async (req, res) => {
    const patients = await storage.getPatients();
    res.json(patients);
  });

  // === Prediction Routes ===
  app.post(api.predictions.create.path, async (req, res) => {
    // For this demo, we assume the user ID is passed in a header or we use a mock ID if no session
    // In production, get userId from session
    const userIdHeader = req.headers['x-user-id']; 
    const patientId = userIdHeader ? parseInt(userIdHeader as string) : 1; // Default to ID 1 for demo if missing

    try {
      const input = req.body;
      const risk = calculateHeartDiseaseRisk(input);
      
      const predictionData = {
        ...input,
        patientId,
        predictionResult: risk.result,
        confidenceScore: risk.confidence
      };

      const prediction = await storage.createPrediction(predictionData);
      res.status(201).json(prediction);
    } catch (e) {
      console.error(e);
      res.status(400).json({ message: "Invalid prediction data" });
    }
  });

  app.get(api.predictions.listMyHistory.path, async (req, res) => {
    const userIdHeader = req.headers['x-user-id']; 
    const patientId = userIdHeader ? parseInt(userIdHeader as string) : 1;
    
    const predictions = await storage.getPredictionsByPatientId(patientId);
    res.json(predictions);
  });

  app.get(api.predictions.listAll.path, async (req, res) => {
    const predictions = await storage.getAllPredictions();
    res.json(predictions);
  });

  // === Feedback Routes ===
  app.post(api.feedback.create.path, async (req, res) => {
    const userIdHeader = req.headers['x-user-id']; 
    const userId = userIdHeader ? parseInt(userIdHeader as string) : 1;
    
    const { message } = req.body;
    const feedback = await storage.createFeedback(userId, message);
    res.status(201).json(feedback);
  });

  app.get(api.feedback.list.path, async (req, res) => {
    const feedbacks = await storage.getAllFeedback();
    res.json(feedbacks);
  });

  // === Dataset Routes ===
  app.get(api.datasets.list.path, async (req, res) => {
    const datasets = await storage.getAllDatasets();
    res.json(datasets);
  });

  app.post(api.datasets.create.path, async (req, res) => {
    const dataset = await storage.createDataset(req.body);
    res.status(201).json(dataset);
  });

  // === SEED DATA ===
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const admin = await storage.getUserByUsername("admin");
  if (!admin) {
    await storage.createUser({
      username: "admin",
      password: "admin123", // In real app, hash this!
      role: "admin",
      fullName: "System Administrator",
      email: "admin@hdps.com"
    });
  }

  const doctor = await storage.getUserByUsername("dr.smith");
  if (!doctor) {
    await storage.createUser({
      username: "dr.smith",
      password: "password",
      role: "doctor",
      fullName: "Dr. John Smith",
      specialization: "Cardiologist",
      email: "john.smith@hospital.com",
      address: "123 Medical Center Blvd"
    });
  }
  
  const patient = await storage.getUserByUsername("patient1");
  if (!patient) {
    await storage.createUser({
      username: "patient1",
      password: "password",
      role: "patient",
      fullName: "Jane Doe",
      age: 45,
      gender: "Female",
      email: "jane@example.com"
    });
  }
}
