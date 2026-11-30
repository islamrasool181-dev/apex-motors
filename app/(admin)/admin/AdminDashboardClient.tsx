"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Car, Inquiry, CarStatus } from "@/lib/types";
import { formatPrice, formatMileage, formatDateTime } from "@/lib/format";
import {
  Lock,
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
  ShieldCheck,
  Eye
} from "lucide-react";
import Link from "next/link";

export default function AdminDashboardClient() {
  const [session, setSession] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Dashboard Data
  const [cars, setCars] = useState<Car[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [activeTab, setActiveTab] = useState<"cars" | "inquiries">("cars");
  const [loadingData, setLoadingData] = useState(false);

  // Car Modal State
  const [showCarModal, setShowCarModal] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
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
    status: "available" as CarStatus,
  });
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [savingCar, setSavingCar] = useState(false);
  const [carError, setCarError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoadingAuth(false);
      if (session) fetchDashboardData();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchDashboardData();
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchDashboardData = async () => {
    setLoadingData(true);
    const [carsRes, inquiriesRes] = await Promise.all([
      supabase.from("cars").select("*").order("created_at", { ascending: false }),
      supabase.from("inquiries").select("*, cars(title)").order("created_at", { ascending: false }),
    ]);

    if (carsRes.data) setCars(carsRes.data);
    if (inquiriesRes.data) {
      const formattedInquiries = inquiriesRes.data.map((i: any) => ({
        ...i,
        car_title: i.cars?.title || "General Inquiry",
      }));
      setInquiries(formattedInquiries);
    }
    setLoadingData(false);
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

  const handleLogout = async () => {
    await supabase.auth.signOut();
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
    });
    setImageFiles([]);
    setExistingImages(car.images || []);
    setCarError(null);
    setShowCarModal(true);
  };

  // Save Car (Insert or Update)
  const handleSaveCar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCar(true);
    setCarError(null);

    try {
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

      const featuresArray = carForm.featuresText
        ? carForm.featuresText.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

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
      fetchDashboardData();
    } catch (err: any) {
      setCarError(err.message || "Failed to save car.");
    } finally {
      setSavingCar(false);
    }
  };

  const handleDeleteCar = async (id: string) => {
    if (!confirm("Are you sure you want to delete this vehicle?")) return;
    const { error } = await supabase.from("cars").delete().eq("id", id);
    if (error) {
      alert("Error deleting car: " + error.message);
    } else {
      fetchDashboardData();
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: string) => {
    await supabase.from("inquiries").update({ status }).eq("id", id);
    fetchDashboardData();
  };

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08080a]">
        <p className="text-sm text-zinc-500 animate-pulse">Loading dashboard...</p>
      </div>
    );
  }

  // LOGIN SCREEN
  if (!session) {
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
              <label className="block text-xs font-medium text-zinc-400">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@apexmotors.com"
                className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400">Password</label>
              <input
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

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <div className="flex gap-3">
            <button
              onClick={() => setActiveTab("cars")}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
                activeTab === "cars"
                  ? "bg-accent text-white shadow-[0_0_20px_var(--accent-glow)]"
                  : "bg-surface text-zinc-400 hover:text-white border border-white/5"
              }`}
            >
              Inventory ({cars.length})
            </button>
            <button
              onClick={() => setActiveTab("inquiries")}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
                activeTab === "inquiries"
                  ? "bg-accent text-white shadow-[0_0_20px_var(--accent-glow)]"
                  : "bg-surface text-zinc-400 hover:text-white border border-white/5"
              }`}
            >
              Customer Inquiries ({inquiries.filter((i) => i.status === "unread").length} unread)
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
                      <span
                        className={`absolute left-3 top-3 rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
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

                    <div className="p-5 flex-1 flex flex-col">
                      <div className="text-xs uppercase text-zinc-500 font-semibold">{car.make} · {car.year}</div>
                      <h3 className="font-display text-lg font-bold text-white mt-1">{car.model}</h3>
                      <p className="text-xl font-bold font-display text-white mt-2">{formatPrice(car.price)}</p>
                      <div className="text-xs text-zinc-400 mt-1">{formatMileage(car.mileage)} · {car.fuel}</div>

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
        ) : (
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
        )}
      </main>

      {/* ADD / EDIT CAR MODAL */}
      {showCarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-2xl border border-white/10 bg-surface p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h3 className="font-display text-xl font-bold text-white">
                {editingCar ? "Edit Vehicle" : "Add New Vehicle"}
              </h3>
              <button
                onClick={() => setShowCarModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/5 hover:text-white"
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
                  <label className="block text-xs font-medium text-zinc-400">Title (e.g. 911 GT3 RS)</label>
                  <input
                    type="text"
                    required
                    value={carForm.title}
                    onChange={(e) => setCarForm({ ...carForm, title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400">Make (e.g. Porsche)</label>
                  <input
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
                  <label className="block text-xs font-medium text-zinc-400">Model</label>
                  <input
                    type="text"
                    required
                    value={carForm.model}
                    onChange={(e) => setCarForm({ ...carForm, model: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400">Year</label>
                  <input
                    type="number"
                    required
                    value={carForm.year}
                    onChange={(e) => setCarForm({ ...carForm, year: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400">Price ($)</label>
                  <input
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
                  <label className="block text-xs font-medium text-zinc-400">Mileage (mi)</label>
                  <input
                    type="number"
                    required
                    value={carForm.mileage}
                    onChange={(e) => setCarForm({ ...carForm, mileage: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400">Fuel</label>
                  <select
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
                  <label className="block text-xs font-medium text-zinc-400">Transmission</label>
                  <select
                    value={carForm.transmission}
                    onChange={(e) => setCarForm({ ...carForm, transmission: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400">Status</label>
                  <select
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
                  <label className="block text-xs font-medium text-zinc-400">Color</label>
                  <input
                    type="text"
                    value={carForm.color}
                    onChange={(e) => setCarForm({ ...carForm, color: e.target.value })}
                    placeholder="Guards Red"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400">VIN (Optional)</label>
                  <input
                    type="text"
                    value={carForm.vin}
                    onChange={(e) => setCarForm({ ...carForm, vin: e.target.value })}
                    placeholder="WP0ZZZ99ZTS..."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400">Features (comma separated)</label>
                <input
                  type="text"
                  value={carForm.featuresText}
                  onChange={(e) => setCarForm({ ...carForm, featuresText: e.target.value })}
                  placeholder="Leather Seats, Sunroof, Ceramic Brakes"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400">Description</label>
                <textarea
                  rows={3}
                  value={carForm.description}
                  onChange={(e) => setCarForm({ ...carForm, description: e.target.value })}
                  placeholder="Impeccable condition, full service history..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-surface-2 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                />
              </div>

              {/* Image upload */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-2">Vehicle Images</label>
                {existingImages.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {existingImages.map((img, i) => (
                      <div key={i} className="relative h-16 w-24 rounded-lg overflow-hidden border border-white/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setExistingImages(existingImages.filter((_, idx) => idx !== i))}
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
