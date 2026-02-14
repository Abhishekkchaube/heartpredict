import { usePredictions } from "@/hooks/use-predictions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function History() {
  const { history, isLoadingHistory } = usePredictions();

  if (isLoadingHistory) return <div>Loading records...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-display text-slate-900">Medical History</h1>
      </div>

      <Card className="border-none shadow-md">
        <CardHeader>
          <CardTitle>Past Predictions</CardTitle>
        </CardHeader>
        <CardContent>
          {!history || history.length === 0 ? (
            <div className="text-center py-8 text-slate-500">No prediction history found.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>Age Recorded</TableHead>
                  <TableHead>Blood Pressure</TableHead>
                  <TableHead>Heart Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((record: any) => (
                  <TableRow key={record.id}>
                    <TableCell>{format(new Date(record.createdAt), 'PPP')}</TableCell>
                    <TableCell>
                      <Badge variant={record.predictionResult === "High Risk" ? "destructive" : "secondary"} className={record.predictionResult === "High Risk" ? "bg-red-100 text-red-700 hover:bg-red-200" : "bg-green-100 text-green-700 hover:bg-green-200"}>
                        {record.predictionResult}
                      </Badge>
                    </TableCell>
                    <TableCell>{record.confidenceScore ? `${(record.confidenceScore * 100).toFixed(1)}%` : 'N/A'}</TableCell>
                    <TableCell>{record.age}</TableCell>
                    <TableCell>{record.trestbps} mm Hg</TableCell>
                    <TableCell>{record.thalach} bpm</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
