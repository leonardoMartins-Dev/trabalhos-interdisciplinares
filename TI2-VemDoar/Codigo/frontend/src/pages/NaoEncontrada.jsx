import { Link } from "react-router-dom";
import Logo from "../components/Logo";

const estilo = {
  display: "grid",
  placeItems: "center",
  alignContent: "center",
  gap: "1rem",
  minHeight: "100dvh",
  padding: "1.5rem",
  textAlign: "center",
};

export default function NaoEncontrada() {
  return (
    <main style={estilo}>
      <title>Página não encontrada · VemDoar</title>
      <Logo />
      <h1 style={{ fontSize: "var(--titulo-md)", letterSpacing: "-0.03em" }}>
        Página não encontrada
      </h1>
      <p style={{ color: "var(--cor-tinta-suave)" }}>
        O endereço pode ter mudado. <Link to="/login">Voltar para o login</Link>
      </p>
    </main>
  );
}
