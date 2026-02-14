import { useUsers } from "@/hooks/use-users";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function SearchDoctors() {
  const { doctors } = useUsers();
  const [searchTerm, setSearchTerm] = useState("");
  
  const registeredDoctors = doctors?.filter((u: any) => 
    u.role === "doctor" && 
    (u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
     u.specialization?.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
          <Users className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-bold font-display text-slate-900">Search Doctors</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Find a Specialist</CardTitle>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search by name or specialization..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Specialization</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {registeredDoctors.map((doc: any) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium">{doc.fullName}</TableCell>
                  <TableCell>{doc.specialization || "General"}</TableCell>
                  <TableCell>{doc.email || "N/A"}</TableCell>
                  <TableCell>{doc.address || "N/A"}</TableCell>
                </TableRow>
              ))}
              {registeredDoctors.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-slate-500">
                    No doctors found matching your search.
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
