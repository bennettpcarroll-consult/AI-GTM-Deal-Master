/** Deal Master company logos. Keyed by the display name used in the journey (`player.name`).
 *  Paths are public URLs under /logos (files in public/logos). Render them with
 *  NEXT_PUBLIC_BASE_PATH prefixed so the GitHub Pages base path resolves.
 *  `company` is player.name and `appId` is player.id from curriculum/competition.json.
 *  Icon slot: 48×48px, 16px radius (IconTile size md).
 */

export type LogoPngSizes = { 64: string; 128: string; 256: string };

export interface CompanyLogo {
  company: string;
  slug: string;
  appId: string;
  category: string;
  categoryId: string;
  iconSvg: string | null;
  png: LogoPngSizes;
  wordmarkSvg: string | null;
  wordmarkPng: LogoPngSizes | null;
  onDarkSvg: string | null;
  onDarkPng: LogoPngSizes | null;
  sourceUrl: string;
}

export const logos: Record<string, CompanyLogo> = {
  "AWS": {
    company: "AWS",
    slug: "aws",
    appId: "aws",
    category: "Compute & Cloud Infra",
    categoryId: "compute_infra",
    iconSvg: "/logos/svg/aws.svg",
    png: { 64: "/logos/png/aws-64.png", 128: "/logos/png/aws-128.png", 256: "/logos/png/aws-256.png" },
    wordmarkSvg: "/logos/svg/aws-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/aws-wordmark-64.png", 128: "/logos/png/aws-wordmark-128.png", 256: "/logos/png/aws-wordmark-256.png" },
    onDarkSvg: "/logos/svg/aws-on-dark.svg",
    onDarkPng: { 64: "/logos/png/aws-on-dark-64.png", 128: "/logos/png/aws-on-dark-128.png", 256: "/logos/png/aws-on-dark-256.png" },
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Amazon_Web_Services_Logo.svg"
  },
  "Microsoft Azure": {
    company: "Microsoft Azure",
    slug: "azure",
    appId: "azure",
    category: "Compute & Cloud Infra",
    categoryId: "compute_infra",
    iconSvg: "/logos/svg/azure.svg",
    png: { 64: "/logos/png/azure-64.png", 128: "/logos/png/azure-128.png", 256: "/logos/png/azure-256.png" },
    wordmarkSvg: "/logos/svg/azure-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/azure-wordmark-64.png", 128: "/logos/png/azure-wordmark-128.png", 256: "/logos/png/azure-wordmark-256.png" },
    onDarkSvg: null,
    onDarkPng: null,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Microsoft_Azure.svg"
  },
  "Google Cloud": {
    company: "Google Cloud",
    slug: "google-cloud",
    appId: "google_cloud",
    category: "Compute & Cloud Infra",
    categoryId: "compute_infra",
    iconSvg: "/logos/svg/google-cloud.svg",
    png: { 64: "/logos/png/google-cloud-64.png", 128: "/logos/png/google-cloud-128.png", 256: "/logos/png/google-cloud-256.png" },
    wordmarkSvg: "/logos/svg/google-cloud-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/google-cloud-wordmark-64.png", 128: "/logos/png/google-cloud-wordmark-128.png", 256: "/logos/png/google-cloud-wordmark-256.png" },
    onDarkSvg: null,
    onDarkPng: null,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Google_Cloud_logo.svg"
  },
  "CoreWeave": {
    company: "CoreWeave",
    slug: "coreweave",
    appId: "coreweave",
    category: "Compute & Cloud Infra",
    categoryId: "compute_infra",
    iconSvg: "/logos/svg/coreweave.svg",
    png: { 64: "/logos/png/coreweave-64.png", 128: "/logos/png/coreweave-128.png", 256: "/logos/png/coreweave-256.png" },
    wordmarkSvg: "/logos/svg/coreweave-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/coreweave-wordmark-64.png", 128: "/logos/png/coreweave-wordmark-128.png", 256: "/logos/png/coreweave-wordmark-256.png" },
    onDarkSvg: "/logos/svg/coreweave-on-dark.svg",
    onDarkPng: { 64: "/logos/png/coreweave-on-dark-64.png", 128: "/logos/png/coreweave-on-dark-128.png", 256: "/logos/png/coreweave-on-dark-256.png" },
    sourceUrl: "https://www.coreweave.com/style-guide"
  },
  "NVIDIA": {
    company: "NVIDIA",
    slug: "nvidia",
    appId: "nvidia",
    category: "Compute & Cloud Infra",
    categoryId: "compute_infra",
    iconSvg: "/logos/svg/nvidia.svg",
    png: { 64: "/logos/png/nvidia-64.png", 128: "/logos/png/nvidia-128.png", 256: "/logos/png/nvidia-256.png" },
    wordmarkSvg: "/logos/svg/nvidia-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/nvidia-wordmark-64.png", 128: "/logos/png/nvidia-wordmark-128.png", 256: "/logos/png/nvidia-wordmark-256.png" },
    onDarkSvg: null,
    onDarkPng: null,
    sourceUrl: "https://www.nvidia.com/content/dam/en-zz/Solutions/about-nvidia/logo-and-brand/nvidia-logo-horz.svg"
  },
  "OpenAI": {
    company: "OpenAI",
    slug: "openai",
    appId: "openai",
    category: "Foundation Models",
    categoryId: "foundation_models",
    iconSvg: "/logos/svg/openai.svg",
    png: { 64: "/logos/png/openai-64.png", 128: "/logos/png/openai-128.png", 256: "/logos/png/openai-256.png" },
    wordmarkSvg: "/logos/svg/openai-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/openai-wordmark-64.png", 128: "/logos/png/openai-wordmark-128.png", 256: "/logos/png/openai-wordmark-256.png" },
    onDarkSvg: "/logos/svg/openai-on-dark.svg",
    onDarkPng: { 64: "/logos/png/openai-on-dark-64.png", 128: "/logos/png/openai-on-dark-128.png", 256: "/logos/png/openai-on-dark-256.png" },
    sourceUrl: "https://cdn.openai.com/brand/openai-logos.zip"
  },
  "Anthropic": {
    company: "Anthropic",
    slug: "anthropic",
    appId: "anthropic",
    category: "Foundation Models",
    categoryId: "foundation_models",
    iconSvg: null,
    png: { 64: "/logos/png/anthropic-64.png", 128: "/logos/png/anthropic-128.png", 256: "/logos/png/anthropic-256.png" },
    wordmarkSvg: "/logos/svg/anthropic-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/anthropic-wordmark-64.png", 128: "/logos/png/anthropic-wordmark-128.png", 256: "/logos/png/anthropic-wordmark-256.png" },
    onDarkSvg: null,
    onDarkPng: { 64: "/logos/png/anthropic-on-dark-64.png", 128: "/logos/png/anthropic-on-dark-128.png", 256: "/logos/png/anthropic-on-dark-256.png" },
    sourceUrl: "https://www.anthropic.com/"
  },
  "Google": {
    company: "Google",
    slug: "google",
    appId: "google",
    category: "Foundation Models",
    categoryId: "foundation_models",
    iconSvg: "/logos/svg/google.svg",
    png: { 64: "/logos/png/google-64.png", 128: "/logos/png/google-128.png", 256: "/logos/png/google-256.png" },
    wordmarkSvg: "/logos/svg/google-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/google-wordmark-64.png", 128: "/logos/png/google-wordmark-128.png", 256: "/logos/png/google-wordmark-256.png" },
    onDarkSvg: null,
    onDarkPng: null,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Google_%22G%22_logo.svg"
  },
  "Mistral": {
    company: "Mistral",
    slug: "mistral",
    appId: "mistral",
    category: "Foundation Models",
    categoryId: "foundation_models",
    iconSvg: "/logos/svg/mistral.svg",
    png: { 64: "/logos/png/mistral-64.png", 128: "/logos/png/mistral-128.png", 256: "/logos/png/mistral-256.png" },
    wordmarkSvg: null,
    wordmarkPng: null,
    onDarkSvg: null,
    onDarkPng: null,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Mistral_AI_logo_(2025%E2%80%93).svg"
  },
  "Cohere": {
    company: "Cohere",
    slug: "cohere",
    appId: "cohere",
    category: "Foundation Models",
    categoryId: "foundation_models",
    iconSvg: "/logos/svg/cohere.svg",
    png: { 64: "/logos/png/cohere-64.png", 128: "/logos/png/cohere-128.png", 256: "/logos/png/cohere-256.png" },
    wordmarkSvg: "/logos/svg/cohere-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/cohere-wordmark-64.png", 128: "/logos/png/cohere-wordmark-128.png", 256: "/logos/png/cohere-wordmark-256.png" },
    onDarkSvg: "/logos/svg/cohere-on-dark.svg",
    onDarkPng: { 64: "/logos/png/cohere-on-dark-64.png", 128: "/logos/png/cohere-on-dark-128.png", 256: "/logos/png/cohere-on-dark-256.png" },
    sourceUrl: "https://cohere.com/logo.svg"
  },
  "Snowflake": {
    company: "Snowflake",
    slug: "snowflake",
    appId: "snowflake",
    category: "Data & Context",
    categoryId: "data_context",
    iconSvg: "/logos/svg/snowflake.svg",
    png: { 64: "/logos/png/snowflake-64.png", 128: "/logos/png/snowflake-128.png", 256: "/logos/png/snowflake-256.png" },
    wordmarkSvg: "/logos/svg/snowflake-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/snowflake-wordmark-64.png", 128: "/logos/png/snowflake-wordmark-128.png", 256: "/logos/png/snowflake-wordmark-256.png" },
    onDarkSvg: "/logos/svg/snowflake-on-dark.svg",
    onDarkPng: { 64: "/logos/png/snowflake-on-dark-64.png", 128: "/logos/png/snowflake-on-dark-128.png", 256: "/logos/png/snowflake-on-dark-256.png" },
    sourceUrl: "https://www.snowflake.com/wp-content/uploads/2021/04/Snowflake-Logo-Package.zip"
  },
  "Databricks": {
    company: "Databricks",
    slug: "databricks",
    appId: "databricks",
    category: "Data & Context",
    categoryId: "data_context",
    iconSvg: "/logos/svg/databricks.svg",
    png: { 64: "/logos/png/databricks-64.png", 128: "/logos/png/databricks-128.png", 256: "/logos/png/databricks-256.png" },
    wordmarkSvg: null,
    wordmarkPng: { 64: "/logos/png/databricks-wordmark-64.png", 128: "/logos/png/databricks-wordmark-128.png", 256: "/logos/png/databricks-wordmark-256.png" },
    onDarkSvg: null,
    onDarkPng: null,
    sourceUrl: "https://www.databricks.com/sites/default/files/2024-10/Databricks-Logo-Icon.svg"
  },
  "Palantir": {
    company: "Palantir",
    slug: "palantir",
    appId: "palantir",
    category: "Data & Context",
    categoryId: "data_context",
    iconSvg: "/logos/svg/palantir.svg",
    png: { 64: "/logos/png/palantir-64.png", 128: "/logos/png/palantir-128.png", 256: "/logos/png/palantir-256.png" },
    wordmarkSvg: "/logos/svg/palantir-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/palantir-wordmark-64.png", 128: "/logos/png/palantir-wordmark-128.png", 256: "/logos/png/palantir-wordmark-256.png" },
    onDarkSvg: "/logos/svg/palantir-on-dark.svg",
    onDarkPng: { 64: "/logos/png/palantir-on-dark-64.png", 128: "/logos/png/palantir-on-dark-128.png", 256: "/logos/png/palantir-on-dark-256.png" },
    sourceUrl: "https://www.palantir.com/"
  },
  "Pinecone": {
    company: "Pinecone",
    slug: "pinecone",
    appId: "pinecone",
    category: "Data & Context",
    categoryId: "data_context",
    iconSvg: "/logos/svg/pinecone.svg",
    png: { 64: "/logos/png/pinecone-64.png", 128: "/logos/png/pinecone-128.png", 256: "/logos/png/pinecone-256.png" },
    wordmarkSvg: "/logos/svg/pinecone-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/pinecone-wordmark-64.png", 128: "/logos/png/pinecone-wordmark-128.png", 256: "/logos/png/pinecone-wordmark-256.png" },
    onDarkSvg: "/logos/svg/pinecone-on-dark.svg",
    onDarkPng: { 64: "/logos/png/pinecone-on-dark-64.png", 128: "/logos/png/pinecone-on-dark-128.png", 256: "/logos/png/pinecone-on-dark-256.png" },
    sourceUrl: "https://www.pinecone.io/brand/"
  },
  "LangChain": {
    company: "LangChain",
    slug: "langchain",
    appId: "langchain",
    category: "Agentic Harness",
    categoryId: "agentic_harness",
    iconSvg: "/logos/svg/langchain.svg",
    png: { 64: "/logos/png/langchain-64.png", 128: "/logos/png/langchain-128.png", 256: "/logos/png/langchain-256.png" },
    wordmarkSvg: "/logos/svg/langchain-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/langchain-wordmark-64.png", 128: "/logos/png/langchain-wordmark-128.png", 256: "/logos/png/langchain-wordmark-256.png" },
    onDarkSvg: "/logos/svg/langchain-on-dark.svg",
    onDarkPng: { 64: "/logos/png/langchain-on-dark-64.png", 128: "/logos/png/langchain-on-dark-128.png", 256: "/logos/png/langchain-on-dark-256.png" },
    sourceUrl: "https://www.langchain.com/brand-assets"
  },
  "Arize": {
    company: "Arize",
    slug: "arize",
    appId: "arize",
    category: "Agentic Harness",
    categoryId: "agentic_harness",
    iconSvg: "/logos/svg/arize.svg",
    png: { 64: "/logos/png/arize-64.png", 128: "/logos/png/arize-128.png", 256: "/logos/png/arize-256.png" },
    wordmarkSvg: "/logos/svg/arize-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/arize-wordmark-64.png", 128: "/logos/png/arize-wordmark-128.png", 256: "/logos/png/arize-wordmark-256.png" },
    onDarkSvg: null,
    onDarkPng: null,
    sourceUrl: "https://arize.com/brand/"
  },
  "Braintrust": {
    company: "Braintrust",
    slug: "braintrust",
    appId: "braintrust",
    category: "Agentic Harness",
    categoryId: "agentic_harness",
    iconSvg: null,
    png: { 64: "/logos/png/braintrust-64.png", 128: "/logos/png/braintrust-128.png", 256: "/logos/png/braintrust-256.png" },
    wordmarkSvg: null,
    wordmarkPng: { 64: "/logos/png/braintrust-wordmark-64.png", 128: "/logos/png/braintrust-wordmark-128.png", 256: "/logos/png/braintrust-wordmark-256.png" },
    onDarkSvg: null,
    onDarkPng: null,
    sourceUrl: "https://www.braintrust.dev/icon512.png"
  },
  "MuleSoft Agent Fabric": {
    company: "MuleSoft Agent Fabric",
    slug: "mulesoft",
    appId: "mulesoft",
    category: "Agentic Harness",
    categoryId: "agentic_harness",
    iconSvg: "/logos/svg/mulesoft.svg",
    png: { 64: "/logos/png/mulesoft-64.png", 128: "/logos/png/mulesoft-128.png", 256: "/logos/png/mulesoft-256.png" },
    wordmarkSvg: "/logos/svg/mulesoft-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/mulesoft-wordmark-64.png", 128: "/logos/png/mulesoft-wordmark-128.png", 256: "/logos/png/mulesoft-wordmark-256.png" },
    onDarkSvg: null,
    onDarkPng: null,
    sourceUrl: "https://en.wikipedia.org/wiki/File:MuleSoft_logo.svg"
  },
  "Cognition": {
    company: "Cognition",
    slug: "cognition",
    appId: "cognition",
    category: "Vertical Agents",
    categoryId: "vertical_agents",
    iconSvg: "/logos/svg/cognition.svg",
    png: { 64: "/logos/png/cognition-64.png", 128: "/logos/png/cognition-128.png", 256: "/logos/png/cognition-256.png" },
    wordmarkSvg: "/logos/svg/cognition-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/cognition-wordmark-64.png", 128: "/logos/png/cognition-wordmark-128.png", 256: "/logos/png/cognition-wordmark-256.png" },
    onDarkSvg: "/logos/svg/cognition-on-dark.svg",
    onDarkPng: { 64: "/logos/png/cognition-on-dark-64.png", 128: "/logos/png/cognition-on-dark-128.png", 256: "/logos/png/cognition-on-dark-256.png" },
    sourceUrl: "https://devin.ai/brand"
  },
  "Factory AI": {
    company: "Factory AI",
    slug: "factory",
    appId: "factory",
    category: "Vertical Agents",
    categoryId: "vertical_agents",
    iconSvg: "/logos/svg/factory.svg",
    png: { 64: "/logos/png/factory-64.png", 128: "/logos/png/factory-128.png", 256: "/logos/png/factory-256.png" },
    wordmarkSvg: null,
    wordmarkPng: null,
    onDarkSvg: "/logos/svg/factory-on-dark.svg",
    onDarkPng: { 64: "/logos/png/factory-on-dark-64.png", 128: "/logos/png/factory-on-dark-128.png", 256: "/logos/png/factory-on-dark-256.png" },
    sourceUrl: "https://factory.com/icon.svg"
  },
  "Wonderful": {
    company: "Wonderful",
    slug: "wonderful",
    appId: "wonderful",
    category: "Vertical Agents",
    categoryId: "vertical_agents",
    iconSvg: null,
    png: { 64: "/logos/png/wonderful-64.png", 128: "/logos/png/wonderful-128.png", 256: "/logos/png/wonderful-256.png" },
    wordmarkSvg: null,
    wordmarkPng: null,
    onDarkSvg: null,
    onDarkPng: null,
    sourceUrl: "https://framerusercontent.com/images/RlVX2Ppi8NAkXgqwDa2IDocBnlI.png"
  },
  "Sierra": {
    company: "Sierra",
    slug: "sierra",
    appId: "sierra",
    category: "Vertical Agents",
    categoryId: "vertical_agents",
    iconSvg: "/logos/svg/sierra.svg",
    png: { 64: "/logos/png/sierra-64.png", 128: "/logos/png/sierra-128.png", 256: "/logos/png/sierra-256.png" },
    wordmarkSvg: "/logos/svg/sierra-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/sierra-wordmark-64.png", 128: "/logos/png/sierra-wordmark-128.png", 256: "/logos/png/sierra-wordmark-256.png" },
    onDarkSvg: "/logos/svg/sierra-on-dark.svg",
    onDarkPng: { 64: "/logos/png/sierra-on-dark-64.png", 128: "/logos/png/sierra-on-dark-128.png", 256: "/logos/png/sierra-on-dark-256.png" },
    sourceUrl: "https://sierra.ai/using-our-brand"
  },
  "Harvey": {
    company: "Harvey",
    slug: "harvey",
    appId: "harvey",
    category: "Vertical Agents",
    categoryId: "vertical_agents",
    iconSvg: "/logos/svg/harvey.svg",
    png: { 64: "/logos/png/harvey-64.png", 128: "/logos/png/harvey-128.png", 256: "/logos/png/harvey-256.png" },
    wordmarkSvg: "/logos/svg/harvey-wordmark.svg",
    wordmarkPng: { 64: "/logos/png/harvey-wordmark-64.png", 128: "/logos/png/harvey-wordmark-128.png", 256: "/logos/png/harvey-wordmark-256.png" },
    onDarkSvg: "/logos/svg/harvey-on-dark.svg",
    onDarkPng: { 64: "/logos/png/harvey-on-dark-64.png", 128: "/logos/png/harvey-on-dark-128.png", 256: "/logos/png/harvey-on-dark-256.png" },
    sourceUrl: "https://www.harvey.ai/press"
  },
};

