import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Upload, CheckCircle, XCircle, Clock, FileText, Receipt as ReceiptIcon, DollarSign } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { expenseApi, Expense } from "@/services/apiService";
import { toast } from "sonner";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function ExpensePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("my-requests");
  const [isNewClaimOpen, setIsNewClaimOpen] = useState(false);
  
  // New Claim Form State
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("TRAVEL");
  const [description, setDescription] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  const { data: myExpenses, isLoading: isLoadingMyExpenses } = useQuery({
    queryKey: ['my-expenses'],
    queryFn: expenseApi.getMyExpenses
  });

  const { data: pendingApprovals, isLoading: isLoadingApprovals } = useQuery({
    queryKey: ['expense-approvals'],
    queryFn: () => expenseApi.getAll('PENDING'),
    enabled: user?.role === 'HR_ADMIN' || user?.role === 'CEO' || user?.role === 'MANAGER'
  });

  const { data: stats } = useQuery({
    queryKey: ['expense-stats'],
    queryFn: expenseApi.getMyStats
  });

  const createMutation = useMutation({
    mutationFn: (formData: FormData) => expenseApi.create(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-expenses'] });
      queryClient.invalidateQueries({ queryKey: ['expense-stats'] });
      setIsNewClaimOpen(false);
      resetForm();
      toast.success("Expense claim submitted successfully");
    },
    onError: () => {
      toast.error("Failed to submit expense claim");
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, reason }: { id: number, status: string, reason?: string }) => 
      expenseApi.updateStatus(id, status, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expense-approvals'] });
      toast.success("Expense status updated");
    },
    onError: () => {
      toast.error("Failed to update status");
    }
  });

  const resetForm = () => {
    setAmount("");
    setCategory("TRAVEL");
    setDescription("");
    setReceiptFile(null);
  };

  const handleSubmit = () => {
    if (!amount || !description) {
      toast.error("Please fill in all required fields");
      return;
    }

    const formData = new FormData();
    formData.append('amount', amount);
    formData.append('category', category);
    formData.append('description', description);
    if (receiptFile) {
      formData.append('receipt', receiptFile);
    }

    createMutation.mutate(formData);
  };

  const handleApprove = (id: number) => {
    updateStatusMutation.mutate({ id, status: 'APPROVED' });
  };

  const handleReject = (id: number) => {
    // simple reject for now, could add prompt for reason
    updateStatusMutation.mutate({ id, status: 'REJECTED' });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED': return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Approved</Badge>;
      case 'REJECTED': return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Rejected</Badge>;
      case 'PAID': return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Paid</Badge>;
      default: return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Expense Management</h1>
          <p className="text-gray-500">Manage your claims and petty cash reimbursement.</p>
        </div>
        <Button 
          className="bg-[#C2410C] hover:bg-[#9A3412]"
          onClick={() => setIsNewClaimOpen(true)}
        >
          <Plus className="mr-2 h-4 w-4" /> New Claim
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Claims</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.pendingCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              Total {stats?.pendingAmount?.toLocaleString()} THB
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved (Unpaid)</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.approvedCount || 0}</div>
             <p className="text-xs text-muted-foreground">
              Total {stats?.approvedAmount?.toLocaleString()} THB
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid (This Month)</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.paidCount || 0}</div>
             <p className="text-xs text-muted-foreground">
              Total {stats?.paidAmount?.toLocaleString()} THB
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="my-requests" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="my-requests">My Requests</TabsTrigger>
          {(user?.role === 'HR_ADMIN' || user?.role === 'CEO' || user?.role === 'MANAGER') && (
            <TabsTrigger value="approvals">Approvals</TabsTrigger>
          )}
        </TabsList>
        
        <TabsContent value="my-requests" className="mt-4 space-y-4">
            <div className="grid gap-4">
                {isLoadingMyExpenses ? (
                     <div className="space-y-2">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                     </div>
                ) : myExpenses?.length === 0 ? (
                    <Card>
                        <CardContent className="py-8 text-center text-gray-500">
                            No expense claims found.
                        </CardContent>
                    </Card>
                ) : (
                    myExpenses?.map((expense) => (
                        <Card key={expense.id} className="overflow-hidden">
                            <div className="flex items-center p-4 gap-4">
                                <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold shrink-0">
                                    <ReceiptIcon className="h-5 w-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <h3 className="font-semibold truncate">{expense.description}</h3>
                                        <span className="font-bold text-gray-900">{expense.amount.toLocaleString()} THB</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <span>{new Date(expense.date).toLocaleDateString()}</span>
                                        <span>•</span>
                                        <span>{expense.category}</span>
                                        <div className="ml-auto">
                                            {getStatusBadge(expense.status)}
                                        </div>
                                    </div>
                                    {expense.receiptUrl && (
                                        <div className="mt-2 text-xs">
                                            <a href={`http://localhost:5001${expense.receiptUrl}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                                                <FileText className="h-3 w-3" /> View Receipt
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </TabsContent>

        <TabsContent value="approvals" className="mt-4">
             <div className="grid gap-4">
                {isLoadingApprovals ? (
                    <div className="space-y-2">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                     </div>
                ) : pendingApprovals?.length === 0 ? (
                    <Card>
                        <CardContent className="py-8 text-center text-gray-500">
                            No pending claims requiring your approval.
                        </CardContent>
                    </Card>
                ) : (
                    pendingApprovals?.map((expense) => (
                        <Card key={expense.id}>
                             <div className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-3">
                                         <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold shrink-0">
                                            {expense.userName?.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-medium">{expense.userName}</p>
                                            <p className="text-sm text-gray-500">{new Date(expense.date).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-lg">{expense.amount.toLocaleString()} THB</p>
                                        <Badge variant="outline">{expense.category}</Badge>
                                    </div>
                                </div>
                                
                                <div className="pl-14 mb-4">
                                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{expense.description}</p>
                                    {expense.receiptUrl && (
                                        <div className="mt-2">
                                            <a href={`http://localhost:5001${expense.receiptUrl}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-sm inline-flex items-center gap-1">
                                                <ReceiptIcon className="h-3 w-3" /> Check Receipt
                                            </a>
                                        </div>
                                    )}
                                </div>

                                <div className="pl-14 flex items-center gap-2">
                                    <Button 
                                        size="sm" 
                                        className="bg-green-600 hover:bg-green-700"
                                        onClick={() => handleApprove(expense.id)}
                                    >
                                        <CheckCircle className="mr-1 h-3 w-3" /> Approve
                                    </Button>
                                    <Button 
                                        size="sm" 
                                        variant="destructive"
                                        onClick={() => handleReject(expense.id)}
                                    >
                                        <XCircle className="mr-1 h-3 w-3" /> Reject
                                    </Button>
                                </div>
                             </div>
                        </Card>
                    ))
                )}
            </div>
        </TabsContent>
      </Tabs>

      {/* New Claim Modal */}
      <Dialog open={isNewClaimOpen} onOpenChange={setIsNewClaimOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>New Expense Claim</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Amount (THB)</Label>
                        <Input 
                            type="number" 
                            placeholder="0.00" 
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Category</Label>
                        <Select value={category} onValueChange={setCategory}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="TRAVEL">Travel</SelectItem>
                                <SelectItem value="FOOD">Food</SelectItem>
                                <SelectItem value="OFFICE_SUPPLIES">Office Supplies</SelectItem>
                                <SelectItem value="OTHER">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea 
                        placeholder="Project X Lunch..." 
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <Label>Receipt (Optional)</Label>
                    <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center cursor-pointer hover:bg-gray-50 transition-colors">
                        <input 
                            type="file" 
                            accept="image/*,.pdf" 
                            onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                            className="hidden" 
                            id="receipt-upload"
                        />
                        <label htmlFor="receipt-upload" className="cursor-pointer">
                            <Upload className="h-6 w-6 mx-auto text-gray-400 mb-2" />
                            <span className="text-sm text-gray-500">
                                {receiptFile ? receiptFile.name : "Click to upload receipt"}
                            </span>
                        </label>
                    </div>
                </div>
            </div>
            <DialogFooter>
                <Button variant="ghost" onClick={() => setIsNewClaimOpen(false)}>Cancel</Button>
                <Button 
                    className="bg-[#C2410C] hover:bg-[#9A3412]"
                    disabled={createMutation.isPending}
                    onClick={handleSubmit}
                >
                    {createMutation.isPending ? "Submitting..." : "Submit Claim"}
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
