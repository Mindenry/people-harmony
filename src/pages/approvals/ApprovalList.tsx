import { useState } from "react";
import {
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Check,
  X,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useData, Approval } from "@/contexts/DataContext";

export default function ApprovalList() {
  const { approvals, approveRequest, rejectRequest, employees } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);

  // Current approver (simulated as HR Manager ID 5)
  const currentApproverId = 5;
  const currentApproverName = "Parichat Wongprasert";

  const filteredApprovals = approvals.filter((item) => {
    const matchesSearch =
      item.requesterName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || item.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const perPage = parseInt(itemsPerPage);
  const totalPages = Math.ceil(filteredApprovals.length / perPage);
  const paginatedApprovals = filteredApprovals.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const getStatusBadge = (status: Approval["status"]) => {
    switch (status) {
      case "Approved":
        return (
          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded">
            อนุมัติแล้ว
          </span>
        );
      case "Rejected":
        return (
          <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded">
            ไม่อนุมัติ
          </span>
        );
      case "Pending":
      default:
        return (
          <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded">
            รอการอนุมัติ
          </span>
        );
    }
  };

  const getTypeBadge = (type: Approval["type"]) => {
    const colors: Record<string, string> = {
      Leave: "bg-blue-100 text-blue-700",
      Overtime: "bg-purple-100 text-purple-700",
      Expense: "bg-green-100 text-green-700",
      Resignation: "bg-red-100 text-red-700",
      Other: "bg-gray-100 text-gray-700",
    };
    const labels: Record<string, string> = {
      Leave: "การลา",
      Overtime: "ทำงานล่วงเวลา",
      Expense: "ค่าใช้จ่าย",
      Resignation: "ลาออก",
      Other: "อื่นๆ",
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded ${colors[type] || colors.Other}`}>
        {labels[type] || type}
      </span>
    );
  };

  const handleApprove = () => {
    if (selectedApproval) {
      approveRequest(selectedApproval.id, currentApproverId, currentApproverName);
      setApproveDialogOpen(false);
      setSelectedApproval(null);
    }
  };

  const handleReject = () => {
    if (selectedApproval) {
      rejectRequest(selectedApproval.id, currentApproverId, currentApproverName);
      setRejectDialogOpen(false);
      setSelectedApproval(null);
    }
  };

  const openApproveDialog = (approval: Approval) => {
    setSelectedApproval(approval);
    setApproveDialogOpen(true);
  };

  const openRejectDialog = (approval: Approval) => {
    setSelectedApproval(approval);
    setRejectDialogOpen(true);
  };

  const openViewDialog = (approval: Approval) => {
    setSelectedApproval(approval);
    setViewDialogOpen(true);
  };

  const pendingCount = approvals.filter((a) => a.status === "Pending").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <ClipboardList className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            จัดการการอนุมัติ <span className="text-gray-400 mx-2">/</span>{" "}
            ข้อมูลการอนุมัติ
          </h1>
          {pendingCount > 0 && (
            <span className="px-3 py-1 text-sm font-medium bg-orange-100 text-orange-700 rounded-full">
              {pendingCount} รายการรออนุมัติ
            </span>
          )}
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[600px] flex flex-col">
          {/* Top Action Section */}
          <div className="p-6 space-y-4">
            <div className="flex flex-wrap gap-4">
              {/* Search Bar */}
              <div className="relative flex-1 min-w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="ค้นหา ชื่อ-นามสกุล, ประเภทการอนุมัติ"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
                />
              </div>

              {/* Status Filter */}
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[180px] h-11 border-gray-200">
                  <SelectValue placeholder="ทุกสถานะ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกสถานะ</SelectItem>
                  <SelectItem value="Pending">รอการอนุมัติ</SelectItem>
                  <SelectItem value="Approved">อนุมัติแล้ว</SelectItem>
                  <SelectItem value="Rejected">ไม่อนุมัติ</SelectItem>
                </SelectContent>
              </Select>

              <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-11 px-6 rounded-lg shadow-sm font-medium">
                <Download className="h-4 w-4 mr-2" />
                ดาวน์โหลด
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0 z-10">
                <tr className="h-12 border-b border-orange-100">
                  <th className="px-6 py-3 w-[5%] text-sm">#</th>
                  <th className="px-6 py-3 w-[18%] text-sm">ผู้ยื่นขอ</th>
                  <th className="px-6 py-3 w-[12%] text-sm">ประเภท</th>
                  <th className="px-6 py-3 w-[25%] text-sm">รายละเอียด</th>
                  <th className="px-6 py-3 w-[12%] text-sm">วันที่ยื่น</th>
                  <th className="px-6 py-3 w-[12%] text-sm">สถานะ</th>
                  <th className="px-6 py-3 w-[16%] text-sm text-center">
                    ดำเนินการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {paginatedApprovals.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-orange-50/30 transition-colors h-14 group text-sm"
                  >
                    <td className="px-6 py-3 text-gray-500">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>
                    <td className="px-6 py-3 font-medium text-gray-800">
                      {item.requesterName}
                    </td>
                    <td className="px-6 py-3">{getTypeBadge(item.type)}</td>
                    <td className="px-6 py-3 text-gray-600">
                      <div className="font-medium">{item.title}</div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {item.description}
                      </div>
                    </td>
                    <td className="px-6 py-3 text-gray-600">{item.createdAt}</td>
                    <td className="px-6 py-3">{getStatusBadge(item.status)}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-full border-gray-200 text-gray-500 hover:bg-gray-50"
                                onClick={() => openViewDialog(item)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>ดูรายละเอียด</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>

                        {item.status === "Pending" && (
                          <>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8 rounded-full border-green-200 text-green-600 hover:bg-green-50"
                                    onClick={() => openApproveDialog(item)}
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
                                    className="h-8 w-8 rounded-full border-red-200 text-red-600 hover:bg-red-50"
                                    onClick={() => openRejectDialog(item)}
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>ไม่อนุมัติ</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {paginatedApprovals.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-2">
                        <ClipboardList className="h-12 w-12 text-gray-300" />
                        <p className="font-medium">ไม่พบข้อมูลการอนุมัติ</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>แสดงผลทีละ</span>
              <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                <SelectTrigger className="w-[70px] h-8 border-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-gray-400">
                ({filteredApprovals.length} รายการ)
              </span>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map(
                (page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "ghost"}
                    className={`h-8 w-8 p-0 text-xs rounded-md ${currentPage === page
                        ? "bg-[#D97706] hover:bg-[#B45309] text-white"
                        : "text-gray-600 hover:bg-orange-50"
                      }`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                )
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-orange-600"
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
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>รายละเอียดการอนุมัติ</DialogTitle>
          </DialogHeader>
          {selectedApproval && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">ผู้ยื่นขอ:</span>
                  <span className="ml-2 font-medium text-gray-800">
                    {selectedApproval.requesterName}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">ประเภท:</span>
                  <span className="ml-2">{getTypeBadge(selectedApproval.type)}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-500">หัวข้อ:</span>
                  <span className="ml-2 font-medium text-gray-800">
                    {selectedApproval.title}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-500">รายละเอียด:</span>
                  <span className="ml-2 text-gray-600">
                    {selectedApproval.description}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">วันที่ยื่น:</span>
                  <span className="ml-2 text-gray-800">
                    {selectedApproval.createdAt}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">สถานะ:</span>
                  <span className="ml-2">
                    {getStatusBadge(selectedApproval.status)}
                  </span>
                </div>
                {selectedApproval.approverName && (
                  <>
                    <div>
                      <span className="text-gray-500">ผู้อนุมัติ:</span>
                      <span className="ml-2 text-gray-800">
                        {selectedApproval.approverName}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">วันที่อนุมัติ:</span>
                      <span className="ml-2 text-gray-800">
                        {selectedApproval.approvedAt}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              ปิด
            </Button>
            {selectedApproval?.status === "Pending" && (
              <>
                <Button
                  variant="outline"
                  className="border-red-200 text-red-600 hover:bg-red-50"
                  onClick={() => {
                    setViewDialogOpen(false);
                    openRejectDialog(selectedApproval);
                  }}
                >
                  ไม่อนุมัติ
                </Button>
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    setViewDialogOpen(false);
                    openApproveDialog(selectedApproval);
                  }}
                >
                  อนุมัติ
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Confirmation Dialog */}
      <AlertDialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-green-600">
              ยืนยันการอนุมัติ
            </AlertDialogTitle>
            <AlertDialogDescription>
              คุณต้องการอนุมัติคำขอ "{selectedApproval?.title}" จาก{" "}
              {selectedApproval?.requesterName} หรือไม่?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              className="bg-green-600 hover:bg-green-700"
              onClick={handleApprove}
            >
              อนุมัติ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject Confirmation Dialog */}
      <AlertDialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600">
              ยืนยันการไม่อนุมัติ
            </AlertDialogTitle>
            <AlertDialogDescription>
              คุณต้องการปฏิเสธคำขอ "{selectedApproval?.title}" จาก{" "}
              {selectedApproval?.requesterName} หรือไม่?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={handleReject}
            >
              ไม่อนุมัติ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
