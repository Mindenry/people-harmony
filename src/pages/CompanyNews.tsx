import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
    Search, 
    Plus, 
    Eye, 
    Edit, 
    RotateCcw, 
    ArrowDown, 
    ArrowUp, 
    CheckCircle2, 
    XCircle,
    Info,
    Megaphone
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface NewsItem {
  id: number;
  title: string;
  author: string;
  sentTime: string;
  status: "published" | "unpublished";
  pinned: boolean; 
  type: "General" | "Signed";
}

const mockNews: NewsItem[] = [
  {
    id: 1,
    title: "กฎระเบียบของบริษัท",
    author: "นางสาวนวตา พุ่มสนธิ",
    sentTime: "2025-05-20 16:50:09",
    status: "published",
    pinned: false,
    type: "General"
  },
  {
    id: 2,
    title: "กฎระเบียบของบริษัท",
    author: "นายสมรรถชัย จรัสโสภณ",
    sentTime: "2025-05-20 16:50:09",
    status: "published", // Screenshot shows Cancel status on row 2? Let's verify. Row 2 has red X.
    pinned: false,
    type: "General"
  },
  {
    id: 3,
    title: "วันหยุดประจำปี",
    author: "นายพลาธร อุดมสวัสดิ์สุข",
    sentTime: "2025-05-20 16:50:09",
    status: "unpublished", // Red X
    pinned: false,
    type: "General"
  },
  {
    id: 4,
    title: "วันหยุดประจำปี",
    author: "นายวรยศ วิไลรัตน์",
    sentTime: "2025-05-20 16:50:09",
    status: "published",
    pinned: false,
    type: "General"
  },
  {
    id: 5,
    title: "วันหยุดประจำปี",
    author: "นางดากานดา หงษ์พัตรา",
    sentTime: "2025-05-20 16:50:09",
    status: "published",
    pinned: false,
    type: "General"
  },
  {
    id: 6,
    title: "ประกันอุบัติเหตุสำหรับพนักงาน",
    author: "นางวรรณภา ณัฐพงศ์คุณากร",
    sentTime: "2025-05-20 16:50:09",
    status: "published",
    pinned: false,
    type: "General"
  },
  {
    id: 7,
    title: "วันหยุดประจำปี",
    author: "นางพัทธมน อินทรเกียรติ",
    sentTime: "2025-05-20 16:50:09",
    status: "published",
    pinned: false,
    type: "General"
  }
];

// Update mock data status to match screenshot visual (Row 2, 3 are red X)
mockNews[1].status = "unpublished";
mockNews[2].status = "unpublished";

