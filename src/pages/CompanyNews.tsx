import { useState } from "react";
import {
  Search,
  Plus,
  MoreHorizontal,
  Pin,
  Eye,
  Edit,
  Trash2,
  FileText,
  Users,
  Bell,
  Paperclip,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

interface NewsItem {
  id: string;
  title: string;
  operator: string;
  sentAt: string;
  status: "published" | "draft" | "scheduled";
  isPinned: boolean;
  readCount: number;
  unreadCount: number;
  requiresSignature: boolean;
}

const mockNews: NewsItem[] = [
  {
    id: "1",
    title: "ประกาศวันหยุดประจำปี 2568",
    operator: "อรชิรา พุฒมิลินทร์ประทีป",
    sentAt: "2025-01-15 09:00",
    status: "published",
    isPinned: true,
    readCount: 28,
    unreadCount: 2,
    requiresSignature: false,
  },
  {
    id: "2",
    title: "ประกันอุบัติเหตุสำหรับพนักงาน",
    operator: "อรชิรา พุฒมิลินทร์ประทีป",
    sentAt: "2025-01-10 14:30",
    status: "published",
    isPinned: false,
    readCount: 25,
    unreadCount: 5,
    requiresSignature: true,
  },
  {
    id: "3",
    title: "กฎระเบียบบริษัทฉบับปรับปรุง",
    operator: "อรชิรา พุฒมิลินทร์ประทีป",
    sentAt: "2025-01-05 10:00",
    status: "published",
    isPinned: true,
    readCount: 30,
    unreadCount: 0,
    requiresSignature: true,
  },
  {
    id: "4",
    title: "แจ้งเปลี่ยนแปลงเวลาทำการชั่วคราว",
    operator: "สุรัตน์ พินประดับภรณ์",
    sentAt: "2025-01-20 11:00",
    status: "scheduled",
    isPinned: false,
    readCount: 0,
    unreadCount: 30,
    requiresSignature: false,
  },
  {
    id: "5",
    title: "โครงการอบรมพัฒนาทักษะประจำไตรมาส 1",
    operator: "อรชิรา พุฒมิลินทร์ประทีป",
    sentAt: "",
    status: "draft",
    isPinned: false,
    readCount: 0,
    unreadCount: 0,
    requiresSignature: false,
  },
];

const statusConfig = {
  published: { label: "เผยแพร่แล้ว", class: "badge-success" },
  draft: { label: "ฉบับร่าง", class: "badge-warning" },
  scheduled: { label: "กำหนดเวลา", class: "badge-info" },
};

export default function CompanyNews() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("general");

  const generalNews = mockNews.filter((n) => !n.requiresSignature);
  const signatureNews = mockNews.filter((n) => n.requiresSignature);

  const filteredNews = (activeTab === "general" ? generalNews : signatureNews).filter(
    (news) => news.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">ข่าวสารบริษัท</h1>
        <p className="page-subtitle">Company News</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-primary/10">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ข่าวทั้งหมด</p>
              <p className="text-2xl font-bold">{mockNews.length}</p>
            </div>
          </div>
        </Card>
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-success/10">
              <Bell className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">เผยแพร่แล้ว</p>
              <p className="text-2xl font-bold">
                {mockNews.filter((n) => n.status === "published").length}
              </p>
            </div>
          </div>
        </Card>
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-warning/10">
              <Pin className="h-6 w-6 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ปักหมุด</p>
              <p className="text-2xl font-bold">
                {mockNews.filter((n) => n.isPinned).length}
              </p>
            </div>
          </div>
        </Card>
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-info/10">
              <Users className="h-6 w-6 text-info" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ยังไม่อ่าน</p>
              <p className="text-2xl font-bold">
                {mockNews.reduce((sum, n) => sum + n.unreadCount, 0)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs and Content */}
      <Card>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <CardHeader className="pb-0">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <TabsList>
                <TabsTrigger value="general" className="gap-2">
                  <FileText className="h-4 w-4" />
                  ข่าวสารทั่วไป
                  <Badge variant="secondary" className="ml-1">
                    {generalNews.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="signature" className="gap-2">
                  <Paperclip className="h-4 w-4" />
                  ต้องลงลายมือชื่อ
                  <Badge variant="secondary" className="ml-1">
                    {signatureNews.length}
                  </Badge>
                </TabsTrigger>
              </TabsList>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                เพิ่มข่าวสาร
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-4">
            {/* Search */}
            <div className="mb-4">
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="ค้นหาหัวข้อข่าว..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* News Table */}
            <TabsContent value="general" className="m-0">
              <NewsTable news={filteredNews} />
            </TabsContent>
            <TabsContent value="signature" className="m-0">
              <NewsTable news={filteredNews} />
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
}

function NewsTable({ news }: { news: NewsItem[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            <th>หัวข้อ</th>
            <th>ผู้ดำเนินการ</th>
            <th>เวลาส่ง</th>
            <th>สถานะ</th>
            <th>ปักหมุด</th>
            <th>อ่าน/ยังไม่อ่าน</th>
            <th className="w-20">จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {news.map((item) => (
            <tr key={item.id} className="group">
              <td>
                <div className="flex items-center gap-2">
                  {item.isPinned && <Pin className="h-4 w-4 text-warning" />}
                  <span className="font-medium">{item.title}</span>
                </div>
              </td>
              <td>{item.operator}</td>
              <td className="text-muted-foreground">
                {item.sentAt || "-"}
              </td>
              <td>
                <Badge variant="outline" className={statusConfig[item.status].class}>
                  {statusConfig[item.status].label}
                </Badge>
              </td>
              <td>
                {item.isPinned ? (
                  <Badge variant="outline" className="badge-warning">
                    ปักหมุด
                  </Badge>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </td>
              <td>
                <div className="flex items-center gap-2">
                  <span className="text-success">{item.readCount}</span>
                  <span className="text-muted-foreground">/</span>
                  <span className="text-destructive">{item.unreadCount}</span>
                </div>
              </td>
              <td>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-popover">
                    <DropdownMenuItem className="gap-2">
                      <Eye className="h-4 w-4" />
                      ดู
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2">
                      <Edit className="h-4 w-4" />
                      แก้ไข
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2 text-destructive">
                      <Trash2 className="h-4 w-4" />
                      ลบ
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
