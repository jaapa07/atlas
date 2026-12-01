/** Inline SVG UI icons: one ink weight (2.6), round caps, 32×32 grid, palette shared with the art. */
const wrap = (body: string, vb = '0 0 32 32'): string =>
  `<svg class="ico" viewBox="${vb}" aria-hidden="true" fill="none" stroke="#2a2230" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const ICONS: Record<string, string> = {
  vigor: wrap('<path d="M16 28C8 22 3 17 4 11C5 6 11 5 16 10C21 5 27 6 28 11C29 17 24 22 16 28Z" fill="#e2483a"/><path d="M9 11C9.5 9 11 8 12.5 8.3" stroke="#f7b2a8"/>'),
  tinta: wrap('<path d="M10 6H22V10C25 11 27 14 27 18V26C27 27 26 28 25 28H7C6 28 5 27 5 26V18C5 14 7 11 10 10Z" fill="#d7e6ee"/><path d="M6 19C11 17 21 21 26 18V26C26 27 25 27.5 25 27.5H7C6 27.5 6 27 6 26Z" fill="#24315c" stroke="none"/><rect x="11" y="3" width="10" height="4" rx="1" fill="#2a2230"/>'),
  nanquim: wrap('<path d="M16 4C20 10 24 14 24 19C24 24 20 28 16 28C12 28 8 24 8 19C8 14 12 10 16 4Z" fill="#1d2a4d"/><path d="M12 20C12 17.5 13 16 14.5 15" stroke="#6f8fcf"/>'),
  folhas: wrap('<path d="M16 3C24 7 27 16 22 24C19 28 16 29 16 29C16 29 13 28 10 24C5 16 8 7 16 3Z" fill="#e7b93c"/><path d="M16 7V28M16 14L21 11M16 19L11 16M16 23L21 20"/>'),
  marcos: wrap('<path d="M8 29V4" stroke-width="3"/><path d="M8 5H24L20 10L24 15H8Z" fill="#c23b2e"/><path d="M4 29H14"/>'),
  selos: wrap('<circle cx="16" cy="16" r="11" fill="#f4ecd6"/><circle cx="16" cy="16" r="7" stroke="#c23b2e" stroke-width="2.2"/><path d="M16 11L18 16L16 21L14 16Z" fill="#c23b2e" stroke="#c23b2e" stroke-width="1"/>'),
  pena: wrap('<path d="M22 3L28 9L13 24L7 25L8 19Z" fill="#24315c"/><path d="M8 19L13 24" stroke="#d8b04a" stroke-width="3"/><path d="M7 25L4 28"/><path d="M19 6L25 12" stroke="#d8b04a" stroke-width="2"/>'),
  carimbo: wrap('<rect x="11" y="3" width="10" height="9" rx="4" fill="#9a6a3c"/><rect x="13" y="12" width="6" height="6" fill="#7a4f33"/><rect x="5" y="18" width="22" height="6" rx="1.5" fill="#d8b04a"/><path d="M6 28H26" stroke="#c23b2e" stroke-width="3"/>'),
  tecnica: wrap('<path d="M4 26C10 18 16 22 22 12" stroke="#24315c" stroke-width="3.4"/><path d="M22 4L24 9L29 10L24 12L22 17L20 12L15 10L20 9Z" fill="#f6d35a"/>'),
  itens: wrap('<path d="M7 11H25L27 28H5Z" fill="#a36d48"/><path d="M11 11C11 5 21 5 21 11"/><path d="M13 17H19" stroke="#f4ecd6"/>'),
  tatica: wrap('<circle cx="16" cy="16" r="12" fill="#f4ecd6"/><path d="M16 5L19 16L16 27L13 16Z" fill="#c23b2e"/><path d="M16 16L13 16L16 27Z" fill="#24315c"/><circle cx="16" cy="16" r="2" fill="#2a2230"/>'),
  cha: wrap('<path d="M5 12H23V19C23 24 19 27 14 27C9 27 5 24 5 19Z" fill="#f4ecd6"/><path d="M23 14C28 14 28 21 23 21"/><path d="M8 14C11 15 17 15 20 14" stroke="#9ab86a" stroke-width="3"/><path d="M11 4C10 6 12 7 11 9M16 4C15 6 17 7 16 9"/>'),
  tinteiro: wrap('<path d="M9 9H23V12C26 13 27 16 27 19V26H5V19C5 16 6 13 9 12Z" fill="#d7e6ee"/><path d="M6 20C11 18 21 22 26 19V26H6Z" fill="#24315c" stroke="none"/><rect x="11" y="5" width="10" height="4" fill="#2a2230"/><path d="M12 16H20" stroke="#f4ecd6"/>'),
  borracha: wrap('<path d="M4 18L16 8L28 16L16 26Z" fill="#f2a7a7"/><path d="M10 13L22 21" stroke="#3f63a8" stroke-width="4"/>'),
  bolinha: wrap('<path d="M16 4C23 4 28 9 28 16C28 23 23 28 16 28C9 28 4 23 4 16C4 9 9 4 16 4Z" fill="#f4ecd6"/><path d="M9 11L15 14L12 20M18 8L19 15L25 17M14 23L19 19L22 24"/>'),
  sanfona: wrap('<path d="M3 22L8 10L13 22L18 10L23 22L28 10" fill="none" stroke="#24315c" stroke-width="3"/><path d="M3 26H29" stroke="#c23b2e"/>'),
  bussola: wrap('<circle cx="16" cy="16" r="12" fill="#f4ecd6"/><circle cx="16" cy="16" r="6" stroke="#c23b2e"/><path d="M16 2V8M16 24V30M2 16H8M24 16H30" stroke="#c23b2e"/>'),
  pagina: wrap('<path d="M7 4H25V28L21 26L17 28L13 26L9 28L7 27Z" fill="#f4ecd6"/><path d="M11 17C14 13 18 20 22 14" stroke="#5f86a8"/><circle cx="20" cy="9" r="2.4" stroke="#c23b2e"/>'),
  salvar: wrap('<path d="M11 3H21V27L16 22L11 27Z" fill="#c23b2e"/><circle cx="16" cy="12" r="3" fill="#f4ecd6"/>'),
  defender: wrap('<path d="M6 5C12 7 20 7 26 5C28 14 25 23 16 28C7 23 4 14 6 5Z" fill="#dff0f2"/>'),
  fugir: wrap('<path d="M6 16H24M18 9L25 16L18 23" stroke-width="3.2"/>'),
  examinar: wrap('<circle cx="13" cy="13" r="8" fill="#dff0f2"/><path d="M19 19L28 28" stroke-width="4"/>'),
  equipe: wrap('<circle cx="11" cy="10" r="5" fill="#efdcb6"/><path d="M3 27C3 20 7 17 11 17C15 17 19 20 19 27Z" fill="#d9993f"/><path d="M22 6L24 11L29 12L24 14L22 19L20 14L15 12L20 11Z" fill="#e2483a"/>'),
  atlas: wrap('<path d="M3 7C8 5 12 5 16 8C20 5 24 5 29 7V26C24 24 20 24 16 27C12 24 8 24 3 26Z" fill="#f4ecd6"/><path d="M16 8V27"/><path d="M7 15C9 12 11 18 13 14M20 13L25 18" stroke="#5f86a8"/>'),
  diario: wrap('<rect x="6" y="3" width="20" height="26" rx="2" fill="#26386a"/><path d="M10 9H22M10 14H20M10 19H18" stroke="#f4ecd6"/>'),
  opcoes: wrap('<circle cx="16" cy="16" r="5" fill="#f4ecd6"/><path d="M16 3V8M16 24V29M3 16H8M24 16H29M7 7L10.5 10.5M21.5 21.5L25 25M25 7L21.5 10.5M10.5 21.5L7 25"/>'),
  seta: wrap('<path d="M6 16H26M18 8L26 16L18 24" stroke-width="3.4" stroke="#c23b2e"/>'),
  alvo: wrap('<path d="M16 3L22 14H10Z" fill="#c23b2e"/><path d="M16 14V29" stroke-width="3"/>'),
  bolo: wrap('<path d="M4 18C4 12 9 9 16 9C23 9 28 12 28 18V24H4Z" fill="#e7b93c"/><path d="M4 18C10 21 22 21 28 18" stroke="#b9772d"/><path d="M10 8C11 5 13 5 14 8M18 7C19 4 21 4 22 7" stroke="#6f8f55"/>'),
  remendo: wrap('<rect x="5" y="9" width="22" height="14" rx="3" fill="#e9d7a8" transform="rotate(-12 16 16)"/><path d="M10 12L22 20M14 10L24 16" stroke="#c69a5c" stroke-dasharray="2 2"/>'),
  confete: wrap('<path d="M8 28L12 10L22 14Z" fill="#c23b2e"/><circle cx="22" cy="6" r="2.4" fill="#3f63a8"/><circle cx="27" cy="12" r="2" fill="#e7c77a"/><path d="M18 4L20 6M26 4L25 7" stroke="#6f8f55"/>'),
  vagaluz: wrap('<rect x="9" y="8" width="14" height="20" rx="4" fill="#fff2b0"/><rect x="10" y="4" width="12" height="5" fill="#7a4f33"/><circle cx="16" cy="18" r="4" fill="#ffd23f"/>'),
  retalho: wrap('<path d="M5 8L25 5L27 22L18 27L6 24Z" fill="#d8c7a0"/><path d="M8 10L23 8M8 15L24 13M9 20L20 18" stroke="#8d7a58"/><circle cx="22" cy="22" r="3" fill="#c23b2e"/>'),
  envelope: wrap('<rect x="4" y="8" width="24" height="17" rx="2" fill="#f4ecd6"/><path d="M4 9L16 18L28 9"/><circle cx="16" cy="18" r="2.6" fill="#c23b2e"/>'),
  oculos: wrap('<path d="M3 15H11L10 21C8 23 5 23 4 21Z M21 15H29L28 21C26 23 23 23 22 21Z" fill="#dff0f2"/><path d="M11 16C13 14 19 14 21 16" stroke="#c9a85a"/>'),
  emblemas: wrap('<circle cx="16" cy="14" r="9" fill="#d8b04a"/><path d="M11 22L9 30L16 27L23 30L21 22" fill="#c23b2e"/><path d="M16 9L18 14L16 19L14 14Z" fill="#f4ecd6"/>'),
};

export const icon = (k: string): string => ICONS[k] ?? ICONS.tecnica;
