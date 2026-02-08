import { useState, useEffect, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Users, 
  Building2, 
  Search, 
  Grid3x3, 
  List, 
  LayoutGrid,
  User,
  Mail,
  Phone,
  ChevronRight,
  Filter,
  X,
  ZoomIn,
  ZoomOut,
  Award,
  Briefcase,
  Crown,
  UserCheck
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { departmentApi, userApi } from '@/services/apiService';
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
} from "@/components/ui/dialog";

interface Employee {
  id: number;
  employeeId?: string;
  employeeCode?: string;
  firstName?: string;
  lastName?: string;
  firstNameTh?: string;
  lastNameTh?: string;
  name?: string;
  nameTh?: string;
  position?: string;
  department?: string;
  departmentId?: number;
  profileImage?: string;
  email?: string;
  phone?: string;
  managerId?: number;
  manager?: Employee;
  role?: string;
}

interface Department {
  id: number;
  name: string;
  nameTh?: string;
  managerId?: number;
  manager?: Employee;
  employeeCount?: number;
  employees?: Employee[];
}

type ViewMode = 'grid' | 'list' | 'compact';

export default function OrgChart() {
  const { t, i18n } = useTranslation();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [zoomLevel, setZoomLevel] = useState(100);

  useEffect(() => {
    fetchOrgData();
  }, []);

  const fetchOrgData = async () => {
    try {
      const [usersRes, deptRes] = await Promise.all([
        userApi.getAll(),
        departmentApi.getAll(),
      ]);

      // Map userApi data to Employee interface
      const mappedEmployees: Employee[] = usersRes.map((u: any) => {
        const nameParts = (u.name || '').split(' ');
        const nameThParts = (u.nameTh || '').split(' ');
        
        return {
          id: u.id,
          employeeId: u.employeeCode || u.employeeId || `EMP${String(u.id).padStart(3, '0')}`,
          employeeCode: u.employeeCode || u.employeeId,
          firstName: u.firstName || nameParts[0] || '',
          lastName: u.lastName || nameParts.slice(1).join(' ') || '',
          firstNameTh: u.firstNameTh || nameThParts[0] || '',
          lastNameTh: u.lastNameTh || nameThParts.slice(1).join(' ') || '',
          name: u.name,
          nameTh: u.nameTh,
          position: u.position,
          department: u.department,
          departmentId: u.departmentId,
          profileImage: u.profileImage,
          email: u.email,
          phone: u.phone,
          managerId: (u as any).managerId,
          role: u.role,
        };
      });

      // Build manager relationships
      mappedEmployees.forEach(emp => {
        if (emp.managerId) {
          const manager = mappedEmployees.find(m => m.id === emp.managerId);
          if (manager) {
            emp.manager = manager;
          }
        }
      });

      setEmployees(mappedEmployees);
      
      // Enrich departments with employees and manager info
      const enrichedDepts = deptRes.map((dept) => {
        const deptEmployees = mappedEmployees.filter(emp => emp.departmentId === dept.id);
        
        // Find manager - either from dept.managerId or from employees with manager role
        let manager: Employee | undefined;
        if (dept.managerId) {
          manager = mappedEmployees.find(emp => emp.id === dept.managerId);
        }
        if (!manager) {
          // Try to find manager by role or position
          manager = deptEmployees.find(emp => 
            emp.role === 'MANAGER' || 
            emp.role === 'HR_ADMIN' ||
            emp.position?.toLowerCase().includes('manager') ||
            emp.position?.toLowerCase().includes('head')
          );
        }
        
        return {
          ...dept,
          employees: deptEmployees,
          manager: manager,
        };
      });
      
      setDepartments(enrichedDepts);
    } catch (error) {
      console.error('Error fetching org data:', error);
      toast.error('ไม่สามารถโหลดข้อมูลได้');
    } finally {
      setLoading(false);
    }
  };

  // Filter employees
  const filteredDepartments = useMemo(() => {
    let filtered = departments;

    if (selectedDept !== 'all') {
      filtered = filtered.filter(d => d.id.toString() === selectedDept);
    }

    if (searchTerm) {
      filtered = filtered.map(dept => ({
        ...dept,
        employees: dept.employees?.filter(emp => {
          const fullName = getDisplayName(emp);
          const fullNameEn = `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
          const searchLower = searchTerm.toLowerCase();
          return (
            fullName.toLowerCase().includes(searchLower) ||
            fullNameEn.toLowerCase().includes(searchLower) ||
            emp.position?.toLowerCase().includes(searchLower) ||
            emp.employeeId?.toLowerCase().includes(searchLower) ||
            emp.employeeCode?.toLowerCase().includes(searchLower) ||
            emp.email?.toLowerCase().includes(searchLower)
          );
        })
      })).filter(dept => dept.employees && dept.employees.length > 0);
    }

    return filtered;
  }, [departments, selectedDept, searchTerm]);

  const getInitials = (emp: Employee) => {
    if (i18n.language === 'th' && emp.firstNameTh && emp.lastNameTh) {
      return `${emp.firstNameTh.charAt(0)}${emp.lastNameTh.charAt(0)}`.toUpperCase();
    }
    return `${(emp.firstName || '').charAt(0)}${(emp.lastName || '').charAt(0)}`.toUpperCase();
  };

  const getDisplayName = (emp: Employee) => {
    if (i18n.language === 'th') {
      if (emp.nameTh) return emp.nameTh;
      if (emp.firstNameTh && emp.lastNameTh) {
        return `${emp.firstNameTh} ${emp.lastNameTh}`;
      }
    }
    if (emp.name) return emp.name;
    if (emp.firstName && emp.lastName) {
      return `${emp.firstName} ${emp.lastName}`;
    }
    return 'ไม่ระบุชื่อ';
  };

  const isManager = (emp: Employee) => {
    return (
      emp.role === 'MANAGER' ||
      emp.role === 'HR_ADMIN' ||
      emp.role === 'CEO' ||
      emp.position?.toLowerCase().includes('manager') ||
      emp.position?.toLowerCase().includes('head') ||
      emp.position?.toLowerCase().includes('director') ||
      departments.some(dept => dept.managerId === emp.id)
    );
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 10, 150));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 10, 50));
  };

  const handleResetZoom = () => {
    setZoomLevel(100);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-500">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header - Same style as other pages */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            {t('menu.orgChart')} <span className="text-gray-400 mx-2">/</span> ผังองค์กร
          </h1>
        </div>

        {/* Stats Cards - Same style as other pages */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Building2 className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">แผนกทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-800">{departments.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">พนักงานทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-800">{employees.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Crown className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">หัวหน้าแผนก</p>
                <p className="text-2xl font-bold text-gray-800">
                  {departments.filter(d => d.manager).length}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Filter className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">พนักงานที่แสดง</p>
                <p className="text-2xl font-bold text-gray-800">
                  {filteredDepartments.reduce((sum, dept) => sum + (dept.employees?.length || 0), 0)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Card - Same style as other pages */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[600px] flex flex-col">
          {/* Top Action Section */}
          <div className="p-6 space-y-6">
            {/* Search and Filters */}
            <div className="flex flex-wrap gap-4 items-center">
              <div className="relative flex-1 min-w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="ค้นหาพนักงาน, ตำแหน่ง, รหัสพนักงาน..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg"
                />
              </div>
              <Select value={selectedDept} onValueChange={setSelectedDept}>
                <SelectTrigger className="w-[220px] h-11">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="เลือกแผนก" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกแผนก</SelectItem>
                  {departments.map(dept => (
                    <SelectItem key={dept.id} value={dept.id.toString()}>
                      {dept.nameTh || dept.name} ({dept.employees?.length || 0})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {searchTerm && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchTerm('')}
                  className="h-11"
                >
                  <X className="w-4 h-4 mr-1" />
                  ล้าง
                </Button>
              )}
            </div>

            {/* View Mode Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">ขนาด:</span>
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
                  disabled={zoomLevel >= 150}
                  className="h-8"
                >
                  <ZoomIn className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">มุมมอง:</span>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className={viewMode === 'grid' ? 'bg-orange-600 hover:bg-orange-700' : 'h-8'}
                >
                  <Grid3x3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={viewMode === 'list' ? 'bg-orange-600 hover:bg-orange-700' : 'h-8'}
                >
                  <List className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === 'compact' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('compact')}
                  className={viewMode === 'compact' ? 'bg-orange-600 hover:bg-orange-700' : 'h-8'}
                >
                  <LayoutGrid className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Organization Chart Content */}
          <div 
            className="flex-1 p-6 overflow-auto"
            style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top left' }}
          >
            {filteredDepartments.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">ไม่พบข้อมูล</p>
                <p className="text-gray-400 text-sm mt-2">ลองเปลี่ยนคำค้นหาหรือตัวกรอง</p>
                {(searchTerm || selectedDept !== 'all') && (
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedDept('all');
                    }}
                  >
                    <X className="w-4 h-4 mr-2" />
                    ล้างตัวกรองทั้งหมด
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-8">
                {filteredDepartments.map((dept) => {
                  // Separate manager and regular employees
                  const manager = dept.manager;
                  const regularEmployees = dept.employees?.filter(emp => emp.id !== manager?.id) || [];
                  
                  return (
                    <div key={dept.id} className="border-b border-gray-100 last:border-0 pb-8 last:pb-0">
                      {/* Department Header */}
                      <div className="flex items-center justify-between mb-6 p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg border border-orange-200">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-orange-100 rounded-lg">
                            <Building2 className="w-5 h-5 text-orange-600" />
                          </div>
                          <div>
                            <h2 className="text-xl font-bold text-gray-800">
                              {dept.nameTh || dept.name}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                              {dept.employees?.length || 0} พนักงาน
                            </p>
                          </div>
                        </div>
                        {manager && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Crown className="w-4 h-4 text-orange-500" />
                            <span className="font-medium">หัวหน้าแผนก:</span>
                            <span>{getDisplayName(manager)}</span>
                          </div>
                        )}
                      </div>

                      {/* Manager Card (if exists) */}
                      {manager && (
                        <div className="mb-6">
                          <div className="flex items-center gap-2 mb-3">
                            <Crown className="w-5 h-5 text-orange-500" />
                            <h3 className="font-semibold text-gray-700">หัวหน้าแผนก</h3>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div
                              onClick={() => setSelectedEmployee(manager)}
                              className="bg-gradient-to-br from-orange-100 to-amber-100 rounded-xl border-2 border-orange-300 p-5 hover:border-orange-400 hover:shadow-lg transition-all cursor-pointer"
                            >
                              <div className="flex items-center gap-4">
                                <div className="relative">
                                  <Avatar className="h-16 w-16 border-3 border-orange-400 shadow-md">
                                    <AvatarImage src={manager.profileImage} />
                                    <AvatarFallback className="bg-gradient-to-br from-orange-500 to-orange-600 text-white font-bold">
                                      {getInitials(manager)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="absolute -top-1 -right-1 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-full p-1 shadow-lg">
                                    <Crown className="w-4 h-4 text-white" />
                                  </div>
                                </div>
                                <div className="flex-1">
                                  <h4 className="font-bold text-gray-800 text-lg">
                                    {getDisplayName(manager)}
                                  </h4>
                                  <p className="text-sm text-gray-600 mt-1">{manager.position || '-'}</p>
                                  <Badge variant="outline" className="mt-2 bg-white">
                                    {manager.employeeId || manager.employeeCode}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Regular Employees */}
                      {regularEmployees.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <Users className="w-5 h-5 text-gray-500" />
                            <h3 className="font-semibold text-gray-700">พนักงาน ({regularEmployees.length})</h3>
                          </div>
                          
                          {viewMode === 'grid' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                              {regularEmployees.map((emp) => (
                                <div
                                  key={emp.id}
                                  onClick={() => setSelectedEmployee(emp)}
                                  className="bg-white rounded-lg border-2 border-gray-200 p-4 hover:border-orange-300 hover:shadow-md transition-all cursor-pointer"
                                >
                                  <div className="flex flex-col items-center text-center gap-3">
                                    <Avatar className="h-14 w-14 border-2 border-gray-200">
                                      <AvatarImage src={emp.profileImage} />
                                      <AvatarFallback className="bg-gradient-to-br from-gray-400 to-gray-500 text-white">
                                        {getInitials(emp)}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="w-full">
                                      <h4 className="font-semibold text-gray-800 text-sm leading-tight">
                                        {getDisplayName(emp)}
                                      </h4>
                                      <p className="text-xs text-gray-500 mt-1">{emp.position || '-'}</p>
                                      <Badge variant="outline" className="mt-2 text-xs bg-white">
                                        {emp.employeeId || emp.employeeCode || 'N/A'}
                                      </Badge>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {viewMode === 'list' && (
                            <div className="space-y-2">
                              {regularEmployees.map((emp) => (
                                <div
                                  key={emp.id}
                                  onClick={() => setSelectedEmployee(emp)}
                                  className="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-200 hover:border-orange-300 hover:shadow-sm transition-all cursor-pointer"
                                >
                                  <Avatar className="h-12 w-12 border-2 border-gray-200">
                                    <AvatarImage src={emp.profileImage} />
                                    <AvatarFallback className="bg-gradient-to-br from-gray-400 to-gray-500 text-white">
                                      {getInitials(emp)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-gray-800">
                                      {getDisplayName(emp)}
                                    </h4>
                                    <p className="text-sm text-gray-500">{emp.position || '-'}</p>
                                  </div>
                                  <div className="flex items-center gap-4 text-sm text-gray-500">
                                    {emp.email && (
                                      <div className="flex items-center gap-1">
                                        <Mail className="w-4 h-4" />
                                        <span className="hidden md:inline">{emp.email}</span>
                                      </div>
                                    )}
                                  </div>
                                  <Badge variant="outline" className="bg-white">
                                    {emp.employeeId || emp.employeeCode}
                                  </Badge>
                                  <ChevronRight className="w-5 h-5 text-gray-400" />
                                </div>
                              ))}
                            </div>
                          )}

                          {viewMode === 'compact' && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                              {regularEmployees.map((emp) => (
                                <div
                                  key={emp.id}
                                  onClick={() => setSelectedEmployee(emp)}
                                  className="flex flex-col items-center gap-2 p-3 bg-white rounded-lg border border-gray-200 hover:border-orange-300 hover:shadow-sm transition-all cursor-pointer"
                                >
                                  <Avatar className="h-12 w-12 border-2 border-gray-200">
                                    <AvatarImage src={emp.profileImage} />
                                    <AvatarFallback className="bg-gradient-to-br from-gray-400 to-gray-500 text-white text-xs">
                                      {getInitials(emp)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="text-center w-full">
                                    <p className="font-medium text-gray-800 text-xs leading-tight truncate">
                                      {getDisplayName(emp)}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate">{emp.position || '-'}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Employee Detail Dialog */}
      <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>รายละเอียดพนักงาน</DialogTitle>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-24 w-24 border-4 border-orange-200">
                  <AvatarImage src={selectedEmployee.profileImage} />
                  <AvatarFallback className="bg-gradient-to-br from-orange-500 to-orange-600 text-white text-2xl">
                    {getInitials(selectedEmployee)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-2xl font-bold text-gray-800">
                      {getDisplayName(selectedEmployee)}
                    </h2>
                    {isManager(selectedEmployee) && (
                      <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white">
                        <Crown className="w-3 h-3 mr-1" />
                        หัวหน้า
                      </Badge>
                    )}
                  </div>
                  <p className="text-lg text-gray-600">{selectedEmployee.position || '-'}</p>
                  <Badge variant="outline" className="mt-2">
                    {selectedEmployee.employeeId || selectedEmployee.employeeCode || 'N/A'}
                  </Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-gray-500 mb-1">แผนก</p>
                  <p className="font-semibold text-gray-800">{selectedEmployee.department || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">อีเมล</p>
                  <p className="font-semibold text-gray-800">{selectedEmployee.email || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">เบอร์โทรศัพท์</p>
                  <p className="font-semibold text-gray-800">{selectedEmployee.phone || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">บทบาท</p>
                  <p className="font-semibold text-gray-800">{selectedEmployee.role || 'EMPLOYEE'}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
