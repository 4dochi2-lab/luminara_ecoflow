import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Car, Leaf, Coins, Route, Zap, Award, Wind, Star, Moon, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const VEHICLE_SUGGESTIONS = [
  "Tesla Model 3", "Tesla Model Y", "Tesla Model S",
  "Hyundai Ioniq 5", "Hyundai Ioniq 6", "Hyundai Kona Electric",
  "BYD Seal", "BYD Atto 3", "BYD Han",
  "Toyota Prius", "Toyota RAV4 Hybrid",
  "Kia EV6", "Kia Niro EV",
  "BMW i4", "BMW iX", "Mercedes EQS",
  "Nissan Leaf", "Volkswagen ID.4",
];

function StatCard({ icon: Icon, label, value, color, tooltip }) {
  const [show, setShow] = useState(false);
  return (
    <div
      className="relative bg-card rounded-xl border border-border p-4 text-center cursor-default transition-shadow hover:shadow-md"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center mx-auto mb-2", color)}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-lg font-bold">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
      {show && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-50 bg-gray-800 text-white text-[11px] rounded-lg px-3 py-1.5 whitespace-nowrap shadow-lg">
          {tooltip}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800" />
        </div>
      )}
    </div>
  );
}

function Achievement({ icon: Icon, label, description, unlocked }) {
  return (
    <div className={cn("flex flex-col items-center gap-2 p-4 rounded-xl border text-center", unlocked ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-gray-50")}>
      <div className={cn("h-12 w-12 rounded-full flex items-center justify-center", unlocked ? "bg-emerald-500" : "bg-gray-200")}>
        <Icon className={cn("h-5 w-5", unlocked ? "text-white" : "text-gray-400")} />
      </div>
      <p className={cn("text-xs font-bold", unlocked ? "text-emerald-700" : "text-gray-400")}>{label}</p>
      <p className="text-[10px] text-gray-400 leading-snug">{description}</p>
      {!unlocked && <span className="text-[10px] text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">Locked</span>}
    </div>
  );
}

export default function Profile() {
  const [user, setUser] = useState(null);
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ vehicle_type: "electric", vehicle_model: "" });
  const [suggestions, setSuggestions] = useState([]);
  const suggestRef = useRef(null);

  useEffect(() => {
    async function load() {
      const me = await base44.auth.me();
      setUser(me);
      const drivers = await base44.entities.Driver.filter({ created_by: me.email });
      if (drivers.length > 0) {
        setDriver(drivers[0]);
        setForm({ vehicle_type: drivers[0].vehicle_type, vehicle_model: drivers[0].vehicle_model || "" });
      }
      setLoading(false);
    }
    load();
  }, []);

  const handleModelChange = (val) => {
    setForm(p => ({ ...p, vehicle_model: val }));
    if (val.length > 0) {
      setSuggestions(VEHICLE_SUGGESTIONS.filter(s => s.toLowerCase().includes(val.toLowerCase())));
    } else {
      setSuggestions([]);
    }
  };

  async function handleSave() {
    setSaving(true);
    if (driver) {
      await base44.entities.Driver.update(driver.id, form);
      setDriver({ ...driver, ...form });
    } else {
      const newDriver = await base44.entities.Driver.create({ full_name: user.full_name || user.email, ...form });
      setDriver(newDriver);
    }
    toast.success("Profile updated");
    setSaving(false);
    setSuggestions([]);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-emerald-300 border-t-emerald-600 rounded-full animate-spin" />
      </div>
    );
  }

  const co2Saved = driver?.total_co2_saved_kg || 0;
  const evSwitches = driver?.electric_mode_switches || 0;

  const stats = [
    { icon: Coins, label: "Token Balance", value: driver?.token_balance || 0, color: "bg-yellow-400/10 text-yellow-500", tooltip: "Eco-Tokens earned from green routes & EV switches" },
    { icon: Leaf, label: "CO₂ Saved", value: `${co2Saved} kg`, color: "bg-green-500/10 text-green-500", tooltip: "Total carbon dioxide avoided by your eco-driving" },
    { icon: Route, label: "Green Routes", value: driver?.green_routes_taken || 0, color: "bg-teal-500/10 text-teal-500", tooltip: "Number of AI-optimized eco-friendly routes taken" },
    { icon: Zap, label: "EV Switches", value: evSwitches, color: "bg-blue-500/10 text-blue-500", tooltip: "Times you switched to Electric Mode in a Red Zone" },
  ];

  const achievements = [
    { icon: Wind, label: "Zero Emission Hero", description: "Save 10 kg CO₂ total", unlocked: co2Saved >= 10 },
    { icon: Moon, label: "Night Owl", description: "Use Green Routes after 10 PM", unlocked: false },
    { icon: Shield, label: "City Savior", description: "Make 10 EV mode switches", unlocked: evSwitches >= 10 },
  ];

  return (
    <div className="p-4 lg:p-8 max-w-[800px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Driver Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">Your eco-driving stats & settings</p>
      </div>

      {/* Profile Header */}
      <div className="bg-card rounded-2xl border border-border p-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-xl font-bold">
            {(user?.full_name || user?.email || "U")[0].toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold">{user?.full_name || "Driver"}</h2>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 border border-gray-200 flex items-center gap-1">
                <Star className="h-3 w-3 text-gray-400" /> Silver Eco-Driver
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <Award className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-xs font-medium text-emerald-600">Eco Score: {driver?.eco_score || 50}/100</span>
            </div>
          </div>
        </div>
        <div className="mt-5">
          <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
              style={{ width: `${driver?.eco_score || 50}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* Vehicle Settings */}
      <div className="bg-card rounded-2xl border border-border p-5">
        <h2 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <Car className="h-4 w-4" /> Vehicle Settings
        </h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium mb-1 block">Vehicle Type</label>
            <Select value={form.vehicle_type} onValueChange={v => setForm(p => ({ ...p, vehicle_type: v }))}>
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="electric">Electric Vehicle (EV)</SelectItem>
                <SelectItem value="hybrid">Hybrid Vehicle</SelectItem>
                <SelectItem value="gasoline">Gasoline Vehicle</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="relative" ref={suggestRef}>
            <label className="text-xs font-medium mb-1 block">Vehicle Model</label>
            <Input
              placeholder="e.g. Tesla Model 3, Hyundai Ioniq"
              value={form.vehicle_model}
              onChange={e => handleModelChange(e.target.value)}
              className="rounded-xl"
              autoComplete="off"
            />
            {suggestions.length > 0 && (
              <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                {suggestions.slice(0, 6).map(s => (
                  <button
                    key={s}
                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                    onMouseDown={() => { setForm(p => ({ ...p, vehicle_model: s })); setSuggestions([]); }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-card rounded-2xl border border-border p-5">
        <h2 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <Award className="h-4 w-4 text-emerald-500" /> My Achievements
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {achievements.map(a => <Achievement key={a.label} {...a} />)}
        </div>
      </div>
    </div>
  );
}