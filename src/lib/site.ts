export const site = {
  name: "LotmhPulse",
  url: (process.env.SITE_URL || "https://lotmhubpulse.lotmhub.com.br").replace(
    /\/$/,
    "",
  ),
  description:
    "Consulte o status de serviços de tecnologia, componentes e incidentes. GitHub, Claude, OpenAI, Cloudflare e outras plataformas, sem login.",
  language: "pt-BR",
};
const origin = new URL(site.url);
if (
  !["http:", "https:"].includes(origin.protocol) ||
  origin.pathname !== "/" ||
  origin.search ||
  origin.hash ||
  origin.username ||
  origin.password
)
  throw new Error(
    "SITE_URL deve ser uma origem HTTP(S), sem caminho, credenciais ou parâmetros.",
  );
export function absoluteUrl(path = "/") {
  return new URL(path, site.url).toString();
}
