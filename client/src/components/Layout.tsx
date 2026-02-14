import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Activity, LayoutDashboard, User, Users, FileText, Database, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["patient", "doctor", "admin"] },
    { label: "Prediction", href: "/predict", icon: Activity, roles: ["patient"] },
    { label: "My History", href: "/history", icon: FileText, roles: ["patient"] },
    { label: "Search Doctors", href: "/search-doctors", icon: Users, roles: ["patient"] },
    { label: "Feedback", href: "/feedback", icon: FileText, roles: ["patient"] },
    
    // Doctor items
    { label: "Patient Details", href: "/patients", icon: Users, roles: ["doctor"] },
    
    // Admin items
    { label: "Manage Doctors", href: "/admin/doctors", icon: User, roles: ["admin"] },
    { label: "All Patients", href: "/admin/patients", icon: Users, roles: ["admin"] },
    { label: "Disease Stats", href: "/admin/stats", icon: Activity, roles: ["admin"] },
    { label: "Datasets", href: "/admin/datasets", icon: Database, roles: ["admin"] },
  ];

  const filteredNav = navItems.filter(item => user && item.roles.includes(user.role as string));

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 fixed h-full z-10">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-xl text-slate-800 tracking-tight">HeartGuard</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {filteredNav.map((item) => (
            <Link key={item.href} href={item.href}>
              <div 
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  location === item.href 
                    ? "bg-primary/10 text-primary shadow-sm" 
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </div>
            </Link>
          ))}
        </div>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-3 py-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
              <User className="w-4 h-4" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold text-slate-900 truncate">{user?.fullName}</p>
              <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
            </div>
          </div>
          <Button 
            variant="outline" 
            className="w-full justify-start text-slate-600 hover:text-red-600 hover:bg-red-50 border-slate-200"
            onClick={() => logout()}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-20">
        <div className="flex items-center gap-2">
          <Activity className="w-6 h-6 text-primary" />
          <span className="font-display font-bold text-lg">HeartGuard</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="w-6 h-6 text-slate-600" /> : <Menu className="w-6 h-6 text-slate-600" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 bg-white z-10 p-4 space-y-2">
          {filteredNav.map((item) => (
            <Link key={item.href} href={item.href}>
              <div 
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium ${
                  location === item.href ? "bg-primary/10 text-primary" : "text-slate-600"
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </div>
            </Link>
          ))}
          <div className="pt-4 mt-4 border-t border-slate-100">
            <Button 
              variant="destructive" 
              className="w-full"
              onClick={() => logout()}
            >
              Sign Out
            </Button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-64 min-h-screen pt-16 md:pt-0 p-4 md:p-8 overflow-x-hidden">
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 slide-in-from-bottom-4">
          {children}
        </div>
      </main>
    </div>
  );
}
