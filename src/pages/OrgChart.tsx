import { useState, useEffect } from 'react';
import { Tree, TreeNode } from 'react-organizational-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, ChevronDown, ChevronRight, Move, Building2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import api from '@/services/api';

interface Employee {
  id: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  position?: string;
  department?: string;
  departmentId?: number;
  profileImage?: string;
  subordinates?: Employee[];
}

interface Department {
  id: number;
  name: string;
  manager?: Employee;
  employees: Employee[];
}

// Individual node component for org chart
const OrgNode = ({ 
  employee, 
  onDragStart, 
  onDrop, 
  isDragging 
}: { 
  employee: Employee; 
  onDragStart?: (e: Employee) => void;
  onDrop?: (targetEmployee: Employee) => void;
  isDragging?: boolean;
}) => {
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  return (
    <div
      draggable
      onDragStart={() => onDragStart?.(employee)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={() => onDrop?.(employee)}
      className={`
        inline-block p-4 rounded-xl bg-gradient-to-br from-white to-orange-50/30 
        border-2 border-orange-200 shadow-lg hover:shadow-xl transition-all duration-300
        cursor-grab active:cursor-grabbing min-w-[180px]
        ${isDragging ? 'opacity-50 scale-95 border-orange-400' : 'hover:scale-105 hover:border-orange-400'}
      `}
    >
      <div className="flex flex-col items-center gap-2">
        <Avatar className="h-16 w-16 border-4 border-white shadow-md">
          <AvatarImage src={employee.profileImage} />
          <AvatarFallback className="bg-gradient-to-br from-orange-500 to-orange-600 text-white font-bold">
            {getInitials(employee.firstName, employee.lastName)}
          </AvatarFallback>
        </Avatar>
        <div className="text-center">
          <h4 className="font-semibold text-gray-800">
            {employee.firstName} {employee.lastName}
          </h4>
          <p className="text-sm text-gray-500">{employee.position || 'Employee'}</p>
          <Badge variant="outline" className="mt-1 text-xs">
            {employee.department}
          </Badge>
        </div>
      </div>
    </div>
  );
};

// Recursive tree node renderer
const RenderTree = ({ 
  employee, 
  onDragStart, 
  onDrop, 
  draggingEmployee 
}: { 
  employee: Employee; 
  onDragStart: (e: Employee) => void;
  onDrop: (target: Employee) => void;
  draggingEmployee: Employee | null;
}) => {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = employee.subordinates && employee.subordinates.length > 0;

  return (
    <TreeNode
      label={
        <div className="relative">
          <OrgNode
            employee={employee}
            onDragStart={onDragStart}
            onDrop={onDrop}
            isDragging={draggingEmployee?.id === employee.id}
          />
          {hasChildren && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-orange-500 text-white rounded-full p-1 shadow-md hover:bg-orange-600 transition-colors"
            >
              {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          )}
        </div>
      }
    >
      {expanded && employee.subordinates?.map((sub) => (
        <RenderTree
          key={sub.id}
          employee={sub}
          onDragStart={onDragStart}
          onDrop={onDrop}
          draggingEmployee={draggingEmployee}
        />
      ))}
    </TreeNode>
  );
};

export default function OrgChart() {
  const { t } = useTranslation();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [draggingEmployee, setDraggingEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'tree' | 'departments'>('tree');

  useEffect(() => {
    fetchOrgData();
  }, []);

  const fetchOrgData = async () => {
    try {
      // 使用后端统一 axios 实例（带鉴权和 baseURL）
      const [usersRes, deptRes] = await Promise.all([
        api.get('/users'),
        api.get('/departments'),
      ]);

      const users = usersRes.data as Employee[];
      const depts = deptRes.data as any[];

      // Build hierarchy
      const hierarchy = buildHierarchy(users);
      setEmployees(hierarchy);
      setDepartments(depts);
    } catch (error) {
      console.error('Error fetching org data:', error);
    } finally {
      setLoading(false);
    }
  };

  const buildHierarchy = (users: Employee[]): Employee[] => {
    const userMap = new Map<number, Employee>();
    users.forEach(u => userMap.set(u.id, { ...u, subordinates: [] }));

    const roots: Employee[] = [];
    
    users.forEach(user => {
      const current = userMap.get(user.id)!;
      const managerId = (user as any).managerId;
      
      if (managerId && userMap.has(managerId)) {
        const manager = userMap.get(managerId)!;
        manager.subordinates = manager.subordinates || [];
        manager.subordinates.push(current);
      } else {
        roots.push(current);
      }
    });

    return roots;
  };

  const handleDragStart = (employee: Employee) => {
    setDraggingEmployee(employee);
  };

  const handleDrop = async (targetEmployee: Employee) => {
    if (!draggingEmployee || draggingEmployee.id === targetEmployee.id) {
      setDraggingEmployee(null);
      return;
    }

    // Update manager relationship
    try {
      await api.put(`/users/${draggingEmployee.id}`, {
        managerId: targetEmployee.id,
        departmentId: targetEmployee.departmentId,
      });

      // Refresh data
      await fetchOrgData();
      toast.success(`ย้าย ${draggingEmployee.firstName} ${draggingEmployee.lastName} ไปอยู่ภายใต้ ${targetEmployee.firstName} ${targetEmployee.lastName} เรียบร้อย`);
    } catch (error) {
      console.error('Error updating employee:', error);
      toast.error('เกิดข้อผิดพลาดในการอัปเดตโครงสร้าง');
    }

    setDraggingEmployee(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {t('menu.orgChart')} <span className="text-gray-400 mx-2">/</span> แผนผังองค์กร
            </h1>
            <p className="text-gray-500 mt-1 text-sm">
              ลากวางพนักงานเพื่อจัดโครงสร้างองค์กร
            </p>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div></div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'tree' ? 'default' : 'outline'}
            onClick={() => setViewMode('tree')}
            className={viewMode === 'tree' ? 'bg-orange-600 hover:bg-orange-700 text-white' : 'border-orange-200 text-orange-600 hover:bg-orange-50'}
          >
            <Users className="w-4 h-4 mr-2" />
            Tree View
          </Button>
          <Button
            variant={viewMode === 'departments' ? 'default' : 'outline'}
            onClick={() => setViewMode('departments')}
            className={viewMode === 'departments' ? 'bg-orange-600 hover:bg-orange-700 text-white' : 'border-orange-200 text-orange-600 hover:bg-orange-50'}
          >
            <Building2 className="w-4 h-4 mr-2" />
            แผนก
          </Button>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-white rounded-xl shadow-sm border border-orange-200 p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg">
            <Move className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800">
              <strong>Drag & Drop:</strong> ลากการ์ดพนักงานไปวางบนหัวหน้าคนอื่นเพื่อเปลี่ยนโครงสร้าง
            </p>
            <p className="text-xs text-gray-500 mt-1">
              ระบบจะอัปเดตแผนกและหัวหน้าอัตโนมัติ
            </p>
          </div>
        </div>
      </div>

      {/* Org Chart */}
      {viewMode === 'tree' && employees.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto p-6">
          <div className="min-w-max flex justify-center">
            <Tree
              lineWidth="2px"
              lineColor="#FED7AA"
              lineBorderRadius="10px"
              label={
                <div className="text-center mb-4">
                  <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-1">
                    โครงสร้างองค์กร
                  </Badge>
                </div>
              }
            >
              {employees.map((employee) => (
                <RenderTree
                  key={employee.id}
                  employee={employee}
                  onDragStart={handleDragStart}
                  onDrop={handleDrop}
                  draggingEmployee={draggingEmployee}
                />
              ))}
            </Tree>
          </div>
        </div>
      )}

      {/* Department View */}
      {viewMode === 'departments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept) => (
            <div key={dept.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden">
              <div className="bg-gradient-to-r from-orange-50 to-orange-100/50 p-4 border-b border-orange-100">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-orange-600" />
                  <h3 className="font-semibold text-gray-800">{dept.nameTh || dept.name}</h3>
                </div>
              </div>
              <div className="p-4">
                <div className="space-y-3">
                  {dept.employees?.map((emp) => (
                    <div
                      key={emp.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-orange-50/30 transition-colors cursor-pointer"
                      draggable
                      onDragStart={() => handleDragStart(emp)}
                    >
                      <Avatar className="h-10 w-10 border-2 border-orange-200">
                        <AvatarImage src={emp.profileImage} />
                        <AvatarFallback className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                          {emp.firstName?.charAt(0)}{emp.lastName?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">
                          {emp.firstName} {emp.lastName}
                        </p>
                        <p className="text-sm text-gray-500">{emp.position}</p>
                      </div>
                    </div>
                  ))}
                  {(!dept.employees || dept.employees.length === 0) && (
                    <p className="text-gray-400 text-center py-4">ไม่มีพนักงาน</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
