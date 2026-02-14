import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertUser } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useUsers() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const doctorsQuery = useQuery({
    queryKey: [api.users.listDoctors.path],
    queryFn: async () => {
      const res = await fetch(api.users.listDoctors.path);
      if (!res.ok) throw new Error("Failed to fetch doctors");
      return api.users.listDoctors.responses[200].parse(await res.json());
    },
  });

  const patientsQuery = useQuery({
    queryKey: [api.users.listPatients.path],
    queryFn: async () => {
      const res = await fetch(api.users.listPatients.path);
      if (!res.ok) throw new Error("Failed to fetch patients");
      return api.users.listPatients.responses[200].parse(await res.json());
    },
    enabled: false,
  });

  const createDoctorMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      const res = await fetch(api.users.createDoctor.path, {
        method: api.users.createDoctor.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.users.createDoctor.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create doctor");
      }
      return api.users.createDoctor.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.users.listDoctors.path] });
      toast({
        title: "Success",
        description: "Doctor account created successfully",
      });
    },
  });

  const feedbackQuery = useQuery({
    queryKey: [api.feedback.list.path],
    queryFn: async () => {
      const res = await fetch(api.feedback.list.path);
      if (!res.ok) throw new Error("Failed to fetch feedback");
      return api.feedback.list.responses[200].parse(await res.json());
    },
    enabled: false,
  });

  const createFeedbackMutation = useMutation({
    mutationFn: async (message: string) => {
      const res = await fetch(api.feedback.create.path, {
        method: api.feedback.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!res.ok) throw new Error("Failed to send feedback");
      return api.feedback.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      toast({ title: "Feedback Sent", description: "Thank you for your feedback!" });
    },
  });

  return {
    doctors: doctorsQuery.data,
    patients: patientsQuery.data,
    refetchPatients: patientsQuery.refetch,
    createDoctor: createDoctorMutation.mutate,
    isCreatingDoctor: createDoctorMutation.isPending,
    feedback: feedbackQuery.data,
    refetchFeedback: feedbackQuery.refetch,
    sendFeedback: createFeedbackMutation.mutate,
    isSendingFeedback: createFeedbackMutation.isPending,
  };
}
