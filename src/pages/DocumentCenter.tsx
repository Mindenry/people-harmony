import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  FileText, 
  Download, 
  FileCheck, 
  FileBarChart,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Filter,
  Loader2
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentRequestApi, DocumentRequest } from "@/services/apiService";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';
const FILE_BASE_URL = API_BASE_URL.replace('/api', '');

export default function DocumentCenter() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isHR = user?.role === 'HR_ADMIN' || user?.role === 'CEO';

  const [activeTab, setActiveTab] = useState("my-requests");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  
  // Create form state
  const [documentType, setDocumentType] = useState("SALARY_CERTIFICATE");
  const [language, setLanguage] = useState("TH");
  const [reason, setReason] = useState("");

  // Fetch my requests
  const { data: myRequests, isLoading: isLoadingMyRequests } = useQuery({
    queryKey: ['document-requests', 'my'],
    queryFn: documentRequestApi.getMyRequests,
    enabled: activeTab === 'my-requests'
  });

  // Fetch all requests (HR)
  const { data: allRequests, isLoading: isLoadingAllRequests } = useQuery({
    queryKey: ['document-requests', 'all', statusFilter, typeFilter],
    queryFn: () => documentRequestApi.getAll({
      status: statusFilter !== 'all' ? statusFilter : undefined,
      type: typeFilter !== 'all' ? typeFilter : undefined
    }),
    enabled: activeTab === 'all-requests' && isHR
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: documentRequestApi.create,
    onSuccess: () => {
      toast.success('สร้างคำขอเอกสารสำเร็จ');
      setIsCreateDialogOpen(false);
      setDocumentType("SALARY_CERTIFICATE");
      setLanguage("TH");
      setReason("");
      queryClient.invalidateQueries({ queryKey: ['document-requests'] });
    },
    onError: (error: any) => {
      toast.error('เกิดข้อผิดพลาด: ' + (error.message || 'ไม่สามารถสร้างคำขอได้'));
    }
  });

  // Download mutation
  const downloadMutation = useMutation({
    mutationFn: documentRequestApi.download,
    onSuccess: (blob, requestId) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `document-${requestId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('ดาวน์โหลดเอกสารสำเร็จ');
    },
    onError: () => {
      toast.error('ไม่สามารถดาวน์โหลดเอกสารได้');
    }
  });

  // Update status mutation (HR only)
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => 
      documentRequestApi.updateStatus(id, status as any),
    onSuccess: () => {
      toast.success('อัปเดตสถานะสำเร็จ');
      queryClient.invalidateQueries({ queryKey: ['document-requests'] });
    },
    onError: () => {
      toast.error('ไม่สามารถอัปเดตสถานะได้');
    }
  });

  const handleCreate = () => {
    if (!documentType || !language) {
      toast.error('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }
    createMutation.mutate({
      type: documentType,
      language,
      reason: reason || undefined
    });
  };

  const handleDownload = (request: DocumentRequest) => {
    if (!request.generatedPdfUrl) {
      toast.error('เอกสารยังไม่พร้อมให้ดาวน์โหลด');
      return;
    }
    downloadMutation.mutate(request.id);
  };

  const handleView = (request: DocumentRequest) => {
    if (!request.generatedPdfUrl) {
      toast.error('เอกสารยังไม่พร้อมให้ดู');
      return;
    }
    const url = `${FILE_BASE_URL}${request.generatedPdfUrl}`;
    window.open(url, '_blank');
  };

  const handleStatusUpdate = (id: number, status: string) => {
    updateStatusMutation.mutate({ id, status });
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      PENDING: { label: 'รอดำเนินการ', variant: 'secondary' },
      APPROVED: { label: 'อนุมัติ', variant: 'default' },
      REJECTED: { label: 'ปฏิเสธ', variant: 'destructive' },
      COMPLETED: { label: 'เสร็จสมบูรณ์', variant: 'default' }
    };
    const statusInfo = statusMap[status] || { label: status, variant: 'outline' as const };
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  const getTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      SALARY_CERTIFICATE: 'หนังสือรับรองเงินเดือน',
      EMPLOYMENT_CERTIFICATE: 'หนังสือรับรองการทำงาน'
    };
    return typeMap[type] || type;
  };

  const filteredMyRequests = myRequests?.filter((req) => {
    const matchesSearch = !searchTerm || 
      getTypeLabel(req.type).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.reason && req.reason.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const filteredAllRequests = allRequests?.filter((req) => {
    const matchesSearch = !searchTerm ||
      getTypeLabel(req.type).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.user && `${req.user.firstName} ${req.user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (req.user && req.user.employeeId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (req.reason && req.reason.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
  }) || [];

  return (
    <div className="min-h-screen space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight">ศูนย์รวมเอกสาร</h1>
          <p className="text-muted-foreground">จัดการเอกสารราชการและหนังสือรับรอง</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          ขอเอกสารใหม่
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="my-requests">คำขอของฉัน</TabsTrigger>
          {isHR && <TabsTrigger value="all-requests">คำขอทั้งหมด</TabsTrigger>}
          <TabsTrigger value="templates">เทมเพลตเอกสาร</TabsTrigger>
        </TabsList>

        <TabsContent value="my-requests" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="ค้นหาคำขอ..." 
                className="pl-9" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="สถานะ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                <SelectItem value="PENDING">รอดำเนินการ</SelectItem>
                <SelectItem value="APPROVED">อนุมัติ</SelectItem>
                <SelectItem value="COMPLETED">เสร็จสมบูรณ์</SelectItem>
                <SelectItem value="REJECTED">ปฏิเสธ</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoadingMyRequests ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredMyRequests.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">ยังไม่มีคำขอเอกสาร</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredMyRequests.map((request) => (
                <Card key={request.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">{getTypeLabel(request.type)}</CardTitle>
                        <CardDescription>
                          ภาษา: {request.language === 'TH' ? 'ไทย' : 'อังกฤษ'} • 
                          สร้างเมื่อ: {new Date(request.createdAt).toLocaleDateString('th-TH')}
                        </CardDescription>
                        {request.reason && (
                          <p className="text-sm text-muted-foreground mt-2">เหตุผล: {request.reason}</p>
                        )}
                      </div>
                      {getStatusBadge(request.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      {request.generatedPdfUrl && (
                        <>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleView(request)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            ดูเอกสาร
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDownload(request)}
                            disabled={downloadMutation.isPending}
                          >
                            <Download className="mr-2 h-4 w-4" />
                            ดาวน์โหลด
                          </Button>
                        </>
                      )}
                      {request.status === 'PENDING' && (
                        <Badge variant="secondary" className="ml-auto">
                          <Clock className="mr-1 h-3 w-3" />
                          กำลังสร้างเอกสาร...
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="all-requests" className="space-y-4">
          {!isHR ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">คุณไม่มีสิทธิ์เข้าถึงหน้านี้</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="ค้นหา..." 
                    className="pl-9" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="สถานะ" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">ทั้งหมด</SelectItem>
                    <SelectItem value="PENDING">รอดำเนินการ</SelectItem>
                    <SelectItem value="APPROVED">อนุมัติ</SelectItem>
                    <SelectItem value="COMPLETED">เสร็จสมบูรณ์</SelectItem>
                    <SelectItem value="REJECTED">ปฏิเสธ</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="ประเภท" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">ทั้งหมด</SelectItem>
                    <SelectItem value="SALARY_CERTIFICATE">หนังสือรับรองเงินเดือน</SelectItem>
                    <SelectItem value="EMPLOYMENT_CERTIFICATE">หนังสือรับรองการทำงาน</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {isLoadingAllRequests ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : filteredAllRequests.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">ไม่พบคำขอเอกสาร</p>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>พนักงาน</TableHead>
                        <TableHead>ประเภทเอกสาร</TableHead>
                        <TableHead>ภาษา</TableHead>
                        <TableHead>สถานะ</TableHead>
                        <TableHead>วันที่สร้าง</TableHead>
                        <TableHead className="text-right">การจัดการ</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAllRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell>
                            {request.user ? (
                              <div>
                                <div className="font-medium">
                                  {request.user.firstNameTh && request.user.lastNameTh
                                    ? `${request.user.firstNameTh} ${request.user.lastNameTh}`
                                    : `${request.user.firstName} ${request.user.lastName}`}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {request.user.employeeId}
                                </div>
                              </div>
                            ) : (
                              'ไม่พบข้อมูล'
                            )}
                          </TableCell>
                          <TableCell>{getTypeLabel(request.type)}</TableCell>
                          <TableCell>{request.language === 'TH' ? 'ไทย' : 'อังกฤษ'}</TableCell>
                          <TableCell>{getStatusBadge(request.status)}</TableCell>
                          <TableCell>
                            {new Date(request.createdAt).toLocaleDateString('th-TH')}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              {request.generatedPdfUrl && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleView(request)}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDownload(request)}
                                  >
                                    <Download className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                              {request.status === 'PENDING' && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleStatusUpdate(request.id, 'APPROVED')}
                                  >
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleStatusUpdate(request.id, 'REJECTED')}
                                  >
                                    <XCircle className="h-4 w-4 text-red-600" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <FileText className="h-6 w-6 text-red-500" />
                </div>
                <div className="space-y-1">
                  <CardTitle className="text-base leading-none">หนังสือรับรองเงินเดือน</CardTitle>
                  <CardDescription>เอกสารราชการ • PDF</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full mt-4" onClick={() => {
                  setDocumentType("SALARY_CERTIFICATE");
                  setIsCreateDialogOpen(true);
                }}>
                  <Plus className="mr-2 h-4 w-4" /> ขอเอกสาร
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <FileCheck className="h-6 w-6 text-blue-500" />
                </div>
                <div className="space-y-1">
                  <CardTitle className="text-base leading-none">หนังสือรับรองการทำงาน</CardTitle>
                  <CardDescription>เอกสารราชการ • PDF</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full mt-4" onClick={() => {
                  setDocumentType("EMPLOYMENT_CERTIFICATE");
                  setIsCreateDialogOpen(true);
                }}>
                  <Plus className="mr-2 h-4 w-4" /> ขอเอกสาร
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Document Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ขอเอกสารใหม่</DialogTitle>
            <DialogDescription>
              กรุณากรอกข้อมูลเพื่อสร้างคำขอเอกสาร
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>ประเภทเอกสาร</Label>
              <Select value={documentType} onValueChange={setDocumentType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SALARY_CERTIFICATE">หนังสือรับรองเงินเดือน</SelectItem>
                  <SelectItem value="EMPLOYMENT_CERTIFICATE">หนังสือรับรองการทำงาน</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>ภาษา</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TH">ไทย</SelectItem>
                  <SelectItem value="EN">อังกฤษ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>เหตุผล (ไม่บังคับ)</Label>
              <Textarea
                placeholder="เช่น ใช้ในการขอวีซ่า, ขอสินเชื่อ, ฯลฯ"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              ยกเลิก
            </Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              {createMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  กำลังสร้าง...
                </>
              ) : (
                'สร้างคำขอ'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}