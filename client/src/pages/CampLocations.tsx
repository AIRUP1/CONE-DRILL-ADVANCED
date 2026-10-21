/**
 * CampLocations — Live Camp & Mega Camp Directory
 *
 * Features:
 *  • Full-screen Google Maps with color-coded camp type markers
 *  • Sidebar with camp cards, search, and filters
 *  • Camp detail drawer with registration, directions, and contact info
 *  • "Post a Camp" form with Google Places address autocomplete
 *  • "My Camps" tab for organizers to manage their posted camps
 *  • "My Registrations" tab for athletes to track their camps
 *  • Featured camps banner at the top
 */

import { useState, useRef, useEffect, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MapView } from "@/components/Map";
import { toast } from "sonner";
import {
  MapPin, Search, Filter, Star, Users, Calendar, DollarSign,
  Phone, Mail, Globe, Navigation, Plus, Edit, Trash2,
  ChevronRight, X, Loader2, Trophy, Zap, Target, Dumbbell,
  Clock, CheckCircle, AlertCircle
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type CampType = "live_camp" | "mega_camp" | "combine" | "showcase" | "clinic" | "tryout" | "open_gym";
type SkillLevel = "all_levels" | "beginner" | "intermediate" | "advanced" | "elite";

const CAMP_TYPE_LABELS: Record<CampType, string> = {
  live_camp: "Live Camp",
  mega_camp: "Mega Camp",
  combine: "Combine",
  showcase: "Showcase",
  clinic: "Clinic",
  tryout: "Tryout",
  open_gym: "Open Gym",
};

const CAMP_TYPE_COLORS: Record<CampType, string> = {
  live_camp: "#22c55e",
  mega_camp: "#f59e0b",
  combine: "#3b82f6",
  showcase: "#8b5cf6",
  clinic: "#06b6d4",
  tryout: "#ef4444",
  open_gym: "#f97316",
};

const CAMP_TYPE_ICONS: Record<CampType, React.ReactNode> = {
  live_camp: <Zap className="w-3 h-3" />,
  mega_camp: <Trophy className="w-3 h-3" />,
  combine: <Target className="w-3 h-3" />,
  showcase: <Star className="w-3 h-3" />,
  clinic: <Dumbbell className="w-3 h-3" />,
  tryout: <Users className="w-3 h-3" />,
  open_gym: <MapPin className="w-3 h-3" />,
};

const SPORTS = ["Football", "Basketball", "Soccer", "Baseball", "Softball", "Track & Field", "Volleyball", "Lacrosse", "Wrestling", "Tennis", "Swimming", "Multi-Sport"];
const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];

// ─── Empty Form State ─────────────────────────────────────────────────────────
const emptyForm = {
  title: "",
  campType: "live_camp" as CampType,
  sport: "Football",
  description: "",
  address: "",
  city: "",
  state: "",
  zipCode: "",
  latitude: "",
  longitude: "",
  startDate: "",
  endDate: "",
  startTime: "",
  endTime: "",
  price: "",
  maxParticipants: "",
  ageGroup: "",
  skillLevel: "all_levels" as SkillLevel,
  amenities: "",
  websiteUrl: "",
  contactEmail: "",
  contactPhone: "",
  isPublic: "yes" as "yes" | "no",
};

