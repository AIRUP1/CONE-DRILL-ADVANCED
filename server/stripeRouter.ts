// ============================================================
// Stripe Payment Router
// Cone Drill Builder -- Checkout, Webhooks, Subscriptions
// 30-day free trial on all paid plans
// ============================================================

import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { subscriptions, paymentHistory, userSubscriptions, savedPaymentMethods } from "../drizzle/schema";
import { PLANS, getPlan, type PlanId } from "./stripeProducts";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2026-03-25.dahlia",
});

// -- DB helpers ----------------------------------------------

async function getOrCreateSubscription(userOpenId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");

  const existing = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userOpenId, userOpenId))
    .limit(1);

  if (existing.length > 0) return existing[0];

  await db.insert(subscriptions).values({
    userOpenId,
    plan: "free",
    status: "active",
    videoCredits: 3,
  });

  const created = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userOpenId, userOpenId))
    .limit(1);

  return created[0];
}

async function getOrCreateUserSubscription(userOpenId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");

  const existing = await db
    .select()
    .from(userSubscriptions)
    .where(eq(userSubscriptions.userOpenId, userOpenId))
    .limit(1);

  if (existing.length > 0) return existing[0];

  await db.insert(userSubscriptions).values({
    userOpenId,
    plan: "free",
    status: "trialing",
    hasUsedTrial: "no",
  });

  const created = await db
    .select()
    .from(userSubscriptions)
    .where(eq(userSubscriptions.userOpenId, userOpenId))
    .limit(1);

  return created[0];
}

async function updateSubscription(
  userOpenId: string,
  updates: Partial<typeof subscriptions.$inferInsert>
) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(subscriptions)
    .set(updates)
    .where(eq(subscriptions.userOpenId, userOpenId));
}

async function updateUserSubscription(
  userOpenId: string,
  updates: Partial<typeof userSubscriptions.$inferInsert>
) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(userSubscriptions)
    .set(updates)
    .where(eq(userSubscriptions.userOpenId, userOpenId));
}

async function logPayment(
  userOpenId: string,
  stripePaymentId: string,
  plan: string,
  amountCents: number,
  currency: string,
  status: "succeeded" | "failed" | "refunded"
) {
  const db = await getDb();
  if (!db) return;
  await db.insert(paymentHistory).values({
    userOpenId,
    stripePaymentId,
    plan,
    amountCents,
    currency,
    status,
  });
}

// -- tRPC Router ---------------------------------------------

