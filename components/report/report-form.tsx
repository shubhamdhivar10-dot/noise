"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  Camera,
  Crosshair,
  ImagePlus,
  Info,
  MapPin,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FieldError, FieldHint, Input, Label, Select, Textarea } from "@/components/ui/form";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { MapPicker } from "@/components/maps/map-picker";
import { createComplaintAction } from "@/lib/actions/complaints";
import { reverseGeocodeAction } from "@/lib/actions/geo";
import {
  ACCEPTED_IMAGE_TYPES,
  CATEGORY_META,
  MAX_IMAGE_BYTES,
  NOISE_CATEGORIES,
  SEVERITIES,
  SEVERITY_META,
  type NoiseCategory,
  type Severity,
} from "@/lib/constants";
import { cn, toDateTimeLocalValue } from "@/lib/utils";

export function ReportForm({ defaultAddress = "" }: { defaultAddress?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<NoiseCategory | "">("");
  const [address, setAddress] = useState(defaultAddress);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [occurredAt, setOccurredAt] = useState(() => toDateTimeLocalValue(new Date()));
  const [severity, setSeverity] = useState<Severity>("medium");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [resolving, setResolving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastAutoAddress = useRef(defaultAddress);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function applyCoordinates(lat: number, lng: number) {
    setLatitude(lat);
    setLongitude(lng);
    setResolving(true);
    try {
      const resolved = await reverseGeocodeAction(lat, lng);
      if (resolved) {
        setAddress((current) => {
          if (!current.trim() || current === lastAutoAddress.current) {
            lastAutoAddress.current = resolved;
            return resolved;
          }
          return current;
        });
      }
    } catch {
      // Reverse geocoding is a convenience only — the address can always be typed manually.
    } finally {
      setResolving(false);
    }
  }

  function useMyLocation() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      toast({ title: "Location unavailable", description: "Your browser does not support geolocation. Click the map instead.", variant: "info" });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        void applyCoordinates(Number(position.coords.latitude.toFixed(6)), Number(position.coords.longitude.toFixed(6)));
      },
      () => {
        setLocating(false);
        toast({ title: "Couldn't get your location", description: "Allow location access or pick the spot on the map.", variant: "error" });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }

  function clearPin() {
    setLatitude(null);
    setLongitude(null);
  }

  function onImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      setFieldErrors((current) => ({ ...current, image: "Only JPG, PNG or WebP images are allowed." }));
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFieldErrors((current) => ({ ...current, image: "Image must be 5 MB or smaller." }));
      event.target.value = "";
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next.image;
      return next;
    });
  }

  function removeImage() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const formData = new FormData();
    formData.set("title", title);
    formData.set("category", category);
    formData.set("locationAddress", address);
    if (latitude !== null && longitude !== null) {
      formData.set("latitude", String(latitude));
      formData.set("longitude", String(longitude));
    }
    formData.set("description", description);
    formData.set("occurredAt", occurredAt);
    formData.set("severity", severity);
    if (imageFile) formData.set("image", imageFile);

    startTransition(async () => {
      const result = await createComplaintAction(formData);
      if (!result.ok) {
        setFormError(result.error ?? "Something went wrong. Please try again.");
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      toast({
        title: "Complaint submitted",
        description: `Reference ${result.data?.referenceCode ?? ""} is now being tracked.`,
        variant: "success",
      });
      router.push(`/dashboard/complaints/${result.data?.id}?created=1`);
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-xs font-bold text-teal-700">1</span>
            Noise details
          </CardTitle>
          <CardDescription>Tell us what is happening and when it started.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <Label htmlFor="title">Complaint title</Label>
            <Input
              id="title"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Late-night construction drilling next door"
              maxLength={120}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? "title-error" : undefined}
              required
            />
            <FieldError id="title-error" message={fieldErrors.title} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="category">Noise source</Label>
              <Select
                id="category"
                name="category"
                value={category}
                onChange={(event) => setCategory(event.target.value as NoiseCategory | "")}
                aria-invalid={Boolean(fieldErrors.category)}
                required
              >
                <option value="" disabled>
                  Select a noise source
                </option>
                {NOISE_CATEGORIES.map((key) => (
                  <option key={key} value={key}>
                    {CATEGORY_META[key].label}
                  </option>
                ))}
              </Select>
              <FieldError message={fieldErrors.category} />
              {category ? (
                <FieldHint>{CATEGORY_META[category as NoiseCategory].examples}</FieldHint>
              ) : (
                <FieldHint>Pick the source that best matches the disturbance.</FieldHint>
              )}
            </div>

            <div>
              <Label htmlFor="occurredAt">Date and time of incident</Label>
              <Input
                id="occurredAt"
                name="occurredAt"
                type="datetime-local"
                value={occurredAt}
                max={toDateTimeLocalValue(new Date())}
                onChange={(event) => setOccurredAt(event.target.value)}
                aria-invalid={Boolean(fieldErrors.occurredAt)}
                required
              />
              <FieldError message={fieldErrors.occurredAt} />
              <FieldHint>When did the noise occur? It cannot be in the future.</FieldHint>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description of the issue</Label>
            <Textarea
              id="description"
              name="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe the noise — how loud it is, how long it lasts, how often it happens and who it affects."
              maxLength={1200}
              rows={5}
              aria-invalid={Boolean(fieldErrors.description)}
              required
            />
            <div className="flex items-start justify-between gap-3">
              <FieldError message={fieldErrors.description} />
              <FieldHint className="ml-auto shrink-0">{description.length}/1200</FieldHint>
            </div>
            <FieldHint>Include at least a couple of sentences so authorities can act quickly.</FieldHint>
          </div>

          <div>
            <Label>Noise severity</Label>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="radiogroup" aria-label="Noise severity">
              {SEVERITIES.map((level) => {
                const meta = SEVERITY_META[level];
                const active = severity === level;
                return (
                  <label
                    key={level}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-xl border p-3 transition-all duration-200",
                      active
                        ? "border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20"
                        : "border-navy-200 bg-white hover:border-teal-300 hover:bg-teal-50/30",
                    )}
                  >
                    <input
                      type="radio"
                      name="severity"
                      value={level}
                      checked={active}
                      onChange={() => setSeverity(level)}
                      className="sr-only"
                    />
                    <span className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                      <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                      {meta.label}
                    </span>
                    <span className="text-xs text-navy-500">{meta.hint}</span>
                  </label>
                );
              })}
            </div>
            <FieldError message={fieldErrors.severity} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-xs font-bold text-teal-700">2</span>
            Location
          </CardTitle>
          <CardDescription>Type the address and pin the exact spot on the map.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <Label htmlFor="locationAddress">Location / address</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="locationAddress"
                name="locationAddress"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Street, landmark, neighbourhood, city"
                maxLength={220}
                aria-invalid={Boolean(fieldErrors.locationAddress)}
                required
              />
              <Button type="button" variant="outline" onClick={useMyLocation} disabled={locating || pending} className="shrink-0">
                {locating ? <Spinner className="h-4 w-4" /> : <Crosshair className="h-4 w-4" />}
                Use my location
              </Button>
            </div>
            <FieldError message={fieldErrors.locationAddress} />
            <FieldHint>
              {resolving ? "Looking up the address for your pin…" : "Auto-filled from the map pin — edit it freely."}
            </FieldHint>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label className="mb-0">Pin on the map (optional)</Label>
              {latitude !== null && longitude !== null ? (
                <button
                  type="button"
                  onClick={clearPin}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-navy-500 transition hover:text-rose-600"
                >
                  <X className="h-3.5 w-3.5" /> Remove pin
                </button>
              ) : null}
            </div>
            <MapPicker latitude={latitude} longitude={longitude} onChange={(lat, lng) => void applyCoordinates(lat, lng)} />
            <FieldError message={fieldErrors.latitude ?? fieldErrors.longitude} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-xs font-bold text-teal-700">3</span>
            Photo evidence
          </CardTitle>
          <CardDescription>A clear photo helps authorities verify the source. JPG, PNG or WebP up to 5 MB.</CardDescription>
        </CardHeader>
        <CardContent>
          {previewUrl && imageFile ? (
            <div className="overflow-hidden rounded-2xl border border-navy-200">
              <div className="relative bg-navy-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl} alt="Selected evidence preview" className="mx-auto max-h-72 w-auto object-contain" />
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-navy-100 bg-white px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-900">{imageFile.name}</p>
                  <p className="text-xs text-navy-400">{(imageFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={removeImage} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700">
                  <Trash2 className="h-4 w-4" /> Remove
                </Button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="image"
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200",
                fieldErrors.image ? "border-rose-300 bg-rose-50/50" : "border-navy-200 bg-navy-50/40 hover:border-teal-400 hover:bg-teal-50/40",
              )}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-teal-600 shadow-sm ring-1 ring-navy-100">
                <ImagePlus className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold text-navy-900">Upload a photo</span>
              <span className="text-xs text-navy-400">Click to browse — or drag a file here on desktop</span>
              <input
                ref={fileInputRef}
                id="image"
                name="image"
                type="file"
                accept={ACCEPTED_IMAGE_TYPES.join(",")}
                onChange={onImageChange}
                className="sr-only"
              />
            </label>
          )}
          <FieldError message={fieldErrors.image} />
          {!imageFile ? (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-navy-400">
              <Camera className="h-3.5 w-3.5" /> Photos are stored privately and only visible to you and administrators.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/dashboard" className={buttonClasses({ variant: "ghost", size: "md" })}>
          Cancel
        </Link>
        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
            {pending ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            {pending ? "Submitting complaint…" : "Submit complaint"}
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-navy-400 sm:justify-end">
            <Info className="h-3.5 w-3.5" />
            You will receive a unique tracking ID instantly.
          </p>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {pending ? "Submitting complaint" : ""}
      </p>
      <input type="hidden" name="latitude" value={latitude ?? ""} />
      <input type="hidden" name="longitude" value={longitude ?? ""} />
      <span className="hidden">
        <MapPin className="h-3 w-3" />
      </span>
    </form>
  );
}
