import { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  Upload, 
  CheckCircle, 
  XCircle, 
  Clock, 
  FileText, 
  Receipt as ReceiptIcon, 
  DollarSign,
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  Eye,
  Check,
  X,
  CreditCard,
  Calendar,
  CheckSquare,
  Square
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { expenseApi, ocrApi } from "@/services/apiService";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function ExpensePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState("my-requests");
  const [isNewClaimOpen, setIsNewClaimOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<any>(null);
  const [isViewDetailOpen, setIsViewDetailOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [batchPayDialogOpen, setBatchPayDialogOpen] = useState(false);
  const [selectedExpensesForBatch, setSelectedExpensesForBatch] = useState<number[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("TRANSFER");
  const [paymentNote, setPaymentNote] = useState("");
  
  // Filters & Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);
  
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
    setCurrentPage(1);
    if (value === "approvals") {
      navigate("/expenses/approvals");
    } else {
      navigate("/expenses/my-requests");
    }
  };
  
  // New Claim Form State
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState("TRAVEL");
  const [description, setDescription] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [ocrResult, setOcrResult] = useState<{ amount?: number; date?: string; merchantName?: string } | null>(null);
  const [fraudWarnings, setFraudWarnings] = useState<string[]>([]);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const { data: myExpenses, isLoading: isLoadingMyExpenses, isError: isErrorMyExpenses } = useQuery({
    queryKey: ['my-expenses'],
    queryFn: expenseApi.getMyExpenses,
    retry: 1,
    refetchOnWindowFocus: false
  });

  const { data: allExpenses, isLoading: isLoadingAll, isError: isErrorAll } = useQuery({
    queryKey: ['all-expenses'],
    queryFn: () => expenseApi.getAll(),
    enabled: user?.role === 'HR_ADMIN' || user?.role === 'CEO' || user?.role === 'MANAGER',
    retry: 1,
    refetchOnWindowFocus: false
  });

  const { data: stats } = useQuery({
    queryKey: ['expense-stats'],
    queryFn: expenseApi.getMyStats,
    retry: 1,
    refetchOnWindowFocus: false,
    enabled: activeTab === "my-requests" // Only fetch for my-requests tab
  });

  // Admin stats for approvals tab
  const adminStats = useMemo(() => {
    if (!allExpenses) return null;
    const pending = allExpenses.filter(exp => exp.status === 'PENDING');
    const approved = allExpenses.filter(exp => exp.status === 'APPROVED');
    const paid = allExpenses.filter(exp => exp.status === 'PAID');
    
    return {
      pendingCount: pending.length,
      pendingAmount: pending.reduce((sum, exp) => sum + exp.amount, 0),
      approvedCount: approved.length,
      approvedAmount: approved.reduce((sum, exp) => sum + exp.amount, 0),
      paidCount: paid.length,
      paidAmount: paid.reduce((sum, exp) => sum + exp.amount, 0)
    };
  }, [allExpenses]);

  // Filter logic - use empty array as fallback
  const expensesToShow = activeTab === "my-requests" 
    ? (myExpenses || []) 
    : (allExpenses || []);
  
  const filteredExpenses = useMemo(() => {
    if (!expensesToShow) return [];
    return expensesToShow.filter(exp => {
      const matchesSearch = 
        exp.description?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        exp.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exp.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exp.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || exp.status === statusFilter;
      return matchesSearch && matchesStatus;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [expensesToShow, searchTerm, statusFilter]);

  // Pagination
  const perPage = parseInt(itemsPerPage);
  const totalPages = Math.ceil(filteredExpenses.length / perPage);
  const paginatedExpenses = filteredExpenses.slice((currentPage - 1) * perPage, currentPage * perPage);

  // Status counts
  const pendingApprovals = useMemo(() => {
    if (!allExpenses) return [];
    return allExpenses.filter(exp => exp.status === 'PENDING');
  }, [allExpenses]);

  const approvedWaitingPayment = useMemo(() => {
    if (!allExpenses) return [];
    return allExpenses.filter(exp => exp.status === 'APPROVED');
  }, [allExpenses]);

  const createMutation = useMutation({
    mutationFn: (formData: FormData) => expenseApi.create(formData),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['my-expenses'] });
      queryClient.invalidateQueries({ queryKey: ['expense-stats'] });
      
      // แสดง fraud warnings ถ้ามี
      if (data.fraudCheck && data.fraudCheck.warnings && data.fraudCheck.warnings.length > 0) {
        const warningMessage = data.fraudCheck.warnings.join(', ');
        if (data.fraudCheck.riskLevel === 'high') {
          toast.warning(`⚠️ คำเตือน: ${warningMessage}`);
        } else {
          toast.info(`ℹ️ หมายเหตุ: ${warningMessage}`);
        }
      }
      
      setIsNewClaimOpen(false);
      resetForm();
      toast.success("ส่งคำขอเบิกค่าใช้จ่ายเรียบร้อยแล้ว");
    },
    onError: () => toast.error("ไม่สามารถส่งคำขอได้")
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, reason, paymentMethod, paymentNote }: { 
      id: number, 
      status: string, 
      reason?: string,
      paymentMethod?: string,
      paymentNote?: string
    }) => 
      expenseApi.updateStatus(id, status, reason, paymentMethod, paymentNote),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-expenses'] });
      queryClient.invalidateQueries({ queryKey: ['my-expenses'] });
      queryClient.invalidateQueries({ queryKey: ['expense-stats'] });
      toast.success("อัปเดตสถานะเรียบร้อยแล้ว");
      setIsViewDetailOpen(false);
      setSelectedExpense(null);
      setApproveDialogOpen(false);
      setRejectDialogOpen(false);
      setPayDialogOpen(false);
    },
    onError: () => toast.error("ไม่สามารถอัปเดตสถานะได้")
  });

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setReceiptFile(file);
    
    // สร้าง preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setReceiptPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    
    // Try to scan receipt automatically if it's an image
    if (file.type.startsWith('image/')) {
      setIsScanning(true);
      try {
        const result = await ocrApi.scanReceipt(file);
        if (result.success) {
          // อัพเดทข้อมูลจาก OCR
          if (result.amount > 0) {
            setAmount(result.amount.toString());
          }
          if (result.date) {
            setDate(result.date);
          }
          if (result.merchantName) {
            setDescription(prev => prev || result.merchantName || "");
          }
          
          setOcrResult({
            amount: result.amount,
            date: result.date || undefined,
            merchantName: result.merchantName || undefined
          });
          
          toast.success(`สแกนใบเสร็จสำเร็จ! ตรวจพบยอดเงิน: ${result.amount.toLocaleString()} บาท`);
        } else {
          toast.info("ไม่สามารถสแกนข้อมูลได้ กรุณากรอกข้อมูลเอง");
          setOcrResult(null);
        }
      } catch (error) {
        console.error("OCR scan failed:", error);
        toast.error("เกิดข้อผิดพลาดในการสแกนใบเสร็จ");
        setOcrResult(null);
      } finally {
        setIsScanning(false);
      }
    }
  };

  // ฟังก์ชันสำหรับถ่ายรูปด้วยมือถือ
  const handleCameraCapture = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment'; // ใช้กล้องหลัง
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const event = { target: { files: [file] } } as any;
        handleReceiptUpload(event);
      }
    };
    input.click();
  };

  const resetForm = () => {
    setAmount("");
    setDate(new Date().toISOString().split('T')[0]);
    setCategory("TRAVEL");
    setDescription("");
    setReceiptFile(null);
    setOcrResult(null);
    setFraudWarnings([]);
    setReceiptPreview(null);
  };

  const handleSubmit = () => {
    if (!amount || !description) {
      toast.error("กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน");
      return;
    }
    const formData = new FormData();
    formData.append('amount', amount);
    formData.append('date', date);
    formData.append('category', category);
    formData.append('description', description);
    if (receiptFile) formData.append('receipt', receiptFile);
    createMutation.mutate(formData);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED': 
        return <span className="px-2 py-1 text-xs font-medium bg-primary/10 text-primary rounded">อนุมัติแล้ว</span>;
      case 'REJECTED': 
        return <span className="px-2 py-1 text-xs font-medium bg-muted text-foreground rounded">ปฏิเสธ</span>;
      case 'PAID': 
        return <span className="px-2 py-1 text-xs font-medium bg-primary/10 text-primary rounded">จ่ายเงินแล้ว</span>;
      default: 
        return <span className="px-2 py-1 text-xs font-medium bg-primary/10 text-primary rounded">รออนุมัติ</span>;
    }
  };

  const getCategoryLabel = (cat: string) => {
    const categories: any = {
      'TRAVEL': 'การเดินทาง',
      'FOOD': 'อาหาร/เลี้ยงรับรอง',
      'OFFICE_SUPPLIES': 'อุปกรณ์สำนักงาน',
      'ACCOMMODATION': 'ที่พัก',
      'OTHER': 'อื่นๆ'
    };
    return categories[cat] || cat;
  };

  const handleApprove = () => {
    if (selectedExpense) {
      updateStatusMutation.mutate({ id: selectedExpense.id, status: 'APPROVED' });
    }
  };

  const handleReject = () => {
    if (selectedExpense) {
      updateStatusMutation.mutate({ id: selectedExpense.id, status: 'REJECTED' });
    }
  };

  const handlePay = () => {
    if (selectedExpense && paymentMethod) {
      updateStatusMutation.mutate(
        { 
          id: selectedExpense.id, 
          status: 'PAID',
          paymentMethod,
          paymentNote: paymentNote || undefined
        },
        {
          onSuccess: () => {
            setPayDialogOpen(false);
            setPaymentMethod("TRANSFER");
            setPaymentNote("");
            toast.success(`บันทึกการจ่ายเงินเรียบร้อยแล้ว (${paymentMethod === 'TRANSFER' ? 'โอนเงินผ่านธนาคาร' : paymentMethod === 'CASH' ? 'เงินสด' : paymentMethod === 'CHEQUE' ? 'เช็ค' : 'อื่นๆ'})`);
          }
        }
      );
    } else {
      toast.error("กรุณาเลือกวิธีการจ่ายเงิน");
    }
  };

  const isManager = user?.role === 'HR_ADMIN' || user?.role === 'CEO' || user?.role === 'MANAGER';
  const pendingCount = pendingApprovals.length;

  return (
    <div className="min-h-screen p-4 sm:p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ReceiptIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-[24px] font-semibold text-foreground">
                {t('expense.title', 'การจัดการค่าใช้จ่าย')}
              </h1>
              {isManager && pendingCount > 0 && (
                <span className="px-3 py-1 text-sm font-medium bg-primary/10 text-primary rounded-full mt-2 inline-block">
                  {pendingCount} รายการรออนุมัติ
                </span>
              )}
            </div>
          </div>
          {activeTab === "my-requests" && (
            <Button 
              className="bg-primary hover:bg-primary/90 shadow-sm h-10 sm:h-11 px-4 sm:px-6 rounded-lg font-medium transition-all w-full sm:w-auto"
              onClick={() => setIsNewClaimOpen(true)}
            >
              <Plus className="h-4 w-4 sm:h-5 sm:w-5 mr-2" /> {t('expense.newClaim', 'เบิกค่าใช้จ่าย')}
            </Button>
          )}
        </div>

        {/* Stats Cards */}
        {activeTab === "my-requests" && stats && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-border p-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground font-medium">รอดำเนินการ</p>
                  <p className="text-xl sm:text-[24px] font-semibold text-foreground">{stats?.pendingCount || 0}</p>
                  <p className="text-xs text-muted-foreground">{(stats?.pendingAmount || 0).toLocaleString()} ฿</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-border p-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground font-medium">อนุมัติแล้ว</p>
                  <p className="text-xl sm:text-[24px] font-semibold text-foreground">{stats?.approvedCount || 0}</p>
                  <p className="text-xs text-muted-foreground">{(stats?.approvedAmount || 0).toLocaleString()} ฿</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-border p-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <CreditCard className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground font-medium">จ่ายแล้ว (เดือนนี้)</p>
                  <p className="text-xl sm:text-[24px] font-semibold text-foreground">{stats?.paidCount || 0}</p>
                  <p className="text-xs text-muted-foreground">{(stats?.paidAmount || 0).toLocaleString()} ฿</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Admin Stats Cards - For approvals tab */}
        {isManager && activeTab === "approvals" && adminStats && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow-sm border border-border p-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <Clock className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">รออนุมัติ</p>
                    <p className="text-xl sm:text-[24px] font-semibold text-foreground">{adminStats.pendingCount}</p>
                    <p className="text-xs text-muted-foreground">{adminStats.pendingAmount.toLocaleString()} ฿</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm border border-border p-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">อนุมัติแล้ว (รอจ่าย)</p>
                    <p className="text-xl sm:text-[24px] font-semibold text-foreground">{adminStats.approvedCount}</p>
                    <p className="text-xs text-muted-foreground">{adminStats.approvedAmount.toLocaleString()} ฿</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-border p-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <CreditCard className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">จ่ายแล้ว</p>
                    <p className="text-xl sm:text-[24px] font-semibold text-foreground">{adminStats.paidCount}</p>
                    <p className="text-xs text-muted-foreground">{adminStats.paidAmount.toLocaleString()} ฿</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Batch Pay Button for Approved Expenses */}
            {approvedWaitingPayment.length > 0 && (
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">มี {approvedWaitingPayment.length} รายการที่อนุมัติแล้วรอจ่ายเงิน</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      ยอดรวม: <span className="font-bold text-primary">
                        {approvedWaitingPayment.reduce((sum, exp) => sum + exp.amount, 0).toLocaleString()} ฿
                      </span>
                    </p>
                  </div>
                  <Button 
                    className="bg-primary hover:bg-primary/90"
                    onClick={() => {
                      setSelectedExpensesForBatch(approvedWaitingPayment.map(exp => exp.id));
                      setBatchPayDialogOpen(true);
                    }}
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    จ่ายเงินแบบกลุ่ม
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden min-h-[600px] flex flex-col">
          
          {/* Tabs & Filters */}
          <div className="p-4 sm:p-6 border-b border-border bg-white">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              {isManager && (
                <div className="flex gap-2 bg-muted/80 p-1 rounded-lg">
                  <button
                    onClick={() => handleTabChange("my-requests")}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                      activeTab === "my-requests"
                        ? "bg-white text-primary shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    รายการของฉัน
                  </button>
                  <button
                    onClick={() => handleTabChange("approvals")}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all relative ${
                      activeTab === "approvals"
                        ? "bg-white text-primary shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    อนุมัติ & จ่ายเงิน
                    {pendingCount > 0 && (
                      <span className="ml-2 px-2 py-0.5 text-xs bg-primary text-white rounded-full">
                        {pendingCount}
                      </span>
                    )}
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                <div className="relative flex-1 min-w-[200px] sm:min-w-[300px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                  <Input 
                    placeholder={isManager && activeTab === "approvals" ? "ค้นหา ชื่อ-นามสกุล, รายละเอียด" : "ค้นหา รายละเอียด, หมวดหมู่"} 
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="pl-10 h-10 sm:h-11 border-border bg-muted/40 focus:bg-white rounded-lg"
                  />
                </div>
                <Select value={statusFilter} onValueChange={(value) => {
                  setStatusFilter(value);
                  setCurrentPage(1);
                }}>
                  <SelectTrigger className="w-full sm:w-[180px] h-10 sm:h-11 border-border">
                    <SelectValue placeholder="ทุกสถานะ" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">ทุกสถานะ</SelectItem>
                    <SelectItem value="PENDING">รออนุมัติ</SelectItem>
                    <SelectItem value="APPROVED">อนุมัติแล้ว</SelectItem>
                    <SelectItem value="PAID">จ่ายแล้ว</SelectItem>
                    <SelectItem value="REJECTED">ปฏิเสธ</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" className="h-10 sm:h-11 border-border">
                  <Download className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">ดาวน์โหลด</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            {(activeTab === "my-requests" && isLoadingMyExpenses) || (activeTab === "approvals" && isLoadingAll) ? (
              <div className="py-16 text-center text-muted-foreground">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="font-medium">กำลังโหลดข้อมูล...</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10">
                  <tr className="h-12 border-b border-border">
                    <th className="px-4 sm:px-6 py-3 w-[5%] text-sm">#</th>
                    {isManager && activeTab === "approvals" && (
                      <th className="px-4 sm:px-6 py-3 w-[15%] text-sm">ผู้ทำรายการ</th>
                    )}
                    <th className="px-4 sm:px-6 py-3 w-[12%] text-sm">วันที่</th>
                    <th className="px-4 sm:px-6 py-3 w-[12%] text-sm hidden md:table-cell">หมวดหมู่</th>
                    <th className="px-4 sm:px-6 py-3 w-[25%] text-sm">รายละเอียด</th>
                    <th className="px-4 sm:px-6 py-3 w-[12%] text-sm text-right">จำนวนเงิน</th>
                    <th className="px-4 sm:px-6 py-3 w-[12%] text-sm">สถานะ</th>
                    <th className="px-4 sm:px-6 py-3 w-[20%] text-sm text-center">ดำเนินการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {paginatedExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={isManager && activeTab === "approvals" ? 8 : 7} className="px-6 py-12 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                          <ReceiptIcon className="h-12 w-12 text-gray-300" />
                          <p className="font-medium">ไม่มีข้อมูล</p>
                          {activeTab === "my-requests" && (
                            <p className="text-sm text-muted-foreground/70">เริ่มต้นด้วยการสร้างคำขอเบิกค่าใช้จ่ายใหม่</p>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedExpenses.map((expense, index) => (
                      <tr
                        key={expense.id}
                        onClick={() => {
                          setSelectedExpense(expense);
                          setIsViewDetailOpen(true);
                        }}
                        className="cursor-pointer hover:bg-muted/50 transition-colors h-14 group text-sm"
                      >
                        <td className="px-4 sm:px-6 py-3 text-muted-foreground">{(currentPage - 1) * perPage + index + 1}</td>
                        {isManager && activeTab === "approvals" && (
                          <td className="px-4 sm:px-6 py-3">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8 border border-white shadow-sm">
                                <AvatarImage src={expense.user?.profileImage} />
                                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                                  {expense.user?.firstName?.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="min-w-0">
                                <p className="font-medium text-foreground truncate">{expense.user?.firstName} {expense.user?.lastName}</p>
                                <p className="text-[10px] text-muted-foreground/70 truncate">{expense.user?.employeeId}</p>
                              </div>
                            </div>
                          </td>
                        )}
                        <td className="px-4 sm:px-6 py-3 text-muted-foreground">{new Date(expense.date).toLocaleDateString('th-TH')}</td>
                        <td className="px-4 sm:px-6 py-3 text-muted-foreground hidden md:table-cell">{getCategoryLabel(expense.category)}</td>
                        <td className="px-4 sm:px-6 py-3 text-foreground max-w-[200px] truncate">{expense.description || "-"}</td>
                        <td className="px-4 sm:px-6 py-3 text-right font-semibold text-gray-900">{expense.amount.toLocaleString()} ฿</td>
                        <td className="px-4 sm:px-6 py-3">
                          <div className="flex flex-col gap-1">
                            {getStatusBadge(expense.status)}
                            {expense.status === 'PAID' && expense.paymentMethod && (
                              <span className="text-[10px] text-muted-foreground">
                                {expense.paymentMethod === 'TRANSFER' ? 'โอนเงิน' :
                                 expense.paymentMethod === 'CASH' ? 'เงินสด' :
                                 expense.paymentMethod === 'CHEQUE' ? 'เช็ค' : 'อื่นๆ'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button 
                                    variant="outline" 
                                    size="icon" 
                                    className="h-8 w-8 rounded-full border-border text-muted-foreground hover:bg-muted/40" 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedExpense(expense);
                                      setIsViewDetailOpen(true);
                                    }}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>ดูรายละเอียด</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                            {isManager && activeTab === "approvals" && expense.status === 'PENDING' && (
                              <>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button 
                                        variant="outline" 
                                        size="icon" 
                                        className="h-8 w-8 rounded-full border-primary/20 text-primary hover:bg-primary/5" 
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedExpense(expense);
                                          setApproveDialogOpen(true);
                                        }}
                                      >
                                        <Check className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>อนุมัติ</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button 
                                        variant="outline" 
                                        size="icon" 
                                        className="h-8 w-8 rounded-full border-border text-muted-foreground hover:bg-muted/40" 
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedExpense(expense);
                                          setRejectDialogOpen(true);
                                        }}
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>ปฏิเสธ</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </>
                            )}
                            {isManager && activeTab === "approvals" && expense.status === 'APPROVED' && (
                              <>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button 
                                        variant="outline" 
                                        size="icon" 
                                        className="h-8 w-8 rounded-full border-primary/20 text-primary hover:bg-primary/5" 
                                        onClick={() => {
                                          setSelectedExpense(expense);
                                          setPayDialogOpen(true);
                                        }}
                                      >
                                        <CreditCard className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>จ่ายเงิน</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button 
                                        variant="outline" 
                                        size="icon" 
                                        className={`h-8 w-8 rounded-full border-border hover:bg-muted/40 ${
                                          selectedExpensesForBatch.includes(expense.id) 
                                            ? 'bg-primary/5 border-primary/30 text-primary' 
                                            : 'text-muted-foreground'
                                        }`}
                                        onClick={() => {
                                          if (selectedExpensesForBatch.includes(expense.id)) {
                                            setSelectedExpensesForBatch(prev => prev.filter(id => id !== expense.id));
                                          } else {
                                            setSelectedExpensesForBatch(prev => [...prev, expense.id]);
                                          }
                                        }}
                                      >
                                        {selectedExpensesForBatch.includes(expense.id) ? (
                                          <CheckSquare className="h-4 w-4" />
                                        ) : (
                                          <Square className="h-4 w-4" />
                                        )}
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>เลือกสำหรับจ่ายเงินแบบกลุ่ม</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 bg-white">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>แสดงหน้าละ</span>
              <Select value={itemsPerPage} onValueChange={(value) => {
                setItemsPerPage(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="w-[70px] h-8 border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-muted-foreground/70">({filteredExpenses.length} รายการ)</span>
            </div>
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-muted-foreground/70" 
                disabled={currentPage === 1} 
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let page;
                if (totalPages <= 5) {
                  page = i + 1;
                } else if (currentPage <= 3) {
                  page = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  page = totalPages - 4 + i;
                } else {
                  page = currentPage - 2 + i;
                }
                return (
                  <Button 
                    key={page} 
                    variant={currentPage === page ? "default" : "ghost"} 
                    className={`h-8 w-8 p-0 text-xs rounded-md ${
                      currentPage === page 
                        ? "bg-primary hover:bg-primary/90 text-white" 
                        : "text-muted-foreground hover:bg-primary/5"
                    }`} 
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                );
              })}
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-primary" 
                disabled={currentPage === totalPages || totalPages === 0} 
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* New Claim Modal */}
      <Dialog open={isNewClaimOpen} onOpenChange={setIsNewClaimOpen}>
        <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl sm:text-[24px] font-semibold flex items-center gap-2">
              <ReceiptIcon className="h-5 w-5 sm:h-6 sm:w-6" /> {t('expense.newClaim', 'ขอเบิกค่าใช้จ่าย')}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 sm:space-y-6 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-foreground font-semibold text-sm">จำนวนเงิน (บาท) *</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                  <Input 
                    type="number" 
                    placeholder="0.00" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-10 h-10 sm:h-12 border-border focus:border-primary focus:ring-primary/20"
                  />
                  {ocrResult?.amount && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-green-600 font-medium">
                      ✓ สแกนได้
                    </span>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-foreground font-semibold text-sm">หมวดหมู่ *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-10 sm:h-12 border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TRAVEL">การเดินทาง</SelectItem>
                    <SelectItem value="FOOD">อาหาร/รับรอง</SelectItem>
                    <SelectItem value="OFFICE_SUPPLIES">อุปกรณ์สำนักงาน</SelectItem>
                    <SelectItem value="ACCOMMODATION">ที่พัก/โรงแรม</SelectItem>
                    <SelectItem value="OTHER">อื่นๆ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-foreground font-semibold text-sm">วันที่ในใบเสร็จ *</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                <Input 
                  type="date" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="pl-10 h-10 sm:h-12 border-border" 
                />
                {ocrResult?.date && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-green-600 font-medium">
                    ✓ สแกนได้
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-foreground font-semibold text-sm">รายละเอียด/เหตุผล *</Label>
              <Textarea 
                placeholder="ระบุวัตถุประสงค์ให้ชัดเจน..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="resize-none border-border focus:border-primary focus:ring-primary/20 h-24 sm:h-28"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-foreground font-semibold text-sm">หลักฐาน (ถ้ามี)</Label>
              
              {/* ปุ่มถ่ายรูปและอัปโหลด */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input 
                    type="file" 
                    accept="image/*,.pdf" 
                    onChange={handleReceiptUpload} 
                    className="hidden" 
                    id="receipt-upload" 
                  />
                  <label 
                    htmlFor="receipt-upload" 
                    className={`cursor-pointer flex items-center justify-center h-12 border-2 border-dashed rounded-lg transition-all ${
                      isScanning 
                        ? 'border-primary/30 bg-primary/5' 
                        : 'border-border hover:border-primary/40 hover:bg-primary/5'
                    }`}
                  >
                    {isScanning ? (
                      <>
                        <Clock className="h-4 w-4 mr-2 text-primary animate-spin" />
                        <span className="text-sm font-medium text-primary">กำลังสแกนใบเสร็จ...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2 text-muted-foreground" />
                        <span className="text-sm font-medium text-foreground">
                          อัปโหลดรูปภาพ
                        </span>
                      </>
                    )}
                  </label>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCameraCapture}
                  className="h-12 px-4 border-primary/20 hover:bg-primary/5"
                >
                  <ReceiptIcon className="h-4 w-4 mr-2" />
                  <span className="text-sm">ถ่ายรูป</span>
                </Button>
              </div>
              
              {/* แสดงผล OCR */}
              {ocrResult && (ocrResult.amount || ocrResult.date || ocrResult.merchantName) && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 space-y-2">
                  <p className="text-xs font-semibold text-green-800 flex items-center gap-2">
                    <CheckCircle className="h-3 w-3" />
                    สแกนข้อมูลสำเร็จ
                  </p>
                  <div className="text-xs text-green-700 space-y-1">
                    {ocrResult.amount && (
                      <p>✓ ยอดเงิน: {ocrResult.amount.toLocaleString()} บาท</p>
                    )}
                    {ocrResult.date && (
                      <p>✓ วันที่: {new Date(ocrResult.date).toLocaleDateString('th-TH')}</p>
                    )}
                    {ocrResult.merchantName && (
                      <p>✓ ชื่อร้าน: {ocrResult.merchantName}</p>
                    )}
                  </div>
                </div>
              )}
              
              {/* แสดง preview รูปภาพ */}
              {receiptPreview && (
                <div className="relative border border-border rounded-lg overflow-hidden">
                  <img 
                    src={receiptPreview} 
                    alt="Receipt preview" 
                    className="w-full h-auto max-h-64 object-contain bg-muted/40"
                  />
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => {
                      setReceiptFile(null);
                      setReceiptPreview(null);
                      setOcrResult(null);
                    }}
                    className="absolute top-2 right-2 h-8 w-8 bg-white/90 hover:bg-white text-red-500"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
              
              {receiptFile && !receiptPreview && (
                <div className="flex items-center gap-3 p-3 bg-primary/5 border border-border rounded-lg">
                  <FileText className="w-4 h-4 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-primary truncate">{receiptFile.name}</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => {
                      setReceiptFile(null);
                      setOcrResult(null);
                    }}
                    className="h-6 w-6 text-primary hover:text-red-500"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
          
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsNewClaimOpen(false)}>ยกเลิก</Button>
            <Button 
              className="bg-primary hover:bg-primary/90"
              disabled={createMutation.isPending}
              onClick={handleSubmit}
            >
              {createMutation.isPending ? "กำลังบันทึก..." : "ยืนยัน"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Detail Dialog */}
      <Dialog open={isViewDetailOpen} onOpenChange={setIsViewDetailOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">รายละเอียดค่าใช้จ่าย</DialogTitle>
          </DialogHeader>
          
          {selectedExpense && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">สถานะ:</span>
                  <div className="mt-1">{getStatusBadge(selectedExpense.status)}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">จำนวนเงิน:</span>
                  <p className="mt-1 font-bold text-lg text-gray-900">{selectedExpense.amount.toLocaleString()} ฿</p>
                </div>
                <div>
                  <span className="text-muted-foreground">วันที่:</span>
                  <p className="mt-1 font-medium">{new Date(selectedExpense.date).toLocaleDateString('th-TH')}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">หมวดหมู่:</span>
                  <p className="mt-1 font-medium">{getCategoryLabel(selectedExpense.category)}</p>
                </div>
                {isManager && activeTab === "approvals" && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">ผู้ทำรายการ:</span>
                    <div className="mt-1 flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={selectedExpense.user?.profileImage} />
                        <AvatarFallback className="bg-primary/10 text-primary text-xs">
                          {selectedExpense.user?.firstName?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{selectedExpense.user?.firstName} {selectedExpense.user?.lastName}</p>
                        <p className="text-xs text-muted-foreground/70">{selectedExpense.user?.employeeId}</p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="col-span-2">
                  <span className="text-muted-foreground">รายละเอียด:</span>
                  <p className="mt-1 font-medium">{selectedExpense.description || "-"}</p>
                </div>
                {selectedExpense.receiptUrl && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">หลักฐาน:</span>
                    <div className="mt-1">
                      <a 
                        href={`${import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5001'}${selectedExpense.receiptUrl}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium"
                      >
                        <FileText className="w-4 h-4" />
                        ดูหลักฐาน
                      </a>
                    </div>
                  </div>
                )}
                
                {/* Payment Information - Show if status is PAID */}
                {selectedExpense.status === 'PAID' && (
                  <div className="col-span-2 border-t pt-4 mt-2">
                    <p className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-primary" />
                      ข้อมูลการจ่ายเงิน
                    </p>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">วิธีการจ่ายเงิน:</span>
                        <span className="font-semibold text-gray-900">
                          {selectedExpense.paymentMethod === 'TRANSFER' ? 'โอนเงินผ่านธนาคาร' :
                           selectedExpense.paymentMethod === 'CASH' ? 'เงินสด' :
                           selectedExpense.paymentMethod === 'CHEQUE' ? 'เช็ค' :
                           selectedExpense.paymentMethod === 'OTHER' ? 'อื่นๆ' :
                           selectedExpense.paymentMethod || '-'}
                        </span>
                      </div>
                      {selectedExpense.paidAt && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">วันที่จ่ายเงิน:</span>
                          <span className="font-medium text-gray-900">
                            {new Date(selectedExpense.paidAt).toLocaleDateString('th-TH', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      )}
                      {selectedExpense.paymentNote && (
                        <div className="flex items-start justify-between pt-2 border-t border-green-200">
                          <span className="text-sm text-muted-foreground">หมายเหตุ:</span>
                          <span className="font-medium text-gray-900 text-sm text-right max-w-[60%]">
                            {selectedExpense.paymentNote}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDetailOpen(false)}>ปิด</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Confirmation */}
      <AlertDialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-primary">ยืนยันการอนุมัติ</AlertDialogTitle>
            <AlertDialogDescription>
              คุณต้องการอนุมัติค่าใช้จ่ายของ {selectedExpense?.user?.firstName} {selectedExpense?.user?.lastName} จำนวน {selectedExpense?.amount.toLocaleString()} ฿ หรือไม่?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-primary hover:bg-primary/90" 
              onClick={handleApprove}
            >
              อนุมัติ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject Confirmation */}
      <AlertDialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">ยืนยันการปฏิเสธ</AlertDialogTitle>
            <AlertDialogDescription>
              คุณต้องการปฏิเสธค่าใช้จ่ายของ {selectedExpense?.user?.firstName} {selectedExpense?.user?.lastName} จำนวน {selectedExpense?.amount.toLocaleString()} ฿ หรือไม่?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-gray-600 hover:bg-gray-700" 
              onClick={handleReject}
            >
              ปฏิเสธ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Pay Confirmation Dialog - Enhanced */}
      <Dialog open={payDialogOpen} onOpenChange={setPayDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              บันทึกการจ่ายเงิน
            </DialogTitle>
          </DialogHeader>
          
          {selectedExpense && (
            <div className="space-y-4 py-4">
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">ผู้รับเงิน:</span>
                  <span className="font-semibold text-gray-900">{selectedExpense.user?.firstName} {selectedExpense.user?.lastName}</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">จำนวนเงิน:</span>
                  <span className="font-bold text-lg text-primary">{selectedExpense.amount.toLocaleString()} ฿</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">รายละเอียด:</span>
                  <span className="font-medium text-gray-900 text-sm">{selectedExpense.description || "-"}</span>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-semibold mb-2 block">วิธีการจ่ายเงิน *</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TRANSFER">โอนเงินผ่านธนาคาร</SelectItem>
                      <SelectItem value="CASH">เงินสด</SelectItem>
                      <SelectItem value="CHEQUE">เช็ค</SelectItem>
                      <SelectItem value="OTHER">อื่นๆ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm font-semibold mb-2 block">หมายเหตุ (ถ้ามี)</Label>
                  <Textarea 
                    placeholder="เช่น เลขที่อ้างอิงการโอน, เลขที่เช็ค..."
                    value={paymentNote}
                    onChange={(e) => setPaymentNote(e.target.value)}
                    className="h-20 resize-none"
                  />
                </div>

                <div className="bg-muted/40 rounded-lg p-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">วันที่จ่ายเงิน:</span>
                    <span className="font-medium">{new Date().toLocaleDateString('th-TH', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => {
              setPayDialogOpen(false);
              setPaymentMethod("TRANSFER");
              setPaymentNote("");
            }}>
              ยกเลิก
            </Button>
            <Button 
              className="bg-primary hover:bg-primary/90"
              onClick={() => {
                handlePay();
                setPaymentMethod("TRANSFER");
                setPaymentNote("");
              }}
            >
              <CreditCard className="h-4 w-4 mr-2" />
              บันทึกการจ่ายเงิน
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Batch Pay Dialog */}
      <Dialog open={batchPayDialogOpen} onOpenChange={setBatchPayDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              จ่ายเงินแบบกลุ่ม
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">จำนวนรายการ:</span>
                <span className="font-semibold">{selectedExpensesForBatch.length} รายการ</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">ยอดรวม:</span>
                <span className="font-bold text-lg text-primary">
                  {approvedWaitingPayment
                    .filter(exp => selectedExpensesForBatch.includes(exp.id))
                    .reduce((sum, exp) => sum + exp.amount, 0)
                    .toLocaleString()} ฿
                </span>
              </div>
            </div>

            <div className="max-h-60 overflow-y-auto border rounded-lg">
              {approvedWaitingPayment
                .filter(exp => selectedExpensesForBatch.includes(exp.id))
                .map(expense => (
                  <div key={expense.id} className="p-3 border-b last:border-b-0 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{expense.user?.firstName} {expense.user?.lastName}</p>
                      <p className="text-xs text-muted-foreground">{expense.description}</p>
                    </div>
                    <p className="font-semibold">{expense.amount.toLocaleString()} ฿</p>
                  </div>
                ))}
            </div>

            <div className="space-y-3">
              <div>
                <Label className="text-sm font-semibold mb-2 block">วิธีการจ่ายเงิน *</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TRANSFER">โอนเงินผ่านธนาคาร</SelectItem>
                    <SelectItem value="CASH">เงินสด</SelectItem>
                    <SelectItem value="CHEQUE">เช็ค</SelectItem>
                    <SelectItem value="OTHER">อื่นๆ</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-semibold mb-2 block">หมายเหตุ (ถ้ามี)</Label>
                <Textarea 
                  placeholder="เช่น เลขที่อ้างอิงการโอน, เลขที่เช็ค..."
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  className="h-20 resize-none"
                />
              </div>
            </div>
          </div>
          
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => {
              setBatchPayDialogOpen(false);
              setSelectedExpensesForBatch([]);
              setPaymentMethod("TRANSFER");
              setPaymentNote("");
            }}>
              ยกเลิก
            </Button>
            <Button 
              className="bg-primary hover:bg-primary/90"
              disabled={!paymentMethod}
              onClick={() => {
                if (!paymentMethod) {
                  toast.error("กรุณาเลือกวิธีการจ่ายเงิน");
                  return;
                }
                
                const batchIds = [...selectedExpensesForBatch];
                let successCount = 0;
                let failCount = 0;
                
                batchIds.forEach(expenseId => {
                  updateStatusMutation.mutate(
                    { 
                      id: expenseId, 
                      status: 'PAID',
                      paymentMethod,
                      paymentNote: paymentNote || undefined
                    },
                    {
                      onSuccess: () => {
                        successCount++;
                        if (successCount + failCount === batchIds.length) {
                          setBatchPayDialogOpen(false);
                          setSelectedExpensesForBatch([]);
                          setPaymentMethod("TRANSFER");
                          setPaymentNote("");
                          const methodText = paymentMethod === 'TRANSFER' ? 'โอนเงินผ่านธนาคาร' : 
                                           paymentMethod === 'CASH' ? 'เงินสด' : 
                                           paymentMethod === 'CHEQUE' ? 'เช็ค' : 'อื่นๆ';
                          if (failCount === 0) {
                            toast.success(`บันทึกการจ่ายเงิน ${successCount} รายการเรียบร้อยแล้ว (${methodText})`);
                          } else {
                            toast.warning(`บันทึกการจ่ายเงิน ${successCount} รายการสำเร็จ, ${failCount} รายการล้มเหลว`);
                          }
                        }
                      },
                      onError: () => {
                        failCount++;
                        if (successCount + failCount === batchIds.length) {
                          setBatchPayDialogOpen(false);
                          setSelectedExpensesForBatch([]);
                          setPaymentMethod("TRANSFER");
                          setPaymentNote("");
                          if (successCount > 0) {
                            toast.warning(`บันทึกการจ่ายเงิน ${successCount} รายการสำเร็จ, ${failCount} รายการล้มเหลว`);
                          } else {
                            toast.error("ไม่สามารถบันทึกการจ่ายเงินได้");
                          }
                        }
                      }
                    }
                  );
                });
              }}
            >
              <CreditCard className="h-4 w-4 mr-2" />
              บันทึกการจ่ายเงินทั้งหมด
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