export const stripeRouter = router({
  /** Get the current user's subscription status (legacy + new) */
  getSubscription: protectedProcedure.query(async ({ ctx }) => {
    const sub = await getOrCreateSubscription(ctx.user.openId);
    const userSub = await getOrCreateUserSubscription(ctx.user.openId);
    const plan = getPlan(sub.plan);
    const now = Date.now();
    const isTrialing = userSub.status === "trialing" && userSub.trialEndsAt != null && userSub.trialEndsAt > now;
    const trialDaysLeft = isTrialing && userSub.trialEndsAt
      ? Math.ceil((userSub.trialEndsAt - now) / (1000 * 60 * 60 * 24))
      : 0;
    return {
      ...sub,
      planConfig: plan,
      isTrialing,
      trialDaysLeft,
      trialEndsAt: userSub.trialEndsAt,
      hasUsedTrial: userSub.hasUsedTrial === "yes",
      currentPeriodEnd: userSub.currentPeriodEnd,
    };
  }),

  /** Get the user's payment history */
  getPaymentHistory: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(paymentHistory)
      .where(eq(paymentHistory.userOpenId, ctx.user.openId))
      .orderBy(paymentHistory.createdAt);
  }),

  /** Create a Stripe Checkout session for a subscription upgrade with 30-day free trial */
  createCheckoutSession: protectedProcedure
    .input(
      z.object({
        planId: z.enum(["pro", "elite"]),
        billing: z.enum(["monthly", "annual"]),
        origin: z.string().url(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const plan = PLANS[input.planId];
      const priceId =
        input.billing === "monthly"
          ? plan.stripePriceIdMonthly
          : plan.stripePriceIdAnnual;

      // Check if user has already used their trial
      const userSub = await getOrCreateUserSubscription(ctx.user.openId);
      const trialDays = userSub.hasUsedTrial === "no" ? plan.trialDays : 0;

      // If no Stripe price ID configured, create a price on the fly (test mode)
      let resolvedPriceId = priceId;
      if (!resolvedPriceId) {
        const amount =
          input.billing === "monthly" ? plan.priceMonthly : plan.priceAnnual;
        const stripePrice = await stripe.prices.create({
          unit_amount: amount,
          currency: "usd",
          recurring:
            input.billing === "monthly"
              ? { interval: "month" }
              : { interval: "year" },
          product_data: {
            name: `Cone Drill Builder — ${plan.name} (${input.billing})`,
          },
        });
        resolvedPriceId = stripePrice.id;
      }

      const sessionParams: Stripe.Checkout.SessionCreateParams = {
        mode: "subscription",
        payment_method_types: ["card"],
        line_items: [{ price: resolvedPriceId, quantity: 1 }],
        client_reference_id: ctx.user.id.toString(),
        customer_email: ctx.user.email ?? undefined,
        allow_promotion_codes: true,
        metadata: {
          user_id: ctx.user.id.toString(),
          user_open_id: ctx.user.openId,
          customer_email: ctx.user.email ?? "",
          customer_name: ctx.user.name ?? "",
          plan_id: input.planId,
          billing: input.billing,
        },
        success_url: `${input.origin}/simulator?payment=success&plan=${input.planId}`,
        cancel_url: `${input.origin}/pricing?payment=canceled`,
      };

      // Add 30-day trial if eligible
      if (trialDays > 0) {
        sessionParams.subscription_data = {
          trial_period_days: trialDays,
          trial_settings: {
            end_behavior: {
              missing_payment_method: "cancel",
            },
          },
          metadata: {
            user_open_id: ctx.user.openId,
            plan_id: input.planId,
          },
        };
        // Require payment method upfront even during trial
        sessionParams.payment_method_collection = "always";
      }

      const session = await stripe.checkout.sessions.create(sessionParams);
      return { checkoutUrl: session.url, trialDays };
    }),

  /** Cancel the user's active subscription */
  cancelSubscription: protectedProcedure.mutation(async ({ ctx }) => {
    const sub = await getOrCreateSubscription(ctx.user.openId);
    if (sub.stripeSubscriptionId) {
      await stripe.subscriptions.cancel(sub.stripeSubscriptionId);
    }
    await updateSubscription(ctx.user.openId, {
      plan: "free",
      status: "canceled",
      stripeSubscriptionId: null,
      videoCredits: 3,
    });
    await updateUserSubscription(ctx.user.openId, {
      plan: "free",
      status: "canceled",
      stripeSubscriptionId: null,
    });
    return { success: true };
  }),

  /** Get Stripe Customer Portal URL for self-service billing management */
  getBillingPortalUrl: protectedProcedure
    .input(z.object({ origin: z.string().url() }))
    .mutation(async ({ ctx, input }) => {
      const userSub = await getOrCreateUserSubscription(ctx.user.openId);
      if (!userSub.stripeCustomerId) {
        throw new Error("No Stripe customer found. Please subscribe first.");
      }
      const session = await stripe.billingPortal.sessions.create({
        customer: userSub.stripeCustomerId,
        return_url: `${input.origin}/subscription`,
      });
      return { portalUrl: session.url };
    }),

  /** Get all available plans for the pricing page */
  getPlans: publicProcedure.query(() => {
    return Object.values(PLANS);
  }),

  // ── Card on File ──────────────────────────────────────────────────────────────

  /**
   * Create a Stripe SetupIntent so the frontend can collect and save a card.
   * Also ensures a Stripe Customer exists for this user.
   */
  createSetupIntent: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    // Get or create Stripe Customer
    const userSub = await getOrCreateUserSubscription(ctx.user.openId);
    let customerId = userSub.stripeCustomerId;

    if (!customerId) {
      const customer = await stripe.customers.create({
        metadata: { userOpenId: ctx.user.openId },
        email: ctx.user.email ?? undefined,
        name: ctx.user.name ?? undefined,
      });
      customerId = customer.id;
      await updateUserSubscription(ctx.user.openId, { stripeCustomerId: customerId });
    }

    const setupIntent = await stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: ["card"],
      metadata: { userOpenId: ctx.user.openId },
    });

    return {
      clientSecret: setupIntent.client_secret!,
      customerId,
    };
  }),

  /** List all saved payment methods for the current user */
  listPaymentMethods: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const methods = await db
      .select()
      .from(savedPaymentMethods)
      .where(eq(savedPaymentMethods.userOpenId, ctx.user.openId))
      .orderBy(savedPaymentMethods.createdAt);

    return methods;
  }),

  /**
   * After the frontend confirms a SetupIntent, call this to save the
   * payment method metadata to the database.
   */
  savePaymentMethod: protectedProcedure
    .input(
      z.object({
        paymentMethodId: z.string().min(1),
        setAsDefault: z.boolean().default(true),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      // Retrieve full card details from Stripe
      const pm = await stripe.paymentMethods.retrieve(input.paymentMethodId);
      if (!pm.card) throw new Error("Not a card payment method");

      const userSub = await getOrCreateUserSubscription(ctx.user.openId);
      const customerId = userSub.stripeCustomerId;
      if (!customerId) throw new Error("No Stripe customer found");

      // Attach to customer if not already attached
      if (!pm.customer) {
        await stripe.paymentMethods.attach(input.paymentMethodId, { customer: customerId });
      }

      // If setting as default, clear existing defaults
      if (input.setAsDefault) {
        await db
          .update(savedPaymentMethods)
          .set({ isDefault: "no" })
          .where(eq(savedPaymentMethods.userOpenId, ctx.user.openId));

        // Also set as default on Stripe customer
        await stripe.customers.update(customerId, {
          invoice_settings: { default_payment_method: input.paymentMethodId },
        });
      }

      // Check if already saved (idempotent)
      const existing = await db
        .select()
        .from(savedPaymentMethods)
        .where(eq(savedPaymentMethods.stripePaymentMethodId, input.paymentMethodId))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(savedPaymentMethods).values({
          userOpenId: ctx.user.openId,
          stripeCustomerId: customerId,
          stripePaymentMethodId: input.paymentMethodId,
          brand: pm.card.brand,
          last4: pm.card.last4,
          expMonth: pm.card.exp_month,
          expYear: pm.card.exp_year,
          isDefault: input.setAsDefault ? "yes" : "no",
        });
      } else {
        await db
          .update(savedPaymentMethods)
          .set({ isDefault: input.setAsDefault ? "yes" : "no" })
          .where(eq(savedPaymentMethods.stripePaymentMethodId, input.paymentMethodId));
      }

      return { success: true };
    }),

  /** Set a saved card as the default payment method */
  setDefaultPaymentMethod: protectedProcedure
    .input(z.object({ paymentMethodId: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      // Verify ownership
      const owned = await db
        .select()
        .from(savedPaymentMethods)
        .where(eq(savedPaymentMethods.stripePaymentMethodId, input.paymentMethodId))
        .limit(1);

      if (owned.length === 0 || owned[0].userOpenId !== ctx.user.openId) {
        throw new Error("Payment method not found");
      }

      // Clear all defaults for this user
      await db
        .update(savedPaymentMethods)
        .set({ isDefault: "no" })
        .where(eq(savedPaymentMethods.userOpenId, ctx.user.openId));

      // Set new default
      await db
        .update(savedPaymentMethods)
        .set({ isDefault: "yes" })
        .where(eq(savedPaymentMethods.stripePaymentMethodId, input.paymentMethodId));

      // Update Stripe customer default
      await stripe.customers.update(owned[0].stripeCustomerId, {
        invoice_settings: { default_payment_method: input.paymentMethodId },
      });

      return { success: true };
    }),

  /** Remove a saved payment method */
  deletePaymentMethod: protectedProcedure
    .input(z.object({ paymentMethodId: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      // Verify ownership
      const owned = await db
        .select()
        .from(savedPaymentMethods)
        .where(eq(savedPaymentMethods.stripePaymentMethodId, input.paymentMethodId))
        .limit(1);

      if (owned.length === 0 || owned[0].userOpenId !== ctx.user.openId) {
        throw new Error("Payment method not found");
      }

      // Detach from Stripe
      try {
        await stripe.paymentMethods.detach(input.paymentMethodId);
      } catch (err) {
        console.warn("[Stripe] Could not detach payment method:", err);
      }

      // Remove from DB
      await db
        .delete(savedPaymentMethods)
        .where(eq(savedPaymentMethods.stripePaymentMethodId, input.paymentMethodId));

      return { success: true };
    }),

  /** Get the default saved payment method for the current user */
  getDefaultPaymentMethod: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return null;

    const methods = await db
      .select()
      .from(savedPaymentMethods)
      .where(eq(savedPaymentMethods.userOpenId, ctx.user.openId))
      .limit(10);

    return methods.find(m => m.isDefault === "yes") ?? methods[0] ?? null;
  }),
});

