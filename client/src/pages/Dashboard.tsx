import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, User, Calendar, FileText, AlertTriangle, CheckCircle, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { usePredictions } from "@/hooks/use-predictions";
import { useUsers } from "@/hooks/use-users";

export default function Dashboard() {
  const { user } = useAuth();
  const { history } = usePredictions();

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500">Welcome back, {user.fullName}</p>
        </div>
        {user.role === "patient" && (
          <Link href="/predict">
            <Button className="btn-primary shadow-lg shadow-blue-500/25">
              <Activity className="w-4 h-4 mr-2" />
              New Prediction
            </Button>
          </Link>
        )}
      </div>

      {/* Role-Specific Content */}
      {user.role === "patient" && <PatientDashboard history={history} user={user} />}
      {user.role === "doctor" && <DoctorDashboard />}
      {user.role === "admin" && <AdminDashboard />}
    </div>
  );
}

function PatientDashboard({ history, user }: { history: any[], user: any }) {
  const lastPrediction = history?.[0];
  
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {/* Stat Cards */}
      <Card className="glass-card">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-slate-500">Total Predictions</CardTitle>
          <Activity className="w-4 h-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{history?.length || 0}</div>
          <p className="text-xs text-slate-500 mt-1">Assessments completed</p>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-slate-500">Last Status</CardTitle>
          {lastPrediction?.predictionResult === "High Risk" ? (
             <AlertTriangle className="w-4 h-4 text-red-500" />
          ) : (
             <CheckCircle className="w-4 h-4 text-green-500" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${lastPrediction?.predictionResult === "High Risk" ? "text-red-600" : "text-green-600"}`}>
            {lastPrediction?.predictionResult || "N/A"}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {lastPrediction ? new Date(lastPrediction.createdAt).toLocaleDateString() : "No data yet"}
          </p>
        </CardContent>
      </Card>
      
      <Card className="glass-card md:col-span-2">
         <CardHeader>
           <CardTitle>Profile Summary</CardTitle>
         </CardHeader>
         <CardContent>
           <div className="grid grid-cols-2 gap-4 text-sm">
             <div>
               <span className="text-slate-500 block">Full Name</span>
               <span className="font-medium">{user.fullName}</span>
             </div>
             <div>
               <span className="text-slate-500 block">Email</span>
               <span className="font-medium">{user.email || "Not set"}</span>
             </div>
             <div>
               <span className="text-slate-500 block">Gender</span>
               <span className="font-medium">{user.gender || "Not set"}</span>
             </div>
             <div>
               <span className="text-slate-500 block">Age</span>
               <span className="font-medium">{user.age || "Not set"}</span>
             </div>
           </div>
         </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="md:col-span-4 grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
        <Link href="/predict">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-xl shadow-blue-500/20 hover:scale-[1.02] transition-transform cursor-pointer">
            <Activity className="w-8 h-8 mb-4 opacity-80" />
            <h3 className="text-xl font-bold mb-2">Check Heart Health</h3>
            <p className="text-blue-100 text-sm">Run a new AI analysis based on your current vitals.</p>
          </div>
        </Link>
        <Link href="/history">
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:border-blue-200 hover:shadow-md transition-all cursor-pointer">
            <FileText className="w-8 h-8 mb-4 text-blue-500" />
            <h3 className="text-xl font-bold text-slate-900 mb-2">View Reports</h3>
            <p className="text-slate-500 text-sm">Access your detailed medical history and past predictions.</p>
          </div>
        </Link>
        <Link href="/search-doctors">
           <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:border-blue-200 hover:shadow-md transition-all cursor-pointer">
            <User className="w-8 h-8 mb-4 text-cyan-500" />
            <h3 className="text-xl font-bold text-slate-900 mb-2">Find a Doctor</h3>
            <p className="text-slate-500 text-sm">Connect with specialists for professional consultation.</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

function DoctorDashboard() {
  const { patients } = useUsers();
  
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Patients</CardTitle>
            <Users className="w-4 h-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patients?.length || 0}</div>
            <p className="text-xs text-slate-500 mt-1">Registered in system</p>
          </CardContent>
        </Card>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Doctor Portal</h2>
          <p className="text-slate-500 mt-2">
            Access patient records, review prediction alerts, and manage appointments.
          </p>
          <div className="mt-8">
             <Link href="/patients">
               <Button>View All Patient Records</Button>
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  return (
     <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
       <Link href="/admin/doctors">
         <Card className="hover:border-primary cursor-pointer transition-all">
           <CardHeader><CardTitle>Manage Doctors</CardTitle></CardHeader>
           <CardContent>Add or remove medical staff.</CardContent>
         </Card>
       </Link>
       <Link href="/admin/stats">
         <Card className="hover:border-primary cursor-pointer transition-all">
           <CardHeader><CardTitle>Disease Statistics</CardTitle></CardHeader>
           <CardContent>View aggregated health trends.</CardContent>
         </Card>
       </Link>
        <Link href="/admin/datasets">
         <Card className="hover:border-primary cursor-pointer transition-all">
           <CardHeader><CardTitle>Datasets</CardTitle></CardHeader>
           <CardContent>Manage training data for AI models.</CardContent>
         </Card>
       </Link>
     </div>
  );
}
