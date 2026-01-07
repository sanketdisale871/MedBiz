import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/hooks/use-user";
import { User, Lock, Mail } from "lucide-react";
import React from "react";

export default function Settings() {
  const { toast } = useToast();
  const { user } = useUser();

  // Try to determine the numeric customer id from various possible shapes
  const userId = (() => {
    if (!user) return undefined;
    return user.custId || user.cust_id || user.id || user.userId || user.customerId || undefined;
  })();

  const { register, handleSubmit, formState, reset, getValues } = useForm({
    defaultValues: {
      name: "",
      phone: "",
      address1: "",
      address2: "",
      city: "",
      state: "",
      zip: "",
      company: "",
      currentEmail: "",
      newEmail: "",
      confirmEmail: "",
      otp: "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Prefill form when we have a logged-in user id
  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!userId) return;
      try {
        const res = await fetch(`http://localhost:8080/customers/${userId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        // Map backend Customer to form fields
        reset({
          name: data.custName || "",
          phone: data.custPhone || "",
          address1: data.custAddress || "",
          address2: "",
          city: data.custCity || "",
          state: data.custState || "",
          zip: data.custZip || "",
          company: data.custCompanyName || "",
          currentEmail: data.custEmail || "",
        });
      } catch (e) {
        // ignore
      }
    }
    load();
    return () => { cancelled = true; };
  }, [userId, reset]);

  async function onSubmit(values: any) {
    // Map form fields to backend Customer DTO fields
    const payload = {
      custName: values.name,
      custCompanyName: values.company || undefined,
      custAddress: [values.address1, values.address2].filter(Boolean).join(" \n"),
      custCity: values.city,
      custState: values.state,
      custZip: values.zip,
    };

    try {
      const idForUpdate = userId || 1; // fallback to 1 if no session user
      const res = await fetch(`http://localhost:8080/customers/update/${idForUpdate}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => res.statusText);
        toast({ variant: "destructive", title: "Update failed", description: errText });
        return;
      }

      const updated = await res.json();
      // Update local stored user if the server returned updated data
      try {
        const currRaw = localStorage.getItem('currentUser');
        if (currRaw) {
          const curr = JSON.parse(currRaw);
          const merged = { ...curr, ...updated };
          localStorage.setItem('currentUser', JSON.stringify(merged));
        }
      } catch (e) {}
      toast({ title: "Profile Updated", description: "Your profile was updated successfully." });
      // Optionally update local state or refetch user data here
    } catch (err: any) {
      toast({ variant: "destructive", title: "Update failed", description: err?.message || String(err) });
    }
  }

  // Change email handler
  async function handleEmailSave() {
    const values = getValues();
    const newEmail = values.newEmail?.trim();
    const confirm = values.confirmEmail?.trim();
    if (!newEmail) {
      toast({ variant: "destructive", title: "Validation failed", description: "Enter a new email." });
      return;
    }
    if (newEmail !== confirm) {
      toast({ variant: "destructive", title: "Validation failed", description: "Emails do not match." });
      return;
    }

    try {
      const idForUpdate = userId || 1;
      const res = await fetch(`http://localhost:8080/customers/update/${idForUpdate}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ custEmail: newEmail }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => res.statusText);
        toast({ variant: "destructive", title: "Update failed", description: errText });
        return;
      }

      const updated = await res.json();
      // update local storage user
      try {
        const currRaw = localStorage.getItem('currentUser');
        if (currRaw) {
          const curr = JSON.parse(currRaw);
          const merged = { ...curr, ...updated };
          localStorage.setItem('currentUser', JSON.stringify(merged));
        }
      } catch (e) {}

      // reflect current email in form
      reset({ ...getValues(), currentEmail: updated.custEmail || newEmail, newEmail: "", confirmEmail: "", otp: "" });
      toast({ title: "Email Updated", description: "Your email was updated successfully." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Update failed", description: err?.message || String(err) });
    }
  }

  // Change password handler
  async function handlePasswordSave() {
    const values = getValues();
    const current = values.currentPassword?.trim();
    const next = values.newPassword?.trim();
    const confirm = values.confirmPassword?.trim();

    if (!next) {
      toast({ variant: "destructive", title: "Validation failed", description: "Enter a new password." });
      return;
    }
    if (next.length < 8) {
      toast({ variant: "destructive", title: "Validation failed", description: "Password must be at least 8 characters." });
      return;
    }
    if (next !== confirm) {
      toast({ variant: "destructive", title: "Validation failed", description: "Passwords do not match." });
      return;
    }

    try {
      const idForUpdate = userId || 1;
      // Send the new password. Include the current password as custCurrentPassword so backend can validate later if implemented.
      const res = await fetch(`http://localhost:8080/customers/update/${idForUpdate}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ custPassword: next, custCurrentPassword: current || undefined }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => res.statusText);
        toast({ variant: "destructive", title: "Update failed", description: errText });
        return;
      }

      const updated = await res.json();
      // update local store (do not store password)
      try {
        const currRaw = localStorage.getItem('currentUser');
        if (currRaw) {
          const curr = JSON.parse(currRaw);
          const merged = { ...curr, ...updated };
          localStorage.setItem('currentUser', JSON.stringify(merged));
        }
      } catch (e) {}

      // Clear password fields
      reset({ ...getValues(), currentPassword: "", newPassword: "", confirmPassword: "" });
      toast({ title: "Password Updated", description: "Your password was updated successfully." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Update failed", description: err?.message || String(err) });
    }
  }

  const handleSave = (title: string) => {
    // Backwards-compatible click handler for non-form save actions (keeps existing behavior)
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
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input id="name" {...register("name")} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address1">Address Line 1</Label>
                    <Input id="address1" {...register("address1")} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address2">Address Line 2</Label>
                    <Input id="address2" {...register("address2")} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input id="city" {...register("city")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Input id="state" {...register("state")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="zip">Zip</Label>
                      <Input id="zip" {...register("zip")} />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="outline" className="rounded-xl px-6">Cancel</Button>
                    <Button type="submit" className="btn-primary rounded-xl px-6" disabled={formState.isSubmitting}>
                      {formState.isSubmitting ? "Saving..." : "Save"}
                    </Button>
                  </div>
                </form>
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
                  <Input id="current-password" type="password" {...register("currentPassword")} placeholder="Enter current password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input id="new-password" type="password" {...register("newPassword")} placeholder="Enter new password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm New Password</Label>
                  <Input id="confirm-password" type="password" {...register("confirmPassword")} placeholder="Confirm new password" />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="outline" className="rounded-xl px-6">Cancel</Button>
                  <Button className="btn-primary rounded-xl px-6" onClick={() => handlePasswordSave()}>Save</Button>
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
                  <Input id="current-email" {...register("currentEmail")} disabled className="bg-gray-50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-email">New Email</Label>
                  <Input id="new-email" type="email" {...register("newEmail")} placeholder="Enter new email" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-email">Confirm New Email</Label>
                  <Input id="confirm-email" type="email" {...register("confirmEmail")} placeholder="Confirm new email" />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="outline" className="rounded-xl px-6">Cancel</Button>
                  <Button className="btn-primary rounded-xl px-6" onClick={() => handleEmailSave()}>Save</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
