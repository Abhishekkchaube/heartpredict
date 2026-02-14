
import { z } from 'zod';
import { insertUserSchema, insertPredictionSchema, insertFeedbackSchema, insertDatasetSchema, users, predictions, feedback, datasets } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  users: {
    listDoctors: {
      method: 'GET' as const,
      path: '/api/doctors' as const,
      input: z.object({
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
      },
    },
    createDoctor: { // Admin only
      method: 'POST' as const,
      path: '/api/admin/doctors' as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
     listPatients: { // Admin/Doctor only
      method: 'GET' as const,
      path: '/api/patients' as const,
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
      },
    },
  },
  predictions: {
    create: {
      method: 'POST' as const,
      path: '/api/predictions' as const,
      input: insertPredictionSchema.omit({ patientId: true, predictionResult: true, confidenceScore: true }),
      responses: {
        201: z.custom<typeof predictions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    listMyHistory: {
      method: 'GET' as const,
      path: '/api/predictions/history' as const,
      responses: {
        200: z.array(z.custom<typeof predictions.$inferSelect>()),
      },
    },
    listAll: { // Admin only
      method: 'GET' as const,
      path: '/api/admin/predictions' as const,
      responses: {
        200: z.array(z.custom<typeof predictions.$inferSelect>()),
      },
    },
  },
  feedback: {
    create: {
      method: 'POST' as const,
      path: '/api/feedback' as const,
      input: z.object({ message: z.string() }),
      responses: {
        201: z.custom<typeof feedback.$inferSelect>(),
      },
    },
    list: { // Admin only
      method: 'GET' as const,
      path: '/api/admin/feedback' as const,
      responses: {
        200: z.array(z.custom<typeof feedback.$inferSelect>()),
      },
    },
  },
  datasets: {
    list: {
      method: 'GET' as const,
      path: '/api/admin/datasets' as const,
      responses: {
        200: z.array(z.custom<typeof datasets.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/admin/datasets' as const,
      input: insertDatasetSchema,
      responses: {
        201: z.custom<typeof datasets.$inferSelect>(),
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
