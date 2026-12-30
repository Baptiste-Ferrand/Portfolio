export interface Definition {
  term: string
  text: string
}

/** Un paragraphe, ou une liste de puces (simples ou terme + explication). */
export type ContentBlock = string | Array<string | Definition>
