import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Upload, CheckCircle, XCircle, Clock, FileText, Receipt as ReceiptIcon, DollarSign, Wallet, Camera } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { expenseApi, ocrApi } from "@/services/apiService";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next"; // Create translation later or mock
import { cn } from "@/lib/utils";

export default function ExpensePage() {
  // Use real translation hook
  const { t } = useTranslation();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("my-requests");
  const [isNewClaimOpen, setIsNewClaimOpen] = useState(false);
  
  // Sync tab with URL
  useEffect(() => {
    if (location.pathname.includes("/approvals")) {
      setActiveTab("approvals");
    } else {
      setActiveTab("my-requests");
    }
  }, [location.pathname]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (value === "approvals") {
      navigate("/expenses/approvals");
    } else {
      navigate("/expenses/my-requests");
    }
  };
  
  // New Claim Form State
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("TRAVEL");
  const [description, setDescription] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleScanReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Use this file as the receipt file as well
    setReceiptFile(file);
    setIsScanning(true);

    try {
        const result = await ocrApi.scanReceipt(file);
        if (result.success) {
            if (result.amount > 0) {
                setAmount(result.amount.toString());
                toast.success(`Scanned amount: ${result.amount.toLocaleString()} THB`);
            } else {
                toast.info("Could not detect amount automatically. Please enter manually.");
            }
        }
    } catch (error) {
        console.error("Scan error:", error);
        toast.error("Failed to scan receipt");
    } finally {
        setIsScanning(false);
    }
  };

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
      toast.success(t('expense.submitSuccess', "Expense claim submitted successfully"));
    },
    onError: () => {
      toast.error(t('expense.submitError', "Failed to submit expense claim"));
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, reason }: { id: number, status: string, reason?: string }) => 
      expenseApi.updateStatus(id, status, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expense-approvals'] });
      queryClient.invalidateQueries({ queryKey: ['expense-stats'] }); // Stats might change
      toast.success(t('expense.statusUpdateSuccess', "Expense status updated"));
    },
    onError: () => {
      toast.error(t('expense.statusUpdateError', "Failed to update status"));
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
      toast.error(t('expense.validationError', "Please fill in all required fields"));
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
    updateStatusMutation.mutate({ id, status: 'REJECTED' });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED': 
        return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded inline-flex items-center gap-1"><CheckCircle className="w-3 h-3"/> {t('status.approved', 'Approved')}</span>;
      case 'REJECTED': 
        return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded inline-flex items-center gap-1"><XCircle className="w-3 h-3"/> {t('status.rejected', 'Rejected')}</span>;
      case 'PAID': 
        return <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded inline-flex items-center gap-1"><DollarSign className="w-3 h-3"/> {t('status.paid', 'Paid')}</span>;
      default: 
        return <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 rounded inline-flex items-center gap-1"><Clock className="w-3 h-3"/> {t('status.pending', 'Pending')}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-4">
           <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                <ReceiptIcon className="h-6 w-6 text-white" />
            </div>
            <div>
                 <h1 className="text-2xl font-bold text-gray-800">
                    {t('expense.title', 'Expense Management')}
                 </h1>
                 <p className="text-gray-500 text-sm">{t('expense.subtitle', 'Manage claims and reimbursements')}</p>
            </div>
          </div>
          <Button 
            className="bg-[#C2410C] hover:bg-[#9A3412] shadow-sm"
            onClick={() => setIsNewClaimOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" /> {t('expense.newClaim', 'New Claim')}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
            <Card className="border-orange-100 shadow-sm bg-white/60">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">{t('expense.pendingClaims', 'Pending Claims')}</CardTitle>
                <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-gray-800">{stats?.pendingCount || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                 {t('expense.total', 'Total')} <span className="font-semibold text-yellow-600">{stats?.pendingAmount?.toLocaleString()}</span> THB
                </p>
            </CardContent>
            </Card>
            <Card className="border-green-100 shadow-sm bg-white/60">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">{t('expense.approvedUnpaid', 'Approved (Unpaid)')}</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-gray-800">{stats?.approvedCount || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                {t('expense.total', 'Total')} <span className="font-semibold text-green-600">{stats?.approvedAmount?.toLocaleString()}</span> THB
                </p>
            </CardContent>
            </Card>
            <Card className="border-blue-100 shadow-sm bg-white/60">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">{t('expense.paidThisMonth', 'Paid (This Month)')}</CardTitle>
                <DollarSign className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-gray-800">{stats?.paidCount || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                {t('expense.total', 'Total')} <span className="font-semibold text-blue-600">{stats?.paidAmount?.toLocaleString()}</span> THB
                </p>
            </CardContent>
            </Card>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[600px] flex flex-col p-6">
            <Tabs defaultValue="my-requests" value={activeTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="mb-6 bg-orange-50/50">
                    <TabsTrigger value="my-requests" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">{t('expense.myRequests', 'My Requests')}</TabsTrigger>
                    {(user?.role === 'HR_ADMIN' || user?.role === 'CEO' || user?.role === 'MANAGER') && (
                        <TabsTrigger value="approvals" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">{t('expense.approvals', 'Approvals')}</TabsTrigger>
                    )}
                </TabsList>
                
                <TabsContent value="my-requests" className="mt-0">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {isLoadingMyExpenses ? (
                            Array(3).fill(0).map((_, i) => (
                                <Card key={i} className="bg-gray-50 border-gray-100"><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
                            ))
                        ) : myExpenses?.length === 0 ? (
                            <div className="col-span-full py-12 text-center text-gray-500 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                                <Wallet className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                                <p>{t('expense.noClaims', 'No expense claims found.')}</p>
                                <Button variant="link" onClick={() => setIsNewClaimOpen(true)} className="text-orange-600">{t('expense.createFirstClaim', 'Create your first claim')}</Button>
                            </div>
                        ) : (
                            myExpenses?.map((expense) => (
                                <Card key={expense.id} className="hover:shadow-md transition-shadow duration-200 border-gray-100 overflow-hidden group">
                                    <div className="p-5 flex flex-col h-full">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="p-2 rounded-full bg-orange-50 text-orange-600">
                                                <ReceiptIcon className="h-5 w-5" />
                                            </div>
                                            <div className="text-right">
                                                 <span className="block font-bold text-lg text-gray-800">{expense.amount.toLocaleString()} ฿</span>
                                                 <span className="text-xs text-gray-500">{new Date(expense.date).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                        <div className="mb-4 flex-1">
                                            <h3 className="font-semibold text-gray-800 mb-1 line-clamp-1">{expense.description || "No description"}</h3>
                                            <Badge variant="outline" className="font-normal text-xs">{expense.category}</Badge>
                                        </div>
                                        <div className="flex items-center justify-between pt-3 border-t border-gray-50 mt-auto">
                                            {getStatusBadge(expense.status)}
                                            {expense.receiptUrl && (
                                                <a href={`http://localhost:5001${expense.receiptUrl}`} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <FileText className="h-3 w-3" /> {t('expense.receipt', 'Receipt')}
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="approvals" className="mt-0">
                    <div className="rounded-md border border-gray-100 overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50/50 text-gray-600 font-medium border-b border-gray-100">
                                <tr>
                                    <th className="px-4 py-3">{t('expense.employee', 'Employee')}</th>
                                    <th className="px-4 py-3">{t('expense.date', 'Date')}</th>
                                    <th className="px-4 py-3">{t('expense.category', 'Category')}</th>
                                    <th className="px-4 py-3 w-1/3">{t('expense.description', 'Description')}</th>
                                    <th className="px-4 py-3 text-right">{t('expense.amount', 'Amount')}</th>
                                    <th className="px-4 py-3 text-center">{t('expense.receipt', 'Receipt')}</th>
                                    <th className="px-4 py-3 text-right">{t('common.actions', 'Actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 bg-white">
                                {isLoadingApprovals ? (
                                     <tr><td colSpan={7} className="p-4 text-center text-gray-500">{t('common.loading', 'Loading...')}</td></tr>
                                ) : pendingApprovals?.length === 0 ? (
                                    <tr><td colSpan={7} className="p-8 text-center text-gray-500">{t('expense.noPendingApprovals', 'No pending approvals found.')}</td></tr>
                                ) : (
                                    pendingApprovals?.map((expense) => (
                                        <tr key={expense.id} className="hover:bg-orange-50/10 transition-colors">
                                            <td className="px-4 py-3 font-medium text-gray-900">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold">
                                                        {expense.user?.firstName?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm">{expense.user?.firstName} {expense.user?.lastName}</div>
                                                        <div className="text-xs text-gray-500">{expense.user?.department || "Employee"}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-gray-600">{new Date(expense.date).toLocaleDateString()}</td>
                                            <td className="px-4 py-3">
                                                <Badge variant="secondary" className="bg-gray-100 text-gray-700 hover:bg-gray-200">{expense.category}</Badge>
                                            </td>
                                            <td className="px-4 py-3 text-gray-700">{expense.description}</td>
                                            <td className="px-4 py-3 text-right font-bold text-gray-900">{expense.amount.toLocaleString()}</td>
                                            <td className="px-4 py-3 text-center">
                                                {expense.receiptUrl ? (
                                                    <a href={`http://localhost:5001${expense.receiptUrl}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center h-8 w-8 rounded-full hover:bg-gray-100 text-gray-500 hover:text-blue-600 transition-colors">
                                                        <FileText className="h-4 w-4" />
                                                    </a>
                                                ) : <span className="text-gray-300">-</span>}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button size="sm" className="bg-green-600 hover:bg-green-700 h-8" onClick={() => handleApprove(expense.id)}>{t('common.approve', 'Approve')}</Button>
                                                    <Button size="sm" variant="destructive" className="h-8" onClick={() => handleReject(expense.id)}>{t('common.reject', 'Reject')}</Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
      </div>

      {/* New Claim Modal */}
      <Dialog open={isNewClaimOpen} onOpenChange={setIsNewClaimOpen}>
        <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
                <DialogTitle>{t('expense.newClaim', 'New Expense Claim')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>{t('expense.amount', 'Amount (THB)')}</Label>
                        <Input 
                            type="number" 
                            placeholder="0.00" 
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>{t('expense.category', 'Category')}</Label>
                        <Select value={category} onValueChange={setCategory}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="TRAVEL">{t('expense.cat.travel', 'Travel')}</SelectItem>
                                <SelectItem value="FOOD">{t('expense.cat.food', 'Food')}</SelectItem>
                                <SelectItem value="OFFICE_SUPPLIES">{t('expense.cat.officeSupplies', 'Office Supplies')}</SelectItem>
                                <SelectItem value="ACCOMMODATION">{t('expense.cat.accommodation', 'Accommodation')}</SelectItem>
                                <SelectItem value="OTHER">{t('expense.cat.other', 'Other')}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label>{t('expense.description', 'Description')}</Label>
                    <Textarea 
                        placeholder={t('expense.descPlaceholder', 'e.g. Lunch with client...')}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="resize-none"
                    />
                </div>
                <div className="space-y-2">
                    <Label>{t('expense.receiptOptional', 'Receipt (Optional)')}</Label>
                    <div className="flex gap-2 mb-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full gap-2 text-orange-600 border-orange-200 hover:bg-orange-50"
                            onClick={() => document.getElementById('scan-upload')?.click()}
                            disabled={isScanning}
                        >
                            {isScanning ? <Camera className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                            {isScanning ? "Scanning..." : "Scan Receipt (Auto-fill Amount)"}
                        </Button>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleScanReceipt}
                            className="hidden"
                            id="scan-upload"
                        />
                    </div>
                    <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center cursor-pointer hover:bg-gray-50 transition-colors group">
                        <input 
                            type="file" 
                            accept="image/*,.pdf" 
                            onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                            className="hidden" 
                            id="receipt-upload"
                        />
                        <label htmlFor="receipt-upload" className="cursor-pointer block w-full h-full">
                            <Upload className="h-6 w-6 mx-auto text-gray-400 mb-2 group-hover:text-orange-500 transition-colors" />
                            <span className="text-sm text-gray-500 block">
                                {receiptFile ? <span className="text-green-600 font-medium">{receiptFile.name}</span> : t('expense.clickToUpload', 'Click to upload receipt')}
                            </span>
                        </label>
                    </div>
                </div>
            </div>
            <DialogFooter>
                <Button variant="ghost" onClick={() => setIsNewClaimOpen(false)}>{t('common.cancel', 'Cancel')}</Button>
                <Button 
                    className="bg-[#C2410C] hover:bg-[#9A3412]"
                    disabled={createMutation.isPending}
                    onClick={handleSubmit}
                >
                    {createMutation.isPending ? t('common.submitting', 'Submitting...') : t('expense.submitClaim', 'Submit Claim')}
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