export default function CompanyNews() {
  const [activeTab, setActiveTab] = useState<"general" | "signed">("general");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  // Pagination Logic
  const filteredNews = mockNews.filter(item => 
    item.type === (activeTab === "general" ? "General" : "Signed") &&
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.ceil(filteredNews.length / itemsPerPage);
  const currentItems = filteredNews.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newNews, setNewNews] = useState({ title: "", content: "", type: "General" });

  const handleCreate = () => {
    toast.success("สร้างประกาศใหม่เรียบร้อยแล้ว");
    setIsCreateOpen(false);
    setNewNews({ title: "", content: "", type: "General" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans">
      <div className="max-w-[1600px] mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
            <h1 className="text-xl font-bold text-gray-900">จัดการข่าวสาร</h1>
        </div>

        {/* Top Controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            {/* Tabs */}
            <div className="flex bg-white rounded-lg border border-gray-200 p-1 shadow-sm">
                <button 
                    onClick={() => setActiveTab("general")}
                    className={cn(
                        "px-6 py-2 rounded-md text-sm font-medium transition-all",
                        activeTab === "general" 
                            ? "bg-[#C25E28] text-white shadow-sm" 
                            : "text-gray-600 hover:bg-gray-50"
                    )}
                >
                    ข่าวสารทั่วไป
                </button>
                <div className="w-[1px] bg-gray-200 my-1 mx-1"></div>
                <button 
                    onClick={() => setActiveTab("signed")}
                    className={cn(
                        "px-6 py-2 rounded-md text-sm font-medium transition-all",
                        activeTab === "signed" 
                            ? "bg-[#C25E28] text-white shadow-sm" 
                            : "text-gray-600 hover:bg-gray-50"
                    )}
                >
                    ข่าวสารที่ลงลายมือชื่อ
                </button>
            </div>
        </div>

        {/* Search & Add */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
             <div className="relative w-full">
                <Input 
                    placeholder="ค้นหา หัวข้อ" 
                    className="pl-10 h-11 border-gray-200 shadow-sm focus:border-orange-500 w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
            
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogTrigger asChild>
                     <Button className="bg-[#C25E28] hover:bg-[#A04D20] text-white px-8 h-11 min-w-[120px]">
                        เพิ่ม
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>สร้างประกาศใหม่</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>หัวข้อประกาศ <span className="text-red-500">*</span></Label>
                            <Input 
                                value={newNews.title} 
                                onChange={(e) => setNewNews({...newNews, title: e.target.value})}
                                placeholder="กรอกหัวข้อประกาศ" 
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>เนื้อหา <span className="text-red-500">*</span></Label>
                            <Textarea 
                                className="min-h-[150px]" 
                                value={newNews.content}
                                onChange={(e) => setNewNews({...newNews, content: e.target.value})}
                                placeholder="รายละเอียดประกาศ..." 
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCreateOpen(false)}>ยกเลิก</Button>
                        <Button className="bg-[#C25E28] hover:bg-[#A04D20] text-white" onClick={handleCreate}>ยืนยัน</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-orange-100 overflow-hidden">
             <table className="w-full">
                <thead className="bg-[#EBCFB2]/50 border-b border-orange-200">
                    <tr>
                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-800 w-[30%]">หัวข้อ</th>
                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-800 w-[20%]">ผู้ดำเนินการล่าสุด</th>
                        <th className="px-6 py-4 text-left text-sm font-bold text-gray-800 w-[15%]">เวลาที่ส่ง</th>
                        <th className="px-6 py-4 text-center text-sm font-bold text-gray-800 w-[15%]">สถานะประกาศ</th>
                        <th className="px-6 py-4 text-center text-sm font-bold text-gray-800 w-[20%]">ดำเนินการ</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {currentItems.map((item, index) => (
                        <tr key={item.id} className="hover:bg-orange-50/30 transition-colors group">
                             <td className="px-6 py-4 text-gray-700 font-medium">{item.title}</td>
                             <td className="px-6 py-4 text-gray-600">{item.author}</td>
                             <td className="px-6 py-4 text-gray-600 text-sm">{item.sentTime}</td>
                             <td className="px-6 py-4 text-center">
                                {item.status === 'published' ? (
                                    <div className="flex justify-center">
                                        <div className="h-6 w-6 rounded-full border-2 border-green-500 flex items-center justify-center">
                                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex justify-center">
                                         <div className="h-6 w-6 rounded-full border-2 border-red-500 flex items-center justify-center">
                                            <XCircle className="h-4 w-4 text-red-500" />
                                        </div>
                                    </div>
                                )}
                             </td>
                             <td className="px-6 py-4">
                                <div className="flex items-center justify-center gap-2">
                                    <button className="h-8 w-8 rounded-full bg-[#D97757] hover:bg-[#C25E28] flex items-center justify-center text-white transition-colors shadow-sm" title="ดูรายละเอียด">
                                        <Eye className="h-4 w-4" />
                                    </button>
                                    <button className="h-8 w-8 rounded-full bg-[#D97757] hover:bg-[#C25E28] flex items-center justify-center text-white transition-colors shadow-sm" title="แก้ไข">
                                        <Edit className="h-4 w-4" />
                                    </button>
                                    <button className="h-8 w-8 rounded-full bg-[#D97757] hover:bg-[#C25E28] flex items-center justify-center text-white transition-colors shadow-sm" title="ประวัติ">
                                        <RotateCcw className="h-4 w-4" />
                                    </button>
                                    <button className="h-8 w-8 bg-black hover:bg-gray-800 rounded-full flex items-center justify-center text-white transition-colors shadow-sm">
                                        {index % 2 === 0 ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />}
                                    </button>
                                </div>
                             </td>
                        </tr>
                    ))}
                     {/* Fill empty rows to maintain height if needed, or just show what we have */}
                </tbody>
            </table>
            
            {/* Pagination */}
            <hr className="border-gray-100" />
            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>แสดงผลทีละ (หน้า)</span>
                    <Select defaultValue="7">
                        <SelectTrigger className="w-[70px] h-8">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="7">7</SelectItem>
                            <SelectItem value="10">10</SelectItem>
                            <SelectItem value="20">20</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" disabled={currentPage === 1} onClick={() => setCurrentPage(c => Math.max(1, c - 1))}>
                        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.84182 3.13514C9.04327 3.32401 9.05348 3.64042 8.86462 3.84188L5.43521 7.49991L8.86462 11.1579C9.05348 11.3594 9.04327 11.6758 8.84182 11.8647C8.64036 12.0535 8.32394 12.0433 8.13508 11.8419L4.38508 7.84188C4.20477 7.64955 4.20477 7.35027 4.38508 7.15794L8.13508 3.15794C8.32394 2.95648 8.64036 2.94628 8.84182 3.13514Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
                    </Button>
                    {[1, 2, 3].map(page => (
                        <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={cn(
                                "h-8 w-8 flex items-center justify-center rounded-md text-sm transition-colors",
                                currentPage === page 
                                    ? "bg-[#C25E28] text-white font-medium" 
                                    : "text-gray-600 hover:bg-gray-100"
                            )}
                        >
                            {page}
                        </button>
                    ))}
                     <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentPage(c => Math.min(totalPages, c + 1))}>
                         <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.1584 3.13523C6.35985 2.94643 6.67627 2.95663 6.86506 3.15809L10.6151 7.15809C10.7954 7.35044 10.7954 7.64988 10.6151 7.84223L6.86506 11.8422C6.67627 12.0437 6.35985 12.0539 6.1584 11.8651C5.95694 11.6762 5.94673 11.3598 6.13552 11.1584L9.56475 7.50016L6.13552 3.84193C5.94673 3.64046 5.95694 3.32404 6.1584 3.13523Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
                    </Button>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
}