/** Lookup by curriculum seat id (`player.id`). */
export const logosById: Record<string, CompanyLogo> = Object.fromEntries(
  Object.values(logos).map((logo) => [logo.appId, logo])
);

/**
 * Icon SVGs that are a horizontal lockup (symbol plus wordmark). The square PNG is the
 * symbol cropped for the 48px tile. Wordmarks stay out of that slot (pack README).
 */
const ICON_SVG_IS_LOCKUP = new Set(['google-cloud', 'coreweave', 'nvidia', 'cohere', 'arize', 'mulesoft', 'sierra']);

/** On-dark SVGs that are still the wide lockup. The on-dark PNG is the square symbol. */
const DARK_SVG_IS_LOCKUP = new Set(['coreweave', 'sierra']);

/** The file for the 48px tile. SVG symbol when it is one; otherwise the padded 128px PNG. */
export function tileIcon(logo: CompanyLogo, onDark: boolean): string {
  if (onDark) {
    if (logo.onDarkSvg && !DARK_SVG_IS_LOCKUP.has(logo.slug)) return logo.onDarkSvg;
    if (logo.onDarkPng) return logo.onDarkPng[128];
  }
  if (logo.iconSvg && !ICON_SVG_IS_LOCKUP.has(logo.slug)) return logo.iconSvg;
  return logo.png[128];
}

/** A black mark disappears on a dark surface. Layer tints in this app are light, so this stays false there. */
export function isDarkSurface(color: string): boolean {
  const hex = color.trim().replace(/^#/, '');
  const full = hex.length === 3 ? [...hex].map((channel) => channel + channel).join('') : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return false;
  const value = Number.parseInt(full, 16);
  const channel = (part: number) => {
    const s = part / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel((value >> 16) & 255) + 0.7152 * channel((value >> 8) & 255) + 0.0722 * channel(value & 255);
  return luminance < 0.4;
}

/** The logo for a seat, when the pack has one. Missing seats keep the initial tile. */
export function logoForSeat(id: string): CompanyLogo | undefined {
  return logosById[id];
}
