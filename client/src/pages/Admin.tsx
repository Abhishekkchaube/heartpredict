import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUsers } from "@/hooks/use-users";
import { usePredictions } from "@/hooks/use-predictions";
import { insertUserSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useLocation } from "wouter";
import { useEffect, useState } from "react";

export default function Admin() {
  const { doctors, createDoctor, feedback, isCreatingDoctor } = useUsers();
  const { allPredictions } = usePredictions();
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useState("doctors");

  useEffect(() => {
    if (location.includes("patients")) setActiveTab("patients");
    else if (location.includes("stats")) setActiveTab("stats");
    else if (location.includes("datasets")) setActiveTab("datasets");
    else setActiveTab("doctors");
  }, [location]);

  // Simple stats for chart
  const highRiskCount = allPredictions?.filter((p: any) => p.predictionResult.includes("High")).length || 0;
  const lowRiskCount = allPredictions?.filter((p: any) => !p.predictionResult.includes("High")).length || 0;
  
  const chartData = [
    { name: 'High Risk', count: highRiskCount, fill: '#ef4444' },
    { name: 'Low Risk', count: lowRiskCount, fill: '#22c55e' },
  ];

  const doctorForm = useForm({
    resolver: zodResolver(insertUserSchema),
    defaultValues: { username: "", password: "", fullName: "", role: "doctor", specialization: "General Cardiology", email: "", phone: "", address: "" },
  });

  function onCreateDoctor(data: any) {
    createDoctor(data);
  }

  const registeredDoctors = doctors?.filter((u: any) => u.role === "doctor") || [];
  const registeredPatients = doctors?.filter((u: any) => u.role === "patient") || [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-display text-slate-900">Admin Console</h1>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5 lg:w-[750px]">
          <TabsTrigger value="doctors">Doctors</TabsTrigger>
          <TabsTrigger value="patients">Patients</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
          <TabsTrigger value="datasets">Datasets</TabsTrigger>
        </TabsList>

        <TabsContent value="doctors" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Add New Doctor</CardTitle></CardHeader>
              <CardContent>
                <Form {...doctorForm}>
                  <form onSubmit={doctorForm.handleSubmit(onCreateDoctor)} className="space-y-4">
                    <FormField control={doctorForm.control} name="fullName" render={({ field }) => (
                      <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                    )} />
                    <FormField control={doctorForm.control} name="username" render={({ field }) => (
                      <FormItem><FormLabel>Username</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                    )} />
                    <FormField control={doctorForm.control} name="password" render={({ field }) => (
                      <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl></FormItem>
                    )} />
                    <FormField control={doctorForm.control} name="specialization" render={({ field }) => (
                      <FormItem><FormLabel>Specialization</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                    )} />
                    <Button disabled={isCreatingDoctor} type="submit">Create Doctor Account</Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Existing Doctors</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {registeredDoctors.map((doc: any) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{doc.fullName}</p>
                        <p className="text-sm text-slate-500">{doc.specialization}</p>
                      </div>
                      <div className="text-sm text-slate-400">ID: {doc.id}</div>
                    </div>
                  ))}
                  {registeredDoctors.length === 0 && <p className="text-center text-slate-500 py-4">No doctors found</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="patients" className="mt-6">
          <Card>
            <CardHeader><CardTitle>Registered Patients</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Gender</TableHead>
                    <TableHead>Email</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {registeredPatients.map((patient: any) => (
                    <TableRow key={patient.id}>
                      <TableCell>{patient.id}</TableCell>
                      <TableCell className="font-medium">{patient.fullName}</TableCell>
                      <TableCell>{patient.age || "N/A"}</TableCell>
                      <TableCell className="capitalize">{patient.gender || "N/A"}</TableCell>
                      <TableCell>{patient.email || "N/A"}</TableCell>
                    </TableRow>
                  ))}
                  {registeredPatients.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-4 text-slate-500">
                        No patients found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="mt-6">
          <Card>
            <CardHeader><CardTitle>Disease Prediction Overview</CardTitle></CardHeader>
            <CardContent className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name="Patients" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="feedback" className="mt-6">
          <Card>
            <CardHeader><CardTitle>User Feedback</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow><TableHead>User ID</TableHead><TableHead>Message</TableHead><TableHead>Date</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {feedback?.map((fb: any) => (
                    <TableRow key={fb.id}>
                      <TableCell>{fb.userId}</TableCell>
                      <TableCell>{fb.message}</TableCell>
                      <TableCell>{new Date(fb.createdAt).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                  {(!feedback || feedback.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-4 text-slate-500">No feedback yet</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="datasets" className="mt-6">
           <Card>
             <CardHeader><CardTitle>Manage Datasets</CardTitle></CardHeader>
             <CardContent>
               <p className="text-slate-500 mb-4">Upload CSV files to retrain the model (Feature mock-up).</p>
               <div className="flex gap-4">
                 <Input type="file" />
                 <Button>Upload</Button>
               </div>
             </CardContent>
           </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
