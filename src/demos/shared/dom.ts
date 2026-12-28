/** Busca obrigatória: se o HTML da demonstração mudar, o erro aponta o seletor que sumiu. */
export function find<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Elemento não encontrado na demonstração: ${selector}`);
  return element;
}

export function findAll<T extends Element = HTMLElement>(root: ParentNode, selector: string): T[] {
  return [...root.querySelectorAll<T>(selector)];
}

/** Troca os marcadores @@arquivo do HTML pelo endereço gerado no build. */
export function withAssets(markup: string, assets: Record<string, string>): string {
  const byName = new Map(Object.entries(assets).map(([path, url]) => [path.split("/").pop(), url]));
  return markup.replace(/@@([\w.-]+\.(?:webp|svg))/g, (_, name: string) => {
    const url = byName.get(name);
    if (!url) throw new Error(`Imagem da demonstração sem arquivo: ${name}`);
    return url;
  });
}