// -- Stripe Webhook Handler (raw Express route) ---------------

export async function handleStripeWebhook(
  req: import("express").Request,
  res: import("express").Response
) {
  const sig = req.headers["stripe-signature"] as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? "";

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[Stripe Webhook] Signature verification failed:", message);
    return res.status(400).send(`Webhook Error: ${message}`);
  }

  // Handle test events
  if (event.id.startsWith("evt_test_")) {
    console.log("[Stripe Webhook] Test event detected, returning verification response");
    return res.json({ verified: true });
  }

  console.log(`[Stripe Webhook] Event: ${event.type} | ${event.id}`);

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userOpenId = session.metadata?.user_open_id;
        const planId = (session.metadata?.plan_id ?? "free") as PlanId;
        const billing = (session.metadata?.billing ?? "monthly") as "monthly" | "annual";

        if (!userOpenId) break;

        const plan = getPlan(planId);
        const amount = billing === "monthly" ? plan.priceMonthly : plan.priceAnnual;

        // Determine if this is a trial
        const subId = session.subscription as string;
        let isTrialing = false;
        let trialEnd: number | null = null;
        let periodEnd: number | null = null;

        if (subId) {
          const stripeSub = await stripe.subscriptions.retrieve(subId);
          isTrialing = stripeSub.status === "trialing";
          trialEnd = stripeSub.trial_end ? stripeSub.trial_end * 1000 : null;
          periodEnd = (stripeSub as unknown as { current_period_end?: number }).current_period_end
            ? ((stripeSub as unknown as { current_period_end: number }).current_period_end * 1000)
            : null;
        }

        await updateSubscription(userOpenId, {
          plan: planId,
          status: isTrialing ? "trialing" : "active",
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: subId,
          stripePriceId: session.metadata?.price_id ?? null,
          videoCredits: plan.videoCredits,
          currentPeriodEnd: periodEnd,
        });

        await updateUserSubscription(userOpenId, {
          plan: planId,
          interval: billing,
          status: isTrialing ? "trialing" : "active",
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: subId,
          stripePriceId: session.metadata?.price_id ?? null,
          trialEndsAt: trialEnd,
          currentPeriodEnd: periodEnd,
          hasUsedTrial: "yes",
        });

        if (!isTrialing) {
          await logPayment(
            userOpenId,
            (session.payment_intent as string) ?? session.id,
            planId,
            amount,
            "usd",
            "succeeded"
          );
        }
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const db = await getDb();
        if (!db) break;

        const existing = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.stripeSubscriptionId, sub.id))
          .limit(1);

        const statusMap: Record<string, "active" | "canceled" | "past_due" | "trialing" | "incomplete"> = {
          active: "active",
          canceled: "canceled",
          past_due: "past_due",
          trialing: "trialing",
          incomplete: "incomplete",
        };

        const periodEnd = (sub as unknown as { current_period_end?: number }).current_period_end
          ? ((sub as unknown as { current_period_end: number }).current_period_end * 1000)
          : null;
        const trialEnd = sub.trial_end ? sub.trial_end * 1000 : null;

        if (existing.length > 0) {
          await updateSubscription(existing[0].userOpenId, {
            status: statusMap[sub.status] ?? "active",
            currentPeriodEnd: periodEnd,
          });
          await updateUserSubscription(existing[0].userOpenId, {
            status: statusMap[sub.status] ?? "active",
            currentPeriodEnd: periodEnd,
            trialEndsAt: trialEnd,
          });
        }
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const db = await getDb();
        if (!db) break;

        const existing = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.stripeSubscriptionId, sub.id))
          .limit(1);

        if (existing.length > 0) {
          await updateSubscription(existing[0].userOpenId, {
            plan: "free",
            status: "canceled",
            stripeSubscriptionId: null,
            videoCredits: 3,
          });
          await updateUserSubscription(existing[0].userOpenId, {
            plan: "free",
            status: "canceled",
            stripeSubscriptionId: null,
          });
        }
        break;
      }

      case "customer.subscription.trial_will_end": {
        // Fires 3 days before trial ends — log it
        const sub = event.data.object as Stripe.Subscription;
        console.log(`[Stripe Webhook] Trial ending soon for subscription: ${sub.id}`);
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const db = await getDb();
        if (!db) break;

        if (invoice.customer) {
          const existing = await db
            .select()
            .from(subscriptions)
            .where(eq(subscriptions.stripeCustomerId, invoice.customer as string))
            .limit(1);

          if (existing.length > 0) {
            await updateSubscription(existing[0].userOpenId, { status: "past_due" });
            await updateUserSubscription(existing[0].userOpenId, { status: "past_due" });
          }
        }
        break;
      }

      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        const db = await getDb();
        if (!db) break;

        if (invoice.customer) {
          const existing = await db
            .select()
            .from(subscriptions)
            .where(eq(subscriptions.stripeCustomerId, invoice.customer as string))
            .limit(1);

          if (existing.length > 0) {
            await updateSubscription(existing[0].userOpenId, { status: "active" });
            await updateUserSubscription(existing[0].userOpenId, { status: "active" });
            await logPayment(
              existing[0].userOpenId,
              (invoice as unknown as { payment_intent?: string }).payment_intent ?? invoice.id,
              existing[0].plan,
              invoice.amount_paid,
              invoice.currency,
              "succeeded"
            );
          }
        }
        break;
      }

      default:
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
    }
  } catch (err) {
    console.error("[Stripe Webhook] Handler error:", err);
    return res.status(500).json({ error: "Webhook handler failed" });
  }

  return res.json({ received: true });
}
