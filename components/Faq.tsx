import { JsonLd } from "./JsonLd";

/** Accessible <details> FAQ + FAQPage structured data. */
export function Faq({ items, schema = true }: { items: [string, string][]; schema?: boolean }) {
  if (!items?.length) return null;
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      <div className="nn-faq">
        {items.map(([q, a]) => (
          <details className="nn-faq__item" key={q}>
            <summary>{q}</summary>
            <div className="nn-faq__answer"><p>{a}</p></div>
          </details>
        ))}
      </div>
      {schema && <JsonLd data={ld} />}
    </>
  );
}
