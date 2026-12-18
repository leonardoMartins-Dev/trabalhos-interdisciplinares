// Ícones desenhados em SVG, todos com o mesmo traço (24×24, linha 1.75).
// Uso: <Icone nome="olho" />. O ícone é decorativo (aria-hidden): o texto ao
// lado, ou o aria-label do botão, é que diz o que ele significa.

const CAMINHOS = {
  olho: (
    <>
      <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  olhoFechado: (
    <>
      <path d="M10.73 5.08A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13.2 13.2 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.39-1.61" />
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="m2 2 20 20" />
    </>
  ),
  alerta: (
    <>
      <circle cx="12" cy="12" r="9.25" />
      <path d="M12 7.75v5" />
      <path d="M12 16.25h.01" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9.25" />
      <path d="M12 16.25v-5" />
      <path d="M12 7.75h.01" />
    </>
  ),
  sucesso: (
    <>
      <circle cx="12" cy="12" r="9.25" />
      <path d="m8.5 12.25 2.5 2.5 4.5-5" />
    </>
  ),
  check: <path d="M20 6 9 17l-5-5" />,
  ponto: <circle cx="12" cy="12" r="3" />,
  relogio: (
    <>
      <circle cx="12" cy="12" r="9.25" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  fechar: (
    <>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </>
  ),
  sair: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
  // Telas de campanha
  filtro: <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" />,
  local: (
    <>
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  voltar: (
    <>
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </>
  ),
  compartilhar: (
    <>
      <path d="M12 15V3" />
      <path d="m17 8-5-5-5 5" />
      <path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" />
    </>
  ),
  editar: (
    <>
      <path d="M12 20h9" />
      <path d="M16.38 3.62a2.12 2.12 0 0 1 3 3L7.37 18.63 3 20l1.37-4.37Z" />
    </>
  ),
  lixeira: (
    <>
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  avancar: (
    <>
      <path d="m12 5 7 7-7 7" />
      <path d="M5 12h14" />
    </>
  ),
  mais: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  estrela: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
  pessoa: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-3.9 3.6-7 8-7s8 3.1 8 7" />
    </>
  ),
  // Notificações (Gabriel Mota, Sprint 3)
  sino: (
    <>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </>
  ),
  calendario: (
    <>
      <rect x="3" y="4.5" width="18" height="16.5" rx="2" />
      <path d="M16 2.5v4M8 2.5v4M3 10h18" />
    </>
  ),
  gota: <path d="M12 2.75s6.25 6.9 6.25 11.5a6.25 6.25 0 0 1-12.5 0C5.75 9.65 12 2.75 12 2.75Z" />,
  // Selos das conquistas do doador
  raio: <path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z" />,
  coracao: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />,
  medalha: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="m8 14-2 8 6-3 6 3-2-8M10 9l1.5 1.5L14 8" />
    </>
  ),
  trofeu: (
    <>
      <path d="M7 3h10v6a5 5 0 0 1-10 0V3ZM7 5H3v3a4 4 0 0 0 4 4M17 5h4v3a4 4 0 0 1-4 4M12 14v7M8 21h8" />
    </>
  ),
  cadeado: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </>
  ),
};

export default function Icone({ nome, tamanho = 20, className = "" }) {
  return (
    <svg
      className={`icone ${className}`.trim()}
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {CAMINHOS[nome]}
    </svg>
  );
}
