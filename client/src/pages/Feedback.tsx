import { useForm } from "react-hook-form";
import { useUsers } from "@/hooks/use-users";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";

export default function Feedback() {
  const { sendFeedback, isSendingFeedback } = useUsers();
  const { register, handleSubmit, reset } = useForm<{ message: string }>();

  function onSubmit(data: { message: string }) {
    sendFeedback(data.message, {
      onSuccess: () => reset()
    });
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="border-none shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
               <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <CardTitle>Send Feedback</CardTitle>
              <CardDescription>Tell us about your experience or report issues.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Textarea 
              {...register("message", { required: true })} 
              placeholder="Type your message here..." 
              className="min-h-[150px] resize-none text-base p-4"
            />
            <Button type="submit" disabled={isSendingFeedback} className="btn-primary w-full">
              {isSendingFeedback ? "Sending..." : "Submit Feedback"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
