import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { 
  Package, 
  Plus, 
  Search, 
  QrCode, 
  User, 
  ArrowLeftRight,
  Laptop,
  Key,
  Phone,
  Car,
  Box,
  Eye,
  Edit,
  Trash2,
  Download,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Printer,
  Camera,
  CheckCircle2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { assetApi, userApi, Asset } from '@/services/apiService';
import { toast } from 'sonner';

interface Asset {
  id: number;
  name: string;
  code: string;
  category: string;
  description?: string;
  serialNo?: string;
  qrCode?: string;
  status: string;
  currentAssignment?: {
    user: {
      id: number;
      firstName: string;
      lastName: string;
      employeeId: string;
    };
    assignedAt: string;
  };
}

const categoryIcons: Record<string, any> = {
  LAPTOP: Laptop,
  KEY: Key,
  PHONE: Phone,
  VEHICLE: Car,
  OTHER: Box,
};

const statusColors: Record<string, string> = {
  AVAILABLE: 'bg-green-100 text-green-700',
  ASSIGNED: 'bg-blue-100 text-blue-700',
  MAINTENANCE: 'bg-yellow-100 text-yellow-700',
  RETIRED: 'bg-muted text-foreground',
};

// Status labels will be translated using i18n
const getStatusLabel = (status: string, t: any) => {
  const statusKey = `asset.status.${status.toLowerCase()}`;
  return t(statusKey, status); // Fallback to status if translation not found
};

export default function AssetManagement() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  
  // Fetch data from API
  const { data: assets = [], isLoading: loading } = useQuery({
    queryKey: ['assets', categoryFilter, statusFilter],
    queryFn: () => assetApi.getAll({
      category: categoryFilter !== 'all' ? categoryFilter : undefined,
      status: statusFilter !== 'all' ? statusFilter : undefined
    })
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: userApi.getAll
  });

  const createMutation = useMutation({
    mutationFn: assetApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('เพิ่มทรัพย์สินสำเร็จ');
      setDialogOpen(false);
    },
    onError: () => toast.error('เกิดข้อผิดพลาดในการเพิ่มทรัพย์สิน')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => assetApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('อัปเดตทรัพย์สินสำเร็จ');
      setDialogOpen(false);
    },
    onError: () => toast.error('เกิดข้อผิดพลาดในการอัปเดตทรัพย์สิน')
  });

  const deleteMutation = useMutation({
    mutationFn: assetApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('ลบทรัพย์สินสำเร็จ');
    },
    onError: () => toast.error('เกิดข้อผิดพลาดในการลบทรัพย์สิน')
  });

  const assignMutation = useMutation({
    mutationFn: ({ assetId, userId }: { assetId: number; userId: number }) => 
      assetApi.assign(assetId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('มอบหมายทรัพย์สินสำเร็จ');
      setAssignDialogOpen(false);
    },
    onError: () => toast.error('เกิดข้อผิดพลาดในการมอบหมายทรัพย์สิน')
  });

  const returnMutation = useMutation({
    mutationFn: assetApi.return,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('คืนทรัพย์สินสำเร็จ');
    },
    onError: () => toast.error('เกิดข้อผิดพลาดในการคืนทรัพย์สิน')
  });

  const [selectedQrAsset, setSelectedQrAsset] = useState<Asset | null>(null);
  const [returnAlertDialogOpen, setReturnAlertDialogOpen] = useState(false);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState('10');
  
  // New asset form
  const [newAsset, setNewAsset] = useState({
    name: '',
    category: 'LAPTOP',
    description: '',
    serialNo: '',
  });

  const handleCreateAsset = () => {
    createMutation.mutate(newAsset);
    setNewAsset({ name: '', category: 'LAPTOP', description: '', serialNo: '' });
  };

  const handlePrintQR = (asset: Asset) => {
    setSelectedQrAsset(asset);
    setQrDialogOpen(true);
  };

  const handleAssign = (assetId: number, userId: number) => {
    assignMutation.mutate({ assetId, userId });
    setSelectedAsset(null);
  };

  const handleReturn = (assetId: number) => {
    returnMutation.mutate(assetId);
  };

  const filteredAssets = assets.filter(asset =>
    asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    asset.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    asset.serialNo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const perPage = parseInt(itemsPerPage);
  const totalPages = Math.ceil(filteredAssets.length / perPage);
  const paginatedAssets = filteredAssets.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const getCategoryIcon = (category: string) => {
    const Icon = categoryIcons[category] || Box;
    return <Icon className="w-5 h-5" />;
  };

  // Stats
  const stats = {
    total: assets.length,
    available: assets.filter(a => a.status === 'AVAILABLE').length,
    assigned: assets.filter(a => a.status === 'ASSIGNED').length,
    maintenance: assets.filter(a => a.status === 'MAINTENANCE').length,
  };

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Package className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('menu.assetManagement')} <span className="text-muted-foreground/70 mx-2">/</span> จัดการทรัพย์สิน
          </h1>
        </div>
        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden min-h-[500px] flex flex-col">
          {/* Top Action Section */}
          <div className="p-6 space-y-6">
            {/* Search and Filters */}
            <div className="flex flex-wrap gap-4">
              <div className="relative flex-1 min-w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
                <Input
                  placeholder="ค้นหาทรัพย์สิน..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 border-border bg-muted/40 focus:bg-white rounded-lg w-full"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[180px] h-11 border-border">
                  <SelectValue placeholder="หมวดหมู่" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกหมวดหมู่</SelectItem>
                  <SelectItem value="LAPTOP">คอมพิวเตอร์/แล็ปท็อป</SelectItem>
                  <SelectItem value="KEY">กุญแจ</SelectItem>
                  <SelectItem value="PHONE">โทรศัพท์</SelectItem>
                  <SelectItem value="VEHICLE">ยานพาหนะ</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] h-11 border-border">
                  <SelectValue placeholder="สถานะ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกสถานะ</SelectItem>
                  <SelectItem value="AVAILABLE">พร้อมใช้งาน</SelectItem>
                  <SelectItem value="ASSIGNED">ถูกมอบหมาย</SelectItem>
                  <SelectItem value="MAINTENANCE">กำลังซ่อมบำรุง</SelectItem>
                </SelectContent>
              </Select>
              <Button className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-11 px-6 rounded-lg shadow-sm font-medium">
                <Download className="h-4 w-4 mr-2" />
                ดาวน์โหลด
              </Button>
              <Button
                variant="outline"
                className="border-orange-300 text-orange-600 hover:bg-orange-50 h-11 px-6 rounded-lg shadow-sm font-medium"
                onClick={() => setReturnAlertDialogOpen(true)}
              >
                <AlertCircle className="h-4 w-4 mr-2" />
                ทรัพย์สินที่ต้องคืน
              </Button>
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex-1"></div>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-11 px-6 rounded-lg shadow-sm font-medium">
                    <Plus className="w-4 h-4 mr-2" />
                    เพิ่มทรัพย์สิน
                  </Button>
                </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>เพิ่มทรัพย์สินใหม่</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>ชื่อทรัพย์สิน</Label>
                  <Input
                    value={newAsset.name}
                    onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                    placeholder="MacBook Pro 14-inch"
                  />
                </div>
                <div className="space-y-2">
                  <Label>หมวดหมู่</Label>
                  <Select
                    value={newAsset.category}
                    onValueChange={(v) => setNewAsset({ ...newAsset, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LAPTOP">คอมพิวเตอร์/แล็ปท็อป</SelectItem>
                      <SelectItem value="KEY">กุญแจ</SelectItem>
                      <SelectItem value="PHONE">โทรศัพท์</SelectItem>
                      <SelectItem value="VEHICLE">ยานพาหนะ</SelectItem>
                      <SelectItem value="OTHER">อื่นๆ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>หมายเลขซีเรียล</Label>
                  <Input
                    value={newAsset.serialNo}
                    onChange={(e) => setNewAsset({ ...newAsset, serialNo: e.target.value })}
                    placeholder="SN123456789"
                  />
                </div>
                <div className="space-y-2">
                  <Label>รายละเอียด</Label>
                  <Input
                    value={newAsset.description}
                    onChange={(e) => setNewAsset({ ...newAsset, description: e.target.value })}
                    placeholder="รายละเอียดเพิ่มเติม (ไม่บังคับ)"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>ยกเลิก</Button>
                <Button onClick={handleCreateAsset} className="bg-[#C2410C] hover:bg-[#9A3412]">
                  สร้างทรัพย์สิน
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10">
                <tr className="h-12 border-b border-orange-100">
                  <th className="px-6 py-3 w-[5%] text-sm">#</th>
                  <th className="px-6 py-3 w-[25%] text-sm">ทรัพย์สิน</th>
                  <th className="px-6 py-3 w-[12%] text-sm">รหัส</th>
                  <th className="px-6 py-3 w-[12%] text-sm">หมวดหมู่</th>
                  <th className="px-6 py-3 w-[12%] text-sm">สถานะ</th>
                  <th className="px-6 py-3 w-[18%] text-sm">ผู้รับผิดชอบ</th>
                  <th className="px-6 py-3 w-[16%] text-sm text-center">การดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {paginatedAssets.map((asset, index) => (
                  <tr key={asset.id} className="hover:bg-orange-50/30 transition-colors h-14 group text-sm">
                    <td className="px-6 py-3 text-muted-foreground">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-muted">
                          {getCategoryIcon(asset.category)}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{asset.name}</p>
                          {asset.serialNo && (
                            <p className="text-xs text-muted-foreground">SN: {asset.serialNo}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-muted-foreground hover:text-orange-600 hover:bg-orange-50"
                                onClick={() => handlePrintQR(asset)}
                              >
                                <QrCode className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>ดู/พิมพ์ QR Code</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <code className="text-sm bg-muted px-2 py-1 rounded">{asset.code}</code>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <Badge variant="outline">{asset.category}</Badge>
                    </td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${statusColors[asset.status]}`}>
                        {getStatusLabel(asset.status, t)}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      {asset.currentAssignment ? (
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white text-xs font-bold">
                            {asset.currentAssignment.user.firstName?.charAt(0)}
                          </div>
                          <span className="text-foreground">
                            {asset.currentAssignment.user.firstName} {asset.currentAssignment.user.lastName}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground/70">-</span>
                      )}
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50"
                                onClick={() => {
                                  setSelectedAsset(asset);
                                  setViewDialogOpen(true);
                                }}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>ดูรายละเอียด</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        
                        {asset.status === 'AVAILABLE' && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-8 w-8 rounded-full border-green-200 text-green-600 hover:bg-green-50"
                                  onClick={() => {
                                    setSelectedAsset(asset);
                                    setAssignDialogOpen(true);
                                  }}
                                >
                                  <User className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>มอบหมาย</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                        
                        {asset.status === 'ASSIGNED' && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-8 w-8 rounded-full border-orange-200 text-orange-600 hover:bg-orange-50"
                                  onClick={() => handleReturn(asset.id)}
                                >
                                  <ArrowLeftRight className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>คืนทรัพย์สิน</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {paginatedAssets.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Package className="h-12 w-12 text-gray-300" />
                        <p className="font-medium">ไม่พบข้อมูลทรัพย์สิน</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-border flex items-center justify-between bg-white">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>แสดง</span>
              <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                <SelectTrigger className="w-[70px] h-8 border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-muted-foreground/70">({filteredAssets.length} รายการ)</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground/70 hover:text-orange-600"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "ghost"}
                  className={`h-8 w-8 p-0 text-xs rounded-md ${
                    currentPage === page
                      ? "bg-[#C2410C] hover:bg-[#9A3412] text-white"
                      : "text-muted-foreground hover:bg-orange-50"
                  }`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              ))}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-orange-600 hover:bg-orange-50"
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>รายละเอียดทรัพย์สิน</DialogTitle>
          </DialogHeader>
          {selectedAsset && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <div className="p-4 rounded-lg bg-orange-100">
                  {getCategoryIcon(selectedAsset.category)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{selectedAsset.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedAsset.code}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">หมวดหมู่:</span>
                  <span className="ml-2 text-foreground">{selectedAsset.category}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">สถานะ:</span>
                  <span className={`ml-2 px-2 py-1 text-xs font-medium rounded ${statusColors[selectedAsset.status]}`}>
                    {getStatusLabel(selectedAsset.status, t)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">หมายเลขซีเรียล:</span>
                  <span className="ml-2 text-foreground">{selectedAsset.serialNo || '-'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">ผู้รับผิดชอบ:</span>
                  <span className="ml-2 text-foreground">
                    {selectedAsset.currentAssignment
                      ? `${selectedAsset.currentAssignment.user.firstName} ${selectedAsset.currentAssignment.user.lastName}`
                      : '-'}
                  </span>
                </div>
                {selectedAsset.description && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">รายละเอียด:</span>
                    <span className="ml-2 text-foreground">{selectedAsset.description}</span>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>ปิด</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* QR Code Dialog */}
      <Dialog open={qrDialogOpen} onOpenChange={setQrDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>QR Code - {selectedQrAsset?.name}</DialogTitle>
          </DialogHeader>
          {selectedQrAsset && (
            <div className="space-y-4 py-4">
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-white border-2 border-border rounded-lg">
                  {/* QR Code would be generated here */}
                  <div className="w-48 h-48 bg-muted flex items-center justify-center rounded">
                    <QrCode className="w-32 h-32 text-muted-foreground/70" />
                  </div>
                </div>
                <div className="text-center">
                  <p className="font-medium text-foreground">{selectedQrAsset.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedQrAsset.code}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    // Print QR Code
                    window.print();
                  }}
                >
                  <Printer className="h-4 w-4 mr-2" />
                  พิมพ์ QR Code
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    // Download QR Code
                    toast.success("ดาวน์โหลด QR Code");
                  }}
                >
                  <Download className="h-4 w-4 mr-2" />
                  ดาวน์โหลด
                </Button>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setQrDialogOpen(false)}>ปิด</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return Alert Dialog */}
      <Dialog open={returnAlertDialogOpen} onOpenChange={setReturnAlertDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-orange-600">
              <AlertCircle className="h-5 w-5" />
              แจ้งเตือน: ต้องคืนทรัพย์สิน
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <p className="text-sm text-foreground mb-3">
                พนักงานที่ลาออกต้องคืนทรัพย์สินต่อไปนี้ก่อนวันสุดท้าย:
              </p>
              <div className="space-y-2">
                {/* Mock data - in production, fetch from resignation + asset assignment */}
                <div className="flex items-center justify-between p-2 bg-white rounded border">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">MacBook Pro</span>
                    <Badge variant="outline" className="text-xs">ASS-001</Badge>
                  </div>
                  <Button size="sm" variant="outline" className="h-7 text-xs">
                    ดูรายละเอียด
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReturnAlertDialogOpen(false)}>ปิด</Button>
            <Button className="bg-orange-600 hover:bg-orange-700">
              <CheckCircle2 className="h-4 w-4 mr-2" />
              ตรวจสอบทั้งหมด
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>มอบหมายทรัพย์สิน</DialogTitle>
          </DialogHeader>
          {selectedAsset && (
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">
                เลือกพนักงานที่จะรับผิดชอบ <strong>{selectedAsset.name}</strong>
              </p>
              <div className="max-h-[300px] overflow-y-auto space-y-2">
                {employees.map((emp) => (
                  <Button
                    key={emp.id}
                    variant="outline"
                    className="w-full justify-start h-12"
                    onClick={() => handleAssign(selectedAsset.id, emp.id)}
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white text-xs font-bold mr-3">
                      {emp.firstName?.charAt(0)}{emp.lastName?.charAt(0)}
                    </div>
                    {emp.firstName} {emp.lastName} ({emp.employeeId})
                  </Button>
                ))}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>ยกเลิก</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
