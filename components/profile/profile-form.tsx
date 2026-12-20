"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Mail, MapPin, Phone, Save, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, FieldHint, Input, Label } from "@/components/ui/form";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { updateProfileAction } from "@/lib/actions/profile";
import type { Profile } from "@/lib/types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [locality, setLocality] = useState(profile.locality ?? "");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSaved(false);

    startTransition(async () => {
      const result = await updateProfileAction({ fullName, phone, locality });
      if (!result.ok) {
        setFormError(result.error ?? "We couldn't update your profile. Please try again.");
        setFieldErrors(result.fieldErrors ?? {});
        toast({ title: "Update failed", description: result.error ?? "Please check the form and retry.", variant: "error" });
        return;
      }
      setSaved(true);
      toast({ title: "Profile updated", description: "Your details have been saved.", variant: "success" });
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {formError ? (
        <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{formError}</p>
        </div>
      ) : null}
      {saved && !formError ? (
        <div role="status" className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Profile saved successfully.</p>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Personal information</CardTitle>
          <CardDescription>This is how administrators identify you when reviewing complaints.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="fullName">Full name</Label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <Input
                id="fullName"
                name="fullName"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="pl-10"
                maxLength={80}
                aria-invalid={Boolean(fieldErrors.fullName)}
                required
              />
            </div>
            <FieldError message={fieldErrors.fullName} />
          </div>

          <div>
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <Input id="email" value={profile.email ?? ""} className="pl-10" disabled readOnly />
            </div>
            <FieldHint>Email is used to sign in and cannot be changed here.</FieldHint>
          </div>

          <div>
            <Label htmlFor="phone">Phone number</Label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <Input
                id="phone"
                name="phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="pl-10"
                placeholder="+91 98765 43210"
                maxLength={20}
                aria-invalid={Boolean(fieldErrors.phone)}
              />
            </div>
            <FieldError message={fieldErrors.phone} />
            <FieldHint>Optional — used only for urgent follow-ups.</FieldHint>
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="locality">Locality / neighbourhood</Label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <Input
                id="locality"
                name="locality"
                value={locality}
                onChange={(event) => setLocality(event.target.value)}
                className="pl-10"
                placeholder="e.g. Shivaji Nagar, Pune"
                maxLength={120}
                aria-invalid={Boolean(fieldErrors.locality)}
              />
            </div>
            <FieldError message={fieldErrors.locality} />
            <FieldHint>Pre-fills the address when you report a new complaint.</FieldHint>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
