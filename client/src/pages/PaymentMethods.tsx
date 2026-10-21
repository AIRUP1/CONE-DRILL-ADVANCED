/**
 * PaymentMethods.tsx
 * Card on File — save, manage, and set default payment methods via Stripe SetupIntents.
 * Design: dark tactical dashboard matching the app's existing style.
 */

import { useState, useCallback } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CreditCard, Star, Trash2, Plus, Loader2, ShieldCheck,
  CheckCircle2, AlertCircle, Lock, ArrowLeft
} from "lucide-react";
import { Link } from "wouter";

// ─── Stripe publishable key ───────────────────────────────────────────────────
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ?? "");

// ─── Card brand icons (text-based) ───────────────────────────────────────────
const BRAND_COLORS: Record<string, string> = {
  visa: "#1A1F71",
  mastercard: "#EB001B",
  amex: "#007BC1",
  discover: "#FF6600",
  diners: "#004B87",
  jcb: "#003087",
  unionpay: "#C0392B",
  unknown: "#6B7280",
};

const BRAND_LABELS: Record<string, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
  discover: "Discover",
  diners: "Diners",
  jcb: "JCB",
  unionpay: "UnionPay",
  unknown: "Card",
};

// ─── Stripe CardElement styles ────────────────────────────────────────────────
const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      color: "#F9FAFB",
      fontFamily: "'Inter', sans-serif",
      fontSize: "16px",
      fontSmoothing: "antialiased",
      "::placeholder": { color: "#6B7280" },
      iconColor: "#9CA3AF",
    },
    invalid: {
      color: "#EF4444",
      iconColor: "#EF4444",
    },
  },
};

// ─── Add Card Form (inner component, must be inside <Elements>) ───────────────
function AddCardForm({ onSuccess }: { onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [saving, setSaving] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);

  const createSetupIntent = trpc.stripe.createSetupIntent.useMutation();
  const savePaymentMethod = trpc.stripe.savePaymentMethod.useMutation();

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) return;

    setSaving(true);
    setCardError(null);

    try {
      // Step 1: Create SetupIntent on server
      const { clientSecret } = await createSetupIntent.mutateAsync();

      // Step 2: Confirm the card setup with Stripe
      const { setupIntent, error } = await stripe.confirmCardSetup(clientSecret, {
        payment_method: { card: cardElement },
      });

      if (error) {
        setCardError(error.message ?? "Card setup failed");
        setSaving(false);
        return;
      }

      if (!setupIntent?.payment_method) {
        setCardError("Setup completed but no payment method returned");
        setSaving(false);
        return;
      }

      // Step 3: Save to our database
      await savePaymentMethod.mutateAsync({
        paymentMethodId: setupIntent.payment_method as string,
        setAsDefault: true,
      });

      toast.success("Card saved successfully!");
      cardElement.clear();
      onSuccess();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save card";
      setCardError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }, [stripe, elements, createSetupIntent, savePaymentMethod, onSuccess]);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Card input */}
      <div className="bg-[#0F1318] border border-white/10 rounded-xl p-4">
        <CardElement options={CARD_ELEMENT_OPTIONS} />
      </div>

      {cardError && (
        <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {cardError}
        </div>
      )}

      {/* Security note */}
      <div className="flex items-center gap-2 text-white/40 text-xs">
        <Lock className="w-3 h-3" />
        Your card details are encrypted and securely stored by Stripe. We never see your full card number.
      </div>

      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={!stripe || saving}
          className="bg-[#AAFF00] text-black font-semibold hover:bg-[#AAFF00]/90 flex-1"
        >
          {saving ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving Card…</>
          ) : (
            <><Plus className="w-4 h-4 mr-2" /> Save Card</>
          )}
        </Button>
      </div>
    </form>
  );
}

// ─── Saved Card Row ───────────────────────────────────────────────────────────
interface SavedCard {
  id: number;
  stripePaymentMethodId: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault: "yes" | "no";
}

