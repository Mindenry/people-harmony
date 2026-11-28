import { useState } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Calendar, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useData } from "@/contexts/DataContext";
import { toast } from "sonner";

export default function MyLeave() {
  const { leaveRequests, addLeaveRequest } = useData();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    type: "",
    startDate: "",
    endDate: "",
    reason: ""
  });

  // Filter requests for current user (simulated as "Santi Salee" ID 2 for demo)
  const myRequests = leaveRequests.filter(r => r.employeeId === 2);

  const handleSubmit = () => {
    if (!formData.type || !formData.startDate || !formData.endDate) {
        toast.error("Please fill in all required fields");
        return;
    }

    addLeaveRequest({
        employeeId: 2,
        employeeName: "Santi Salee",
        type: formData.type,
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason || "Personal Leave"
    });

    setIsDialogOpen(false);
    setFormData({ type: "", startDate: "", endDate: "", reason: "" });
  };

  const statusConfig = {
      Approved: { color: "bg-green-100 text-green-700", icon: CheckCircle2 },
      Rejected: { color: "bg-red-100 text-red-700", icon: XCircle },
      Pending: { color: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock }
  };

  return (
    <div className="min-h-screen space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight">My Leave</h1>
          <p className="text-muted-foreground">Check balance and request leave</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Request Leave
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Submit Leave Request</DialogTitle>
                    <DialogDescription>Fill in the details for your leave.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Type</Label>
                        <Select onValueChange={(v) => setFormData({...formData, type: v})}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Vacation">Vacation Leave</SelectItem>
                                <SelectItem value="Sick">Sick Leave</SelectItem>
                                <SelectItem value="Personal">Personal Leave</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Start Date</Label>
                        <Input 
                            type="date" 
                            className="col-span-3" 
                            value={formData.startDate}
                            onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">End Date</Label>
                        <Input 
                            type="date" 
                            className="col-span-3"
                            value={formData.endDate}
                            onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                        />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Reason</Label>
                        <Input 
                            className="col-span-3"
                            placeholder="Optional"
                            value={formData.reason}
                            onChange={(e) => setFormData({...formData, reason: e.target.value})}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleSubmit}>Submit Request</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Vacation Leave</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-[24px] font-semibold">8 Days</div>
              <p className="text-xs text-muted-foreground mt-1">Used 2 of 10 days</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Sick Leave</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-[24px] font-semibold">29 Days</div>
              <p className="text-xs text-muted-foreground mt-1">Used 1 of 30 days</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Personal Leave</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-[24px] font-semibold">6 Days</div>
              <p className="text-xs text-muted-foreground mt-1">Used 0 of 6 days</p>
            </CardContent>
          </Card>
      </div>

      {/* History Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" /> Leave History
          </CardTitle>
          <CardDescription>
            Records of your recent leave requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myRequests.map((request) => {
                  const StatusIcon = statusConfig[request.status].icon;
                  return (
                    <TableRow key={request.id}>
                    <TableCell className="font-medium">{request.type}</TableCell>
                    <TableCell className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {request.startDate} - {request.endDate}
                    </TableCell>
                    <TableCell>{request.reason}</TableCell>
                    <TableCell>
                        <Badge variant="outline" className={statusConfig[request.status].color}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {request.status}
                        </Badge>
                    </TableCell>
                    </TableRow>
                  );
              })}
              {myRequests.length === 0 && (
                  <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-6">
                          No leave requests found.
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
