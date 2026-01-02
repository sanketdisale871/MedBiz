import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { User, Lock, Mail } from "lucide-react";

export default function Settings() {
  const { toast } = useToast();

  const handleSave = (title: string) => {
    toast({
      title: `${title} Updated`,
      description: "Your changes have been saved successfully.",
    });
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900">Settings</h1>
          <p className="text-muted-foreground">Manage your account preferences and security</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="bg-white border border-border p-1 rounded-xl shadow-sm">
            <TabsTrigger value="profile" className="rounded-lg px-6 flex items-center gap-2">
              <User className="w-4 h-4" /> Edit Profile
            </TabsTrigger>
            <TabsTrigger value="password" className="rounded-lg px-6 flex items-center gap-2">
              <Lock className="w-4 h-4" /> Change Password
            </TabsTrigger>
            <TabsTrigger value="email" className="rounded-lg px-6 flex items-center gap-2">
              <Mail className="w-4 h-4" /> Change Email
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle>Edit Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" defaultValue="John Doe" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Contact Number</Label>
                    <Input id="phone" defaultValue="+1 234 567 890" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address1">Address Line 1</Label>
                  <Input id="address1" defaultValue="123 Pharma Way" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address2">Address Line 2</Label>
                  <Input id="address2" defaultValue="Suite 400" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input id="city" defaultValue="New York" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input id="state" defaultValue="NY" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zip">Zip</Label>
                    <Input id="zip" defaultValue="10001" />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="outline" className="rounded-xl px-6">Cancel</Button>
                  <Button className="btn-primary rounded-xl px-6" onClick={() => handleSave("Profile")}>Save</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="password">
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 max-w-md mx-auto py-8">
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current Password</Label>
                  <Input id="current-password" type="password" placeholder="Enter current password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input id="new-password" type="password" placeholder="Enter new password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm New Password</Label>
                  <Input id="confirm-password" type="password" placeholder="Confirm new password" />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="outline" className="rounded-xl px-6">Cancel</Button>
                  <Button className="btn-primary rounded-xl px-6" onClick={() => handleSave("Password")}>Save</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="email">
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle>Change Email ID</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 max-w-md mx-auto py-8">
                <div className="space-y-2">
                  <Label htmlFor="current-email">Current Email</Label>
                  <Input id="current-email" defaultValue="john@company.com" disabled className="bg-gray-50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-email">New Email</Label>
                  <Input id="new-email" type="email" placeholder="Enter new email" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-email">Confirm New Email</Label>
                  <Input id="confirm-email" type="email" placeholder="Confirm new email" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="otp">Email Verification OTP</Label>
                  <div className="flex gap-2">
                    <Input id="otp" placeholder="Enter OTP or confirmation link" />
                    <Button variant="outline" className="rounded-xl shrink-0">Send OTP</Button>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="outline" className="rounded-xl px-6">Cancel</Button>
                  <Button className="btn-primary rounded-xl px-6" onClick={() => handleSave("Email")}>Save</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
