# Diako App – Wireframes (conceituais em Mermaid)

As representações abaixo são conceituais para orientar layout e conteúdo.

## Home
![Diagrama 1 - wireframes](./img/wireframes-diagram-1.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
flowchart TB
    subgraph HOME[Home]
      NTF[Card: Voce tem X solicitacoes pendentes\nAcesse a central para aceitar ou recusar]
      PROX[Card: Proxima participacao agendada\nReuniao + Data + Tipo]
      LIMPEZA[Card: Proxima limpeza]
    end

    NTF --> NOTIFS[Central de Notificacoes]
    PROX --> REUNIOES[Reunioes]

```

</details>

## Reuniões (próximas 3)
![Diagrama 2 - wireframes](./img/wireframes-diagram-2.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
flowchart TB
  subgraph REU[Reunioes]
    SEG[Segmento: Anterior · Atual · Proxima]
    R1[Reuniao 1 - data/hora - tipo]
    R2[Reuniao 2 - data/hora - tipo]
    R3[Reuniao 3 - data/hora - tipo]
  end

  R1 --> DET1[Categorias > Tipos > Nomes atribuidos]
  R2 --> DET2[Categorias > Tipos > Nomes atribuidos]
  R3 --> DET3[Categorias > Tipos > Nomes atribuidos]

```

</details>

## Designações
![Diagrama 3 - wireframes](./img/wireframes-diagram-3.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
flowchart TB
  subgraph DESIG[Minhas Designacoes]
    FILT[Filtros: Tipo / Data]
    L[Lista crescente por data]
  end

  L --> ITM[Item: Tipo + Data + Categoria]

```

</details>

## Notificações
![Diagrama 4 - wireframes](./img/wireframes-diagram-4.png)

<details><summary>Código fonte (Mermaid)</summary>

```text
flowchart TB
  subgraph NOTIFS[Central de Notificacoes]
    N1[Card: Tipo - Data - Categoria\nBotoes: Aceitar e Recusar]
    N2[Card: Tipo - Data - Categoria\nBotoes: Aceitar e Recusar]
  end

  N1 --> APIA[POST aceitar]
  N1 --> APIR[POST recusar]

```

</details>
