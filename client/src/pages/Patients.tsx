import { useUsers } from "@/hooks/use-users";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, User as UserIcon } from "lucide-react";

export default function Patients() {
  const { patients } = useUsers();
  const registeredPatients = patients?.filter((u: any) => u.role === "patient") || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600">
          <Users className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-bold font-display text-slate-900">Patient Directory</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Registered Patients</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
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
                  <TableCell>{patient.phone || "N/A"}</TableCell>
                </TableRow>
              ))}
              {registeredPatients.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                    No patients found in the system.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