// ─── Camp Card ────────────────────────────────────────────────────────────────
function CampCard({ camp, isSelected, onClick }: { camp: any; isSelected: boolean; onClick: () => void }) {
  const spotsLeft = camp.maxParticipants ? camp.maxParticipants - (camp.currentParticipants || 0) : null;
  const isFull = spotsLeft !== null && spotsLeft <= 0;

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-xl border p-4 transition-all hover:shadow-md ${
        isSelected ? "border-amber-500 bg-amber-500/5 shadow-md" : "border-border hover:border-amber-400/50"
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            {camp.isFeatured === "yes" && (
              <Badge className="bg-amber-500 text-black text-xs px-1.5 py-0">
                <Star className="w-2.5 h-2.5 mr-0.5" /> Featured
              </Badge>
            )}
            <Badge
              className="text-xs px-1.5 py-0 text-white"
              style={{ backgroundColor: CAMP_TYPE_COLORS[camp.campType as CampType] }}
            >
              {CAMP_TYPE_ICONS[camp.campType as CampType]}
              <span className="ml-1">{CAMP_TYPE_LABELS[camp.campType as CampType]}</span>
            </Badge>
          </div>
          <h3 className="font-semibold text-sm leading-tight line-clamp-2">{camp.title}</h3>
        </div>
        <div className="text-right shrink-0">
          <div className="text-sm font-bold text-amber-500">{camp.price || "Free"}</div>
        </div>
      </div>

      <div className="space-y-1 text-xs text-muted-foreground">
        {(camp.city || camp.state) && (
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3 shrink-0" />
            <span>{[camp.city, camp.state].filter(Boolean).join(", ")}</span>
          </div>
        )}
        {camp.startDate && (
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3 shrink-0" />
            <span>{camp.startDate}{camp.endDate && camp.endDate !== camp.startDate ? ` – ${camp.endDate}` : ""}</span>
          </div>
        )}
        {camp.sport && (
          <div className="flex items-center gap-1">
            <Target className="w-3 h-3 shrink-0" />
            <span>{camp.sport}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-1 text-xs">
          <Users className="w-3 h-3 text-muted-foreground" />
          <span className={isFull ? "text-red-500 font-medium" : "text-muted-foreground"}>
            {isFull ? "Full" : spotsLeft !== null ? `${spotsLeft} spots left` : `${camp.currentParticipants || 0} registered`}
          </span>
        </div>
        <Badge variant="outline" className="text-xs">
          {camp.skillLevel?.replace("_", " ") || "All Levels"}
        </Badge>
      </div>
    </div>
  );
}

// ─── Camp Detail Drawer ───────────────────────────────────────────────────────
function CampDetailDrawer({ camp, onClose, onRegister, onUnregister, myRegistrations }: {
  camp: any;
  onClose: () => void;
  onRegister: (campId: number) => void;
  onUnregister: (campId: number) => void;
  myRegistrations: any[];
}) {
  const { isAuthenticated } = useAuth();
  const myReg = myRegistrations.find(r => r.campId === camp.id && r.status !== "cancelled");
  const spotsLeft = camp.maxParticipants ? camp.maxParticipants - (camp.currentParticipants || 0) : null;
  const isFull = spotsLeft !== null && spotsLeft <= 0;

  const directionsUrl = camp.address
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${camp.address}, ${camp.city}, ${camp.state}`)}`
    : `https://www.google.com/maps/search/?api=1&query=${camp.latitude},${camp.longitude}`;

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-md bg-background border-l shadow-2xl z-50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b bg-card">
        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            {camp.isFeatured === "yes" && (
              <Badge className="bg-amber-500 text-black text-xs">
                <Star className="w-3 h-3 mr-1" /> Featured
              </Badge>
            )}
            <Badge
              className="text-xs text-white"
              style={{ backgroundColor: CAMP_TYPE_COLORS[camp.campType as CampType] }}
            >
              {CAMP_TYPE_LABELS[camp.campType as CampType]}
            </Badge>
          </div>
          <h2 className="font-bold text-lg leading-tight">{camp.title}</h2>
          <p className="text-sm text-muted-foreground">{camp.organizerName}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="shrink-0">
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Key Info Grid */}
        <div className="grid grid-cols-2 gap-3">
          {camp.startDate && (
            <div className="bg-muted/50 rounded-lg p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                <Calendar className="w-3 h-3" /> Date
              </div>
              <div className="text-sm font-medium">
                {camp.startDate}
                {camp.endDate && camp.endDate !== camp.startDate && <><br />{camp.endDate}</>}
              </div>
            </div>
          )}
          {camp.startTime && (
            <div className="bg-muted/50 rounded-lg p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                <Clock className="w-3 h-3" /> Time
              </div>
              <div className="text-sm font-medium">
                {camp.startTime}{camp.endTime ? ` – ${camp.endTime}` : ""}
              </div>
            </div>
          )}
          <div className="bg-muted/50 rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
              <DollarSign className="w-3 h-3" /> Price
            </div>
            <div className="text-sm font-bold text-amber-500">{camp.price || "Free"}</div>
          </div>
          <div className="bg-muted/50 rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
              <Users className="w-3 h-3" /> Spots
            </div>
            <div className={`text-sm font-medium ${isFull ? "text-red-500" : ""}`}>
              {isFull ? "Full" : spotsLeft !== null ? `${spotsLeft} left` : `${camp.currentParticipants || 0} registered`}
            </div>
          </div>
        </div>

        {/* Location */}
        {(camp.address || camp.city) && (
          <div>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-amber-500" /> Location
            </h4>
            <p className="text-sm text-muted-foreground">
              {[camp.address, camp.city, camp.state, camp.zipCode].filter(Boolean).join(", ")}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2 gap-1.5"
              onClick={() => window.open(directionsUrl, "_blank")}
            >
              <Navigation className="w-3 h-3" /> Get Directions
            </Button>
          </div>
        )}

        {/* Description */}
        {camp.description && (
          <div>
            <h4 className="text-sm font-semibold mb-2">About This Camp</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{camp.description}</p>
          </div>
        )}

        {/* Details */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          {camp.sport && (
            <div><span className="text-muted-foreground">Sport:</span> <span className="font-medium">{camp.sport}</span></div>
          )}
          {camp.ageGroup && (
            <div><span className="text-muted-foreground">Ages:</span> <span className="font-medium">{camp.ageGroup}</span></div>
          )}
          {camp.skillLevel && (
            <div><span className="text-muted-foreground">Level:</span> <span className="font-medium capitalize">{camp.skillLevel.replace("_", " ")}</span></div>
          )}
          {camp.maxParticipants && (
            <div><span className="text-muted-foreground">Max:</span> <span className="font-medium">{camp.maxParticipants} athletes</span></div>
          )}
        </div>

        {/* Amenities */}
        {camp.amenities && (
          <div>
            <h4 className="text-sm font-semibold mb-2">Amenities & Features</h4>
            <p className="text-sm text-muted-foreground">{camp.amenities}</p>
          </div>
        )}

        {/* Contact */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Contact</h4>
          {camp.contactEmail && (
            <a href={`mailto:${camp.contactEmail}`} className="flex items-center gap-2 text-sm text-amber-500 hover:underline">
              <Mail className="w-3.5 h-3.5" /> {camp.contactEmail}
            </a>
          )}
          {camp.contactPhone && (
            <a href={`tel:${camp.contactPhone}`} className="flex items-center gap-2 text-sm text-amber-500 hover:underline">
              <Phone className="w-3.5 h-3.5" /> {camp.contactPhone}
            </a>
          )}
          {camp.websiteUrl && (
            <a href={camp.websiteUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-amber-500 hover:underline">
              <Globe className="w-3.5 h-3.5" /> Visit Website
            </a>
          )}
        </div>
      </div>

      {/* Registration CTA */}
      <div className="p-4 border-t bg-card">
        {!isAuthenticated ? (
          <Button className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold" asChild>
            <a href={getLoginUrl("/camps")}>Sign In to Register</a>
          </Button>
        ) : myReg ? (
          <div className="space-y-2">
            <div className={`flex items-center gap-2 text-sm font-medium ${myReg.status === "confirmed" ? "text-green-500" : "text-amber-500"}`}>
              {myReg.status === "confirmed" ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {myReg.status === "confirmed" ? "You are registered!" : "You are on the waitlist"}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full border-red-500/50 text-red-500 hover:bg-red-500/10"
              onClick={() => onUnregister(camp.id)}
            >
              Cancel Registration
            </Button>
          </div>
        ) : (
          <Button
            className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold"
            disabled={isFull && camp.maxParticipants !== null}
            onClick={() => onRegister(camp.id)}
          >
            {isFull ? "Join Waitlist" : "Register Now"}
          </Button>
        )}
      </div>
    </div>
  );
}

// ─── Post Camp Form ───────────────────────────────────────────────────────────
function PostCampForm({ onSuccess, editCamp }: { onSuccess: () => void; editCamp?: any }) {
  const [form, setForm] = useState(editCamp ? {
    title: editCamp.title || "",
    campType: editCamp.campType || "live_camp",
    sport: editCamp.sport || "Football",
    description: editCamp.description || "",
    address: editCamp.address || "",
    city: editCamp.city || "",
    state: editCamp.state || "",
    zipCode: editCamp.zipCode || "",
    latitude: editCamp.latitude || "",
    longitude: editCamp.longitude || "",
    startDate: editCamp.startDate || "",
    endDate: editCamp.endDate || "",
    startTime: editCamp.startTime || "",
    endTime: editCamp.endTime || "",
    price: editCamp.price || "",
    maxParticipants: editCamp.maxParticipants?.toString() || "",
    ageGroup: editCamp.ageGroup || "",
    skillLevel: editCamp.skillLevel || "all_levels",
    amenities: editCamp.amenities || "",
    websiteUrl: editCamp.websiteUrl || "",
    contactEmail: editCamp.contactEmail || "",
    contactPhone: editCamp.contactPhone || "",
    isPublic: editCamp.isPublic || "yes",
  } : emptyForm);

  const utils = trpc.useUtils();
  const addressInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);

  const createCamp = trpc.camps.createCamp.useMutation({
    onSuccess: () => {
      toast.success("Camp posted! Your camp is now live on the map.");
      utils.camps.listCamps.invalidate();
      utils.camps.getMyCamps.invalidate();
      onSuccess();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateCamp = trpc.camps.updateCamp.useMutation({
    onSuccess: () => {
      toast.success("Camp updated!");
      utils.camps.listCamps.invalidate();
      utils.camps.getMyCamps.invalidate();
      onSuccess();
    },
    onError: (e) => toast.error(e.message),
  });

  // Wire up Google Places Autocomplete on address field
  const initAutocomplete = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
    if (!addressInputRef.current) return;
    const autocomplete = new google.maps.places.Autocomplete(addressInputRef.current, {
      types: ["address"],
      componentRestrictions: { country: "us" },
    });
    autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      if (!place.geometry?.location) return;
      const lat = place.geometry.location.lat().toString();
      const lng = place.geometry.location.lng().toString();
      let city = "", state = "", zip = "", addr = "";
      for (const comp of place.address_components || []) {
        if (comp.types.includes("street_number")) addr = comp.long_name + " ";
        if (comp.types.includes("route")) addr += comp.long_name;
        if (comp.types.includes("locality")) city = comp.long_name;
        if (comp.types.includes("administrative_area_level_1")) state = comp.short_name;
        if (comp.types.includes("postal_code")) zip = comp.long_name;
      }
      setForm(f => ({ ...f, address: addr.trim(), city, state, zipCode: zip, latitude: lat, longitude: lng }));
      map.setCenter({ lat: parseFloat(lat), lng: parseFloat(lng) });
      map.setZoom(14);
    });
  }, []);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      maxParticipants: form.maxParticipants ? parseInt(form.maxParticipants) : undefined,
      imageUrl: undefined,
    } as any;
    if (editCamp) {
      updateCamp.mutate({ id: editCamp.id, ...payload });
    } else {
      createCamp.mutate(payload);
    }
  };

  const isPending = createCamp.isPending || updateCamp.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Map for address preview */}
      <div className="rounded-xl overflow-hidden border h-48">
        <MapView
          initialCenter={{ lat: 39.5, lng: -98.35 }}
          initialZoom={4}
          onMapReady={initAutocomplete}
          className="h-48"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <Label>Camp Title *</Label>
          <Input value={form.title} onChange={e => set("title", e.target.value)} placeholder="e.g. Elite Speed & Agility Mega Camp" required />
        </div>

        <div>
          <Label>Camp Type *</Label>
          <Select value={form.campType} onValueChange={v => set("campType", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(CAMP_TYPE_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Sport *</Label>
          <Select value={form.sport} onValueChange={v => set("sport", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {SPORTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="col-span-2">
          <Label>Address (start typing for autocomplete)</Label>
          <Input ref={addressInputRef} value={form.address} onChange={e => set("address", e.target.value)} placeholder="123 Stadium Dr" />
        </div>

        <div>
          <Label>City</Label>
          <Input value={form.city} onChange={e => set("city", e.target.value)} placeholder="Dallas" />
        </div>

        <div>
          <Label>State</Label>
          <Select value={form.state} onValueChange={v => set("state", v)}>
            <SelectTrigger><SelectValue placeholder="State" /></SelectTrigger>
            <SelectContent>
              {US_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Start Date</Label>
          <Input type="date" value={form.startDate} onChange={e => set("startDate", e.target.value)} />
        </div>

        <div>
          <Label>End Date</Label>
          <Input type="date" value={form.endDate} onChange={e => set("endDate", e.target.value)} />
        </div>

        <div>
          <Label>Start Time</Label>
          <Input value={form.startTime} onChange={e => set("startTime", e.target.value)} placeholder="8:00 AM" />
        </div>

        <div>
          <Label>End Time</Label>
          <Input value={form.endTime} onChange={e => set("endTime", e.target.value)} placeholder="5:00 PM" />
        </div>

        <div>
          <Label>Price</Label>
          <Input value={form.price} onChange={e => set("price", e.target.value)} placeholder="$149 or Free" />
        </div>

        <div>
          <Label>Max Participants</Label>
          <Input type="number" value={form.maxParticipants} onChange={e => set("maxParticipants", e.target.value)} placeholder="100" min="1" />
        </div>

        <div>
          <Label>Age Group</Label>
          <Input value={form.ageGroup} onChange={e => set("ageGroup", e.target.value)} placeholder="14-22" />
        </div>

        <div>
          <Label>Skill Level</Label>
          <Select value={form.skillLevel} onValueChange={v => set("skillLevel", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all_levels">All Levels</SelectItem>
              <SelectItem value="beginner">Beginner</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="advanced">Advanced</SelectItem>
              <SelectItem value="elite">Elite</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="col-span-2">
          <Label>Description</Label>
          <Textarea value={form.description} onChange={e => set("description", e.target.value)} placeholder="Describe what athletes can expect..." rows={3} />
        </div>

        <div className="col-span-2">
          <Label>Amenities / Features</Label>
          <Input value={form.amenities} onChange={e => set("amenities", e.target.value)} placeholder="Film room, weight room, lunch included..." />
        </div>

        <div>
          <Label>Contact Email</Label>
          <Input type="email" value={form.contactEmail} onChange={e => set("contactEmail", e.target.value)} placeholder="coach@example.com" />
        </div>

        <div>
          <Label>Contact Phone</Label>
          <Input value={form.contactPhone} onChange={e => set("contactPhone", e.target.value)} placeholder="(555) 000-0000" />
        </div>

        <div className="col-span-2">
          <Label>Website URL</Label>
          <Input value={form.websiteUrl} onChange={e => set("websiteUrl", e.target.value)} placeholder="https://yourcamp.com" />
        </div>

        <div className="col-span-2">
          <Label>Visibility</Label>
          <Select value={form.isPublic} onValueChange={v => set("isPublic", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="yes">Public — visible to all athletes</SelectItem>
              <SelectItem value="no">Private — invite only</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button type="submit" disabled={isPending} className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold">
        {isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : editCamp ? "Update Camp" : "Post Camp"}
      </Button>
    </form>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function CampLocations() {
  const { isAuthenticated, user } = useAuth();
  const utils = trpc.useUtils();
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterSport, setFilterSport] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterState, setFilterState] = useState("all");
  const [filterLevel, setFilterLevel] = useState("all");
  const [selectedCamp, setSelectedCamp] = useState<any>(null);
  const [showPostForm, setShowPostForm] = useState(false);
  const [editCamp, setEditCamp] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("browse");

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const { data: campsData, isLoading } = trpc.camps.listCamps.useQuery({
    search: debouncedSearch || undefined,
    sport: filterSport !== "all" ? filterSport : undefined,
    campType: filterType !== "all" ? filterType as CampType : undefined,
    state: filterState !== "all" ? filterState : undefined,
    skillLevel: filterLevel !== "all" ? filterLevel as SkillLevel : undefined,
    status: "upcoming",
    limit: 50,
  });

  const { data: featuredCamps } = trpc.camps.getFeaturedCamps.useQuery();
  const { data: myRegistrations = [] } = trpc.camps.getMyRegistrations.useQuery(undefined, { enabled: isAuthenticated });
  const { data: myCamps = [] } = trpc.camps.getMyCamps.useQuery(undefined, { enabled: isAuthenticated });

  const registerMutation = trpc.camps.registerForCamp.useMutation({
    onSuccess: (data) => {
      if (data.status === "confirmed") {
        toast.success("Registered! You are confirmed for this camp.");
      } else {
        toast("Added to waitlist — you will be notified if a spot opens.");
      }
      utils.camps.getMyRegistrations.invalidate();
      utils.camps.listCamps.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const unregisterMutation = trpc.camps.unregisterFromCamp.useMutation({
    onSuccess: () => {
      toast.success("Registration cancelled");
      utils.camps.getMyRegistrations.invalidate();
      utils.camps.listCamps.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteCampMutation = trpc.camps.deleteCamp.useMutation({
    onSuccess: () => {
      toast.success("Camp deleted");
      utils.camps.getMyCamps.invalidate();
      utils.camps.listCamps.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  // Place markers on map when camps data changes
  const placeMarkers = useCallback((map: google.maps.Map) => {
    // Clear existing markers
    markersRef.current.forEach(m => m.map = null);
    markersRef.current = [];

    const campList = campsData?.camps || [];
    campList.forEach((camp) => {
      if (!camp.latitude || !camp.longitude) return;
      const lat = parseFloat(camp.latitude);
      const lng = parseFloat(camp.longitude);
      if (isNaN(lat) || isNaN(lng)) return;

      const color = CAMP_TYPE_COLORS[camp.campType as CampType] || "#f59e0b";
      const pin = document.createElement("div");
      pin.style.cssText = `
        width: 28px; height: 28px; border-radius: 50% 50% 50% 0;
        background: ${color}; border: 2px solid white;
        transform: rotate(-45deg); cursor: pointer;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      `;

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: { lat, lng },
        title: camp.title,
        content: pin,
      });

      marker.addListener("click", () => setSelectedCamp(camp));
      markersRef.current.push(marker);
    });
  }, [campsData]);

  const handleMapReady = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
    placeMarkers(map);
  }, [placeMarkers]);

  // Re-place markers when camps data changes
  useEffect(() => {
    if (mapRef.current) placeMarkers(mapRef.current);
  }, [campsData, placeMarkers]);

  // Pan to selected camp
  useEffect(() => {
    if (selectedCamp?.latitude && selectedCamp?.longitude && mapRef.current) {
      mapRef.current.panTo({
        lat: parseFloat(selectedCamp.latitude),
        lng: parseFloat(selectedCamp.longitude),
      });
      mapRef.current.setZoom(13);
    }
  }, [selectedCamp]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b bg-card px-4 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <MapPin className="w-6 h-6 text-amber-500" />
                Camp Locations
              </h1>
              <p className="text-sm text-muted-foreground">Find live camps, mega camps, combines, and showcases near you</p>
            </div>
            {isAuthenticated && (
              <Dialog open={showPostForm} onOpenChange={setShowPostForm}>
                <DialogTrigger asChild>
                  <Button className="bg-amber-500 hover:bg-amber-600 text-black font-bold gap-2">
                    <Plus className="w-4 h-4" /> Post a Camp
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Post a New Camp</DialogTitle>
                  </DialogHeader>
                  <PostCampForm onSuccess={() => setShowPostForm(false)} />
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* Featured Camps Banner */}
          {featuredCamps && featuredCamps.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {featuredCamps.map(camp => (
                <button
                  key={camp.id}
                  onClick={() => { setSelectedCamp(camp); setActiveTab("browse"); }}
                  className="shrink-0 flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-full px-3 py-1.5 text-xs font-medium hover:bg-amber-500/20 transition-colors"
                >
                  <Star className="w-3 h-3 text-amber-500" />
                  <span className="text-amber-500">{camp.title}</span>
                  <span className="text-muted-foreground">· {camp.city}, {camp.state}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto flex h-[calc(100vh-140px)]">
        {/* Sidebar */}
        <div className="w-96 shrink-0 border-r flex flex-col overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-full">
            <TabsList className="mx-3 mt-3 grid grid-cols-3">
              <TabsTrigger value="browse">Browse</TabsTrigger>
              <TabsTrigger value="my-registrations" disabled={!isAuthenticated}>My Camps</TabsTrigger>
              <TabsTrigger value="my-posted" disabled={!isAuthenticated}>Posted</TabsTrigger>
            </TabsList>

            {/* Browse Tab */}
            <TabsContent value="browse" className="flex-1 flex flex-col overflow-hidden mt-0 p-0">
              {/* Search & Filters */}
              <div className="p-3 border-b space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    className="pl-9"
                    placeholder="Search camps, cities, organizers..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="text-xs h-8">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {Object.entries(CAMP_TYPE_LABELS).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={filterSport} onValueChange={setFilterSport}>
                    <SelectTrigger className="text-xs h-8">
                      <SelectValue placeholder="Sport" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sports</SelectItem>
                      {SPORTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Select value={filterState} onValueChange={setFilterState}>
                    <SelectTrigger className="text-xs h-8">
                      <SelectValue placeholder="State" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All States</SelectItem>
                      {US_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Select value={filterLevel} onValueChange={setFilterLevel}>
                    <SelectTrigger className="text-xs h-8">
                      <SelectValue placeholder="Level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                      <SelectItem value="elite">Elite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Camp Cards List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
                  </div>
                ) : !campsData?.camps?.length ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <MapPin className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No camps found</p>
                    <p className="text-sm mt-1">Try adjusting your filters or be the first to post a camp!</p>
                  </div>
                ) : (
                  campsData.camps.map(camp => (
                    <CampCard
                      key={camp.id}
                      camp={camp}
                      isSelected={selectedCamp?.id === camp.id}
                      onClick={() => setSelectedCamp(camp)}
                    />
                  ))
                )}
              </div>
            </TabsContent>

            {/* My Registrations Tab */}
            <TabsContent value="my-registrations" className="flex-1 overflow-y-auto p-3 space-y-2 mt-0">
              {myRegistrations.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Calendar className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No registrations yet</p>
                  <p className="text-sm mt-1">Browse camps and register to see them here.</p>
                </div>
              ) : (
                myRegistrations.map((reg: any) => reg.camp && (
                  <div key={reg.id} className="rounded-xl border p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-sm">{reg.camp.title}</h4>
                        <p className="text-xs text-muted-foreground">{[reg.camp.city, reg.camp.state].filter(Boolean).join(", ")}</p>
                      </div>
                      <Badge className={reg.status === "confirmed" ? "bg-green-500/20 text-green-500 border-green-500/30" : "bg-amber-500/20 text-amber-500 border-amber-500/30"}>
                        {reg.status}
                      </Badge>
                    </div>
                    {reg.camp.startDate && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {reg.camp.startDate}
                      </p>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs h-7 w-full"
                      onClick={() => { setSelectedCamp(reg.camp); setActiveTab("browse"); }}
                    >
                      View Details <ChevronRight className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                ))
              )}
            </TabsContent>

            {/* My Posted Camps Tab */}
            <TabsContent value="my-posted" className="flex-1 overflow-y-auto p-3 space-y-2 mt-0">
              {myCamps.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Plus className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No camps posted yet</p>
                  <Button
                    size="sm"
                    className="mt-3 bg-amber-500 hover:bg-amber-600 text-black"
                    onClick={() => setShowPostForm(true)}
                  >
                    Post Your First Camp
                  </Button>
                </div>
              ) : (
                myCamps.map((camp: any) => (
                  <div key={camp.id} className="rounded-xl border p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <Badge
                          className="text-xs text-white mb-1"
                          style={{ backgroundColor: CAMP_TYPE_COLORS[camp.campType as CampType] }}
                        >
                          {CAMP_TYPE_LABELS[camp.campType as CampType]}
                        </Badge>
                        <h4 className="font-semibold text-sm leading-tight">{camp.title}</h4>
                        <p className="text-xs text-muted-foreground">{[camp.city, camp.state].filter(Boolean).join(", ")}</p>
                      </div>
                      <Badge variant="outline" className="text-xs shrink-0">{camp.status}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="w-3 h-3" />
                      <span>{camp.currentParticipants || 0}{camp.maxParticipants ? `/${camp.maxParticipants}` : ""} registered</span>
                    </div>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" className="flex-1 h-7 text-xs gap-1" onClick={() => setEditCamp(camp)}>
                            <Edit className="w-3 h-3" /> Edit
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader><DialogTitle>Edit Camp</DialogTitle></DialogHeader>
                          <PostCampForm editCamp={editCamp} onSuccess={() => setEditCamp(null)} />
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-red-500 hover:bg-red-500/10"
                        onClick={() => {
                          if (confirm("Delete this camp? This cannot be undone.")) {
                            deleteCampMutation.mutate({ id: camp.id });
                          }
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Map */}
        <div className="flex-1 relative">
          <MapView
            initialCenter={{ lat: 39.5, lng: -98.35 }}
            initialZoom={4}
            onMapReady={handleMapReady}
            className="w-full h-full"
          />

          {/* Legend */}
          <div className="absolute bottom-4 left-4 bg-background/95 backdrop-blur border rounded-xl p-3 shadow-lg">
            <p className="text-xs font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Camp Types</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {Object.entries(CAMP_TYPE_LABELS).map(([k, v]) => (
                <div key={k} className="flex items-center gap-1.5 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: CAMP_TYPE_COLORS[k as CampType] }} />
                  <span>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Camp count badge */}
          {campsData && (
            <div className="absolute top-4 right-4 bg-background/95 backdrop-blur border rounded-full px-3 py-1.5 shadow text-xs font-medium">
              {campsData.total} camp{campsData.total !== 1 ? "s" : ""} found
            </div>
          )}
        </div>
      </div>

      {/* Camp Detail Drawer */}
      {selectedCamp && (
        <>
          <div className="fixed inset-0 bg-black/20 z-40" onClick={() => setSelectedCamp(null)} />
          <CampDetailDrawer
            camp={selectedCamp}
            onClose={() => setSelectedCamp(null)}
            onRegister={(id) => registerMutation.mutate({ campId: id })}
            onUnregister={(id) => unregisterMutation.mutate({ campId: id })}
            myRegistrations={myRegistrations}
          />
        </>
      )}
    </div>
  );
}
