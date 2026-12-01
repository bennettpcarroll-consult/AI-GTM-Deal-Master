/**
 * Deal Master company logos. Keyed by the display name used in the journey (`player.name`)
 * and by curriculum seat id (`player.id`) via `logosById`.
 * Paths are relative to `public/logos`. The journey tile is 48x48 (`IconTile` size md).
 * Marks are trademarks of their owners, included for nominative use. See `public/logos/README.md`.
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
    iconSvg: "svg/aws.svg",
    png: { 64: "png/aws-64.png", 128: "png/aws-128.png", 256: "png/aws-256.png" },
    wordmarkSvg: "svg/aws-wordmark.svg",
    wordmarkPng: { 64: "png/aws-wordmark-64.png", 128: "png/aws-wordmark-128.png", 256: "png/aws-wordmark-256.png" },
    onDarkSvg: "svg/aws-on-dark.svg",
    onDarkPng: { 64: "png/aws-on-dark-64.png", 128: "png/aws-on-dark-128.png", 256: "png/aws-on-dark-256.png" },
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Amazon_Web_Services_Logo.svg"
  },
  "Microsoft Azure": {
    company: "Microsoft Azure",
    slug: "azure",
    appId: "azure",
    category: "Compute & Cloud Infra",
    categoryId: "compute_infra",
    iconSvg: "svg/azure.svg",
    png: { 64: "png/azure-64.png", 128: "png/azure-128.png", 256: "png/azure-256.png" },
    wordmarkSvg: "svg/azure-wordmark.svg",
    wordmarkPng: { 64: "png/azure-wordmark-64.png", 128: "png/azure-wordmark-128.png", 256: "png/azure-wordmark-256.png" },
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
    iconSvg: "svg/google-cloud.svg",
    png: { 64: "png/google-cloud-64.png", 128: "png/google-cloud-128.png", 256: "png/google-cloud-256.png" },
    wordmarkSvg: "svg/google-cloud-wordmark.svg",
    wordmarkPng: { 64: "png/google-cloud-wordmark-64.png", 128: "png/google-cloud-wordmark-128.png", 256: "png/google-cloud-wordmark-256.png" },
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
    iconSvg: "svg/coreweave.svg",
    png: { 64: "png/coreweave-64.png", 128: "png/coreweave-128.png", 256: "png/coreweave-256.png" },
    wordmarkSvg: "svg/coreweave-wordmark.svg",
    wordmarkPng: { 64: "png/coreweave-wordmark-64.png", 128: "png/coreweave-wordmark-128.png", 256: "png/coreweave-wordmark-256.png" },
    onDarkSvg: "svg/coreweave-on-dark.svg",
    onDarkPng: { 64: "png/coreweave-on-dark-64.png", 128: "png/coreweave-on-dark-128.png", 256: "png/coreweave-on-dark-256.png" },
    sourceUrl: "https://www.coreweave.com/style-guide"
  },
  "NVIDIA": {
    company: "NVIDIA",
    slug: "nvidia",
    appId: "nvidia",
    category: "Compute & Cloud Infra",
    categoryId: "compute_infra",
    iconSvg: "svg/nvidia.svg",
    png: { 64: "png/nvidia-64.png", 128: "png/nvidia-128.png", 256: "png/nvidia-256.png" },
    wordmarkSvg: "svg/nvidia-wordmark.svg",
    wordmarkPng: { 64: "png/nvidia-wordmark-64.png", 128: "png/nvidia-wordmark-128.png", 256: "png/nvidia-wordmark-256.png" },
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
    iconSvg: "svg/openai.svg",
    png: { 64: "png/openai-64.png", 128: "png/openai-128.png", 256: "png/openai-256.png" },
    wordmarkSvg: "svg/openai-wordmark.svg",
    wordmarkPng: { 64: "png/openai-wordmark-64.png", 128: "png/openai-wordmark-128.png", 256: "png/openai-wordmark-256.png" },
    onDarkSvg: "svg/openai-on-dark.svg",
    onDarkPng: { 64: "png/openai-on-dark-64.png", 128: "png/openai-on-dark-128.png", 256: "png/openai-on-dark-256.png" },
    sourceUrl: "https://cdn.openai.com/brand/openai-logos.zip"
  },
  "Anthropic": {
    company: "Anthropic",
    slug: "anthropic",
    appId: "anthropic",
    category: "Foundation Models",
    categoryId: "foundation_models",
    iconSvg: null,
    png: { 64: "png/anthropic-64.png", 128: "png/anthropic-128.png", 256: "png/anthropic-256.png" },
    wordmarkSvg: "svg/anthropic-wordmark.svg",
    wordmarkPng: { 64: "png/anthropic-wordmark-64.png", 128: "png/anthropic-wordmark-128.png", 256: "png/anthropic-wordmark-256.png" },
    onDarkSvg: null,
    onDarkPng: { 64: "png/anthropic-on-dark-64.png", 128: "png/anthropic-on-dark-128.png", 256: "png/anthropic-on-dark-256.png" },
    sourceUrl: "https://www.anthropic.com/"
  },
  "Google": {
    company: "Google",
    slug: "google",
    appId: "google",
    category: "Foundation Models",
    categoryId: "foundation_models",
    iconSvg: "svg/google.svg",
    png: { 64: "png/google-64.png", 128: "png/google-128.png", 256: "png/google-256.png" },
    wordmarkSvg: "svg/google-wordmark.svg",
    wordmarkPng: { 64: "png/google-wordmark-64.png", 128: "png/google-wordmark-128.png", 256: "png/google-wordmark-256.png" },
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
    iconSvg: "svg/mistral.svg",
    png: { 64: "png/mistral-64.png", 128: "png/mistral-128.png", 256: "png/mistral-256.png" },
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
    iconSvg: "svg/cohere.svg",
    png: { 64: "png/cohere-64.png", 128: "png/cohere-128.png", 256: "png/cohere-256.png" },
    wordmarkSvg: "svg/cohere-wordmark.svg",
    wordmarkPng: { 64: "png/cohere-wordmark-64.png", 128: "png/cohere-wordmark-128.png", 256: "png/cohere-wordmark-256.png" },
    onDarkSvg: "svg/cohere-on-dark.svg",
    onDarkPng: { 64: "png/cohere-on-dark-64.png", 128: "png/cohere-on-dark-128.png", 256: "png/cohere-on-dark-256.png" },
    sourceUrl: "https://cohere.com/logo.svg"
  },
  "Snowflake": {
    company: "Snowflake",
    slug: "snowflake",
    appId: "snowflake",
    category: "Data & Context",
    categoryId: "data_context",
    iconSvg: "svg/snowflake.svg",
    png: { 64: "png/snowflake-64.png", 128: "png/snowflake-128.png", 256: "png/snowflake-256.png" },
    wordmarkSvg: "svg/snowflake-wordmark.svg",
    wordmarkPng: { 64: "png/snowflake-wordmark-64.png", 128: "png/snowflake-wordmark-128.png", 256: "png/snowflake-wordmark-256.png" },
    onDarkSvg: "svg/snowflake-on-dark.svg",
    onDarkPng: { 64: "png/snowflake-on-dark-64.png", 128: "png/snowflake-on-dark-128.png", 256: "png/snowflake-on-dark-256.png" },
    sourceUrl: "https://www.snowflake.com/wp-content/uploads/2021/04/Snowflake-Logo-Package.zip"
  },
  "Databricks": {
    company: "Databricks",
    slug: "databricks",
    appId: "databricks",
    category: "Data & Context",
    categoryId: "data_context",
    iconSvg: "svg/databricks.svg",
    png: { 64: "png/databricks-64.png", 128: "png/databricks-128.png", 256: "png/databricks-256.png" },
    wordmarkSvg: null,
    wordmarkPng: { 64: "png/databricks-wordmark-64.png", 128: "png/databricks-wordmark-128.png", 256: "png/databricks-wordmark-256.png" },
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
    iconSvg: "svg/palantir.svg",
    png: { 64: "png/palantir-64.png", 128: "png/palantir-128.png", 256: "png/palantir-256.png" },
    wordmarkSvg: "svg/palantir-wordmark.svg",
    wordmarkPng: { 64: "png/palantir-wordmark-64.png", 128: "png/palantir-wordmark-128.png", 256: "png/palantir-wordmark-256.png" },
    onDarkSvg: "svg/palantir-on-dark.svg",
    onDarkPng: { 64: "png/palantir-on-dark-64.png", 128: "png/palantir-on-dark-128.png", 256: "png/palantir-on-dark-256.png" },
    sourceUrl: "https://www.palantir.com/"
  },
  "Pinecone": {
    company: "Pinecone",
    slug: "pinecone",
    appId: "pinecone",
    category: "Data & Context",
    categoryId: "data_context",
    iconSvg: "svg/pinecone.svg",
    png: { 64: "png/pinecone-64.png", 128: "png/pinecone-128.png", 256: "png/pinecone-256.png" },
    wordmarkSvg: "svg/pinecone-wordmark.svg",
    wordmarkPng: { 64: "png/pinecone-wordmark-64.png", 128: "png/pinecone-wordmark-128.png", 256: "png/pinecone-wordmark-256.png" },
    onDarkSvg: "svg/pinecone-on-dark.svg",
    onDarkPng: { 64: "png/pinecone-on-dark-64.png", 128: "png/pinecone-on-dark-128.png", 256: "png/pinecone-on-dark-256.png" },
    sourceUrl: "https://www.pinecone.io/brand/"
  },
  "LangChain": {
    company: "LangChain",
    slug: "langchain",
    appId: "langchain",
    category: "Agentic Harness",
    categoryId: "agentic_harness",
    iconSvg: "svg/langchain.svg",
    png: { 64: "png/langchain-64.png", 128: "png/langchain-128.png", 256: "png/langchain-256.png" },
    wordmarkSvg: "svg/langchain-wordmark.svg",
    wordmarkPng: { 64: "png/langchain-wordmark-64.png", 128: "png/langchain-wordmark-128.png", 256: "png/langchain-wordmark-256.png" },
    onDarkSvg: "svg/langchain-on-dark.svg",
    onDarkPng: { 64: "png/langchain-on-dark-64.png", 128: "png/langchain-on-dark-128.png", 256: "png/langchain-on-dark-256.png" },
    sourceUrl: "https://www.langchain.com/brand-assets"
  },
  "Arize": {
    company: "Arize",
    slug: "arize",
    appId: "arize",
    category: "Agentic Harness",
    categoryId: "agentic_harness",
    iconSvg: "svg/arize.svg",
    png: { 64: "png/arize-64.png", 128: "png/arize-128.png", 256: "png/arize-256.png" },
    wordmarkSvg: "svg/arize-wordmark.svg",
    wordmarkPng: { 64: "png/arize-wordmark-64.png", 128: "png/arize-wordmark-128.png", 256: "png/arize-wordmark-256.png" },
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
    png: { 64: "png/braintrust-64.png", 128: "png/braintrust-128.png", 256: "png/braintrust-256.png" },
    wordmarkSvg: null,
    wordmarkPng: { 64: "png/braintrust-wordmark-64.png", 128: "png/braintrust-wordmark-128.png", 256: "png/braintrust-wordmark-256.png" },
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
    iconSvg: "svg/mulesoft.svg",
    png: { 64: "png/mulesoft-64.png", 128: "png/mulesoft-128.png", 256: "png/mulesoft-256.png" },
    wordmarkSvg: "svg/mulesoft-wordmark.svg",
    wordmarkPng: { 64: "png/mulesoft-wordmark-64.png", 128: "png/mulesoft-wordmark-128.png", 256: "png/mulesoft-wordmark-256.png" },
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
    iconSvg: "svg/cognition.svg",
    png: { 64: "png/cognition-64.png", 128: "png/cognition-128.png", 256: "png/cognition-256.png" },
    wordmarkSvg: "svg/cognition-wordmark.svg",
    wordmarkPng: { 64: "png/cognition-wordmark-64.png", 128: "png/cognition-wordmark-128.png", 256: "png/cognition-wordmark-256.png" },
    onDarkSvg: "svg/cognition-on-dark.svg",
    onDarkPng: { 64: "png/cognition-on-dark-64.png", 128: "png/cognition-on-dark-128.png", 256: "png/cognition-on-dark-256.png" },
    sourceUrl: "https://devin.ai/brand"
  },
  "Factory AI": {
    company: "Factory AI",
    slug: "factory",
    appId: "factory",
    category: "Vertical Agents",
    categoryId: "vertical_agents",
    iconSvg: "svg/factory.svg",
    png: { 64: "png/factory-64.png", 128: "png/factory-128.png", 256: "png/factory-256.png" },
    wordmarkSvg: null,
    wordmarkPng: null,
    onDarkSvg: "svg/factory-on-dark.svg",
    onDarkPng: { 64: "png/factory-on-dark-64.png", 128: "png/factory-on-dark-128.png", 256: "png/factory-on-dark-256.png" },
    sourceUrl: "https://factory.com/icon.svg"
  },
  "Wonderful": {
    company: "Wonderful",
    slug: "wonderful",
    appId: "wonderful",
    category: "Vertical Agents",
    categoryId: "vertical_agents",
    iconSvg: null,
    png: { 64: "png/wonderful-64.png", 128: "png/wonderful-128.png", 256: "png/wonderful-256.png" },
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
    iconSvg: "svg/sierra.svg",
    png: { 64: "png/sierra-64.png", 128: "png/sierra-128.png", 256: "png/sierra-256.png" },
    wordmarkSvg: "svg/sierra-wordmark.svg",
    wordmarkPng: { 64: "png/sierra-wordmark-64.png", 128: "png/sierra-wordmark-128.png", 256: "png/sierra-wordmark-256.png" },
    onDarkSvg: "svg/sierra-on-dark.svg",
    onDarkPng: { 64: "png/sierra-on-dark-64.png", 128: "png/sierra-on-dark-128.png", 256: "png/sierra-on-dark-256.png" },
    sourceUrl: "https://sierra.ai/using-our-brand"
  },
  "Harvey": {
    company: "Harvey",
    slug: "harvey",
    appId: "harvey",
    category: "Vertical Agents",
    categoryId: "vertical_agents",
    iconSvg: "svg/harvey.svg",
    png: { 64: "png/harvey-64.png", 128: "png/harvey-128.png", 256: "png/harvey-256.png" },
    wordmarkSvg: "svg/harvey-wordmark.svg",
    wordmarkPng: { 64: "png/harvey-wordmark-64.png", 128: "png/harvey-wordmark-128.png", 256: "png/harvey-wordmark-256.png" },
    onDarkSvg: "svg/harvey-on-dark.svg",
    onDarkPng: { 64: "png/harvey-on-dark-64.png", 128: "png/harvey-on-dark-128.png", 256: "png/harvey-on-dark-256.png" },
    sourceUrl: "https://www.harvey.ai/press"
  },
};

/** Lookup by curriculum seat id (`player.id`). `appId` in this pack is that id. */
export const logosById: Record<string, CompanyLogo> = Object.fromEntries(
  Object.values(logos).map((logo) => [logo.appId, logo])
);

