import { site } from "@/lib/site";

/**
 * JSON-LD structured data. Includes a software-application schema for the
 * app itself and a local-business-style schema for the maker/organisation.
 * Search engines read this verbatim — keep it accurate.
 */
export function LocalSchema() {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: site.name,
      description: site.description,
      url: site.url,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.9",
        ratingCount: site.reviews.length.toString(),
      },
      review: site.reviews.map((r) => ({
        "@type": "Review",
        reviewBody: r.body,
        author: { "@type": "Person", name: r.name },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: site.name,
      url: site.url,
      email: site.email,
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: site.email,
          availableLanguage: ["English"],
        },
      ],
    },
  ];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}