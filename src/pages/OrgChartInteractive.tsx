import { useState, useEffect, useCallback, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Building2, 
  ZoomIn,
  ZoomOut,
  RotateCcw,
  User,
  Mail,
  Phone,
  Crown,
  Users,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { userApi, OrgChartNode } from '@/services/apiService';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface OrgChartProps {
  node: OrgChartNode;
  level?: number;
  onNodeClick?: (node: OrgChartNode) => void;
  expandedNodes?: Set<number>;
  onToggleExpand?: (nodeId: number) => void;
}

const OrgChartNodeComponent = ({ 
  node, 
  level = 0, 
  onNodeClick,
  expandedNodes = new Set(),
  onToggleExpand
}: OrgChartProps) => {
  const { i18n } = useTranslation();
  const hasSubordinates = node.subordinates && node.subordinates.length > 0;
  const isExpanded = expandedNodes.has(node.id);
  const isCEO = node.role === 'CEO';
  const isManager = node.role === 'MANAGER' || node.role === 'HR_ADMIN' || hasSubordinates;

  // Debug logging
  if (isCEO && hasSubordinates) {
    console.log(`CEO has ${node.subordinates?.length} subordinates, expanded: ${isExpanded}`);
  }

  const getDisplayName = () => {
    if (i18n.language === 'th' && node.firstNameTh && node.lastNameTh) {
      return `${node.firstNameTh} ${node.lastNameTh}`;
    }
    return `${node.firstName} ${node.lastName}`;
  };

  const getInitials = () => {
    if (i18n.language === 'th' && node.firstNameTh && node.lastNameTh) {
      return `${node.firstNameTh.charAt(0)}${node.lastNameTh.charAt(0)}`.toUpperCase();
    }
    return `${node.firstName.charAt(0)}${node.lastName.charAt(0)}`.toUpperCase();
  };

  const getNodeColor = () => {
    if (isCEO) return 'from-red-500 to-red-600';
    if (isManager) return 'from-yellow-500 to-yellow-600';
    return 'from-blue-500 to-blue-600';
  };

  const getBorderColor = () => {
    if (isCEO) return 'border-red-400';
    if (isManager) return 'border-yellow-400';
    return 'border-blue-300';
  };

  return (
    <div className="flex flex-col items-center relative">
      {/* Node Card */}
      <div
        className={`
          relative group cursor-pointer transition-all duration-200
          ${isCEO ? 'mb-12' : isManager ? 'mb-10' : 'mb-8'}
        `}
        onClick={() => onNodeClick?.(node)}
      >
        {/* Card Background */}
        <div className={`
          absolute inset-0 rounded-xl blur-sm opacity-10
          ${isCEO ? 'bg-red-500 scale-110' : isManager ? 'bg-yellow-500 scale-105' : 'bg-blue-500'}
        `} />
        
        <div className={`
          relative bg-white rounded-xl p-3 shadow-md hover:shadow-xl transition-all border-2
          ${isCEO ? 'border-red-200 hover:border-red-300' : isManager ? 'border-yellow-200 hover:border-yellow-300' : 'border-blue-200 hover:border-blue-300'}
        `}>
          {/* Avatar Section */}
          <div className="flex flex-col items-center">
            <div
              className={`
                bg-gradient-to-br ${getNodeColor()}
                rounded-full p-1 shadow-md
                ${isCEO ? 'w-20 h-20' : isManager ? 'w-16 h-16' : 'w-14 h-14'}
              `}
            >
              <div className="bg-white rounded-full p-0.5 w-full h-full">
                <Avatar className={`w-full h-full border-2 ${getBorderColor()}`}>
                  <AvatarImage src={node.profileImage} />
                  <AvatarFallback className={`bg-gradient-to-br ${getNodeColor()} text-white font-bold ${isCEO ? 'text-base' : 'text-sm'}`}>
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>

            {/* Crown icon for CEO */}
            {isCEO && (
              <div className="absolute -top-1 -right-1 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-full p-1 shadow-lg z-20">
                <Crown className="w-3 h-3 text-white" />
              </div>
            )}

            {/* Name and Position */}
            <div className="mt-3 text-center w-full px-1">
              <p className={`font-bold text-gray-800 leading-tight ${isCEO ? 'text-sm' : 'text-xs'} break-words`}>
                {getDisplayName()}
              </p>
              <p className="text-xs text-gray-600 mt-1 leading-tight break-words">
                {node.position || node.role}
              </p>
              {node.department && (
                <Badge variant="outline" className="mt-1.5 text-xs bg-gray-50 border-gray-200 px-1.5 py-0.5">
                  {node.department}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Expand/Collapse button */}
        {hasSubordinates && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand?.(node.id);
            }}
            className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white rounded-full p-1.5 shadow-lg hover:bg-blue-50 border-2 border-blue-300 z-10 transition-all hover:scale-110"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-blue-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-blue-600 rotate-[-90deg]" />
            )}
          </button>
        )}
      </div>

      {/* Subordinates */}
      {hasSubordinates && isExpanded && (
        <div className="relative mt-6 w-full">
          {/* Vertical connecting line from parent */}
          <div className="absolute left-1/2 top-0 h-6 bg-gray-400 w-0.5 -translate-x-1/2 z-0" />
          
          {/* Horizontal connecting line */}
          {node.subordinates!.length > 0 && (
            <div 
              className="absolute top-6 h-0.5 bg-gray-400 z-0"
              style={{
                left: node.subordinates!.length === 1 ? '50%' : '0%',
                width: node.subordinates!.length === 1 ? '0%' : '100%',
                transform: node.subordinates!.length === 1 ? 'translateX(-50%)' : 'none',
              }}
            />
          )}
          
          {/* Subordinates container with proper spacing */}
          <div className="flex items-start justify-center gap-6 pt-6 px-2 flex-wrap">
            {node.subordinates!.map((subordinate, index) => (
              <div 
                key={subordinate.id} 
                className="flex flex-col items-center relative"
                style={{ 
                  minWidth: level === 0 ? '160px' : '140px',
                  maxWidth: level === 0 ? '200px' : '160px',
                  flex: '0 0 auto'
                }}
              >
                {/* Vertical line from horizontal line to subordinate */}
                <div className="absolute left-1/2 -top-6 h-6 w-0.5 bg-gray-400 -translate-x-1/2 z-0" />
                
                <OrgChartNodeComponent
                  node={subordinate}
                  level={level + 1}
                  onNodeClick={onNodeClick}
                  expandedNodes={expandedNodes}
                  onToggleExpand={onToggleExpand}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default function OrgChartInteractive() {
  const { t, i18n } = useTranslation();
  const [orgTree, setOrgTree] = useState<OrgChartNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<OrgChartNode | null>(null);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [expandedNodes, setExpandedNodes] = useState<Set<number>>(new Set());
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchOrgChart();
  }, []);

  const fetchOrgChart = async () => {
    try {
      setLoading(true);
      const data = await userApi.getOrgChart();
      console.log('Org Chart Data:', data);
      console.log('Tree:', data.tree);
      console.log('Total Employees:', data.totalEmployees);
      console.log('Subordinates count:', data.tree?.subordinates?.length || 0);
      
      if (data.tree?.subordinates) {
        console.log('Subordinates details:', data.tree.subordinates.map((s: OrgChartNode) => ({
          id: s.id,
          name: `${s.firstName} ${s.lastName}`,
          managerId: s.managerId,
          subordinatesCount: s.subordinates?.length || 0
        })));
      }
      
      setOrgTree(data.tree);
      // Auto-expand CEO and first level managers
      if (data.tree) {
        const initialExpanded = new Set<number>([data.tree.id]);
        if (data.tree.subordinates && data.tree.subordinates.length > 0) {
          console.log('Auto-expanding subordinates:', data.tree.subordinates.length);
          data.tree.subordinates.forEach((sub: OrgChartNode) => {
            initialExpanded.add(sub.id);
          });
        } else {
          console.warn('No subordinates found for CEO');
          if (data.totalEmployees > 1) {
            toast.warning(`พบพนักงาน ${data.totalEmployees} คน แต่ไม่มี managerId ที่ชี้ไปที่ CEO กรุณาตั้งค่า managerId ให้พนักงาน`);
          }
        }
        setExpandedNodes(initialExpanded);
      }
    } catch (error) {
      console.error('Error fetching org chart:', error);
      toast.error('ไม่สามารถโหลดข้อมูลผังองค์กรได้');
    } finally {
      setLoading(false);
    }
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 10, 200));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 10, 50));
  };

  const handleResetZoom = () => {
    setZoomLevel(100);
    setPanPosition({ x: 0, y: 0 });
  };

  const handleToggleExpand = (nodeId: number) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) { // Left mouse button
      setIsDragging(true);
      setDragStart({ x: e.clientX - panPosition.x, y: e.clientY - panPosition.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPanPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const expandAll = () => {
    const expandRecursive = (node: OrgChartNode): Set<number> => {
      const expanded = new Set<number>([node.id]);
      if (node.subordinates) {
        node.subordinates.forEach(sub => {
          const subExpanded = expandRecursive(sub);
          subExpanded.forEach(id => expanded.add(id));
        });
      }
      return expanded;
    };
    if (orgTree) {
      setExpandedNodes(expandRecursive(orgTree));
    }
  };

  const collapseAll = () => {
    if (orgTree) {
      setExpandedNodes(new Set([orgTree.id]));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50/30 via-white to-blue-50/20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-500">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  if (!orgTree) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50/30 via-white to-blue-50/20 flex items-center justify-center">
        <div className="text-center">
          <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">ไม่พบข้อมูลผังองค์กร</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/30 via-white to-blue-50/20 p-6 font-sans">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {t('menu.orgChart')} <span className="text-gray-400 mx-2">/</span> ผังองค์กรแบบลำดับขั้น
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                คลิกที่รูปเพื่อดูรายละเอียด • กดลากเพื่อเลื่อนดู
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-blue-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-blue-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">พนักงานทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-800">
                  {orgTree ? countEmployees(orgTree) : 0}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-blue-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-blue-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-red-100 rounded-lg">
                <Crown className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">CEO</p>
                <p className="text-2xl font-bold text-gray-800">1</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-blue-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-blue-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <User className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">ผู้จัดการ</p>
                <p className="text-2xl font-bold text-gray-800">
                  {orgTree ? countManagers(orgTree) : 0}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-blue-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-blue-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Building2 className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">แผนก</p>
                <p className="text-2xl font-bold text-gray-800">
                  {orgTree ? countDepartments(orgTree) : 0}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <Card className="border-blue-200/50 shadow-sm bg-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">ซูม:</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleZoomOut}
                  disabled={zoomLevel <= 50}
                  className="h-8"
                >
                  <ZoomOut className="w-4 h-4" />
                </Button>
                <span className="text-sm text-gray-600 min-w-[50px] text-center">{zoomLevel}%</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleZoomIn}
                  disabled={zoomLevel >= 200}
                  className="h-8"
                >
                  <ZoomIn className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResetZoom}
                  className="h-8 ml-2"
                >
                  <RotateCcw className="w-4 h-4 mr-1" />
                  รีเซ็ต
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={expandAll}
                  className="h-8"
                >
                  <ChevronDown className="w-4 h-4 mr-1" />
                  ขยายทั้งหมด
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={collapseAll}
                  className="h-8"
                >
                  <ChevronRight className="w-4 h-4 mr-1" />
                  ยุบทั้งหมด
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Org Chart Container */}
        <Card className="border-blue-200/50 shadow-sm bg-white overflow-hidden">
          <CardContent className="p-0">
            {orgTree && (!orgTree.subordinates || orgTree.subordinates.length === 0) ? (
              <div className="flex flex-col items-center justify-center h-[calc(100vh-450px)] min-h-[700px] p-8">
                <Users className="w-16 h-16 text-gray-300 mb-4" />
                <p className="text-lg font-semibold text-gray-600 mb-2">
                  ไม่พบพนักงานอื่นในระบบ
                </p>
                <p className="text-sm text-gray-500 text-center max-w-md mb-4">
                  ระบบจะแสดงพนักงานอื่นๆ เมื่อมีการตั้งค่า managerId ให้พนักงานชี้ไปที่ CEO หรือผู้จัดการ
                  <br />
                  <span className="text-xs text-gray-400 mt-2 block">
                    ตอนนี้มี CEO เพียงคนเดียวในระบบ
                  </span>
                </p>
                <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200 max-w-md">
                  <p className="text-xs font-semibold text-blue-800 mb-2">วิธีแก้ไข:</p>
                  <ol className="text-xs text-blue-700 space-y-1 list-decimal list-inside">
                    <li>ไปที่หน้า User Management</li>
                    <li>แก้ไขพนักงานแต่ละคน</li>
                    <li>ตั้งค่า Manager ให้ชี้ไปที่ CEO หรือผู้จัดการ</li>
                    <li>รีเฟรชหน้านี้เพื่อดูผังองค์กรที่อัปเดต</li>
                  </ol>
                </div>
              </div>
            ) : (
              <div
                ref={containerRef}
                className="relative w-full h-[calc(100vh-450px)] min-h-[800px] overflow-auto bg-gradient-to-br from-slate-50 via-white to-blue-50/30"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
              >
                <div
                  className="flex items-start justify-center min-w-full min-h-full py-16 px-4"
                  style={{
                    transform: `translate(${panPosition.x}px, ${panPosition.y}px) scale(${zoomLevel / 100})`,
                    transformOrigin: 'top center',
                    transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                  }}
                >
                  <div className="w-full max-w-[95%]">
                    <OrgChartNodeComponent
                      node={orgTree}
                      onNodeClick={setSelectedNode}
                      expandedNodes={expandedNodes}
                      onToggleExpand={handleToggleExpand}
                    />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Employee Detail Dialog */}
      <Dialog open={!!selectedNode} onOpenChange={() => setSelectedNode(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>รายละเอียดพนักงาน</DialogTitle>
          </DialogHeader>
          {selectedNode && (
            <div className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-24 w-24 border-4 border-blue-200">
                  <AvatarImage src={selectedNode.profileImage} />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white text-2xl">
                    {i18n.language === 'th' && selectedNode.firstNameTh && selectedNode.lastNameTh
                      ? `${selectedNode.firstNameTh.charAt(0)}${selectedNode.lastNameTh.charAt(0)}`.toUpperCase()
                      : `${selectedNode.firstName.charAt(0)}${selectedNode.lastName.charAt(0)}`.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-2xl font-bold text-gray-800">
                      {i18n.language === 'th' && selectedNode.firstNameTh && selectedNode.lastNameTh
                        ? `${selectedNode.firstNameTh} ${selectedNode.lastNameTh}`
                        : `${selectedNode.firstName} ${selectedNode.lastName}`}
                    </h2>
                    {selectedNode.role === 'CEO' && (
                      <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white">
                        <Crown className="w-3 h-3 mr-1" />
                        CEO
                      </Badge>
                    )}
                  </div>
                  <p className="text-lg text-gray-600">{selectedNode.position || selectedNode.role}</p>
                  <Badge variant="outline" className="mt-2">
                    {selectedNode.employeeId}
                  </Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-gray-500 mb-1">แผนก</p>
                  <p className="font-semibold text-gray-800">{selectedNode.department || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">ตำแหน่ง</p>
                  <p className="font-semibold text-gray-800">{selectedNode.position || '-'}</p>
                </div>
                {selectedNode.email && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1 flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      อีเมล
                    </p>
                    <p className="font-semibold text-gray-800">{selectedNode.email}</p>
                  </div>
                )}
                {selectedNode.phone && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1 flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      เบอร์โทรศัพท์
                    </p>
                    <p className="font-semibold text-gray-800">{selectedNode.phone}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-500 mb-1">บทบาท</p>
                  <p className="font-semibold text-gray-800">{selectedNode.role}</p>
                </div>
                {selectedNode.subordinates && selectedNode.subordinates.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">ลูกน้อง</p>
                    <p className="font-semibold text-gray-800">{selectedNode.subordinates.length} คน</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Helper functions
function countEmployees(node: OrgChartNode): number {
  let count = 1;
  if (node.subordinates) {
    node.subordinates.forEach(sub => {
      count += countEmployees(sub);
    });
  }
  return count;
}

function countManagers(node: OrgChartNode): number {
  let count = (node.role === 'MANAGER' || node.role === 'HR_ADMIN') ? 1 : 0;
  if (node.subordinates) {
    node.subordinates.forEach(sub => {
      count += countManagers(sub);
    });
  }
  return count;
}

function countDepartments(node: OrgChartNode): number {
  const departments = new Set<string>();
  const traverse = (n: OrgChartNode) => {
    if (n.department) departments.add(n.department);
    if (n.subordinates) {
      n.subordinates.forEach(sub => traverse(sub));
    }
  };
  traverse(node);
  return departments.size;
}

