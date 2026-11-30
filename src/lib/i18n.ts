import {
  BEATS,
  CHAPTERS,
  FAQ_ITEMS,
  FOOTER_META,
  FORM_FIELDS,
  FORM_LEAD,
  PLATE_GROUPS,
  TERMS_SPREADS,
  type BeatContent,
  type ChapterItem,
  type FaqItem,
  type PlateGroup,
  type TermsSpread,
} from "./content";

export type Locale = "en" | "pt-BR";

export interface LocalizedContent {
  chapters: ChapterItem[];
  beats: BeatContent[];
  plateGroups: PlateGroup[];
  termsSpreads: TermsSpread[];
  faqItems: FaqItem[];
  footerMeta: typeof FOOTER_META;
  formLead: typeof FORM_LEAD;
  formFields: typeof FORM_FIELDS;
  ui: {
    filmLoading: string;
    openChapters: string;
    signA: string;
    signB: string;
    formCta: string;
    navRequestAccess: string;
  };
}

export function detectLocale(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("lang")?.toLowerCase();
    if (q === "pt" || q === "pt-br") return "pt-BR";
    if (q === "en") return "en";

    const langs = navigator.languages?.length
      ? navigator.languages
      : [navigator.language];
    for (const lang of langs) {
      if (lang && lang.toLowerCase().startsWith("pt")) {
        return "pt-BR";
      }
    }
  } catch {
    // ignore
  }
  return "en";
}

const EN_CONTENT: LocalizedContent = {
  chapters: CHAPTERS,
  beats: BEATS,
  plateGroups: PLATE_GROUPS,
  termsSpreads: TERMS_SPREADS,
  faqItems: FAQ_ITEMS,
  footerMeta: FOOTER_META,
  formLead: FORM_LEAD,
  formFields: FORM_FIELDS,
  ui: {
    filmLoading: "The film is loading",
    openChapters: "Open chapters",
    signA: "Asked before ",
    signB: "building.",
    formCta: "Apply for access",
    navRequestAccess: "Request Access",
  },
};

