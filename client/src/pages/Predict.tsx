import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { usePredictions } from "@/hooks/use-predictions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Activity, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// Schema for form inputs (all strings from input, coerced later)
const predictionFormSchema = z.object({
  age: z.coerce.number().min(1).max(120),
  sex: z.coerce.number(), // 1=male, 0=female
  cp: z.coerce.number().min(0).max(3),
  trestbps: z.coerce.number().min(50).max(250),
  chol: z.coerce.number().min(100).max(600),
  fbs: z.coerce.number().min(0).max(1),
  restecg: z.coerce.number().min(0).max(2),
  thalach: z.coerce.number().min(50).max(250),
  exang: z.coerce.number().min(0).max(1),
  oldpeak: z.coerce.number().min(0).max(10),
  slope: z.coerce.number().min(0).max(2),
  ca: z.coerce.number().min(0).max(3),
  thal: z.coerce.number().min(0).max(3),
});

export default function Predict() {
  const { createPrediction, isPredicting } = usePredictions();

  const form = useForm<z.infer<typeof predictionFormSchema>>({
    resolver: zodResolver(predictionFormSchema),
    defaultValues: {
      age: 0, sex: 1, cp: 0, trestbps: 120, chol: 200, fbs: 0, 
      restecg: 0, thalach: 150, exang: 0, oldpeak: 0, slope: 1, ca: 0, thal: 2
    },
  });

  function onSubmit(data: z.infer<typeof predictionFormSchema>) {
    createPrediction({ ...data, oldpeak: data.oldpeak }); // send numeric
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="border-none shadow-xl shadow-slate-200/50 bg-white">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-8 pt-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <Activity className="w-6 h-6" />
            </div>
            <CardTitle className="text-2xl">New Prediction Analysis</CardTitle>
          </div>
          <CardDescription className="text-base max-w-2xl">
            Please enter the required medical parameters below. All fields are required for an accurate AI assessment.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              {/* Personal Vitals */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  1. Personal Vitals
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <FormField control={form.control} name="age" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Age</FormLabel>
                      <FormControl><Input type="number" {...field} className="input-field" /></FormControl>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="sex" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sex</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
                        <FormControl>
                          <SelectTrigger className="input-field"><SelectValue placeholder="Select" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">Male</SelectItem>
                          <SelectItem value="0">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="trestbps" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Resting BP (mm Hg)</FormLabel>
                      <FormControl><Input type="number" {...field} className="input-field" /></FormControl>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="chol" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cholesterol (mg/dl)</FormLabel>
                      <FormControl><Input type="number" {...field} className="input-field" /></FormControl>
                    </FormItem>
                  )} />
                   <FormField control={form.control} name="fbs" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fasting Blood Sugar {'>'} 120 mg/dl</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
                        <FormControl>
                          <SelectTrigger className="input-field"><SelectValue placeholder="Select" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">True</SelectItem>
                          <SelectItem value="0">False</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                </div>
              </div>

              <Separator />

              {/* Heart Metrics */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                   2. Heart Metrics
                   <Tooltip>
                     <TooltipTrigger><Info className="w-4 h-4 text-slate-400" /></TooltipTrigger>
                     <TooltipContent>Clinical parameters measured during stress tests</TooltipContent>
                   </Tooltip>
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <FormField control={form.control} name="cp" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chest Pain Type (0-3)</FormLabel>
                      <FormControl><Input type="number" {...field} className="input-field" /></FormControl>
                      <FormDescription className="text-xs">0: Typical Angina, 1: Atypical, 2: Non-anginal, 3: Asymptomatic</FormDescription>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="thalach" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Heart Rate</FormLabel>
                      <FormControl><Input type="number" {...field} className="input-field" /></FormControl>
                    </FormItem>
                  )} />
                   <FormField control={form.control} name="exang" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Exercise Induced Angina</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
                        <FormControl>
                          <SelectTrigger className="input-field"><SelectValue placeholder="Select" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">Yes</SelectItem>
                          <SelectItem value="0">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="oldpeak" render={({ field }) => (
                    <FormItem>
                      <FormLabel>ST Depression (Oldpeak)</FormLabel>
                      <FormControl><Input type="number" step="0.1" {...field} className="input-field" /></FormControl>
                    </FormItem>
                  )} />
                   <FormField control={form.control} name="slope" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Slope of Peak Exercise ST</FormLabel>
                      <FormControl><Input type="number" {...field} className="input-field" /></FormControl>
                    </FormItem>
                  )} />
                </div>
              </div>

              <Separator />

              {/* Advanced Diagnostics */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">3. Advanced Diagnostics</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                   <FormField control={form.control} name="restecg" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Resting ECG Results (0-2)</FormLabel>
                      <FormControl><Input type="number" {...field} className="input-field" /></FormControl>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="ca" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Major Vessels Colored (0-3)</FormLabel>
                      <FormControl><Input type="number" {...field} className="input-field" /></FormControl>
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="thal" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Thalassemia (0-3)</FormLabel>
                      <FormControl><Input type="number" {...field} className="input-field" /></FormControl>
                      <FormDescription className="text-xs">3 = normal; 6 = fixed; 7 = reversable</FormDescription>
                    </FormItem>
                  )} />
                </div>
              </div>

              <div className="pt-6">
                <Button type="submit" size="lg" className="w-full btn-primary text-lg h-12" disabled={isPredicting}>
                  {isPredicting ? (
                    <>
                      <Activity className="w-5 h-5 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    "Run Prediction Analysis"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
