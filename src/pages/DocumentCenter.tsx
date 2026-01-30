import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, FileText, Download, FileCheck, FileBarChart } from "lucide-react";

const documents = [
  { id: 1, name: "Employment Certificate Template", type: "Docs", size: "24 KB", category: "HR" },
  { id: 2, name: "Leave Request Form", type: "PDF", size: "150 KB", category: "Forms" },
  { id: 3, name: "Probation Evaluation Form", type: "PDF", size: "320 KB", category: "Forms" },
  { id: 4, name: "Salary Certificate Request", type: "Docs", size: "28 KB", category: "HR" },
  { id: 5, name: "Company Policy Handbook 2024", type: "PDF", size: "2.5 MB", category: "Policy" },
  { id: 6, name: "Expense Reimbursement Form", type: "XLS", size: "45 KB", category: "Finance" },
];

export default function DocumentCenter() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Document Center</h1>
          <p className="text-muted-foreground">Download standard forms and templates</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search documents..." className="pl-9" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {documents.map((doc) => (
          <Card key={doc.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                {doc.type === "PDF" ? <FileText className="h-6 w-6 text-red-500" /> :
                 doc.type === "XLS" ? <FileBarChart className="h-6 w-6 text-green-500" /> :
                 <FileCheck className="h-6 w-6 text-blue-500" />}
              </div>
              <div className="space-y-1">
                <CardTitle className="text-base leading-none">{doc.name}</CardTitle>
                <CardDescription>{doc.category} • {doc.size}</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
                <Button variant="outline" className="w-full mt-4">
                    <Download className="mr-2 h-4 w-4" /> Download
                </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
