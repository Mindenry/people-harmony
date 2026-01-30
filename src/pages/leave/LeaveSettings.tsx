import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Settings, CalendarRange } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function LeaveSettings() {
  const leaveTypes = [
    { id: 1, name: "Vacation Leave", nameTh: "ลาพักร้อน", days: 10, type: "Paid" },
    { id: 2, name: "Sick Leave", nameTh: "ลาป่วย", days: 30, type: "Paid" },
    { id: 3, name: "Personal Leave", nameTh: "ลากิจ", days: 6, type: "Paid" },
    { id: 4, name: "Unpaid Leave", nameTh: "ลาไม่รับค่าจ้าง", days: null, type: "Unpaid" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Leave Rules</h1>
          <p className="text-muted-foreground">Manage leave types and policies</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Leave Type
        </Button>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarRange className="h-5 w-5" /> Leave Types
            </CardTitle>
            <CardDescription>
              Configured leave categories for employees
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Leave Name (EN)</TableHead>
                  <TableHead>Leave Name (TH)</TableHead>
                  <TableHead>Default Quota</TableHead>
                  <TableHead>Payment Type</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaveTypes.map((type) => (
                  <TableRow key={type.id}>
                    <TableCell className="font-medium">{type.name}</TableCell>
                    <TableCell>{type.nameTh}</TableCell>
                    <TableCell>
                        {type.days ? `${type.days} days/year` : "Unlimited"}
                    </TableCell>
                    <TableCell>
                        <Badge variant="secondary">{type.type}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
