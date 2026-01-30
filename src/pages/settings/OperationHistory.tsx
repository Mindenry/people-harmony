export default function OperationHistory() {
  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Operation History</h1>
        <p className="text-muted-foreground">Audit log of system activities</p>
      </div>
      <div className="rounded-md border bg-white">
        <div className="p-4 border-b font-medium bg-muted/50 grid grid-cols-4 gap-4">
            <div>User</div>
            <div>Action</div>
            <div>Resource</div>
            <div className="text-right">Timestamp</div>
        </div>
        <div className="divide-y">
            {[
                { user: "Admin", action: "Updated", resource: "Company Settings", time: "Just now" },
                { user: "Surut P.", action: "Clocked In", resource: "Attendance", time: "2 hours ago" },
                { user: "Admin", action: "Approved", resource: "Leave Request #15", time: "5 hours ago" },
                { user: "System", action: "Backup", resource: "Database", time: "1 day ago" },
                { user: "Admin", action: "Created", resource: "News: Annual Retreat", time: "2 days ago" },
            ].map((log, i) => (
                <div key={i} className="p-4 grid grid-cols-4 gap-4 text-sm hover:bg-muted/50 transition-colors">
                    <div className="font-medium">{log.user}</div>
                    <div>{log.action}</div>
                    <div className="text-muted-foreground">{log.resource}</div>
                    <div className="text-right text-muted-foreground">{log.time}</div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}
