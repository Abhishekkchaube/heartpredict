import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";

import Landing from "@/pages/Landing";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import Predict from "@/pages/Predict";
import History from "@/pages/History";
import Admin from "@/pages/Admin";
import Patients from "@/pages/Patients";
import SearchDoctors from "@/pages/SearchDoctors";
import Feedback from "@/pages/Feedback";
import NotFound from "@/pages/not-found";

// Wrapper for protected routes
function ProtectedRoute({ component: Component, allowedRoles }: { component: any, allowedRoles?: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div></div>;

  if (!user) return <Redirect to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role as string)) return <Redirect to="/dashboard" />;

  return <Layout><Component /></Layout>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Auth} />
      <Route path="/register" component={Auth} />
      
      {/* Protected Routes */}
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/predict">
        <ProtectedRoute component={Predict} allowedRoles={["patient"]} />
      </Route>
      <Route path="/history">
        <ProtectedRoute component={History} allowedRoles={["patient"]} />
      </Route>
      <Route path="/search-doctors">
        <ProtectedRoute component={SearchDoctors} allowedRoles={["patient"]} />
      </Route>
       <Route path="/feedback">
        <ProtectedRoute component={Feedback} allowedRoles={["patient"]} />
      </Route>
      
      {/* Doctor Routes */}
      <Route path="/patients">
        <ProtectedRoute component={Patients} allowedRoles={["doctor"]} />
      </Route>
      
      {/* Admin Routes */}
      <Route path="/admin/doctors">
        <ProtectedRoute component={Admin} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/patients">
        <ProtectedRoute component={Admin} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/stats">
        <ProtectedRoute component={Admin} allowedRoles={["admin"]} />
      </Route>
      <Route path="/admin/datasets">
        <ProtectedRoute component={Admin} allowedRoles={["admin"]} />
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
