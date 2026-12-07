import { loadStripe, type Stripe } from "@stripe/stripe-js";

let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
    if (typeof window === "undefined") {
        return Promise.resolve(null);
    }

    const key = process.env.NEXT_PUBLIC_STRIPE_PUB_KEY;
    if (!key) {
        console.error("Missing NEXT_PUBLIC_STRIPE_PUB_KEY");
        return Promise.resolve(null);
    }

    if (!stripePromise) {
        stripePromise = loadStripe(key).catch((err) => {
            console.error("Failed to load Stripe.js:", err);
            stripePromise = null;
            return null;
        });
    }

    return stripePromise;
}
