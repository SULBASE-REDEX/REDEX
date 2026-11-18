import { useMemo, useState, type FormEvent } from "react";
import { ChevronDown, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { useStorefront } from "@/lib/storefront";
import { whatsappContactMessage } from "@/lib/whatsapp-message";
import { cn } from "@/lib/utils";

type Country = { iso: string; name: string; dial: string };

const COUNTRIES: Country[] = [
  { iso: "EC", name: "Ecuador", dial: "593" },
  { iso: "AR", name: "Argentina", dial: "54" },
  { iso: "AU", name: "Australia", dial: "61" },
  { iso: "BE", name: "Bélgica", dial: "32" },
  { iso: "BO", name: "Bolivia", dial: "591" },
  { iso: "BR", name: "Brasil", dial: "55" },
  { iso: "CA", name: "Canadá", dial: "1" },
  { iso: "CL", name: "Chile", dial: "56" },
  { iso: "CN", name: "China", dial: "86" },
  { iso: "CO", name: "Colombia", dial: "57" },
  { iso: "CR", name: "Costa Rica", dial: "506" },
  { iso: "CU", name: "Cuba", dial: "53" },
  { iso: "DE", name: "Alemania", dial: "49" },
  { iso: "DO", name: "República Dominicana", dial: "1" },
  { iso: "ES", name: "España", dial: "34" },
  { iso: "FR", name: "Francia", dial: "33" },
  { iso: "GB", name: "Reino Unido", dial: "44" },
  { iso: "GT", name: "Guatemala", dial: "502" },
  { iso: "HN", name: "Honduras", dial: "504" },
  { iso: "IN", name: "India", dial: "91" },
  { iso: "IT", name: "Italia", dial: "39" },
  { iso: "JP", name: "Japón", dial: "81" },
  { iso: "KR", name: "Corea del Sur", dial: "82" },
  { iso: "MX", name: "México", dial: "52" },
  { iso: "NI", name: "Nicaragua", dial: "505" },
  { iso: "NL", name: "Países Bajos", dial: "31" },
  { iso: "NZ", name: "Nueva Zelanda", dial: "64" },
  { iso: "PA", name: "Panamá", dial: "507" },
  { iso: "PE", name: "Perú", dial: "51" },
  { iso: "PT", name: "Portugal", dial: "351" },
  { iso: "PY", name: "Paraguay", dial: "595" },
  { iso: "SV", name: "El Salvador", dial: "503" },
  { iso: "US", name: "Estados Unidos", dial: "1" },
  { iso: "UY", name: "Uruguay", dial: "598" },
  { iso: "VE", name: "Venezuela", dial: "58" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX = 80;
const EMAIL_MAX = 120;
const PHONE_MAX = 15;
const REQUIREMENT_MAX = 2000;

function flag(iso: string) {
  return iso
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
}

function sortedCountries() {
  const rest = COUNTRIES.filter((country) => country.iso !== "EC").sort((a, b) =>
    a.name.localeCompare(b.name, "es"),
  );
  return [COUNTRIES[0], ...rest];
}

const fieldClass =
  "h-12 rounded-full border-0 bg-white/25 px-5 text-white shadow-none placeholder:text-white/70 focus-visible:ring-white/60";

export function ContactForm() {
  const store = useStorefront();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState<Country>(COUNTRIES[0]);
  const [countryQuery, setCountryQuery] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [requirement, setRequirement] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const countries = useMemo(() => {
    const query = countryQuery.trim().toLowerCase().replace(/^\+/, "");
    const list = sortedCountries();
    if (!query) return list;
    return list.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.dial.includes(query) ||
        item.iso.toLowerCase().includes(query),
    );
  }, [countryQuery]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent("");
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const digits = phone.replace(/\D/g, "");
    const cleanRequirement = requirement.trim();

    if (cleanName.length < 3 || cleanName.length > NAME_MAX) {
      setError(cleanName.length > NAME_MAX ? "El nombre es demasiado largo." : "Escribe tu nombre.");
      return;
    }
    if (!EMAIL_RE.test(cleanEmail) || cleanEmail.length > EMAIL_MAX) {
      setError(cleanEmail.length > EMAIL_MAX ? "El correo es demasiado largo." : "Escribe un correo válido.");
      return;
    }
    if (digits.length < 6 || digits.length > PHONE_MAX) {
      setError("Escribe un teléfono válido.");
      return;
    }
    if (cleanRequirement.length < 8 || cleanRequirement.length > REQUIREMENT_MAX) {
      setError(
        cleanRequirement.length > REQUIREMENT_MAX
          ? "El requerimiento es demasiado largo."
          : "Cuéntanos tu requerimiento.",
      );
      return;
    }

    const message = whatsappContactMessage({
      name: cleanName,
      email: cleanEmail,
      phone: `+${country.dial} ${digits}`,
      requirement: cleanRequirement,
    });

    if (!store.whatsappHref) {
      if (store.email) {
        window.location.href = `mailto:${store.email}?subject=${encodeURIComponent("Contacto web REDEX")}&body=${encodeURIComponent(message)}`;
        setError("");
        setSent("Se abrió tu correo con el mensaje listo para enviar.");
        return;
      }
      setError("No hay un canal de contacto configurado.");
      return;
    }

    const popup = window.open("about:blank", "_blank");
    setSubmitting(true);
    try {
      const body = new FormData();
      body.set("name", cleanName);
      body.set("email", cleanEmail);
      body.set("dial", country.dial);
      body.set("phone", digits);
      body.set("requirement", cleanRequirement);
      const response = await fetch("/whatsapp", {
        method: "POST",
        body,
        headers: { accept: "application/json" },
      });
      const payload = (await response.json()) as { href?: string; error?: string };
      if (!response.ok || !payload.href) {
        popup?.close();
        setError(payload.error || "No se pudo abrir WhatsApp.");
        return;
      }
      if (popup) {
        popup.opener = null;
        popup.location.href = payload.href;
      } else {
        window.location.href = payload.href;
      }
      setError("");
      setSent("Se abrió WhatsApp con tu mensaje para que lo envíes.");
    } catch {
      popup?.close();
      setError("No se pudo abrir WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-12 space-y-7" noValidate>
      <div className="space-y-3">
        <Label htmlFor="contact-name" className="block text-center text-sm font-medium uppercase tracking-wide text-white">
          Nombre (*)
        </Label>
        <Input
          id="contact-name"
          name="name"
          autoComplete="name"
          value={name}
          maxLength={NAME_MAX}
          onChange={(event) => setName(event.target.value.slice(0, NAME_MAX))}
          className={fieldClass}
          required
        />
      </div>

      <div className="space-y-3">
        <Label htmlFor="contact-email" className="block text-center text-sm font-medium uppercase tracking-wide text-white">
          Email (*)
        </Label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          maxLength={EMAIL_MAX}
          onChange={(event) => setEmail(event.target.value.slice(0, EMAIL_MAX))}
          className={fieldClass}
          required
        />
      </div>

      <div className="space-y-3">
        <Label htmlFor="contact-phone" className="block text-center text-sm font-medium uppercase tracking-wide text-white">
          Teléfono (*)
        </Label>
        <div className="flex h-12 items-center rounded-full bg-white/25 px-4">
          <Popover open={countryOpen} onOpenChange={setCountryOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="inline-flex shrink-0 items-center gap-1.5 pr-2 text-sm text-white"
                aria-label="Código de país"
              >
                <span aria-hidden="true">{flag(country.iso)}</span>
                <ChevronDown className="h-4 w-4 text-white/80" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 p-0">
              <div className="flex items-center gap-2 border-b px-3">
                <Search className="h-4 w-4 text-neutral-400" />
                <input
                  value={countryQuery}
                  maxLength={40}
                  onChange={(event) => setCountryQuery(event.target.value.slice(0, 40))}
                  placeholder="Buscar país"
                  className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  aria-label="Buscar país"
                />
              </div>
              <ul className="max-h-64 overflow-y-auto py-1">
                {countries.length ? (
                  countries.map((item) => (
                    <li key={item.iso}>
                      <button
                        type="button"
                        className={cn(
                          "flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-neutral-100",
                          item.iso === country.iso && "bg-neutral-50 font-medium",
                        )}
                        onClick={() => {
                          setCountry(item);
                          setCountryQuery("");
                          setCountryOpen(false);
                        }}
                      >
                        <span aria-hidden="true">{flag(item.iso)}</span>
                        <span className="flex-1">{item.name}</span>
                        <span className="text-neutral-500">+{item.dial}</span>
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="px-3 py-4 text-sm text-neutral-500">Ningún país coincide.</li>
                )}
              </ul>
            </PopoverContent>
          </Popover>
          <Input
            id="contact-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="Número"
            value={phone}
            maxLength={PHONE_MAX}
            onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, PHONE_MAX))}
            className="h-12 flex-1 rounded-full border-0 bg-transparent px-2 text-white shadow-none placeholder:text-white/70 focus-visible:ring-0"
            required
          />
        </div>
      </div>

      <div className="space-y-3">
        <Label htmlFor="contact-requirement" className="block text-center text-sm font-medium uppercase tracking-wide text-white">
          Requerimiento (*)
        </Label>
        <Textarea
          id="contact-requirement"
          name="requirement"
          value={requirement}
          maxLength={REQUIREMENT_MAX}
          onChange={(event) => setRequirement(event.target.value.slice(0, REQUIREMENT_MAX))}
          className="min-h-36 rounded-md border-0 bg-white/25 text-white shadow-none placeholder:text-white/70 focus-visible:ring-white/60"
          required
        />
        <p className="text-right text-xs text-white/70">
          {requirement.length}/{REQUIREMENT_MAX}
        </p>
      </div>

      {error ? <p className="text-center text-sm text-white">{error}</p> : null}
      {sent ? <p className="text-center text-sm text-white">{sent}</p> : null}

      <div className="flex justify-center">
        <Button
          type="submit"
          disabled={submitting}
          className="h-11 rounded-full bg-white px-8 text-base text-[#193454] shadow-sm hover:bg-white/90"
        >
          Enviar
        </Button>
      </div>
    </form>
  );
}
