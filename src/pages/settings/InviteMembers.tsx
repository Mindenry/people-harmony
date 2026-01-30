import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Mail, Plus, X } from "lucide-react";
import { toast } from "sonner";

export default function InviteMembers() {
  const [emails, setEmails] = useState([""]);

  const addEmail = () => setEmails([...emails, ""]);
  
  const removeEmail = (index: number) => {
    const newEmails = [...emails];
    newEmails.splice(index, 1);
    setEmails(newEmails);
  };

  const updateEmail = (index: number, value: string) => {
    const newEmails = [...emails];
    newEmails[index] = value;
    setEmails(newEmails);
  };

  const handleInvite = () => {
    const validEmails = emails.filter(e => e.trim() !== "");
    if (validEmails.length === 0) {
        toast.error("Please enter at least one email address");
        return;
    }
    toast.success(`Sent pending invitations to ${validEmails.length} email(s)`);
    setEmails([""]);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Invite Members</h1>
        <p className="text-muted-foreground">Invite new employees to join your organization</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Send Invitations</CardTitle>
            <CardDescription>Enter email addresses to send invitation links.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {emails.map((email, index) => (
                <div key={index} className="flex gap-2">
                    <div className="relative flex-1">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="colleague@company.com" 
                            className="pl-9"
                            value={email}
                            onChange={(e) => updateEmail(index, e.target.value)}
                        />
                    </div>
                    {emails.length > 1 && (
                        <Button variant="ghost" size="icon" onClick={() => removeEmail(index)}>
                            <X className="h-4 w-4 text-muted-foreground" />
                        </Button>
                    )}
                </div>
            ))}
            <Button variant="outline" onClick={addEmail} className="w-full border-dashed">
                <Plus className="mr-2 h-4 w-4" /> Add another
            </Button>
            
            <Separator className="my-4" />
            
            <Button className="w-full" onClick={handleInvite}>
                Send {emails.filter(e => e).length > 0 ? `${emails.filter(e => e).length} ` : ""}Invitations
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
