import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, Printer } from "lucide-react";

export default function Payslip() {
  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payslip</h1>
          <p className="text-muted-foreground">Period: January 2024</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline">
                <Printer className="mr-2 h-4 w-4" /> Print
            </Button>
            <Button>
                <Download className="mr-2 h-4 w-4" /> Download PDF
            </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="border-b bg-muted/50">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-xl font-bold">TakoHR Co., Ltd.</h2>
                    <p className="text-sm text-muted-foreground">123 Silom Road, Bangkok 10500</p>
                </div>
                <div className="text-right">
                    <h3 className="font-semibold">PAY SLIP</h3>
                    <p className="text-sm">Date: 28 Jan 2024</p>
                </div>
            </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
            {/* Employee Info */}
            <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                    <p><span className="font-semibold">Name:</span> Khun Somsak Jai-dee</p>
                    <p><span className="font-semibold">Position:</span> Senior Developer</p>
                    <p><span className="font-semibold">Department:</span> IT</p>
                </div>
                <div className="text-right">
                    <p><span className="font-semibold">Employee ID:</span> EMP-001</p>
                    <p><span className="font-semibold">Bank Account:</span> 123-4-56789-0</p>
                    <p><span className="font-semibold">SSO:</span> 1-2345-67890-12-3</p>
                </div>
            </div>

            {/* Earnings & Deductions */}
            <div className="grid grid-cols-2 gap-8">
                <div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Earnings</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                <TableCell>Salary</TableCell>
                                <TableCell className="text-right">50,000.00</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell>Overtime</TableCell>
                                <TableCell className="text-right">2,500.00</TableCell>
                            </TableRow>
                             <TableRow>
                                <TableCell>Transportation Allowance</TableCell>
                                <TableCell className="text-right">1,000.00</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell className="font-bold">Total Earnings</TableCell>
                                <TableCell className="text-right font-bold">53,500.00</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>
                <div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Deductions</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                <TableCell>Social Security</TableCell>
                                <TableCell className="text-right">750.00</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell>Tax</TableCell>
                                <TableCell className="text-right">1,200.00</TableCell>
                            </TableRow>
                             <TableRow>
                                <TableCell>Provident Fund (3%)</TableCell>
                                <TableCell className="text-right">1,500.00</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell className="font-bold">Total Deductions</TableCell>
                                <TableCell className="text-right font-bold text-red-600">3,450.00</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>
            </div>

            {/* Net Pay */}
            <div className="border-t pt-4">
                <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
                    <span className="text-lg font-bold">Net Pay</span>
                    <span className="text-2xl font-bold text-green-700">50,050.00</span>
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
