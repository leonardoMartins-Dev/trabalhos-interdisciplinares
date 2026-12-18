import { renderToStaticMarkup } from "react-dom/server";
import { Children, isValidElement } from "react";
import { describe, expect, it, vi } from "vitest";
import Botao from "../../../components/Botao";
import CalendarioHorarios from "./CalendarioHorarios";

const renderizar = (props = {}) => renderToStaticMarkup(
  <CalendarioHorarios
    mesExibido="2026-11"
    dia="2026-11-15"
    hoje="2026-11-15"
    resumo={{}}
    onSelecionarDia={() => {}}
    onTrocarMes={() => {}}
    onTentarDeNovo={() => {}}
    {...props}
  />
);

const dias = (html) => html.match(/<button[^>]*class="calendario-horarios__dia[^>]*>/g) ?? [];

const elementos = (no) => isValidElement(no)
  ? [no, ...Children.toArray(no.props.children).flatMap(elementos)]
  : [];

describe("CalendarioHorarios", () => {
  it("seleciona o dia e hoje e encaminha as duas direções de navegação", () => {
    const onSelecionarDia = vi.fn();
    const onTrocarMes = vi.fn();
    const arvore = elementos(CalendarioHorarios({
      mesExibido: "2026-11", dia: "2026-11-15", hoje: "2026-11-16", resumo: {},
      onSelecionarDia, onTrocarMes,
    }));
    const botao = (rotulo) => arvore.find((no) => no.props["aria-label"] === rotulo);
    botao("Mês anterior").props.onClick();
    botao("Próximo mês").props.onClick();
    expect(onTrocarMes.mock.calls).toEqual([[-1], [1]]);

    botao("20 de novembro de 2026, 0 livres e 0 reservados").props.onClick();
    arvore.find((no) => no.type === Botao && no.props.children === "Hoje").props.onClick();
    expect(onSelecionarDia.mock.calls).toEqual([["2026-11-20"], ["2026-11-16"]]);
  });

  it("renderiza o mês de domingo a sábado com todos os dias e contagens acessíveis", () => {
    const html = renderizar({ resumo: { "2026-11-15": { livres: 8, reservados: 2 } } });
    expect(html).toContain("novembro de 2026");
    expect(dias(html)).toHaveLength(30);
    expect(html).toMatch(/Dom.*Seg.*Ter.*Qua.*Qui.*Sex.*Sáb/);
    expect(html).toContain('aria-label="15 de novembro de 2026, 8 livres e 2 reservados"');
    expect(html).toContain('aria-label="16 de novembro de 2026, 0 livres e 0 reservados"');
    expect(html).toContain('aria-label="Mês anterior"');
    expect(html).toContain('aria-label="Próximo mês"');
    expect(html).toContain(">Hoje</button>");
  });

  it("distingue hoje, seleção e passado sem desabilitar dias", () => {
    const botoes = dias(renderizar({ dia: "2026-11-16" }));
    expect(botoes[13]).toContain("calendario-horarios__dia--passado");
    expect(botoes[14]).toContain('aria-current="date"');
    expect(botoes[14]).toContain('aria-pressed="false"');
    expect(botoes[15]).toContain('aria-pressed="true"');
    expect(botoes.join("")).not.toContain("disabled");
  });

  it("alinha meses que começam no sábado e inclui 29 de fevereiro bissexto", () => {
    const html = renderizar({ mesExibido: "2028-02" });
    expect(dias(html)).toHaveLength(29);
    expect(html).toContain('aria-label="29 de fevereiro de 2028, 0 livres e 0 reservados"');
    const agosto = renderizar({ mesExibido: "2026-08" });
    expect(dias(agosto)).toHaveLength(31);
    const antesDoPrimeiroDia = agosto.split('class="calendario-horarios__dia')[0];
    expect(antesDoPrimeiroDia.match(/class="calendario-horarios__vazio"/g)).toHaveLength(6);
  });

  it("não anuncia zero como contagem enquanto carrega ou quando a busca falha", () => {
    const carregando = renderizar({ resumo: null });
    expect(carregando).toContain("Carregando o calendário…");
    expect(carregando).not.toContain("0 livres");
    expect(dias(carregando)).toHaveLength(30);
    const erro = renderizar({ resumo: null, falhou: true });
    expect(erro).toContain("Não foi possível carregar o calendário.");
    expect(erro).toContain("Tentar de novo");
    expect(erro).not.toContain("0 livres");
    expect(dias(erro)).toHaveLength(30);
  });
});
