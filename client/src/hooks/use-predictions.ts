import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type CreatePredictionRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function usePredictions() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const historyQuery = useQuery({
    queryKey: [api.predictions.listMyHistory.path],
    queryFn: async () => {
      const res = await fetch(api.predictions.listMyHistory.path);
      if (!res.ok) throw new Error("Failed to fetch history");
      return api.predictions.listMyHistory.responses[200].parse(await res.json());
    },
  });

  const createPrediction = useMutation({
    mutationFn: async (data: CreatePredictionRequest) => {
      // Ensure all numeric fields are actually numbers
      const payload = {
        ...data,
        age: Number(data.age),
        sex: Number(data.sex),
        cp: Number(data.cp),
        trestbps: Number(data.trestbps),
        chol: Number(data.chol),
        fbs: Number(data.fbs),
        restecg: Number(data.restecg),
        thalach: Number(data.thalach),
        exang: Number(data.exang),
        oldpeak: String(data.oldpeak), // Decimal often sent as string in JSON, backend parses or zod coerces
        slope: Number(data.slope),
        ca: Number(data.ca),
        thal: Number(data.thal),
      };

      const res = await fetch(api.predictions.create.path, {
        method: api.predictions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.predictions.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Prediction failed");
      }
      return api.predictions.create.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.predictions.listMyHistory.path] });
      queryClient.invalidateQueries({ queryKey: [api.predictions.listAll.path] });
      toast({
        title: "Prediction Complete",
        description: `Result: ${data.predictionResult}`,
        variant: data.predictionResult === "High Risk" ? "destructive" : "default",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    },
  });

  // Admin Query
  const allPredictionsQuery = useQuery({
    queryKey: [api.predictions.listAll.path],
    queryFn: async () => {
      const res = await fetch(api.predictions.listAll.path);
      if (!res.ok) throw new Error("Failed to fetch all predictions");
      return api.predictions.listAll.responses[200].parse(await res.json());
    },
    enabled: false, // Only fetch when needed or if user is admin (handle in component)
  });

  return {
    history: historyQuery.data,
    isLoadingHistory: historyQuery.isLoading,
    createPrediction: createPrediction.mutate,
    isPredicting: createPrediction.isPending,
    allPredictions: allPredictionsQuery.data,
    refetchAllPredictions: allPredictionsQuery.refetch,
  };
}
