"""Gera o diagrama de classes do VemDoar (versão da Sprint 3).

Saída: Documentacao/DiagramaDeClasses.dot e Documentacao/DiagramaDeClasses.png.
Precisa do Graphviz instalado (comando `dot`). Para gerar de novo:

    python3 Documentacao/gerar-diagrama.py

Para mudar o diagrama, edite as listas CLASSES e RELACOES abaixo.
"""

import html
import pathlib
import subprocess

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DOT = RAIZ / "Documentacao" / "DiagramaDeClasses.dot"
PNG = RAIZ / "Documentacao" / "DiagramaDeClasses.png"

AZUL = "#1E88E5"
AZUL_CLARO = "#E3F2FD"
LARANJA = "#F5A623"
VERDE = "#43A047"
CINZA = "#9E9E9E"
NOVO = "#C62828"  # o que entrou na Sprint 3

# (nome, tipo, estereótipo, atributos, métodos)
# tipo: "C" classe, "A" abstrata, "E" enum, "K" calculada (não vira coleção)
# Um item que começa com "*" é novo na Sprint 3 e sai em vermelho.
CLASSES = [
    ("Usuario", "A", None, ["#nome: String", "#dataNascimento: Date"], []),
    ("Doador", "C", None, [
        "-cpf: String", "-email: String", "-telefone: String",
        "-tipoSanguineo: TipoSanguineo", "-pesoMenor50kg: boolean",
        "*-sexo: Sexo", "-rank: RankDoador = INICIANTE", "-qtdDoacoes: int = 0",
        "*-notificacoesLidasEm: Date",
    ], [
        "+responderPreTriagem(): PreTriagem",
        "+visualizarCampanhas(): List<Campanha>",
        "*+registrarInteracao(campanha: Campanha, tipo: TipoInteracao): void",
        "+agendarDoacao(campanha: Campanha, horario: HorarioDisponivel): Agendamento",
        "+visualizarAgendamentos(): List<Agendamento>",
        "+cancelarAgendamento(agendamento: Agendamento): boolean",
        "*+confirmarPresenca(agendamento: Agendamento): boolean",
        "*+visualizarNotificacoes(): List<Notificacao>",
        "*+visualizarConquistas(): List<Conquista>",
        "*+calcularProximaDoacao(): Date",
    ]),
    ("Funcionario", "C", None, ["-registro: String", "*-cargo: CargoFuncionario"], [
        "+criarCampanha(campanha: Campanha): void",
        "+editarCampanha(campanha: Campanha): void",
        "+excluirCampanha(campanha: Campanha): void",
        "+confirmarAgendamento(agendamento: Agendamento): void",
        "+cancelarAgendamento(agendamento: Agendamento): void",
        "*+acompanharPainel(): List<FunilCampanha>",
    ]),
    ("Enfermeiro", "C", None, [], [
        "+adicionarHorarioDisponivel(horario: HorarioDisponivel): void",
        "+removerHorarioDisponivel(horario: HorarioDisponivel): void",
        "+concluirAgendamento(agendamento: Agendamento): void",
    ]),
    ("Hemocentro", "C", None, [
        "-nome: String", "-cnpj: String", "-email: String", "-telefone: String",
        "-endereco: String", "-localColeta: String",
    ], [
        "*+atualizarDados(telefone: String, endereco: String, localColeta: String): void",
        "*+adicionarFuncionario(funcionario: Funcionario): void",
        "*+removerFuncionario(registro: String): void",
    ]),
    ("Campanha", "C", None, [
        "-nomeCampanha: String", "-descricao: String", "-dataInicio: Date",
        "-dataTermino: Date", "-tiposSanguineosAceitos: List<TipoSanguineo>",
    ], [
        "+calcularStatus(): String", "+calcularPrioridade(): String",
        "*+calcularFunil(): FunilCampanha",
    ]),
    ("HorarioDisponivel", "C", None, ["-data: Date", "-horaInicio: String", "-horaTermino: String"], []),
    ("Agendamento", "C", None, [
        "-data: Date", "-horario: String", "-status: StatusAgendamento",
        "*-presencaConfirmadaEm: Date",
    ], ["+atualizarStatus(novoStatus: StatusAgendamento): void"]),
    ("PreTriagem", "C", None, ["-data: Date", "-resultado: ResultadoPreTriagem"], [
        "+avaliarAptidao(idade: int, pesoMenor50kg: boolean, primeiraDoacao: boolean): ResultadoPreTriagem",
    ]),
    ("InteracaoCampanha", "C", "Sprint 3", ["-tipo: TipoInteracao", "-dia: Date"], []),
    ("Notificacao", "K", "calculada", [
        "tipo: TipoNotificacao", "titulo: String", "texto: String", "criadaEm: Date", "lida: boolean",
    ], []),
    ("Conquista", "K", "calculada", [
        "titulo: String", "descricao: String", "conquistada: boolean", "conquistadaEm: Date", "meta: int",
    ], []),
    ("FunilCampanha", "K", "calculada", [
        "visualizacoes: int", "interesses: int", "agendamentos: int", "concluidos: int",
    ], []),
    ("RankDoador", "E", None, ["INICIANTE", "PRATA", "OURO", "PLATINA", "DIAMANTE", "VETERANO"], []),
    ("TipoSanguineo", "E", None, [
        "A_POSITIVO", "A_NEGATIVO", "B_POSITIVO", "B_NEGATIVO", "AB_POSITIVO",
        "AB_NEGATIVO", "O_POSITIVO", "O_NEGATIVO", "DESCONHECIDO",
    ], []),
    ("StatusAgendamento", "E", None, ["PENDENTE", "CONFIRMADO", "CANCELADO", "CONCLUIDO"], []),
    ("ResultadoPreTriagem", "E", None, ["POSSIVELMENTE_APTO", "INAPTO"], []),
    ("Sexo", "E", "Sprint 3", ["MASCULINO", "FEMININO"], []),
    ("CargoFuncionario", "E", "Sprint 3", ["ENFERMEIRO", "FUNCIONARIO"], []),
    ("TipoInteracao", "E", "Sprint 3", ["VISUALIZACAO", "INTERESSE"], []),
    ("TipoNotificacao", "E", "Sprint 3", ["LEMBRETE_AGENDAMENTO", "CAMPANHA_URGENTE", "PROXIMA_DOACAO", "PODE_DOAR"], []),
]

