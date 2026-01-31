# Migration Guide: MockDataContext to API Service

## สรุปการเปลี่ยนแปลง

ระบบได้ถูกอัปเดตให้ใช้ API จาก backend แทน MockDataContext แล้ว

## สิ่งที่ทำเสร็จแล้ว

### Backend (hr-platform-backend)
1. ✅ เพิ่ม CRUD operations ครบถ้วนใน master.controller.ts
   - Departments: create, update, delete
   - Positions: create, update, delete
   - Leave Types: create, update, delete
   - Payroll Records: create, update
   - Probations: create, update, delete
   - Resignations: create, update, delete
   - Shifts: create, update, delete
   - Time Groups: create, update, delete

2. ✅ อัปเดต user.controller.ts
   - เพิ่ม createUser, deleteUser, getUserById
   - ปรับปรุง updateUser ให้รองรับ fields เพิ่มเติม

3. ✅ อัปเดต news.controller.ts
   - เพิ่ม updateNews, deleteNews
   - ใช้ prisma instance แทน PrismaClient ใหม่

4. ✅ อัปเดต routes ทั้งหมด
   - เพิ่ม routes สำหรับ CRUD operations
   - แก้ไข leave routes เพื่อหลีกเลี่ยง route conflict

### Frontend (people-harmony)
1. ✅ สร้าง apiService.ts
   - API service layer ครบถ้วนสำหรับทุก entity
   - Type definitions ที่สอดคล้องกับ backend

2. ✅ ลบ MockDataProvider จาก App.tsx
   - ใช้ React Query แทน local state management

3. ✅ อัปเดต Dashboard.tsx
   - ใช้ useQuery สำหรับดึงข้อมูล
   - แปลง approvals จาก leave requests

4. ✅ อัปเดต CompanyNews.tsx
   - ใช้ useQuery, useMutation
   - เพิ่ม error handling และ toast notifications

## หน้าที่ยังต้องอัปเดต

หน้าต่อไปนี้ยังใช้ `useMockData()` อยู่ ต้องอัปเดตให้ใช้ API:

1. **Employees.tsx** - ใช้ `userApi`
2. **EmployeeForm.tsx** - ใช้ `userApi.create/update`
3. **Departments.tsx** - ใช้ `departmentApi`
4. **Positions.tsx** - ใช้ `positionApi`
5. **MyLeave.tsx** - ใช้ `leaveApi.getMy/create`
6. **LeaveSettings.tsx** - ใช้ `leaveTypeApi`
7. **ProbationManagement.tsx** - ใช้ `probationApi`
8. **ResignationManagement.tsx** - ใช้ `resignationApi`
9. **PayrollList.tsx** - ใช้ `payrollApi`
10. **DailyAttendance.tsx** - ใช้ `attendanceApi`
11. **ShiftSettings.tsx** - ใช้ `shiftApi`
12. **TimeSettings.tsx** - ใช้ `timeGroupApi`

## วิธีอัปเดตหน้าใหม่

### ตัวอย่างการใช้งาน

```typescript
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userApi } from "@/services/apiService";
import { toast } from "sonner";

export default function MyPage() {
  const queryClient = useQueryClient();
  
  // ดึงข้อมูล
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: userApi.getAll
  });

  // สร้างข้อมูล
  const createMutation = useMutation({
    mutationFn: userApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success("เพิ่มข้อมูลเรียบร้อย");
    },
    onError: () => toast.error("เกิดข้อผิดพลาด")
  });

  // อัปเดตข้อมูล
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => 
      userApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success("อัปเดตข้อมูลเรียบร้อย");
    }
  });

  // ลบข้อมูล
  const deleteMutation = useMutation({
    mutationFn: userApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success("ลบข้อมูลเรียบร้อย");
    }
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    // ... your JSX
  );
}
```

## API Endpoints

### Base URL
- Development: `http://localhost:5000/api`

### Available Endpoints

#### Users
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

#### Departments
- `GET /departments` - Get all departments
- `POST /departments` - Create department
- `PUT /departments/:id` - Update department
- `DELETE /departments/:id` - Delete department

#### Positions
- `GET /positions` - Get all positions
- `POST /positions` - Create position
- `PUT /positions/:id` - Update position
- `DELETE /positions/:id` - Delete position

#### News
- `GET /news` - Get all news
- `POST /news` - Create news
- `PUT /news/:id` - Update news
- `DELETE /news/:id` - Delete news

#### Leave Types
- `GET /leave-types` - Get all leave types
- `POST /leave-types` - Create leave type
- `PUT /leave-types/:id` - Update leave type
- `DELETE /leave-types/:id` - Delete leave type

#### Leave Requests
- `GET /leaves/all` - Get all leave requests (HR/Manager)
- `GET /leaves/my` - Get my leave requests
- `POST /leaves` - Submit leave request
- `PUT /leaves/:id/status` - Update leave status
- `PUT /leaves/:id/cancel` - Cancel leave request

#### Attendance
- `GET /attendance` - Get all attendance (HR Admin)
- `GET /attendance/history` - Get my attendance history
- `GET /attendance/today` - Get today's status
- `POST /attendance/clock-in` - Clock in
- `POST /attendance/clock-out` - Clock out

#### Shifts
- `GET /shifts` - Get all shifts
- `POST /shifts` - Create shift
- `PUT /shifts/:id` - Update shift
- `DELETE /shifts/:id` - Delete shift

#### Time Groups
- `GET /time-groups` - Get all time groups
- `POST /time-groups` - Create time group
- `PUT /time-groups/:id` - Update time group
- `DELETE /time-groups/:id` - Delete time group

#### Probations
- `GET /probations` - Get all probations
- `POST /probations` - Create probation
- `PUT /probations/:id` - Update probation
- `DELETE /probations/:id` - Delete probation

#### Resignations
- `GET /resignations` - Get all resignations
- `POST /resignations` - Create resignation
- `PUT /resignations/:id` - Update resignation
- `DELETE /resignations/:id` - Delete resignation

#### Payroll Records
- `GET /payroll-records` - Get all payroll records
- `POST /payroll-records` - Create payroll record
- `PUT /payroll-records/:id` - Update payroll record

## การตั้งค่า Database

1. สร้างไฟล์ `.env` ใน `hr-platform-backend`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/hr_platform"
JWT_SECRET="your-secret-key"
PORT=5000
```

2. รัน migrations:
```bash
cd hr-platform-backend
npx prisma db push
npx prisma generate
npm run seed
```

3. เริ่ม backend server:
```bash
npm run dev
```

## หมายเหตุ

- ทุก API endpoint ต้องมี authentication token (Bearer token)
- HR_ADMIN role จำเป็นสำหรับการสร้าง/แก้ไข/ลบข้อมูลส่วนใหญ่
- ข้อมูลจะถูก sync จาก database แทนที่จะเป็น local state
- ใช้ React Query สำหรับ caching และ automatic refetching

