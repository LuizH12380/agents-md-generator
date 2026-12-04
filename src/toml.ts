/**
 * Leitura mínima de TOML: só o suficiente para achar seções e chaves simples
 * (`chave = "valor"`). Não é um parser completo — ver ADR 0001.
 */
export interface MiniToml {
  sections: Set<string>;
  get(section: string, key: string): string | undefined;
}

export function parseMiniToml(text: string): MiniToml {
  const sections = new Set<string>();
  const values = new Map<string, string>();
  let current = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line === "" || line.startsWith("#")) continue;
    const header = /^\[\[?([^\]]+)\]\]?$/.exec(line);
    if (header?.[1]) {
      current = header[1].trim();
      sections.add(current);
      continue;
    }
    const kv = /^([A-Za-z0-9_.-]+)\s*=\s*"([^"]*)"/.exec(line);
    if (kv?.[1] && kv[2] !== undefined) values.set(`${current}\u0000${kv[1]}`, kv[2]);
  }
  return {
    sections,
    get: (section, key) => values.get(`${section}\u0000${key}`),
  };
}

/** Verdadeiro se existe a seção ou alguma subseção dela (ex.: `tool.pytest.ini_options`). */
export function hasSection(toml: MiniToml, prefix: string): boolean {
  for (const s of toml.sections) {
    if (s === prefix || s.startsWith(`${prefix}.`)) return true;
  }
  return false;
}