/** Served from `public/logos`. Pack paths are relative to that folder. */
export const LOGO_DIR = '/logos';

/**
 * Icon SVGs that are wide lockups, not the square symbol. The 48px tile uses the
 * padded PNG for these: that file is the symbol, cropped and given the pack's 10% padding.
 * Anthropic, Wonderful and Braintrust have no icon SVG and use the PNG as well.
 */
const LOCKUP_ICON = new Set(['aws', 'arize', 'cohere', 'coreweave', 'google-cloud', 'mulesoft', 'nvidia', 'sierra']);

export type TileFormat = 'svg' | 'png';

export interface TileMark {
  /** Site path, before the GitHub Pages base path is applied. */
  src: string;
  format: TileFormat;
}

export function logoUrl(relativePath: string): string {
  return `${LOGO_DIR}/${relativePath.replace(/^\//, '')}`;
}

/** The seat's logo, by curriculum id, then by the name shown in the journey. */
export function logoFor(id: string, name?: string): CompanyLogo | undefined {
  return logosById[id] ?? (name ? logos[name] : undefined);
}

/** True when the 48px tile should use the padded PNG instead of the icon SVG. */
export function tileUsesPng(logo: CompanyLogo): boolean {
  return logo.iconSvg === null || LOCKUP_ICON.has(logo.slug);
}

