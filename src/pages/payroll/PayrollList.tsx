import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Search, FileText, Download, Calculator, DollarSign } from "lucide-react";

// Mock Data
const payrollPeriods = [
  { id: 1, period: "January 2024", totalStaff: 30, totalAmount: 1540000, status: "Paid", payDate: "2024-01-28" },
  { id: 2, period: "December 2023", totalStaff: 29, totalAmount: 1480000, status: "Paid", payDate: "2023-12-28" },
];

export default function PayrollList() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payroll</h1>
          <p className="text-muted-foreground">Manage salary payments and history</p>
        </div>
        <Button>
          <Calculator className="mr-2 h-4 w-4" /> Calculate New Payroll
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Paid (YTD)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">฿1,540,000</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Next Pay Date</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">28 Feb 2024</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
             <div className="flex items-center justify-between">
                <CardTitle>Payroll History</CardTitle>
                <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search period..." 
                        className="pl-9" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>
        </CardHeader>
        <CardContent>
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Period</TableHead>
                <TableHead>Total Staff</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Pay Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {payrollPeriods.map((period) => (
                <TableRow key={period.id}>
                    <TableCell className="font-medium">{period.period}</TableCell>
                    <TableCell>{period.totalStaff}</TableCell>
                    <TableCell>฿{period.totalAmount.toLocaleString()}</TableCell>
                    <TableCell>{period.payDate}</TableCell>
                    <TableCell>
                    <Badge variant="default" className="bg-green-600 hover:bg-green-700">
                        {period.status}
                    </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                    <Button variant="ghost" size="sm">
                        <FileText className="mr-2 h-4 w-4" /> View Details
                    </Button>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
