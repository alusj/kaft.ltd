import { useMemo, useState } from "react";
import { ArrowRight, BedDouble, Bath, Building2, ImageIcon, MapPin, Ruler, X } from "lucide-react";
import { SelectField, TextField } from "@/components/ui/Field";
import { listingTypeLabels, propertyTypeLabels } from "@/content/properties";
import { useProperties } from "@/services/content";
import type { Division, Property } from "@/types/content";
import { DivisionInquiry, Eyebrow, tint } from "../DivisionSections";

const toOptions = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

const interestOptions = [
  { value: "buy", label: "Buy a property" },
  { value: "rent", label: "Rent or lease" },
  { value: "land", label: "Acquire land" },
  { value: "list", label: "List my property" },
  { value: "management", label: "Property management" },
  { value: "consulting", label: "Real estate consulting" },
];

const listingToInterest: Record<Property["listingType"], string> = { sale: "buy", rent: "rent", lease: "rent", land: "land" };

export function RealEstateModule({ division }: { division: Division }) {
  const { items: properties } = useProperties();
  const [filters, setFilters] = useState({ listing: "", type: "", location: "" });
  const [selected, setSelected] = useState<Property | null>(null);
  const [interest, setInterest] = useState("");

  const visible = useMemo(() => {
    const q = filters.location.trim().toLowerCase();
    return properties.filter(
      (p) =>
        (!filters.listing || p.listingType === filters.listing) &&
        (!filters.type || p.propertyType === filters.type) &&
        (!q || p.location.toLowerCase().includes(q) || p.title.toLowerCase().includes(q)),
    );
  }, [filters, properties]);

  const onFilter = (name: string, value: string) => setFilters((f) => ({ ...f, [name]: value }));
  const filtersActive = Object.values(filters).some(Boolean);

  function goToInquiry(property: Property | null, nextInterest = "") {
    setSelected(property);
    setInterest(property ? listingToInterest[property.listingType] : nextInterest);
    window.setTimeout(() => {
      document.getElementById("property-inquiry")?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.querySelector<HTMLElement>('#property-inquiry [name="name"]')?.focus({ preventScroll: true });
    }, 0);
  }

  return (
    <>
      <section id="listings" className="scroll-mt-24 py-20 lg:py-28" aria-labelledby="listings-title">
        <div className="container-site">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end" data-reveal>
            <div className="lg:col-span-7">
              <Eyebrow accent={division.accent}>Property listings</Eyebrow>
              <h2 id="listings-title" className="mt-5 text-[1.9rem] font-semibold leading-[1.12] sm:text-[2.4rem]">
                Available properties
              </h2>
            </div>
            <p className="leading-relaxed lg:col-span-5">
              Homes, commercial space and land listed by KAFT Real Estate. Every listing is reviewed before it is published.
            </p>
          </div>

          <form
            role="search"
            aria-label="Filter properties"
            onSubmit={(e) => e.preventDefault()}
            className="mt-10 grid gap-4 rounded-[6px] border border-line bg-mist p-5 sm:grid-cols-3"
          >
            <SelectField label="Listing type" name="listing" placeholder="All listings" options={toOptions(listingTypeLabels)} value={filters.listing} onChange={onFilter} />
            <SelectField label="Property type" name="type" placeholder="All types" options={toOptions(propertyTypeLabels)} value={filters.type} onChange={onFilter} />
            <TextField label="Location" name="location" placeholder="Town, district or area" value={filters.location} onChange={onFilter} />
          </form>

          <div aria-live="polite">
            {visible.length > 0 ? (
              <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visible.map((p) => (
                  <li key={p.id}>
                    <PropertyCard property={p} accent={division.accent} onInquire={() => goToInquiry(p)} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-8 flex flex-col items-center rounded-[6px] border border-dashed border-ink/20 px-6 py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: tint(division.accent), color: division.accent }}>
                  <Building2 className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">
                  {properties.length === 0 ? "No properties are listed yet" : "No properties match these filters"}
                </h3>
                <p className="mt-2 max-w-md text-[0.95rem] leading-relaxed">
                  {properties.length === 0
                    ? "New listings will appear here as they become available. Tell us what you are looking for and we will contact you when a suitable property is listed."
                    : "Try a different listing type, property type or location."}
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  {filtersActive && properties.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setFilters({ listing: "", type: "", location: "" })}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-[4px] border border-line px-4 text-sm font-medium text-ink hover:border-ink/30"
                    >
                      <X className="h-4 w-4" aria-hidden="true" /> Clear filters
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => goToInquiry(null, "buy")}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-[4px] bg-navy-900 px-4 text-sm font-medium text-white hover:bg-navy-700"
                  >
                    Tell us what you need <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goToInquiry(null, "list")}
                    className="inline-flex h-10 items-center justify-center rounded-[4px] border border-line px-4 text-sm font-medium text-ink hover:border-ink/30"
                  >
                    List your property
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <DivisionInquiry
        division={division}
        id="property-inquiry"
        eyebrow="Property inquiry"
        title={selected ? "Inquire about this property" : "Find or list a property"}
        intro={
          selected
            ? `${selected.title}, ${selected.location}. Send your questions or request a viewing.`
            : "Looking to buy, rent or lease, or want KAFT to market or manage your property? Tell us the details."
        }
        aside={
          selected ? (
            <button type="button" onClick={() => setSelected(null)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:text-electric">
              <X className="h-4 w-4" aria-hidden="true" /> Clear selected property
            </button>
          ) : undefined
        }
        formKey={`${selected?.id ?? "none"}-${interest}`}
        form={{
          type: "property",
          context: selected ? { property_id: selected.id, property_title: selected.title } : undefined,
          extras: [
            { name: "interest", label: "I'm interested in", required: true, options: interestOptions },
            { name: "property_type", label: "Property type", options: toOptions(propertyTypeLabels) },
            { name: "preferred_location", label: "Preferred location", type: "text", placeholder: "Town, district or area" },
            { name: "budget", label: "Budget or price range", type: "text", placeholder: "Optional", hint: "Include the currency." },
          ],
          initialValues: {
            interest,
            property_type: selected?.propertyType ?? "",
            preferred_location: selected?.location ?? "",
            message: selected ? `I'm interested in "${selected.title}" (${selected.location}). Please send more details.` : "",
          },
          messageLabel: "Details",
          messagePlaceholder: "Size, number of rooms, timing, or anything else that matters to you.",
          submitLabel: "Send inquiry",
          whatsappIntro: "Hello KAFT Real Estate,",
        }}
      />
    </>
  );
}

function PropertyCard({ property: p, accent, onInquire }: { property: Property; accent: string; onInquire: () => void }) {
  const unavailable = p.status && p.status !== "available";
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[6px] border border-line bg-white transition-shadow hover:shadow-[0_24px_48px_-32px_rgb(7_26_43/0.4)]">
      <div className="relative aspect-[4/3] bg-mist">
        {p.images[0] ? (
          <img src={p.images[0]} alt={p.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted">
            <ImageIcon className="h-8 w-8 opacity-40" strokeWidth={1.25} aria-hidden="true" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-[3px] bg-white/95 px-2 py-1 text-[0.72rem] font-semibold" style={{ color: accent }}>
          {listingTypeLabels[p.listingType]}
        </span>
        {unavailable && (
          <span className="absolute right-3 top-3 rounded-[3px] bg-navy-900 px-2 py-1 text-[0.72rem] font-semibold capitalize text-white">
            {p.status!.replace("_", " ")}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow text-[0.62rem] text-muted">{propertyTypeLabels[p.propertyType]}</p>
        <h3 className="mt-2 text-[1.1rem] font-semibold leading-snug">{p.title}</h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-4 w-4" aria-hidden="true" /> {p.location}
        </p>
        {(p.bedrooms || p.bathrooms || p.size) && (
          <ul className="mt-4 flex flex-wrap gap-4 text-sm text-ink">
            {p.bedrooms ? <li className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-muted" aria-hidden="true" />{p.bedrooms} bed</li> : null}
            {p.bathrooms ? <li className="flex items-center gap-1.5"><Bath className="h-4 w-4 text-muted" aria-hidden="true" />{p.bathrooms} bath</li> : null}
            {p.size ? <li className="flex items-center gap-1.5"><Ruler className="h-4 w-4 text-muted" aria-hidden="true" />{p.size}</li> : null}
          </ul>
        )}
        <p className="mt-4 line-clamp-3 flex-1 text-[0.92rem] leading-relaxed">{p.description}</p>
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-5">
          <span className="font-display text-lg font-semibold text-ink">{p.price}</span>
          <button type="button" onClick={onInquire} disabled={unavailable} className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:text-electric disabled:text-muted">
            Inquire <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