/**
 * The file for the 48px tile. SVG when the icon file is a symbol. PNG when it is
 * missing or a wide lockup. On a dark surface, the on-dark file when the pack has one.
 * A mark with no dark variant stays as published. Do not recolour it.
 */
export function tileMark(logo: CompanyLogo, onDark: boolean): TileMark {
  if (onDark) {
    if (!tileUsesPng(logo) && logo.onDarkSvg) return { src: logoUrl(logo.onDarkSvg), format: 'svg' };
    if (logo.onDarkPng) return { src: logoUrl(logo.onDarkPng[128]), format: 'png' };
  }
  if (!tileUsesPng(logo) && logo.iconSvg) return { src: logoUrl(logo.iconSvg), format: 'svg' };
  return { src: logoUrl(logo.png[128]), format: 'png' };
}

/** The letter the tile shows when a logo is missing or fails to load. Same as the old first letter. */
export function companyInitial(name: string): string {
  return name.slice(0, 1);
}

/**
 * True when a tile fill is dark enough that a black mark would disappear.
 * The journey's layer tints are light pastels, so they stay on the primary mark.
 */
export function isDarkSurface(color: string): boolean {
  const match = /^#([0-9a-f]{6})$/i.exec(color.trim());
  if (!match?.[1]) return false;
  const hex = match[1];
  const channel = (start: number) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  return luminance < 0.4;
}

/** Prefix a public path with the Pages base path (`NEXT_PUBLIC_BASE_PATH`, empty in local dev). */
export function publicAsset(path: string, base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const prefix = base.endsWith('/') ? base.slice(0, -1) : base;
  return `${prefix}${normalized}`;
}