function SavedCardRow({
  card,
  onSetDefault,
  onDelete,
  settingDefault,
  deleting,
}: {
  card: SavedCard;
  onSetDefault: (pmId: string) => void;
  onDelete: (pmId: string) => void;
  settingDefault: string | null;
  deleting: string | null;
}) {
  const brandColor = BRAND_COLORS[card.brand] ?? BRAND_COLORS.unknown;
  const brandLabel = BRAND_LABELS[card.brand] ?? "Card";
  const expStr = `${String(card.expMonth).padStart(2, "0")}/${String(card.expYear).slice(-2)}`;
  const isDefault = card.isDefault === "yes";

  return (
    <div className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
      isDefault
        ? "bg-[#AAFF00]/5 border-[#AAFF00]/30"
        : "bg-[#0F1318] border-white/8 hover:border-white/15"
    }`}>
      {/* Brand badge */}
      <div
        className="w-12 h-8 rounded-md flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
        style={{ backgroundColor: brandColor }}
      >
        {brandLabel.slice(0, 4).toUpperCase()}
      </div>

      {/* Card info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-white font-medium text-sm">
            {brandLabel} •••• {card.last4}
          </span>
          {isDefault && (
            <Badge className="bg-[#AAFF00]/20 text-[#AAFF00] border-[#AAFF00]/30 text-xs px-1.5 py-0">
              Default
            </Badge>
          )}
        </div>
        <p className="text-white/40 text-xs mt-0.5">Expires {expStr}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {!isDefault && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSetDefault(card.stripePaymentMethodId)}
            disabled={settingDefault === card.stripePaymentMethodId}
            className="text-xs border-white/15 text-white/60 hover:text-[#AAFF00] hover:border-[#AAFF00]/40 bg-transparent"
          >
            {settingDefault === card.stripePaymentMethodId ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <><Star className="w-3 h-3 mr-1" /> Set Default</>
            )}
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(card.stripePaymentMethodId)}
          disabled={deleting === card.stripePaymentMethodId}
          className="text-white/30 hover:text-red-400 hover:bg-red-500/10 px-2"
        >
          {deleting === card.stripePaymentMethodId ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Trash2 className="w-3 h-3" />
          )}
        </Button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
function PaymentMethodsContent() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const [settingDefault, setSettingDefault] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const utils = trpc.useUtils();
  const { data: cards = [], isLoading } = trpc.stripe.listPaymentMethods.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const setDefaultMutation = trpc.stripe.setDefaultPaymentMethod.useMutation({
    onSuccess: () => {
      utils.stripe.listPaymentMethods.invalidate();
      toast.success("Default payment method updated");
      setSettingDefault(null);
    },
    onError: (err) => {
      toast.error(err.message);
      setSettingDefault(null);
    },
  });

  const deleteMutation = trpc.stripe.deletePaymentMethod.useMutation({
    onSuccess: () => {
      utils.stripe.listPaymentMethods.invalidate();
      toast.success("Card removed");
      setDeleting(null);
      setConfirmDelete(null);
    },
    onError: (err) => {
      toast.error(err.message);
      setDeleting(null);
    },
  });

  const handleSetDefault = useCallback((pmId: string) => {
    setSettingDefault(pmId);
    setDefaultMutation.mutate({ paymentMethodId: pmId });
  }, [setDefaultMutation]);

  const handleDeleteRequest = useCallback((pmId: string) => {
    setConfirmDelete(pmId);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (!confirmDelete) return;
    setDeleting(confirmDelete);
    deleteMutation.mutate({ paymentMethodId: confirmDelete });
  }, [confirmDelete, deleteMutation]);

  const handleAddSuccess = useCallback(() => {
    setShowAddForm(false);
    utils.stripe.listPaymentMethods.invalidate();
  }, [utils]);

  // ── Auth guard ──────────────────────────────────────────────
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#080B0F] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#AAFF00] animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#080B0F] flex items-center justify-center">
        <div className="text-center space-y-4">
          <CreditCard className="w-16 h-16 text-white/20 mx-auto" />
          <h2 className="text-white text-xl font-semibold">Sign in to manage payment methods</h2>
          <a
            href={getLoginUrl("/payment-methods")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#AAFF00] text-black font-semibold hover:bg-[#AAFF00]/90 transition-colors"
          >
            Sign In to Continue
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080B0F] text-white">
      {/* Header */}
      <div className="border-b border-white/8 bg-[#0A0D12]">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/subscription">
            <button className="text-white/40 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#AAFF00]/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-[#AAFF00]" />
            </div>
            <div>
              <h1 className="text-white font-semibold text-lg leading-tight">Payment Methods</h1>
              <p className="text-white/40 text-xs">Manage your saved cards</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">

        {/* Security badge */}
        <div className="flex items-center gap-3 bg-[#AAFF00]/5 border border-[#AAFF00]/15 rounded-xl px-4 py-3">
          <ShieldCheck className="w-5 h-5 text-[#AAFF00] flex-shrink-0" />
          <p className="text-white/60 text-sm">
            Cards are securely stored by <span className="text-white font-medium">Stripe</span>. Your full card number is never stored on our servers.
          </p>
        </div>

        {/* Saved cards list */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-white/80 text-sm font-semibold uppercase tracking-wider">
              Saved Cards
            </h2>
            {cards.length > 0 && (
              <span className="text-white/30 text-xs">{cards.length} card{cards.length !== 1 ? "s" : ""}</span>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : cards.length === 0 ? (
            <div className="bg-[#0F1318] border border-white/8 rounded-xl p-8 text-center">
              <CreditCard className="w-10 h-10 text-white/15 mx-auto mb-3" />
              <p className="text-white/40 text-sm">No saved cards yet</p>
              <p className="text-white/25 text-xs mt-1">Add a card below to enable one-click checkout</p>
            </div>
          ) : (
            <div className="space-y-3">
              {(cards as SavedCard[]).map(card => (
                <SavedCardRow
                  key={card.id}
                  card={card}
                  onSetDefault={handleSetDefault}
                  onDelete={handleDeleteRequest}
                  settingDefault={settingDefault}
                  deleting={deleting}
                />
              ))}
            </div>
          )}
        </div>

        {/* Add card section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-white/80 text-sm font-semibold uppercase tracking-wider">
              Add New Card
            </h2>
          </div>

          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full flex items-center justify-center gap-3 p-4 rounded-xl border border-dashed border-white/15 text-white/40 hover:text-white/70 hover:border-white/30 transition-all group"
            >
              <Plus className="w-5 h-5 group-hover:text-[#AAFF00] transition-colors" />
              <span className="text-sm">Add a new card</span>
            </button>
          ) : (
            <div className="bg-[#0A0D12] border border-white/10 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-medium text-sm">Enter Card Details</h3>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="text-white/30 hover:text-white/60 transition-colors text-xs"
                >
                  Cancel
                </button>
              </div>
              <AddCardForm onSuccess={handleAddSuccess} />
            </div>
          )}
        </div>

        {/* Benefits */}
        <div className="bg-[#0A0D12] border border-white/8 rounded-xl p-5">
          <h3 className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-3">
            Why save a card?
          </h3>
          <div className="space-y-2">
            {[
              "One-click subscription upgrades — no re-entering card details",
              "Faster checkout in the Shoe Store",
              "Automatic subscription renewals without interruption",
              "Securely managed by Stripe — PCI DSS compliant",
            ].map((benefit, i) => (
              <div key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#AAFF00]/60 flex-shrink-0 mt-0.5" />
                <span className="text-white/50 text-xs">{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Link to subscription */}
        <div className="text-center">
          <Link href="/subscription">
            <span className="text-white/30 text-xs hover:text-white/60 transition-colors cursor-pointer">
              ← Back to Subscription Management
            </span>
          </Link>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0F1318] border border-white/10 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Remove Card</h3>
                <p className="text-white/40 text-sm">This action cannot be undone</p>
              </div>
            </div>
            <p className="text-white/60 text-sm">
              Are you sure you want to remove this card? Any active subscriptions using this card may be affected.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 border-white/15 text-white/60 bg-transparent hover:bg-white/5"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-500 text-white"
                onClick={handleDeleteConfirm}
                disabled={!!deleting}
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Remove Card"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Wrapped with Stripe Elements provider ────────────────────────────────────
export default function PaymentMethods() {
  return (
    <Elements stripe={stripePromise}>
      <PaymentMethodsContent />
    </Elements>
  );
}
