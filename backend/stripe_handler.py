import os
import stripe


def _init_stripe():
    stripe.api_key = os.getenv("STRIPE_SECRET_KEY", "")


PRICE_MAP = {
    "essential": "price_essential",  # Replace with actual Stripe price IDs
    "premium": "price_premium",
}


async def create_checkout_session(email: str, tier: str) -> str | None:
    """Create a Stripe Checkout session and return the URL."""
    _init_stripe()

    price_id = PRICE_MAP.get(tier)
    if not price_id:
        return None

    try:
        session = stripe.checkout.Session.create(
            customer_email=email,
            payment_method_types=["card"],
            line_items=[{"price": price_id, "quantity": 1}],
            mode="subscription",
            success_url=os.getenv(
                "FRONTEND_URL", "http://localhost:3000"
            )
            + "/dashboard?session_id={CHECKOUT_SESSION_ID}",
            cancel_url=os.getenv("FRONTEND_URL", "http://localhost:3000")
            + "/pricing",
            metadata={"tier": tier},
        )
        return session.url
    except Exception as e:
        print(f"Stripe checkout error: {e}")
        return None


async def handle_webhook(payload: bytes, sig_header: str) -> dict | None:
    """Process Stripe webhook events."""
    _init_stripe()
    webhook_secret = os.getenv("STRIPE_WEBHOOK_SECRET", "")

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, webhook_secret)
    except (ValueError, stripe.error.SignatureVerificationError) as e:
        print(f"Webhook verification failed: {e}")
        return None

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        return {
            "email": session.get("customer_email"),
            "stripe_customer_id": session.get("customer"),
            "tier": session.get("metadata", {}).get("tier", "essential"),
            "status": "active",
        }
    elif event["type"] == "customer.subscription.deleted":
        subscription = event["data"]["object"]
        return {
            "stripe_customer_id": subscription.get("customer"),
            "status": "cancelled",
        }

    return None
