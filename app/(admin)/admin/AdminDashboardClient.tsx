"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import type { Session } from "@supabase/supabase-js";
import { Car, Inquiry, CarStatus, DealerSettings, InquiryStatus } from "@/lib/types";
import { DEMO_CARS, DEMO_INQUIRIES } from "@/lib/demo-cars";
import { formatPrice, formatMileage, formatDateTime } from "@/lib/format";
import {
  Mail,
  Car as CarIcon,
  Plus,
  LogOut,
  Trash2,
  Edit,
  CheckCircle,
  Clock,
  AlertCircle,
  X,
  Upload,
  ArrowLeft,
  Eye,
  Star,
  BarChart3,
  Settings as SettingsIcon,
  Archive,
  DollarSign,
  FlaskConical,
} from "lucide-react";
import Link from "next/link";
import { invalidatePublicCache } from "./actions";

const SETTINGS_STORAGE_KEY = "apex_dealer_settings";

const DEFAULT_SETTINGS: DealerSettings = {
  dealership_name: "Apex Motors",
  phone: "+1 (555) 012-3456",
  whatsapp: "+1 555 012 3456",
  email: "sales@apexmotors.com",
  address: "123 Auto Lane, Your City",
  hours: "Mon–Sat: 9:00 AM – 7:00 PM",
};

function loadStoredSettings(): DealerSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

type Tab = "overview" | "cars" | "inquiries" | "settings";

// Fetch dashboard data - defined before useEffect to fix react-hooks/exhaustive-deps
const fetchDashboardData = async (
  setCars: React.Dispatch<React.SetStateAction<Car[]>>,
  setInquiries: React.Dispatch<React.SetStateAction<Inquiry[]>>,
  setSettings: React.Dispatch<React.SetStateAction<DealerSettings>>,
  setLoadingData: React.Dispatch<React.SetStateAction<boolean>>
) => {
  setLoadingData(true);
  const [carsRes, inquiriesRes, settingsRes] = await Promise.all([
    supabase.from("cars").select("*").order("created_at", { ascending: false }),
    supabase.from("inquiries").select("*, cars(title)").order("created_at", { ascending: false }),
    // Singleton dealer settings row (id = 1), seeded by the schema.
    supabase.from("dealer_settings").select("*").eq("id", 1).maybeSingle(),
  ]);

  if (carsRes.data) setCars(carsRes.data);
  if (settingsRes.data) {
    setSettings({
      dealership_name: settingsRes.data.dealership_name,
      phone: settingsRes.data.phone,
      whatsapp: settingsRes.data.whatsapp,
      email: settingsRes.data.email,
      address: settingsRes.data.address,
      hours: settingsRes.data.hours,
    });
  }
  if (inquiriesRes.data) {
    interface InquiryWithCar {
      id: string;
      created_at: string;
      car_id: string | null;
      car_title: string | null;
      name: string;
      email: string;
      phone: string;
      message: string;
      status: InquiryStatus;
      cars: { title: string } | null;
    }
    const formattedInquiries: Inquiry[] = inquiriesRes.data.map((i: InquiryWithCar) => ({
      ...i,
      car_title: i.cars?.title || "General Inquiry",
    }));
    setInquiries(formattedInquiries);
  }
  setLoadingData(false);
};

