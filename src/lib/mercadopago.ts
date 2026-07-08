/**
 * MercadoPago client — mirrors V2's crear_preferencia.php (Checkout Pro one-time
 * payments) and ml_try.php (Preapproval/subscription confirmation webhook).
 *
 * Recurring "isSuscription" plans are NOT created here — those already carry a
 * pre-built MercadoPago subscription link in `plan.link` (created manually in the
 * MercadoPago dashboard), and the /planes page links to it directly.
 */

const ACCESS_TOKEN = process.env.MERCADOPAGO_ACCESS_TOKEN;
const CLIENT_ID = process.env.MERCADOPAGO_CLIENT_ID;
const CLIENT_SECRET = process.env.MERCADOPAGO_CLIENT_SECRET;

interface CreatePreferenceParams {
  planName: string;
  price: number;
  backUrls: { success: string; failure: string; pending: string };
}

export async function createPreference(params: CreatePreferenceParams): Promise<{ init_point: string }> {
  if (!ACCESS_TOKEN) throw new Error("MERCADOPAGO_ACCESS_TOKEN no está configurado");

  const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ACCESS_TOKEN}`,
    },
    body: JSON.stringify({
      items: [
        {
          title: params.planName,
          quantity: 1,
          unit_price: params.price,
          currency_id: "COP",
        },
      ],
      back_urls: params.backUrls,
      auto_return: "approved",
    }),
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => res.statusText);
    throw new Error(`Error al crear la preferencia de MercadoPago: ${errorText}`);
  }

  const data = await res.json();
  return { init_point: data.init_point };
}

let cachedToken: { access_token: string; expires_at: number } | null = null;

async function getOAuthAccessToken(): Promise<string> {
  if (!CLIENT_ID || !CLIENT_SECRET) throw new Error("Credenciales OAuth de MercadoPago no configuradas");

  if (cachedToken && Date.now() < cachedToken.expires_at) {
    return cachedToken.access_token;
  }

  const res = await fetch("https://api.mercadopago.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
    }),
  });

  const data = await res.json();
  if (!data.access_token) throw new Error("Error obteniendo el token de MercadoPago");

  cachedToken = { access_token: data.access_token, expires_at: Date.now() + (data.expires_in - 60) * 1000 };
  return cachedToken.access_token;
}

export interface MercadoPagoSubscription {
  id: string;
  status: string;
  auto_recurring?: { transaction_amount?: number };
}

export async function getSubscription(subscriptionId: string): Promise<MercadoPagoSubscription> {
  const token = await getOAuthAccessToken();

  const res = await fetch(`https://api.mercadopago.com/preapproval/${subscriptionId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => res.statusText);
    throw new Error(`Error al consultar la suscripción: ${errorText}`);
  }

  return res.json();
}