const PT_BR_CONTENT: LocalizedContent = {
  chapters: [
    { id: "form", code: "Cap. 1", label: "A Forma", at: 0 },
    { id: "work", code: "Cap. 2", label: "As Famílias", at: 0.232 },
    { id: "terms", code: "Cap. 3", label: "O Método", at: 0.4 },
    { id: "questions", code: "Cap. 4", label: "Perguntas", at: 0.628 },
  ],
  beats: [
    {
      id: 0,
      headLines: ["Aurea faz a forma emergir."],
      subheadLines: [
        "Classicismo Digital em modelos",
        "compactos feitos para código real.",
      ],
      ctaLabel: "Solicitar Acesso",
      stand:
        "Destilamos modelos especializados, medimos cada afirmação contra baselines isolados e publicamos métodos reproduzíveis junto aos pesos abertos. Sem excessos, sem caixas-pretas: a forma emerge de restrições medidas.",
      tag: "Aurea Research",
    },
    {
      id: 1,
      headLines: ["Nós destilamos."],
      stand: "Modelos compactos moldados para código fill-in-the-middle.",
      tag: "Arquitetura Versus",
    },
    {
      id: 2,
      headLines: ["Nós medimos."],
      stand: "Cada afirmação verificada em benchmarks de código isolados.",
      tag: "Evidência Reproduzível",
    },
    {
      id: 3,
      headLines: ["Entregamos o que", "roda localmente."],
      stand: "Sem aprisionamento em nuvem; pesos ajustados para hardware comum.",
      tag: "Pesos Abertos",
    },
  ],
  plateGroups: [
    {
      ...PLATE_GROUPS[0],
      chip: "Aurea Versus 1",
      headLines: [
        "Precisão em cada expressão,",
        "entre prefixo e sufixo.",
      ],
      body: "Versus prevê o código exato entre o prefixo e o sufixo. Construído em torno da estrutura fill-in-the-middle desde o primeiro token, mantém o contexto enxuto e as conclusões determinísticas.",
    },
    {
      ...PLATE_GROUPS[1],
      chip: "Aurea Lyra",
      headLines: [
        "Arquiteturas que mantêm",
        "seu próprio peso.",
      ],
      body: "Lyra escala apenas onde a latência e a estrutura do código permitem. Modelos pequenos permanecem inspecionáveis em um único arquivo de pesos, com cada escolha de roteamento medida antes de entrar no pipeline.",
    },
    {
      ...PLATE_GROUPS[2],
      chip: "Aurea Epos",
      headLines: [
        "Esculpimos modelos especializados:",
        "receitas de destilação, perfis de quantização",
        "e suítes de avaliação que qualquer",
        "engenheiro pode inspecionar de ponta a ponta.",
      ],
      body: "A maioria dos modelos é escalada primeiro e podada depois, o que é o inverso. Grade de amostragem, sinal de treino e latência decidem a utilidade antes da primeira escala de parâmetros, para que nossos pipelines saiam limpos, reproduzíveis e abertos ao escrutínio.",
    },
  ],
  termsSpreads: [
    {
      ...TERMS_SPREADS[0],
      headLines: [
        "Forma que não precisa",
        "de um cluster para rodar",
      ],
      lead:
        "Destilação significa manter o raciocínio que o código exige e descartar o peso que não precisa.",
    },
    {
      ...TERMS_SPREADS[1],
      headLines: [
        "Velocidade medida",
        "em milissegundos",
      ],
      lead:
        "Benchmarks locais executam em um único notebook, sem dependência de nuvem e com sinal transparente.",
    },
  ],
  faqItems: [
    {
      ...FAQ_ITEMS[0],
      question: "O que a Aurea está construindo?",
      answer:
        "Modelos de linguagem compactos e especializados para código, começando por modelos de autocompletar fill-in-the-middle e destilação reproduzível.",
    },
    {
      ...FAQ_ITEMS[1],
      question: "Por que modelos pequenos em vez de APIs gigantes?",
      answer:
        "Autocompletar de código exige latência previsível abaixo de 100 ms e privacidade local. Modelos menores e bem destilados rodam no seu próprio hardware.",
    },
    {
      ...FAQ_ITEMS[2],
      question: "Os pesos e métodos serão abertos?",
      answer:
        "Sim. Publicamos receitas de treinamento, conjuntos de avaliação e pesos abertos para que engenheiros possam verificar cada resultado.",
    },
    {
      ...FAQ_ITEMS[3],
      question: "Como posso solicitar acesso antecipado?",
      answer:
        "Use o formulário abaixo com seu e-mail corporativo e o que você está construindo ou avaliando.",
    },
  ],
  footerMeta: {
    ...FOOTER_META,
    taglineLines: ["Classicismo Digital.", "A arte da inteligência."],
    left: "Aurea Research",
    rightLabel: "contato@aurea.work",
  },
  formLead: {
    ...FORM_LEAD,
    badge: "Acesso Antecipado",
    body: "Estamos abrindo acesso aos primeiros checkpoints do Versus e às notas de avaliação para equipes de engenharia.",
    cta: "Solicitar acesso",
  },
  formFields: FORM_FIELDS.map((field) => {
    if (field.key === "name") {
      return { ...field, placeholder: "Seu nome" };
    }
    if (field.key === "email") {
      return { ...field, placeholder: "E-mail corporativo" };
    }
    return {
      ...field,
      placeholder: "O que você está construindo ou avaliando?",
    };
  }),
  ui: {
    filmLoading: "O filme está carregando",
    openChapters: "Abrir capítulos",
    signA: "Perguntado antes de ",
    signB: "construir.",
    formCta: "Solicitar acesso",
    navRequestAccess: "Solicitar Acesso",
  },
};

export function getLocalizedContent(locale: Locale): LocalizedContent {
  return locale === "pt-BR" ? PT_BR_CONTENT : EN_CONTENT;
}
