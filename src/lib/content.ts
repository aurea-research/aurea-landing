export type ChapterItem = {
  id: string;
  code: string;
  label: string;
  at: number;
};

export type BeatContent = {
  id: number;
  headLines: string[];
  subheadLines?: string[];
  ctaLabel?: string;
  stand: string;
  tag: string;
};

export type PlateGroup = {
  id: number;
  chip: string;
  chipWidth: number;
  boxWidth: number;
  gap: number;
  marginTop: number;
  headWidth: number;
  headLines: string[];
  bodyWidth?: number;
  body: string;
};

export type TermsSpread = {
  id: number;
  headWidth: number;
  headLines: string[];
  leadWidth: number;
  lead: string;
  chip: string;
  sideWidth: number;
  side: string;
};

export type FaqItem = {
  question: string;
  label: string;
  answer: string;
};

export type FormFieldSpec = {
  key: "name" | "email" | "grow";
  placeholder: string;
  type: "text" | "email" | "area";
  left: number;
  top: number;
  width: number;
  height: number;
  iconPath: string;
};

export const CHAPTERS: ChapterItem[] = [
  { id: "model", code: "Ch. 1", label: "The Form", at: 0.012 },
  { id: "work", code: "Ch. 2", label: "The Families", at: 0.232 },
  { id: "terms", code: "Ch. 3", label: "The Method", at: 0.4 },
  { id: "questions", code: "Ch. 4", label: "Questions", at: 0.628 },
];

export const BEATS: BeatContent[] = [
  {
    id: 0,
    headLines: ["Aurea makes form emerge."],
    subheadLines: [
      "Digital Classicism in compact",
      "models built for real code.",
    ],
    ctaLabel: "Request Access",
    stand:
      "We distill specialized models, measure every claim against holdout baselines, and publish reproducible methods alongside open weights. No bloat, no black boxes: form emerges from measured constraints.",
    tag: "Aurea Research",
  },
  {
    id: 1,
    headLines: ["We distill it."],
    stand: "Compact models shaped for fill-in-the-middle code.",
    tag: "Versus Architecture",
  },
  {
    id: 2,
    headLines: ["We measure it."],
    stand: "Every claim verified against held-out code benchmarks.",
    tag: "Reproducible Evidence",
  },
  {
    id: 3,
    headLines: ["We ship what", "runs locally."],
    stand: "No cloud lock-in; weights tuned for everyday hardware.",
    tag: "Open Weights",
  },
];

export const PLATE_GROUPS: PlateGroup[] = [
  {
    id: 0,
    chip: "Aurea Versus 1",
    chipWidth: 142,
    boxWidth: 360,
    gap: 14,
    marginTop: 26,
    headWidth: 300,
    headLines: [
      "Precision in every expression,",
      "between prefix and suffix.",
    ],
    body: "Versus predicts the exact code between the prefix and suffix. Built around fill-in-the-middle structure from the first token, it keeps context tight and completions deterministic.",
  },
  {
    id: 1,
    chip: "Aurea Lyra",
    chipWidth: 118,
    boxWidth: 360,
    gap: 13,
    marginTop: 25,
    headWidth: 300,
    headLines: ["Harmony and continuity", "across long repositories."],
    body: "Lyra is a future family concept exploring multi-file coherence, cross-module signatures, and low-latency reasoning without sacrificing structural clarity.",
  },
  {
    id: 2,
    chip: "Aurea Epos",
    chipWidth: 118,
    boxWidth: 384,
    gap: 17,
    marginTop: 27,
    headWidth: 384,
    headLines: [
      "We carve specialized models:",
      "distillation recipes, quantization",
      "profiles, and evaluation harnesses",
      "an engineer can inspect end to end.",
    ],
    bodyWidth: 360,
    body: "Most models are scaled first and trimmed later, which is backwards. Sampling grid, training signal, and latency decide utility before the first parameter scales, so our pipelines ship clean, reproducible, and open to scrutiny.",
  },
];

export const TERMS_SPREADS: TermsSpread[] = [
  {
    id: 0,
    headWidth: 780,
    headLines: ["Small by design.", "Measured by evidence."],
    leadWidth: 620,
    lead: "An experiment earns its claim through evidence. A model earns its place through the work it can do on real repositories.",
    chip: "Full disclosure",
    sideWidth: 420,
    side: "Latency is a design goal; measurements are always scoped to exact hardware, quantization, and holdout sets. You keep full visibility into the seeds, the distillation data, and the evaluation harness, because craft requires inspectable parts.",
  },
  {
    id: 1,
    headWidth: 780,
    headLines: ["Built for builders", "who inspect the work."],
    leadWidth: 620,
    lead: "Our research serves engineers who care how intelligence is shaped: local developer tools, code editors, deterministic pipelines, and specialized inference runtimes.",
    chip: "Full disclosure",
    sideWidth: 420,
    side: "If you want reproducible methods, compact open artifacts, and honest bounds, our catalog is built for you. If you are chasing marketing benchmarks or opaque frontier hype, we publish none of it, and say so up front.",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What does Aurea build?",
    label: "The craft",
    answer:
      "Specialized, compact language models and distillation pipelines for software craft. We treat model engineering like sculpture: removing excess until only structured reasoning remains.",
  },
  {
    question: "What is Aurea Versus 1?",
    label: "Versus 1",
    answer:
      "Versus is our experimental fill-in-the-middle code model (`aurea-versus-1`). Given surrounding prefix and suffix context, it predicts the missing implementation cleanly.",
  },
  {
    question: "Why Digital Classicism and Bayer sampling?",
    label: "Identity",
    answer:
      "A classical figure emerging from ordered samples makes the conversion between continuous form and discrete computation visible: the exact threshold where craft meets code.",
  },
  {
    question: "How are capabilities verified?",
    label: "Evidence",
    answer:
      "Every release specifies its baseline, holdout split, quantization format, and hardware scope. Unmeasured claims are omitted until reproducible runs confirm them.",
  },
  {
    question: "What are Lyra and Epos?",
    label: "Roadmap",
    answer:
      "Reserved model families representing future scales of expression: Lyra for multi-file harmony and continuity, and Epos for larger architectural reasoning.",
  },
];

export const FORM_FIELDS: FormFieldSpec[] = [
  {
    key: "name",
    placeholder: "Your name",
    type: "text",
    left: 452,
    top: 148,
    width: 236,
    height: 62,
    iconPath: "M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20a7.5 7.5 0 0115 0",
  },
  {
    key: "email",
    placeholder: "Work email",
    type: "email",
    left: 712,
    top: 148,
    width: 236,
    height: 62,
    iconPath: "M2.5 6.5h19v11h-19zM2.5 7l9.5 6.5L21.5 7",
  },
  {
    key: "grow",
    placeholder: "What are you building or evaluating?",
    type: "area",
    left: 452,
    top: 226,
    width: 496,
    height: 226,
    iconPath: "M3 5.5h18v11H9l-5 4v-4H3z",
  },
];

export const FORM_LEAD = {
  badge: "The registry",
  body: "Tell us what hardware you run and what code workflows you are testing. Every note is read by the research team.",
  cta: "Request Model Access",
};

export const FOOTER_META = {
  taglineLines: ["Digital Classicism.", "The art of intelligence."],
  left: "AUREA RESEARCH · DIGITAL CLASSICISM · OPEN WEIGHTS",
  rightLabel: "RESEARCH@AUREA.LAB",
  rightHref: "mailto:research@aurea.lab",
};