# (de, para, tipo, rótulo, multiplicidade em "de", multiplicidade em "para")
# tipo: "heranca", "assoc", "comp", "dep"
RELACOES = [
    ("Doador", "Usuario", "heranca", "", "", ""),
    ("Funcionario", "Usuario", "heranca", "", "", ""),
    ("Enfermeiro", "Funcionario", "heranca", "", "", ""),
    ("Hemocentro", "Funcionario", "assoc", "aloca", "1", "1..*"),
    ("Hemocentro", "Campanha", "assoc", "promove", "1", "0..*"),
    ("Funcionario", "Campanha", "assoc", "gerencia", "1", "0..*"),
    ("Enfermeiro", "HorarioDisponivel", "comp", "disponibiliza", "1", "0..*"),
    ("Enfermeiro", "Agendamento", "assoc", "acompanha", "1", "0..*"),
    ("Campanha", "Agendamento", "assoc", "possui", "1", "0..*"),
    ("Agendamento", "HorarioDisponivel", "assoc", "reserva", "0..1", "1"),
    ("Doador", "Agendamento", "assoc", "realiza", "1", "0..*"),
    ("Doador", "PreTriagem", "assoc", "realiza", "1", "0..*"),
    ("Doador", "InteracaoCampanha", "assoc", "registra", "1", "0..*"),
    ("Campanha", "InteracaoCampanha", "assoc", "recebe", "1", "0..*"),
    ("Doador", "Notificacao", "dep", "recebe", "", ""),
    ("Doador", "Conquista", "dep", "alcança", "", ""),
    ("Campanha", "FunilCampanha", "dep", "resume", "", ""),
]

ICONE = {"C": ("C", VERDE), "A": ("A", "#7CB342"), "E": ("E", LARANJA), "K": ("C", CINZA)}


