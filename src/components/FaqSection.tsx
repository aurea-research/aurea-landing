import type { FaqItem } from "@/lib/content";
import { StarIcon } from "./StarIcon";

interface FaqSectionProps {
  signA: string;
  signB: string;
  faqItems: FaqItem[];
}

export function FaqSection({ signA, signB, faqItems }: FaqSectionProps) {
  const faqSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  });

  return (
    <>
      <div className="sign" aria-hidden="true">
        <p>
          <span className="sg-a">{signA}</span>
          <em className="sg-b sg-em">{signB}</em>
        </p>
      </div>

      <div className="faq" aria-hidden="true">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: faqSchema }}
        />
        {faqItems.map((item) => (
          <div key={item.question} className="fq">
            <span className="fr" />
            <span className="st a">
              <StarIcon />
            </span>
            <span className="st b">
              <StarIcon />
            </span>
            <h3>{item.question}</h3>
            <p>{item.answer}</p>
          </div>
        ))}
      </div>
    </>
  );
}
