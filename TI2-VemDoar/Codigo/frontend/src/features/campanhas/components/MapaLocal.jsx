import Icone from "../../../components/Icone";
import "./MapaLocal.css";

/**
 * Mapa de um endereço (Google Maps embutido, sem chave de API: ele mesmo procura o endereço).
 * Sem endereço, mostra um aviso no lugar do mapa em vez de um mapa vazio.
 *
 * Limite conhecido: este tipo de mapa mostra um endereço só. Um mapa com um marcador por
 * campanha pede latitude/longitude guardadas no hemocentro (ver localizacaoService.js).
 */
export default function MapaLocal({ endereco, titulo }) {
  const texto = endereco?.trim();

  if (!texto) {
    return (
      <div className="mapa-local mapa-local--vazio" role="status">
        <Icone nome="local" tamanho={24} />
        <p>O endereço deste hemocentro não foi informado.</p>
      </div>
    );
  }

  return (
    <iframe
      className="mapa-local"
      title={titulo}
      src={`https://www.google.com/maps?q=${encodeURIComponent(texto)}&output=embed`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
}