def linha(texto, alinhar="LEFT"):
    novo = texto.startswith("*")
    texto = html.escape(texto.lstrip("*"))
    cor = NOVO if novo else "#212121"
    return f'<TR><TD ALIGN="{alinhar}" BALIGN="LEFT"><FONT COLOR="{cor}">{texto}</FONT></TD></TR>'


def no(nome, tipo, estereotipo, atributos, metodos):
    letra, cor_icone = ICONE[tipo]
    cabecalho_cor = CINZA if tipo == "K" else AZUL
    titulo = f"<I>{nome}</I>" if tipo == "A" else nome
    if estereotipo:
        titulo += f'<BR/><FONT POINT-SIZE="10">«{estereotipo}»</FONT>'
    partes = [
        '<TABLE BORDER="1" CELLBORDER="0" CELLSPACING="0" CELLPADDING="4" COLOR="#1565C0" BGCOLOR="white">',
        f'<TR><TD BGCOLOR="{cabecalho_cor}"><FONT COLOR="white"><B>'
        f'<FONT COLOR="{cor_icone}">●</FONT> {letra} · {titulo}</B></FONT></TD></TR>',
    ]
    corpo = [linha(a) for a in atributos] or ['<TR><TD> </TD></TR>']
    partes.append('<TR><TD><TABLE BORDER="0" CELLBORDER="0" CELLSPACING="0" CELLPADDING="1">' + "".join(corpo) + "</TABLE></TD></TR>")
    if metodos:
        partes.append('<HR/>')
        partes.append('<TR><TD><TABLE BORDER="0" CELLBORDER="0" CELLSPACING="0" CELLPADDING="1">' + "".join(linha(m) for m in metodos) + "</TABLE></TD></TR>")
    partes.append("</TABLE>")
    return f'  {nome} [label=<{"".join(partes)}>];'


def aresta(de, para, tipo, rotulo, mult_de, mult_para):
    attrs = []
    if tipo == "heranca":
        attrs += ['arrowhead=empty', 'arrowsize=1.4']
    elif tipo == "comp":
        attrs += ['dir=both', 'arrowtail=diamond', 'arrowhead=none']
    elif tipo == "dep":
        attrs += ['style=dashed', 'arrowhead=vee', f'color="{CINZA}"']
    else:
        attrs += ['arrowhead=none']
    if rotulo:
        attrs.append(f'label="{rotulo} ›"')
    if mult_de:
        attrs.append(f'taillabel="{mult_de}"')
    if mult_para:
        attrs.append(f'headlabel="{mult_para}"')
    return f'  {de} -> {para} [{", ".join(attrs)}];'


def gerar():
    linhas = [
        "// Gerado por Documentacao/gerar-diagrama.py. Edite o script, não este arquivo.",
        "digraph VemDoar {",
        '  graph [rankdir=BT, splines=true, nodesep=0.5, ranksep=0.8, bgcolor="#F8F8F8", pad=0.4,',
        '         fontname="Helvetica", labelloc=t, fontsize=22,',
        '         label=<<B>VemDoar · Diagrama de classes</B><BR/><FONT POINT-SIZE="13">Sprint 3 · em vermelho, o que entrou nesta sprint · «calculada»: montada na tela, não vira coleção</FONT>>];',
        '  node [shape=plain, fontname="Helvetica", fontsize=12];',
        f'  edge [fontname="Helvetica", fontsize=11, color="{AZUL}", penwidth=2, labelfontsize=11, labelfontcolor="#212121", fontcolor="#212121"];',
    ]
    linhas += [no(*c) for c in CLASSES]
    enums = [c[0] for c in CLASSES if c[1] == "E"]
    linhas.append("  { rank=max; " + "; ".join(enums[:4]) + "; }")
    linhas.append("  { rank=min; " + "; ".join(enums[4:]) + "; }")
    linhas += [aresta(*r) for r in RELACOES]
    linhas.append("}")
    DOT.write_text("\n".join(linhas) + "\n", encoding="utf-8")
    subprocess.run(["dot", "-Tpng", "-Gdpi=110", str(DOT), "-o", str(PNG)], check=True)
    print(f"ok: {DOT.relative_to(RAIZ)} e {PNG.relative_to(RAIZ)}")


if __name__ == "__main__":
    gerar()