export default function AdminDashboardClient() {
  const [session, setSession] = useState<Session | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Demo mode — fully usable dashboard with in-memory data when Supabase
  // credentials are placeholders. Changes live in local state only.
  const [demoMode, setDemoMode] = useState(false);

  // Dashboard Data
  const [cars, setCars] = useState<Car[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [loadingData, setLoadingData] = useState(false);

  // Car Modal State
  const [showCarModal, setShowCarModal] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const carFormRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [carForm, setCarForm] = useState({
    title: "",
    make: "",
    model: "",
    year: new Date().getFullYear(),
    price: 50000,
    mileage: 10000,
    fuel: "Petrol",
    transmission: "Automatic",
    color: "",
    vin: "",
    description: "",
    featuresText: "Leather Seats, Sunroof, Navigation",
    status: "available" as "available" | "reserved" | "sold",
    featured: false,
  });
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [savingCar, setSavingCar] = useState(false);
  const [carError, setCarError] = useState<string | null>(null);

  // Settings
  const [settings, setSettings] = useState<DealerSettings>(() => loadStoredSettings());
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoadingAuth(false);
      if (session) fetchDashboardData(setCars, setInquiries, setSettings, setLoadingData);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchDashboardData(setCars, setInquiries, setSettings, setLoadingData);
    });

    return () => subscription.unsubscribe();
  }, [demoMode]);

  // Focus management for car form modal
  useEffect(() => {
    if (!showCarModal) return;
    // Save the element that had focus before the modal opened
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const el = carFormRef.current;
    if (!el) return;
    // Give the browser a frame to paint before moving focus; cancel if unmounted
    const rafId = requestAnimationFrame(() => {
      if (document.body.contains(el)) el.focus();
    });
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setShowCarModal(false);
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = Array.from(
        el.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      // If focus lands on the dialog container itself, wrap to last/first
      if (document.activeElement === el) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("keydown", handler);
    };
  }, [showCarModal]);

  // Restore focus when the modal closes (after it has been opened at least once)
  useEffect(() => {
    if (showCarModal) return;
    const target = previousFocusRef.current;
    // Guard against the opener having been removed from the DOM
    if (target && document.body.contains(target) && typeof (target as HTMLElement).focus === "function") {
      (target as HTMLElement).focus();
    }
  }, [showCarModal]);

  // Enter demo mode: load in-memory sample data, no database round-trips.
  const enterDemoMode = () => {
    setDemoMode(true);
    setCars(DEMO_CARS);
    setInquiries(DEMO_INQUIRIES);
    setActiveTab("overview");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoginLoading(false);
    if (error) {
      setLoginError(error.message);
    }
  };

  const handleLogout = () => {
    if (demoMode) {
      setDemoMode(false);
      setCars([]);
      setInquiries([]);
      setSession(null);
      return;
    }
    supabase.auth.signOut();
  };

  // ---- Data helpers (branch on demo vs live) ----

  const upsertLocalCar = (next: Car) => {
    setCars((prev) =>
      prev.some((c) => c.id === next.id)
        ? prev.map((c) => (c.id === next.id ? next : c))
        : [next, ...prev]
    );
  };

  // Open Add Car Modal
  const openAddModal = () => {
    setEditingCar(null);
    setCarForm({
      title: "",
      make: "",
      model: "",
      year: new Date().getFullYear(),
      price: 50000,
      mileage: 10000,
      fuel: "Petrol",
      transmission: "Automatic",
      color: "",
      vin: "",
      description: "",
      featuresText: "Leather Seats, Sunroof, Navigation, Premium Audio",
      status: "available",
      featured: false,
    });
    setImageFiles([]);
    setExistingImages([]);
    setCarError(null);
    setShowCarModal(true);
  };

  // Open Edit Car Modal
  const openEditModal = (car: Car) => {
    setEditingCar(car);
    setCarForm({
      title: car.title,
      make: car.make,
      model: car.model,
      year: car.year,
      price: car.price,
      mileage: car.mileage,
      fuel: car.fuel,
      transmission: car.transmission,
      color: car.color,
      vin: car.vin || "",
      description: car.description || "",
      featuresText: car.features ? car.features.join(", ") : "",
      status: car.status,
      featured: Boolean(car.featured),
    });
    setImageFiles([]);
    setExistingImages(car.images || []);
    setCarError(null);
    setShowCarModal(true);
  };

  // Save Car (Insert or Update) — live Supabase or local demo state
  const handleSaveCar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCar(true);
    setCarError(null);

    try {
      const featuresArray = carForm.featuresText
        ? carForm.featuresText.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

      if (demoMode) {
        // No database: brand-new images get local object URLs so previews
        // render; everything stays in memory (demo-mode disclaimer applies).
        const uploadedImageUrls = [
          ...existingImages,
          ...imageFiles.map((f) => URL.createObjectURL(f)),
        ];

        const saved: Car = {
          id: editingCar?.id ?? `demo-${Date.now()}`,
          created_at: editingCar?.created_at ?? new Date().toISOString(),
          title: carForm.title,
          make: carForm.make,
          model: carForm.model,
          year: Number(carForm.year),
          price: Number(carForm.price),
          mileage: Number(carForm.mileage),
          fuel: carForm.fuel,
          transmission: carForm.transmission,
          color: carForm.color,
          vin: carForm.vin || null,
          description: carForm.description || null,
          features: featuresArray,
          status: carForm.status,
          images: uploadedImageUrls,
          featured: carForm.featured,
        };
        upsertLocalCar(saved);
        setShowCarModal(false);
        setActiveTab("cars");
        return;
      }

      // 1. Upload new images to Supabase Storage
      const uploadedImageUrls: string[] = [...existingImages];

      for (const file of imageFiles) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadErr } = await supabase.storage
          .from("car-images")
          .upload(filePath, file);

        if (uploadErr) throw uploadErr;

        const {
          data: { publicUrl },
        } = supabase.storage.from("car-images").getPublicUrl(filePath);

        uploadedImageUrls.push(publicUrl);
      }

      const carPayload = {
        title: carForm.title,
        make: carForm.make,
        model: carForm.model,
        year: Number(carForm.year),
        price: Number(carForm.price),
        mileage: Number(carForm.mileage),
        fuel: carForm.fuel,
        transmission: carForm.transmission,
        color: carForm.color,
        vin: carForm.vin || null,
        description: carForm.description || null,
        features: featuresArray,
        status: carForm.status,
        images: uploadedImageUrls,
        // Requires: alter table cars add column featured (see supabase_schema.sql)
        featured: carForm.featured,
      };

      if (editingCar) {
        const { error: updateErr } = await supabase
          .from("cars")
          .update(carPayload)
          .eq("id", editingCar.id);

        if (updateErr) throw updateErr;
      } else {
        const { error: insertErr } = await supabase
          .from("cars")
          .insert([carPayload]);

        if (insertErr) throw insertErr;
      }

      setShowCarModal(false);
      await fetchDashboardData(setCars, setInquiries, setSettings, setLoadingData);
      await invalidatePublicCache();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save car.";
      setCarError(message);
    } finally {
      setSavingCar(false);
    }
  };

  const handleDeleteCar = async (id: string) => {
    if (!confirm("Are you sure you want to delete this vehicle?")) return;

    if (demoMode) {
      setCars((prev) => prev.filter((c) => c.id !== id));
      return;
    }

    const { error } = await supabase.from("cars").delete().eq("id", id);
    if (error) {
      setCarError("Error deleting car: " + error.message);
    } else {
      await fetchDashboardData(setCars, setInquiries, setSettings, setLoadingData);
      await invalidatePublicCache();
    }
  };

  // Quick status toggle (Phase 2.8: mark as sold / available)
  const handleQuickStatus = async (id: string, status: "available" | "reserved" | "sold", title: string) => {
    if (!confirm(`Mark "${title}" as ${status}?`)) return;

    if (demoMode) {
      setCars((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
      return;
    }

    const { error } = await supabase.from("cars").update({ status }).eq("id", id);
    if (error) {
      setCarError("Error updating car: " + error.message);
    } else {
      await fetchDashboardData(setCars, setInquiries, setSettings, setLoadingData);
      await invalidatePublicCache();
    }
  };

  // Featured toggle (Phase 2.7: featured-car management)
  const handleToggleFeatured = async (car: Car) => {
    const next = !car.featured;

    if (demoMode) {
      setCars((prev) => prev.map((c) => (c.id === car.id ? { ...c, featured: next } : c)));
      return;
    }

    const { error } = await supabase
      .from("cars")
      .update({ featured: next })
      .eq("id", car.id);
    if (error) {
      setCarError("Error updating featured flag: " + error.message);
    } else {
      await fetchDashboardData(setCars, setInquiries, setSettings, setLoadingData);
      await invalidatePublicCache();
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: string) => {
    if (demoMode) {
      setInquiries((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status: status as Inquiry["status"] } : i))
      );
      return;
    }

    await supabase.from("inquiries").update({ status }).eq("id", id);
    fetchDashboardData(setCars, setInquiries, setSettings, setLoadingData);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaving(true);
    setSettingsSaved(false);
    setSettingsError(null);
    try {
      if (demoMode) {
        // Demo mode has no database — keep the placeholder in localStorage only.
        window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      } else {
        // Live mode persists to the singleton dealer_settings row.
        const { error } = await supabase
          .from("dealer_settings")
          .update({
            dealership_name: settings.dealership_name,
            phone: settings.phone,
            whatsapp: settings.whatsapp,
            email: settings.email,
            address: settings.address,
            hours: settings.hours,
          })
          .eq("id", 1);
        if (error) {
          setSettingsError("Failed to save settings: " + error.message);
          return;
        }
      }
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 2500);
    } finally {
      setSettingsSaving(false);
    }
  };

  // ---- Derived stats (Phase 2.2) ----
  const stats = {
    total: cars.length,
    available: cars.filter((c) => c.status === "available").length,
    reserved: cars.filter((c) => c.status === "reserved").length,
    sold: cars.filter((c) => c.status === "sold").length,
    unread: inquiries.filter((i) => i.status === "unread").length,
    fleetValue: cars
      .filter((c) => c.status !== "sold")
      .reduce((sum, c) => sum + c.price, 0),
  };

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08080a]">
        <p className="text-sm text-zinc-500 animate-pulse">Loading dashboard...</p>
      </div>
    );
  }

  // LOGIN SCREEN
  if (!session && !demoMode) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#08080a] px-4">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-surface p-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent">
                <CarIcon className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-xl font-bold text-white">APEX <span className="text-accent">ADMIN</span></span>
            </div>
            <Link href="/" className="text-xs text-zinc-400 hover:text-white flex items-center gap-1">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to site
            </Link>
          </div>

          <p className="mt-6 text-sm text-zinc-400">
            Sign in with your administrator account to manage cars and customer inquiries.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {loginError && (
              <div className="flex items-center gap-2 rounded-xl bg-red-500/10 p-3 text-xs text-red-400 border border-red-500/20">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-zinc-400">Admin Email</label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@apexmotors.com"
                className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-zinc-400">Password</label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-accent focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-semibold text-white shadow-[0_0_20px_var(--accent-glow)] transition hover:brightness-110 disabled:opacity-50"
            >
              {loginLoading ? "Authenticating..." : "Sign In to Dashboard"}
            </button>
          </form>

          <div className="mt-6 border-t border-white/5 pt-5">
            <button
              type="button"
              onClick={enterDemoMode}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-zinc-300 transition hover:border-accent/40 hover:bg-white/10"
            >
              <FlaskConical className="h-4 w-4 text-accent" />
              Explore in Demo Mode
            </button>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-zinc-600">
              Supabase credentials are placeholders, so sign-in is unavailable.
              Demo mode loads sample inventory and inquiries in memory — no data
              is stored or sent anywhere.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // DASHBOARD VIEW
  return (
    <div className="min-h-screen bg-[#08080a]">
      {/* Top Navbar */}
      <header className="border-b border-white/5 bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent">
              <CarIcon className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-display text-base font-bold text-white">APEX MOTORS</span>
              <span className="block text-[10px] uppercase tracking-wider text-accent font-semibold">Admin Dashboard</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/10 sm:flex"
            >
              <Eye className="h-3.5 w-3.5" /> View Live Showroom
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-400 border border-red-500/20 transition hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Demo mode disclaimer */}
      {demoMode && (
        <div className="border-b border-accent/20 bg-accent/10">
          <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-4 py-2.5 text-xs text-accent sm:px-6 lg:px-8">
            <FlaskConical className="h-4 w-4 shrink-0" />
            <span>
              <strong className="font-semibold">Demo mode</strong> — showing sample data. Changes are kept in
              memory only and are not persisted to a database.
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <div className="flex flex-wrap gap-3">
            <button
              aria-pressed={activeTab === "overview"}
              onClick={() => setActiveTab("overview")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === "overview"
                  ? "bg-accent text-white shadow-[0_0_20px_var(--accent-glow)]"
                  : "bg-surface text-zinc-400 hover:text-white border border-white/5"
              }`}
            >
              <BarChart3 className="h-4 w-4" /> Overview
            </button>
            <button
              aria-pressed={activeTab === "cars"}
              onClick={() => setActiveTab("cars")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === "cars"
                  ? "bg-accent text-white shadow-[0_0_20px_var(--accent-glow)]"
                  : "bg-surface text-zinc-400 hover:text-white border border-white/5"
              }`}
            >
              <CarIcon className="h-4 w-4" /> Inventory ({cars.length})
            </button>
            <button
              aria-pressed={activeTab === "inquiries"}
              onClick={() => setActiveTab("inquiries")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === "inquiries"
                  ? "bg-accent text-white shadow-[0_0_20px_var(--accent-glow)]"
                  : "bg-surface text-zinc-400 hover:text-white border border-white/5"
              }`}
            >
              <Mail className="h-4 w-4" /> Inquiries ({stats.unread} unread)
            </button>
            <button
              aria-pressed={activeTab === "settings"}
              onClick={() => setActiveTab("settings")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === "settings"
                  ? "bg-accent text-white shadow-[0_0_20px_var(--accent-glow)]"
                  : "bg-surface text-zinc-400 hover:text-white border border-white/5"
              }`}
            >
              <SettingsIcon className="h-4 w-4" /> Settings
            </button>
          </div>

          {activeTab === "cars" && (
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
            >
              <Plus className="h-4 w-4" /> Add New Car
            </button>
          )}
        </div>

        {loadingData ? (
          <div className="py-24 text-center text-zinc-500">Loading records...</div>
        ) : activeTab === "overview" ? (
          /* OVERVIEW TAB — statistics */
          <div className="mt-8 space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                { label: "Total Vehicles", value: String(stats.total), icon: CarIcon, tone: "text-zinc-300" },
                { label: "Available", value: String(stats.available), icon: CheckCircle, tone: "text-emerald-400" },
                { label: "Reserved", value: String(stats.reserved), icon: Clock, tone: "text-amber-400" },
                { label: "Sold", value: String(stats.sold), icon: Archive, tone: "text-zinc-500" },
                { label: "Unread Inquiries", value: String(stats.unread), icon: Mail, tone: "text-accent" },
                { label: "Fleet Value (on sale)", value: formatPrice(stats.fleetValue), icon: DollarSign, tone: "text-zinc-300" },
              ].map(({ label, value, icon: Icon, tone }) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-surface p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{label}</span>
                    <Icon className={`h-4 w-4 ${tone}`} />
                  </div>
                  <p className="mt-3 font-display text-2xl font-bold tracking-tight text-white">{value}</p>
                </div>
              ))}
            </div>

            {/* Status breakdown */}
            <div className="rounded-2xl border border-white/10 bg-surface p-6">
              <h3 className="font-display text-base font-bold text-white">Inventory Status Breakdown</h3>
              {stats.total === 0 ? (
                <p className="mt-3 text-sm text-zinc-500">No vehicles in inventory yet.</p>
              ) : (
                <>
                  <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-surface-2 ring-1 ring-white/10">
                    <div className="bg-emerald-400" style={{ width: `${(stats.available / stats.total) * 100}%` }} />
                    <div className="bg-amber-400" style={{ width: `${(stats.reserved / stats.total) * 100}%` }} />
                    <div className="bg-zinc-600" style={{ width: `${(stats.sold / stats.total) * 100}%` }} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" /> Available · {stats.available}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-amber-400" /> Reserved · {stats.reserved}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-zinc-600" /> Sold · {stats.sold}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Recent inquiries preview */}
            <div className="rounded-2xl border border-white/10 bg-surface p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-white">Recent Inquiries</h3>
                <button
                  onClick={() => setActiveTab("inquiries")}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Open inbox →
                </button>
              </div>
              {inquiries.length === 0 ? (
                <p className="mt-3 text-sm text-zinc-500">No customer inquiries yet.</p>
              ) : (
                <ul className="mt-4 divide-y divide-white/5">
                  {inquiries.slice(0, 4).map((inq) => (
                    <li key={inq.id} className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {inq.name}
                          <span className="ml-2 text-xs text-zinc-500">{inq.car_title}</span>
                        </p>
                        <p className="mt-0.5 truncate text-xs text-zinc-500">{inq.message}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          inq.status === "unread"
                            ? "bg-accent/15 text-accent border border-accent/30"
                            : inq.status === "contacted"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {inq.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : activeTab === "cars" ? (
          /* CARS TAB */
          <div className="mt-8">
            {cars.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-surface/30 py-20 text-center">
                <p className="text-zinc-400">No cars in inventory yet.</p>
                <button
                  onClick={openAddModal}
                  className="mt-4 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Add your first car
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {cars.map((car) => (
                  <div key={car.id} className="rounded-2xl border border-white/10 bg-surface overflow-hidden flex flex-col">
                    <div className="relative aspect-[16/10] bg-surface-2">
                      {car.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={car.images[0]} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-zinc-600">No Image</div>
                      )}
                      <div className="absolute left-3 top-3 flex items-center gap-2">
                        <span
                          className={`rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                            car.status === "available"
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : car.status === "reserved"
                              ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                              : "bg-zinc-800 text-zinc-400 border border-white/10"
                          }`}
                        >
                          {car.status}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(car)}
                        aria-pressed={car.featured}
                        aria-label={car.featured ? `Remove ${car.model} from featured fleet` : `Add ${car.model} to featured fleet`}
                        title={car.featured ? "Remove from featured fleet" : "Add to featured fleet"}
                        className={`absolute right-3 top-3 rounded-lg p-1.5 transition ${
                          car.featured
                            ? "bg-accent/20 text-accent border border-accent/30 hover:bg-accent/30"
                            : "bg-surface-2 text-zinc-500 border border-white/10 hover:text-accent"
                        }`}
                      >
                        <Star className={`h-4 w-4 ${car.featured ? "fill-current" : ""}`} />
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <div className="text-xs uppercase text-zinc-500 font-semibold">{car.make} · {car.year}</div>
                      <h3 className="font-display text-lg font-bold text-white mt-1">{car.model}</h3>
                      <p className={`text-xl font-bold font-display mt-2 ${car.status === "sold" ? "text-zinc-500 line-through" : "text-white"}`}>
                        {formatPrice(car.price)}
                      </p>
                      <div className="text-xs text-zinc-400 mt-1">{formatMileage(car.mileage)} · {car.fuel}</div>

                      {/* Quick status actions (Phase 2.8) */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {car.status !== "sold" ? (
                          <button
                            onClick={() => handleQuickStatus(car.id, "sold", `${car.year} ${car.make} ${car.model}`)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:bg-white/10"
                          >
                            <Archive className="h-3 w-3" /> Mark Sold
                          </button>
                        ) : (
                          <button
                            onClick={() => handleQuickStatus(car.id, "available", `${car.year} ${car.make} ${car.model}`)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-medium text-emerald-400 transition hover:bg-emerald-500/20"
                          >
                            <CheckCircle className="h-3 w-3" /> Mark Available
                          </button>
                        )}
                        {car.status === "available" && (
                          <button
                            onClick={() => handleQuickStatus(car.id, "reserved", `${car.year} ${car.make} ${car.model}`)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-[11px] font-medium text-amber-400 transition hover:bg-amber-500/20"
                          >
                            <Clock className="h-3 w-3" /> Mark Reserved
                          </button>
                        )}
                      </div>

                      <div className="mt-auto pt-5 flex items-center justify-between border-t border-white/5">
                        <button
                          onClick={() => openEditModal(car)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10 transition border border-white/10"
                        >
                          <Edit className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteCar(car.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-400 hover:bg-red-500/20 transition border border-red-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === "inquiries" ? (
          /* INQUIRIES TAB */
          <div className="mt-8 space-y-4">
            {inquiries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-surface/30 py-20 text-center">
                <p className="text-zinc-400">No customer inquiries yet.</p>
              </div>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="rounded-2xl border border-white/10 bg-surface p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-white text-base">{inq.name}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            inq.status === "unread"
                              ? "bg-accent/15 text-accent border border-accent/30"
                              : inq.status === "contacted"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : "bg-zinc-800 text-zinc-400"
                          }`}
                        >
                          {inq.status}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        Ref: <span className="text-white font-medium">{inq.car_title}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <select
                        value={inq.status}
                        onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value)}
                        aria-label={`Set status for inquiry from ${inq.name}`}
                        className="rounded-lg border border-white/10 bg-surface-2 px-3 py-1.5 text-xs text-white focus:border-accent focus:outline-none"
                      >
                        <option value="unread">Unread</option>
                        <option value="contacted">Contacted</option>
                        <option value="archived">Archived</option>
                      </select>
                      <span className="text-xs text-zinc-500">{formatDateTime(inq.created_at)}</span>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm text-zinc-300">
                    <div>
                      <span className="text-xs text-zinc-500 uppercase tracking-wider block">Email</span>
                      <a href={`mailto:${inq.email}`} className="text-accent hover:underline">{inq.email}</a>
                    </div>
                    <div>
                      <span className="text-xs text-zinc-500 uppercase tracking-wider block">Phone</span>
                      <a href={`tel:${inq.phone}`} className="text-accent hover:underline">{inq.phone}</a>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-surface-2 p-4 border border-white/5 text-sm text-zinc-300 leading-relaxed">
                    <span className="text-xs text-zinc-500 uppercase tracking-wider block mb-1">Message</span>
                    {inq.message}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          /* SETTINGS TAB (Phase 2.10: dealership settings) */
          <div className="mt-8 max-w-2xl">
            <div className="rounded-2xl border border-white/10 bg-surface p-6 sm:p-8">
              <h3 className="font-display text-lg font-bold text-white">Dealership Settings</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                {demoMode
                  ? "Demo mode — changes are kept in this browser (localStorage) only and are not saved to a database."
                  : "Showroom contact details, persisted to the dealer_settings table. The public site keeps using its own configured contact constants."}
              </p>

              {settingsError && (
                <div className="flex items-center gap-2 rounded-xl bg-red-500/10 p-3 text-xs text-red-400 border border-red-500/20">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{settingsError}</span>
                </div>
              )}

              <form onSubmit={handleSaveSettings} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="setting-dealership-name" className="block text-xs font-medium text-zinc-400">Dealership Name</label>
                    <input
                      id="setting-dealership-name"
                      type="text"
                      required
                      value={settings.dealership_name}
                      onChange={(e) => setSettings({ ...settings, dealership_name: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="setting-phone" className="block text-xs font-medium text-zinc-400">Phone</label>
                    <input
                      id="setting-phone"
                      type="text"
                      required
                      value={settings.phone}
                      onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="setting-whatsapp" className="block text-xs font-medium text-zinc-400">WhatsApp Number</label>
                    <input
                      id="setting-whatsapp"
                      type="text"
                      required
                      value={settings.whatsapp}
                      onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="setting-email" className="block text-xs font-medium text-zinc-400">Email</label>
                    <input
                      id="setting-email"
                      type="email"
                      required
                      value={settings.email}
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="setting-address" className="block text-xs font-medium text-zinc-400">Address</label>
                  <input
                    id="setting-address"
                    type="text"
                    required
                    value={settings.address}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="setting-hours" className="block text-xs font-medium text-zinc-400">Opening Hours</label>
                  <input
                    id="setting-hours"
                    type="text"
                    required
                    value={settings.hours}
                    onChange={(e) => setSettings({ ...settings, hours: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  {settingsSaved && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                      <CheckCircle className="h-3.5 w-3.5" /> Saved
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={settingsSaving}
                    className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_var(--accent-glow)] transition hover:brightness-110 disabled:opacity-50"
                  >
                    {settingsSaving ? "Saving..." : "Save Settings"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* ADD / EDIT CAR MODAL */}
      {showCarModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md overflow-y-auto"
          role="presentation"
          onClick={() => setShowCarModal(false)}
        >
          <div
            ref={carFormRef}
            onClick={(e) => e.stopPropagation()}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="car-modal-title"
            className="my-8 w-full max-w-2xl rounded-2xl border border-white/10 bg-surface p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h3 id="car-modal-title" className="font-display text-xl font-bold text-white">
                {editingCar ? "Edit Vehicle" : "Add New Vehicle"}
              </h3>
              <button
                onClick={() => setShowCarModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/5 hover:text-white"
                aria-label="Close dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCar} className="mt-6 space-y-5">
              {carError && (
                <div className="flex items-center gap-2 rounded-xl bg-red-500/10 p-3 text-xs text-red-400 border border-red-500/20">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{carError}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="car-title" className="block text-xs font-medium text-zinc-400">Title (e.g. 911 GT3 RS)</label>
                  <input
                    id="car-title"
                    type="text"
                    required
                    value={carForm.title}
                    onChange={(e) => setCarForm({ ...carForm, title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="car-make" className="block text-xs font-medium text-zinc-400">Make (e.g. Porsche)</label>
                  <input
                    id="car-make"
                    type="text"
                    required
                    value={carForm.make}
                    onChange={(e) => setCarForm({ ...carForm, make: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="car-model" className="block text-xs font-medium text-zinc-400">Model</label>
                  <input
                    id="car-model"
                    type="text"
                    required
                    value={carForm.model}
                    onChange={(e) => setCarForm({ ...carForm, model: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="car-year" className="block text-xs font-medium text-zinc-400">Year</label>
                  <input
                    id="car-year"
                    type="number"
                    required
                    value={carForm.year}
                    onChange={(e) => setCarForm({ ...carForm, year: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="car-price" className="block text-xs font-medium text-zinc-400">Price ($)</label>
                  <input
                    id="car-price"
                    type="number"
                    required
                    value={carForm.price}
                    onChange={(e) => setCarForm({ ...carForm, price: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label htmlFor="car-mileage" className="block text-xs font-medium text-zinc-400">Mileage (mi)</label>
                  <input
                    id="car-mileage"
                    type="number"
                    required
                    value={carForm.mileage}
                    onChange={(e) => setCarForm({ ...carForm, mileage: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="car-fuel" className="block text-xs font-medium text-zinc-400">Fuel</label>
                  <select
                    id="car-fuel"
                    value={carForm.fuel}
                    onChange={(e) => setCarForm({ ...carForm, fuel: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Electric">Electric</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="car-transmission" className="block text-xs font-medium text-zinc-400">Transmission</label>
                  <select
                    id="car-transmission"
                    value={carForm.transmission}
                    onChange={(e) => setCarForm({ ...carForm, transmission: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="car-status" className="block text-xs font-medium text-zinc-400">Status</label>
                  <select
                    id="car-status"
                    value={carForm.status}
                    onChange={(e) => setCarForm({ ...carForm, status: e.target.value as CarStatus })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  >
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                    <option value="sold">Sold</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="car-color" className="block text-xs font-medium text-zinc-400">Color</label>
                  <input
                    id="car-color"
                    type="text"
                    value={carForm.color}
                    onChange={(e) => setCarForm({ ...carForm, color: e.target.value })}
                    placeholder="Guards Red"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="car-vin" className="block text-xs font-medium text-zinc-400">VIN (Optional)</label>
                  <input
                    id="car-vin"
                    type="text"
                    value={carForm.vin}
                    onChange={(e) => setCarForm({ ...carForm, vin: e.target.value })}
                    placeholder="WP0ZZZ99ZTS..."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="car-features" className="block text-xs font-medium text-zinc-400">Features (comma separated)</label>
                <input
                  id="car-features"
                  type="text"
                  value={carForm.featuresText}
                  onChange={(e) => setCarForm({ ...carForm, featuresText: e.target.value })}
                  placeholder="Leather Seats, Sunroof, Ceramic Brakes"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="car-description" className="block text-xs font-medium text-zinc-400">Description</label>
                <textarea
                  id="car-description"
                  rows={3}
                  value={carForm.description}
                  onChange={(e) => setCarForm({ ...carForm, description: e.target.value })}
                  placeholder="Impeccable condition, full service history..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                />
              </div>

              {/* Featured toggle (Phase 2.7) */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-surface-2 px-4 py-3 transition hover:border-accent/40">
                <input
                  type="checkbox"
                  checked={carForm.featured}
                  onChange={(e) => setCarForm({ ...carForm, featured: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span className="text-sm font-medium text-zinc-300">
                  Feature this vehicle on the homepage
                </span>
                <Star className={`ml-auto h-4 w-4 ${carForm.featured ? "fill-accent text-accent" : "text-zinc-600"}`} />
              </label>

              {/* Image upload */}
              <div>
                <span className="block text-xs font-medium text-zinc-400 mb-2">Vehicle Images</span>
                {existingImages.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {existingImages.map((img, i) => (
                      <div key={i} className="relative h-16 w-24 rounded-lg overflow-hidden border border-white/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setExistingImages(existingImages.filter((_, idx) => idx !== i))}
                          aria-label={`Remove photo ${i + 1}`}
                          className="absolute top-1 right-1 rounded-full bg-black/70 p-1 text-white hover:bg-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-surface-2 p-6 text-sm text-zinc-400 hover:border-accent hover:text-white transition">
                  <Upload className="h-5 w-5" />
                  <span>Click to upload photos (PNG, JPG)</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files) {
                        setImageFiles(Array.from(e.target.files));
                      }
                    }}
                    className="hidden"
                  />
                </label>
                {imageFiles.length > 0 && (
                  <p className="mt-2 text-xs text-emerald-400">{imageFiles.length} new image(s) selected for upload</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowCarModal(false)}
                  className="rounded-xl px-5 py-2.5 text-sm font-medium text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCar}
                  className="rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_var(--accent-glow)] transition hover:brightness-110 disabled:opacity-50"
                >
                  {savingCar ? "Saving Vehicle..." : editingCar ? "Update Vehicle" : "Publish Vehicle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
