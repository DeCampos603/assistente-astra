/**
 * Aba "Curiosidades e ajuda": tutoriais por modelo, resumidos com palavras próprias
 * a partir do manual do proprietário (com a página de referência) e nunca copiados.
 * Os manuais GM dos dois carros têm a mesma estrutura; `guiaGM` monta os tópicos comuns
 * e cada modelo informa só o que muda (locais, capacidades, pressões, ficha técnica).
 */

export const CATEGORIAS_AJUDA = ['Emergência', 'Dia a dia', 'Luzes do painel', 'Curiosidades'] as const;
export type CategoriaAjuda = (typeof CATEGORIAS_AJUDA)[number];

export interface TopicoAjuda {
  id: string;
  categoria: CategoriaAjuda;
  titulo: string;
  texto?: string;
  passos?: readonly string[];
  dicas?: readonly string[];
  /** Página do manual (ex.: "9-2"). */
  pagina?: string;
}

export interface GuiaModelo {
  /** id do catálogo de manutenção a que o guia se aplica. */
  catalogo: string;
  fonte: string;
  topicos: readonly TopicoAjuda[];
}

/** O que muda entre os manuais GM. Campos de texto entram direto nas frases. */
interface DadosModelo {
  catalogo: string;
  fonte: string;
  triangulo: string;
  ferramentas: string;
  pontosMacaco: string;
  ganchoDianteiro: string;
  rebocarOutro: string;
  capo: string;
  fusiveis: readonly string[];
  extintor: string;
  travaCriancas: string;
  destravarComChave: string;
  tampaCombustivel: string;
  etiquetaPressao: string;
  pressoes: readonly string[];
  lampadas: readonly string[];
  potenciaLampadas: string;
  avisoRevisao: string;
  capacidades: readonly string[];
  ficha: readonly string[];
  extras?: readonly TopicoAjuda[];
}

function guiaGM(d: DadosModelo): GuiaModelo {
  const topicos: TopicoAjuda[] = [
    // Emergência
    {
      id: 'pneu', categoria: 'Emergência', titulo: 'Trocar um pneu furado', pagina: '9-1 a 9-4',
      texto: `${d.ferramentas} ${d.triangulo}`,
      passos: [
        'Pare em local plano e seguro, ligue o pisca-alerta e puxe o freio de mão.',
        'Engate a 1ª ou a ré (no automático, alavanca em P) e coloque o triângulo bem atrás do carro.',
        'Calce a roda na diagonal oposta à que vai trocar (pedra ou bloco de madeira).',
        'Tire a calota ou as capas dos parafusos e afrouxe cada parafuso meia volta, com o carro ainda no chão.',
        `${d.pontosMacaco} Encaixe o macaco no ponto mais próximo da roda, com a base apoiada no chão.`,
        'Levante girando a chave de roda no macaco, troque a roda e coloque os parafusos sem apertar tudo.',
        'Abaixe o carro e aperte os parafusos em cruz. Leve o pneu furado para consertar e balancear logo.',
      ],
      dicas: [
        'Nunca fique embaixo do carro apoiado só no macaco, nem deixe o motor ligado.',
        'Se o estepe for diferente dos outros pneus, rode no máximo 100 km com ele e não use no rodízio.',
        'Na oficina, o elevador deve apoiar só nos pontos próprios, com borracha. Nunca no cárter ou nos braços da suspensão.',
      ],
    },
    {
      id: 'chupeta', categoria: 'Emergência', titulo: 'Bateria arriada: partida com cabos (chupeta)', pagina: '9-12 e 9-13',
      passos: [
        'Confira que as duas baterias são de 12 V e que os carros não se encostam.',
        'Desligue a ignição e tudo que for elétrico (o rádio pode queimar). Freio de mão puxado e câmbio em ponto morto (P no automático).',
        'Cabo vermelho: positivo (+) da bateria boa no positivo (+) da bateria arriada.',
        'Cabo preto: negativo (–) da bateria boa num ponto de metal do motor do carro arriado, a uns 30 cm da bateria e longe de peças que giram.',
        'Dê a partida no carro arriado. O carro que ajuda pode ficar ligado.',
        'Retire os cabos na ordem inversa.',
      ],
      dicas: [
        'Não dê partida empurrando nem rebocando: estraga o catalisador.',
        'Nunca dê partida com um carregador de bateria ligado: queima a parte eletrônica.',
        'Vai deixar o carro parado 30 dias ou mais? Solte o cabo negativo da bateria.',
        'Ao soltar a bateria, tire primeiro o negativo; ao ligar, primeiro o positivo.',
      ],
    },
    {
      id: 'superaquecimento', categoria: 'Emergência', titulo: 'Motor esquentando', pagina: '9-7 a 9-10',
      texto: 'Se o ponteiro da temperatura for para a faixa vermelha:',
      passos: [
        'Saindo vapor: desligue o motor, saia do carro e espere esfriar antes de abrir o capô.',
        'Sem vapor: desligue o ar-condicionado e rode numa marcha mais longa, com o motor em rotação baixa, por cerca de 1 minuto.',
        'Se normalizar, siga devagar por uns 10 minutos. Se não, pare e deixe em marcha lenta parado por 2 a 3 minutos.',
        'Continuou quente: desligue e espere esfriar. Com o motor frio, confira o nível do reservatório de expansão e se a ventoinha liga.',
        'Nível baixo sem vazamento visível: complete com aditivo alaranjado (35% a 50%) e água potável, e procure uma oficina.',
      ],
      dicas: [
        'Nunca abra a tampa do reservatório com o motor quente: o líquido sai fervendo sob pressão.',
        'Se houver vazamento, não ligue o motor.',
      ],
    },
    {
      id: 'reboque', categoria: 'Emergência', titulo: 'Guincho e reboque', pagina: '9-5 e 9-6',
      texto: `Prefira guincho de plataforma ou com apoio para as rodas. ${d.ganchoDianteiro}`,
      passos: [
        'Use cambão (barra rígida), nunca corda ou cabo.',
        'Câmbio em ponto morto (N no automático) e chave na posição II, para destravar o volante e manter luz de freio, buzina e limpador funcionando.',
        'Freio e direção ficam bem mais pesados com o motor desligado. Feche os vidros para não entrar fumaça.',
      ],
      dicas: [
        'Câmbio automático: não pode ser rebocado com as rodas da frente no chão. Danifica a transmissão.',
        d.rebocarOutro,
      ],
    },
    {
      id: 'fusiveis', categoria: 'Emergência', titulo: 'Fusíveis e relés', pagina: '9-14 a 9-18',
      passos: d.fusiveis,
      dicas: [
        'Fusível queimado tem o filete interno partido. Desligue o circuito antes de trocar e use um de mesma amperagem.',
        'Cores: marrom 7,5 A, vermelho 10 A, azul 15 A, amarelo 20 A, verde 30 A, laranja 40 A.',
        'Se queimar de novo, há curto ou sobrecarga: leve à oficina em vez de pôr um fusível maior.',
      ],
    },
    {
      id: 'extintor', categoria: 'Emergência', titulo: 'Extintor de incêndio', pagina: '9-27',
      texto: `${d.extintor} Em caso de fogo, pare, desligue o motor e use conforme o rótulo do extintor.`,
      dicas: ['Confira de vez em quando o ponteiro na faixa verde, o lacre e a validade.'],
    },
    // Dia a dia
    {
      id: 'capo', categoria: 'Dia a dia', titulo: 'Abrir o capô', pagina: '9-6', texto: d.capo,
      dicas: ['Para fechar, abaixe devagar e solte de uma pequena altura; depois tente erguer para conferir se travou.'],
    },
    {
      id: 'oleo', categoria: 'Dia a dia', titulo: 'Conferir o óleo do motor', pagina: '13-2',
      passos: [
        'Carro no plano, motor quente e desligado. Espere pelo menos 2 minutos.',
        'Puxe a vareta, limpe, coloque até o fim e puxe de novo.',
        'O nível deve ficar entre as marcas de mínimo e máximo. Complete só se estiver no mínimo ou abaixo, com o mesmo óleo da última troca.',
      ],
      dicas: [
        'Confira toda semana ou antes de viajar. Consumir até 0,8 litro a cada 1.000 km é considerado normal pelo manual.',
        'Óleo acima do máximo também faz mal: aumenta o consumo e suja as velas.',
      ],
    },
    {
      id: 'arrefecimento', categoria: 'Dia a dia', titulo: 'Água do radiador (líquido de arrefecimento)', pagina: '13-4',
      passos: [
        'Confira toda semana, com o carro no plano e o motor frio.',
        'O nível fica entre MIN e MAX do reservatório de expansão.',
        'Para completar: aditivo de longa duração alaranjado, de 35% a 50%, e o resto água potável.',
      ],
      dicas: [
        'Não misture o aditivo alaranjado com o verde (convencional): forma uma borra que entope o sistema.',
        'Se precisar completar com frequência, há vazamento. Procure uma oficina.',
      ],
    },
    {
      id: 'partida_frio', categoria: 'Dia a dia', titulo: 'Tanquinho de gasolina da partida a frio', pagina: '13-6',
      texto: 'O carro flex usa um reservatório pequeno de gasolina, no cofre do motor, para pegar com etanol em dia frio.',
      passos: [
        'Com o motor desligado, abra o capô e gire a tampa do reservatório no sentido anti-horário.',
        'Complete com gasolina aditivada até a marca e feche girando no sentido horário.',
      ],
      dicas: ['Confira toda semana, principalmente se você abastece só com etanol.'],
    },
    {
      id: 'abastecer', categoria: 'Dia a dia', titulo: 'Abastecer', pagina: '13-5 e 13-6',
      texto: d.tampaCombustivel,
      dicas: [
        'Pare no primeiro desarme da bomba. Completar até a boca encharca o filtro de vapores (cânister).',
        'Flex aceita etanol e gasolina em qualquer proporção.',
        'Se o carro fica parado mais de 2 semanas ou você não usa combustível aditivado, o manual sugere um frasco de aditivo para flex a cada 4 tanques.',
      ],
    },
    {
      id: 'pneus', categoria: 'Dia a dia', titulo: 'Calibragem e desgaste dos pneus', pagina: '12-6 e 13-10',
      texto: `Calibre com os pneus frios, toda semana e antes de viajar, incluindo o estepe. ${d.etiquetaPressao}`,
      passos: d.pressoes,
      dicas: [
        'Viagem longa em velocidade alta por mais de 1 hora: some 2 libras em cada pneu.',
        'Troque com sulcos perto de 3 mm. O mínimo legal é 1,6 mm (marca TWI no ombro do pneu).',
        'Rodízio a cada 10.000 km no máximo. Estepe parado há 6 anos só para emergência, e devagar.',
        'Não esvazie o pneu depois da viagem: o aumento de pressão com o calor é normal.',
      ],
    },
    {
      id: 'freio', categoria: 'Dia a dia', titulo: 'Fluido e pastilhas de freio', pagina: '13-9',
      texto: 'Confira o nível do fluido uma vez por mês: fica entre MAX e MIN do reservatório.',
      dicas: [
        'Não complete o fluido por conta própria: o nível desce conforme as pastilhas gastam. Nível baixo é sinal para revisar os freios.',
        'Se a luz do freio acender em frenagens fortes ou curvas, as pastilhas estão com cerca de 70% de desgaste.',
        'Pastilhas novas: evite frenagens fortes nos primeiros 300 km.',
      ],
    },
    {
      id: 'lampadas', categoria: 'Dia a dia', titulo: 'Trocar lâmpadas', pagina: '9-19 a 9-21',
      passos: d.lampadas,
      dicas: [
        'Não toque no vidro da lâmpada nova: a gordura da pele queima a lâmpada. Se tocar, limpe com álcool.',
        'Use lâmpada de mesma potência. Farol: lâmpada externa é o baixo, a interna é o alto.',
        d.potenciaLampadas,
        'Pisca piscando mais rápido que o normal indica lâmpada de seta queimada.',
      ],
    },
    {
      id: 'palhetas', categoria: 'Dia a dia', titulo: 'Palhetas e esguicho', pagina: '13-12 e 13-13',
      passos: [
        'Para trocar a palheta da frente: levante o braço, gire a palheta e deslize para fora do gancho.',
        'Reservatório do esguicho no cofre do motor: só água limpa, com ou sem limpador de para-brisa.',
      ],
      dicas: ['Troque as palhetas uma vez por ano. Limpe com sabão neutro e não use o limpador com o vidro seco.'],
    },
    {
      id: 'controle', categoria: 'Dia a dia', titulo: 'Chave, controle e alarme', pagina: '6-5 a 6-10',
      passos: [
        'Pilha do controle: CR2032 de 3 V. Abra a tampa com uma chave de fenda e troque em até 3 minutos; passando disso, é preciso reprogramar.',
        'Reprogramar: chave na ignição na posição II e aperte várias vezes, rapidamente, um botão do controle por 5 segundos. As travas abrem e fecham para confirmar.',
        d.destravarComChave,
        'Para deixar um animal no carro com alarme: com capô e porta-malas fechados, aperte o botão do sensor de movimento perto das luzes de leitura antes de sair. O alarme liga sem vigiar o interior.',
      ],
      dicas: [
        'A cópia da chave precisa do código que está no cartão do carro ou na etiqueta da chave reserva. Chave feita fora da rede pode não funcionar com o imobilizador.',
        'Guarde a chave reserva fora do carro.',
      ],
    },
    {
      id: 'criancas', categoria: 'Dia a dia', titulo: 'Trava para crianças', pagina: '6-6',
      texto: d.travaCriancas,
    },
    {
      id: 'revisao', categoria: 'Dia a dia', titulo: 'Aviso "InSP" no painel', pagina: '13-13',
      texto: d.avisoRevisao,
      dicas: ['O aviso não conta o tempo em que a bateria ficou desligada. Siga o plano de manutenção deste app.'],
    },
    // Luzes do painel
    {
      id: 'luz_oleo', categoria: 'Luzes do painel', titulo: 'Luz do óleo (almotolia)', pagina: '6-3',
      texto: 'Acesa com o carro andando: pare logo e desligue o motor. Pode ter faltado lubrificação, e o motor pode travar.',
      dicas: ['Com o motor quente em marcha lenta, piscar e apagar ao acelerar é aceitável.'],
    },
    {
      id: 'luz_injecao', categoria: 'Luzes do painel', titulo: 'Luz da injeção (motor)', pagina: '6-2',
      texto: 'Acesa com o motor ligado: falha na injeção (ou no câmbio automático). O carro entra num modo de emergência e anda, mas não rode muito assim: estraga o catalisador e gasta mais combustível.',
      dicas: ['Acender por instantes e apagar com o carro andando é normal.'],
    },
    {
      id: 'luz_bateria', categoria: 'Luzes do painel', titulo: 'Luz da bateria', pagina: '6-2',
      texto: 'Acesa com o motor ligado: o carro não está carregando a bateria (alternador ou correia). Vá a uma oficina enquanto a bateria aguenta.',
    },
    {
      id: 'luz_freio', categoria: 'Luzes do painel', titulo: 'Luz do freio (!)', pagina: '6-3',
      texto: 'Indica freio de mão puxado ou fluido de freio baixo. Se não apagar com o freio de mão solto, siga devagar até uma oficina: o pedal pode ficar mais longo e a frenagem mais demorada.',
    },
    {
      id: 'luz_temp', categoria: 'Luzes do painel', titulo: 'Ponteiro da temperatura', pagina: '6-1',
      texto: 'Ponteiro à esquerda: motor frio, evite acelerar forte. No meio: normal. Na faixa vermelha: pare e veja "Motor esquentando".',
    },
    {
      id: 'luz_airbag', categoria: 'Luzes do painel', titulo: 'Luz do airbag e luz do ABS', pagina: '6-3 e 6-4',
      texto: 'As duas devem acender ao ligar a ignição e apagar logo depois. Airbag aceso com o motor ligado: o airbag pode não funcionar. ABS aceso: o freio funciona, mas sem o antitravamento.',
    },
    // Curiosidades
    {
      id: 'ficha', categoria: 'Curiosidades', titulo: 'Ficha técnica', pagina: '12-3 a 12-6',
      passos: d.ficha,
    },
    {
      id: 'capacidades', categoria: 'Curiosidades', titulo: 'Capacidades e fluidos', pagina: '12-7 e 12-8',
      passos: d.capacidades,
    },
    {
      id: 'chassi', categoria: 'Curiosidades', titulo: 'Onde fica o número do chassi', pagina: '12-1',
      passos: [
        'Gravado na chapa do assoalho, ao lado direito do banco do passageiro.',
        'Gravado nos vidros (para-brisa, traseiro e laterais).',
        'Em etiquetas na coluna da porta dianteira direita, no cofre do motor (torre da suspensão esquerda) e no assoalho.',
        'A plaqueta com o ano de fabricação fica na coluna da porta dianteira direita.',
      ],
    },
    ...(d.extras ?? []),
  ];
  return { catalogo: d.catalogo, fonte: d.fonte, topicos };
}

export const GUIA_VECTRA = guiaGM({
  catalogo: 'vectra-2006-2011-2-0-8v',
  fonte: 'Manual do proprietário Chevrolet Vectra, edição 09/07',
  triangulo: 'O triângulo fica no painel lateral do porta-malas: lado direito no sedã, esquerdo no hatch.',
  ferramentas: 'O estepe fica no porta-malas, embaixo do carpete, preso por uma porca borboleta. Macaco, chave de roda, chave de fenda e gancho de reboque ficam numa bolsa embaixo do estepe.',
  pontosMacaco: 'Os pontos do macaco são os encaixes na lateral, embaixo da carroceria, perto de cada roda.',
  ganchoDianteiro: 'O gancho de reboque fica com as ferramentas. Ele rosqueia no furo do para-choque dianteiro, lado direito (aperte a tampinha para abrir), girando no sentido anti-horário com a chave de roda.',
  rebocarOutro: 'Para puxar outro carro, o furo do gancho fica no para-choque traseiro, lado direito.',
  capo: 'Puxe a alavanca embaixo do painel, do lado esquerdo do motorista. Depois levante a trava de segurança na frente do carro, um pouco à esquerda (olhando de frente). Amortecedores seguram o capô aberto.',
  fusiveis: [
    'Caixa de fusíveis e relés: dentro do carro, à esquerda da coluna de direção, atrás do porta-objetos (desencaixe o porta-objetos para acessar).',
    'Alguns fusíveis da caixa interna: 10 buzina (15 A), 19 bomba de combustível (15 A), 22 pisca-alerta e painel (15 A), 33 partida a frio (10 A), 36 acendedor (20 A), 14 limpadores (30 A). Farol baixo: 24 esquerdo e 06 direito (10 A).',
    'Maxifusíveis e mais relés: no cofre do motor, do lado esquerdo, perto da bateria.',
    'Há ainda relés do lavador e do sensor de chuva atrás do porta-luvas.',
  ],
  extintor: 'O extintor fica no assoalho, embaixo do banco do passageiro da frente, preso por uma presilha.',
  travaCriancas: 'As portas traseiras têm uma trava extra embaixo da fechadura. Gire com a própria chave até a posição horizontal: a porta deixa de abrir por dentro.',
  destravarComChave: 'Na fechadura, o alarme não desliga: ele dispara ao abrir a porta e para quando você liga a ignição ou aperta o botão de abrir no controle. As portas travam sozinhas a partir de uns 15 km/h.',
  tampaCombustivel: 'A tampa do tanque não tem chave: a portinhola só abre com as portas destravadas. Desligue o motor, puxe a portinhola, tire a tampa, abasteça e recoloque.',
  etiquetaPressao: 'As pressões também estão numa etiqueta na portinhola do combustível. Valores em libras (psi), dianteiros / traseiros:',
  pressoes: [
    'Pneu 205/55 R16, até 3 pessoas: 27 / 27 no hatch e 27 / 24 no sedã.',
    'Pneu 205/55 R16, carro cheio: 30 / 36.',
    'Pneu 195/60 R15, até 3 pessoas: 30 / 28. Carro cheio: 33 / 38.',
    'Estepe 195/60 R15: 38.',
  ],
  lampadas: [
    'Farol baixo e seta dianteira: vire o volante todo para o lado oposto e abra a tampinha na parte de dentro do para-lama. A lâmpada gira no sentido anti-horário para sair.',
    'Farol alto e lanterna dianteira: por trás do farol, no cofre do motor. Tire a capa de borracha, solte o conector e a presilha e troque a lâmpada.',
    'Farol de neblina: o manual recomenda trocar na oficina.',
  ],
  potenciaLampadas: 'Potências: farol alto 55 W, farol baixo 51 W, neblina 55 W, freio e setas 21 W.',
  avisoRevisao: 'A mensagem "InSP" aparece no hodômetro por 7 segundos ao ligar a ignição, a cada 10.000 km ou 12 meses (a primeira aos 1.500 km ou 6 meses). Ela continua aparecendo até a oficina zerar o aviso na revisão.',
  capacidades: [
    'Óleo do motor: 4,25 L sem trocar o filtro, 4,5 L com filtro. API SJ ou superior; 5W30 (o de fábrica), 5W40, 15W40, 20W40 ou 20W50.',
    'Câmbio manual: 1,6 L de óleo sintético SAE 75W85 vermelho, que não precisa trocar. Automático: 7 L de Dexron III-E.',
    'Arrefecimento: 7 L (aditivo alaranjado de 35% a 50%). Freio: 0,5 L de DOT 4. Direção hidráulica: 1 L de Dexron II.',
    'Tanque: 58 L no sedã e 52 L no hatch, com cerca de 6 L de reserva. Tanquinho da partida a frio: 0,46 L.',
    'Esguicho: 2,3 L. Gás do ar-condicionado: R134a, cerca de 725 g.',
  ],
  ficha: [
    'Motor 2.0 8V Flexpower, 1.998 cm³, 4 cilindros, taxa de compressão 11,3:1.',
    'Potência: 121 cv com gasolina e 128 cv com etanol, a 5.200 rpm.',
    'Torque: 18,3 kgfm (gasolina) a 2.600 rpm e 19,6 kgfm (etanol) a 2.400 rpm.',
    'Corte de giro: 6.400 rpm. Marcha lenta: 800 rpm.',
    'Velas NGK BPR6EY (folga de 0,8 a 0,9 mm). Bateria de 55 Ah e alternador de 120 A.',
    'Sedã: 4,62 m de comprimento e 2,70 m entre eixos. Porta-malas de 526 L. Diâmetro de giro de 11,3 m.',
  ],
  extras: [
    {
      id: 'cambio_auto', categoria: 'Dia a dia', titulo: 'Nível do câmbio automático', pagina: '13-6 e 13-7',
      passos: [
        'Carro no plano, motor em marcha lenta e alavanca em P.',
        'Passe a alavanca por todas as posições, de P até 1 e de volta a P, esperando cada marcha engatar.',
        'Puxe a trava da vareta do câmbio, limpe, coloque até o fim e puxe de novo.',
        'Câmbio frio (ligado há menos de 1 minuto): leia o lado "+20 °C". Quente (após 20 km rodados): lado "+80 °C". O nível deve ficar entre MIN e MAX.',
      ],
      dicas: ['De MIN a MAX são cerca de 0,25 L (lado frio) ou 0,4 L (lado quente). Use só Dexron III-E e muita limpeza.'],
    },
  ],
});

export const GUIA_ASTRA = guiaGM({
  catalogo: 'astra-2007-flex-gnv',
  fonte: 'Manual do proprietário Chevrolet Astra, edições 12/05 a 09/07',
  triangulo: 'O triângulo fica no painel lateral esquerdo do porta-malas.',
  ferramentas: 'O estepe fica no porta-malas, embaixo do carpete, preso por uma porca borboleta. Macaco, chave de roda, chave de fenda e gancho de reboque ficam num porta-ferramentas dentro do vão do estepe.',
  pontosMacaco: 'Os pontos do macaco ficam embaixo da carroceria, na frente e atrás, cobertos por portinholas: puxe a portinhola para fora.',
  ganchoDianteiro: 'O gancho de reboque fica com as ferramentas. Ele rosqueia no furo do para-choque dianteiro, lado esquerdo, girando no sentido anti-horário com a chave de roda.',
  rebocarOutro: 'Para puxar outro carro, use o gancho fixo na traseira, do lado direito, sempre com barra rígida.',
  capo: 'Puxe a alavanca embaixo do painel, do lado esquerdo do motorista. Depois aperte a trava de segurança na frente do carro e apoie o capô na vareta.',
  fusiveis: [
    'Caixa de fusíveis: dentro do carro, à esquerda da coluna de direção, atrás do porta-objetos. Solte os parafusos do porta-objetos para acessar.',
    'O mapa dos fusíveis está colado atrás do porta-objetos. Puxe a lingueta da caixa para frente para trocar.',
    'Maxifusíveis e relés: na caixa do cofre do motor (tire a tampa).',
  ],
  extintor: 'O extintor fica no assoalho, embaixo do banco do passageiro da frente, sob uma capa de proteção, preso por uma presilha.',
  travaCriancas: 'As portas traseiras têm uma trava extra embaixo da fechadura. Gire com a própria chave até a posição diagonal: a porta deixa de abrir por dentro.',
  destravarComChave: 'Na fechadura, uma volta da chave abre só a porta do motorista, o porta-malas e a portinhola do tanque; a segunda volta abre as outras portas.',
  tampaCombustivel: 'Desligue o motor e abra a portinhola. Sem trava elétrica, a tampa abre com a chave: segure a tampa, gire a chave e depois a tampa no sentido anti-horário. Para fechar, gire a tampa no sentido horário até o estalo e trave com a chave.',
  etiquetaPressao: 'As pressões também estão numa etiqueta dentro da portinhola do combustível. Valores em libras (psi), dianteiros / traseiros:',
  pressoes: [
    'Pneu 195/60 R15, até 3 pessoas: 30 / 28. Carro cheio: 33 / 38.',
    'Pneu 205/55 R16, até 3 pessoas: 27 / 27. Carro cheio: 30 / 36.',
  ],
  lampadas: [
    'Faróis: as lâmpadas saem por tampas atrás do farol, no cofre do motor. Em alguns casos é preciso tirar o farol inteiro, e o manual recomenda fazer na oficina.',
    'Setas dianteiras: exigem tirar o conjunto do farol (oficina).',
    'Lanternas traseiras: por dentro do porta-malas, solte o conector do soquete, pressione e desencaixe o alojamento da lâmpada.',
  ],
  potenciaLampadas: 'Potências: farol alto 55 W, farol baixo 55 W, neblina 55 W, freio e setas 21 W.',
  avisoRevisao: 'A mensagem "InSP" aparece no hodômetro por 7 segundos ao ligar a ignição, a cada 15.000 km ou uma semana antes do prazo da revisão anual. Ela continua aparecendo até a oficina zerar o aviso na revisão.',
  capacidades: [
    'Óleo do motor: 4,25 L sem trocar o filtro, 4,5 L com filtro. API SJ ou superior; 5W30 (o de fábrica), 5W40, 15W40, 20W40 ou 20W50.',
    'Câmbio manual: 1,6 L. Automático: 7 L.',
    'Arrefecimento: 7 L (aditivo alaranjado de 35% a 50%). Freio: 0,5 L. Direção hidráulica: 1 L.',
    'Tanque: 52 L, com cerca de 6 L de reserva. Tanquinho da partida a frio: 0,5 L.',
    'Esguicho: 2,3 L.',
  ],
  ficha: [
    'Motor 2.0 8V Flexpower, 4 cilindros.',
    'Potência: 121 cv com gasolina e 127,6 cv com etanol, a 5.200 rpm.',
    'Torque: 18,3 kgfm (gasolina) a 2.600 rpm e 19,6 kgfm (etanol) a 2.400 rpm.',
    'Velas NGK BPR6EY. Bateria de 55 Ah.',
    'Diâmetro de giro de 10,8 m (parede a parede).',
  ],
});

/**
 * Peugeot 208 1.6 16V Flex Start: o manual Peugeot tem outra estrutura, então os tópicos são próprios.
 * Páginas do manual do proprietário 208, edição 16/17.
 */
export const GUIA_208: GuiaModelo = {
  catalogo: 'peugeot-208-1-6-16v-2015-2019',
  fonte: 'Manual do proprietário Peugeot 208, edição 16/17',
  topicos: [
    // Emergência
    {
      id: 'pneu', categoria: 'Emergência', titulo: 'Trocar um pneu furado', pagina: '110 a 114',
      texto: 'Estepe e ferramentas ficam no porta-malas, embaixo do tapete. A bolsa de ferramentas (chave de roda, macaco com manivela, gancho de reboque e, nas rodas de liga, a peça que tira as capas dos parafusos) fica presa por uma cinta elástica no centro do estepe, que sai ao soltar o parafuso central.',
      passos: [
        'Pare em local plano e firme, ligue o pisca-alerta, puxe o freio de mão e coloque a alavanca em P (no manual, 1ª marcha). Todos fora do carro.',
        'Coloque o triângulo atrás do carro: cerca de 50 m de dia, 80 m à noite e 150 m em rodovia.',
        'Tire as capas dos parafusos, se houver, e afrouxe os parafusos com o carro ainda no chão.',
        'Encaixe o macaco no ponto de apoio embaixo da carroceria mais próximo da roda (há um na frente e outro atrás de cada lado). Gire até a base tocar o chão, com o macaco bem na vertical.',
        'Levante só o necessário, tire os parafusos e a roda e coloque o estepe.',
        'Rosqueie os parafusos com a mão, dê um primeiro aperto, abaixe o carro, recolha o macaco e aperte de vez.',
      ],
      dicas: [
        'Nunca fique embaixo do carro apoiado só no macaco.',
        'Estepe de medida diferente: no máximo 80 km/h. Mande conferir o aperto e a calibragem logo depois.',
        'Para guardar o pneu furado no lugar do estepe, tire antes a tampa central da roda.',
      ],
    },
    {
      id: 'chupeta', categoria: 'Emergência', titulo: 'Bateria arriada: partida com cabos (chupeta)', pagina: '130 a 132',
      texto: 'A bateria fica no cofre do motor. O polo positivo (+) fica sob uma tampa plástica que levanta.',
      passos: [
        'Cabo vermelho: positivo (+) da bateria arriada no positivo (+) da bateria boa.',
        'Cabo preto: negativo (–) da bateria boa num ponto de massa do motor do 208 (o suporte do motor indicado no manual), longe de peças que giram.',
        'Dê a partida, espere a marcha lenta estabilizar e retire os cabos na ordem inversa.',
      ],
      dicas: [
        'Câmbio automático: não tente pegar no tranco empurrando.',
        'Depois de religar a bateria, ligue a ignição e espere 1 minuto antes da partida, para a eletrônica inicializar. Pode ser preciso reinicializar o controle da chave.',
        'Para soltar a bateria, espere 2 minutos com a ignição desligada, feche vidros e portas e tire primeiro o negativo.',
        'Carro parado por mais de um mês: o manual sugere desligar a bateria.',
      ],
    },
    {
      id: 'superaquecimento', categoria: 'Emergência', titulo: 'Motor esquentando', pagina: '26, 28 e 143',
      texto: 'Ponteiro na zona vermelha, com a luz de temperatura e a luz STOP acesas: pare assim que for seguro.',
      passos: [
        'Pare, espere alguns minutos com o motor ligado e depois desligue.',
        'Espere esfriar. Com o circuito sob pressão, o manual pede pelo menos uma hora antes de mexer.',
        'Para completar: gire a tampa do reservatório duas voltas com cuidado para aliviar a pressão, tire a tampa e complete até MAXI com o líquido indicado pela Peugeot.',
        'Se a luz voltar, não siga viagem: chame socorro.',
      ],
      dicas: ['A ventoinha pode ligar sozinha com a ignição desligada. Mantenha mãos e roupas longe.'],
    },
    {
      id: 'cambio_travado', categoria: 'Emergência', titulo: 'Alavanca do automático presa em P', pagina: '74',
      texto: 'Com pane elétrica ou bateria arriada, a alavanca pode não sair de P.',
      passos: [
        'Solte com cuidado o acabamento em volta da alavanca, para não quebrar as presilhas.',
        'Aperte a trava de liberação (shift-lock) com uma chave de fenda e, ao mesmo tempo, tire a alavanca de P.',
        'Recoloque o acabamento.',
      ],
      dicas: ['Uso normal: para sair de P, o motor precisa estar ligado e o pé no freio.'],
    },
    {
      id: 'fusiveis', categoria: 'Emergência', titulo: 'Fusíveis', pagina: '122 a 129',
      passos: [
        'Caixa do painel: embaixo do painel, do lado esquerdo. Puxe a tampa pelo canto superior direito e depois pelo esquerdo. A pinça para tirar fusíveis fica presa atrás dessa tampa.',
        'Caixa do porta-luvas: vidros elétricos e desembaçador traseiro.',
        'Caixa do cofre do motor: ao lado da bateria, do lado direito. Feche bem a tampa depois.',
        'Alguns da caixa do painel: F26 buzina (15 A), F27 lavadores (15 A), F22 travas (30 A), F16 tomada 12 V dianteira (15 A), F17 rádio (15 A).',
        'Alguns do cofre: F18 e F19 farol alto direito e esquerdo (10 A), F16 luzes diurnas (15 A), F20 injeção e bomba de combustível (30 A), F02 pré-aquecimento do Flex Start (80 A).',
      ],
      dicas: [
        'Antes de trocar, desligue a ignição e o que estiver ligado. Use sempre um fusível de mesma amperagem (mesma cor).',
        'Se queimar de novo logo, há defeito no circuito: leve à oficina.',
      ],
    },
    {
      id: 'extintor', categoria: 'Emergência', titulo: 'Extintor de incêndio', pagina: '100',
      texto: 'O extintor é opcional por lei (CONTRAN 556/2015) e o 208 sai de fábrica sem ele. Se quiser instalar, o lugar previsto é embaixo do banco do passageiro da frente.',
    },
    // Dia a dia
    {
      id: 'capo', categoria: 'Dia a dia', titulo: 'Abrir o capô', pagina: '138',
      passos: [
        'Abra a porta do motorista: com ela fechada a alavanca não funciona.',
        'Puxe a alavanca embaixo do painel, do lado esquerdo.',
        'Na frente do carro, levante a trava externa, erga o capô e prenda a vareta no encaixe.',
      ],
      dicas: ['Para fechar, guarde a vareta e solte o capô de uns 20 cm. Não empurre com as mãos: amassa.'],
    },
    {
      id: 'oleo', categoria: 'Dia a dia', titulo: 'Conferir o óleo do motor', pagina: '143',
      passos: [
        'Carro no plano e motor frio. Use o indicador de nível do painel ou a vareta.',
        'Na vareta, a marca A é o máximo (nunca passe dela) e a B é o mínimo.',
        'Abaixo de B, complete pelo bocal com o óleo da especificação do seu motor.',
      ],
      dicas: ['Consumo de até 0,5 L a cada 1.000 km é aceitável pelo manual.', 'O manual proíbe aditivos no óleo do motor.'],
    },
    {
      id: 'arrefecimento', categoria: 'Dia a dia', titulo: 'Líquido de arrefecimento', pagina: '143',
      passos: [
        'Confira com o motor frio: o nível fica perto de MAXI no reservatório.',
        'Para completar, gire a tampa duas voltas, espere a pressão sair, tire a tampa e complete com o líquido indicado pela Peugeot.',
      ],
      dicas: ['Pelo manual, esse líquido não precisa ser trocado. Precisar completar sempre indica vazamento.'],
    },
    {
      id: 'flex_start', categoria: 'Dia a dia', titulo: 'Partida a frio (Flex Start)', pagina: '139 e 142',
      texto: 'O 208 1.6 16V não tem tanquinho de gasolina: ele aquece o etanol antes da partida.',
      passos: [
        'O sistema atua com mais de 85% de etanol no tanque e o motor abaixo de 18 °C. O aquecimento começa ao abrir a porta do motorista.',
        'Ao ligar a ignição, se a luz de pré-aquecimento acender, espere apagar antes de dar a partida (até uns 30 segundos no frio intenso).',
      ],
      dicas: ['Abaixo de 5 °C, o manual não recomenda etanol puro; se usar, rode uns 10 a 15 minutos sem desligar o motor.'],
    },
    {
      id: 'abastecer', categoria: 'Dia a dia', titulo: 'Abastecer', pagina: '141 e 142',
      passos: [
        'Desligue o motor, abra a portinhola e destrave a tampa com a chave do carro, girando para a esquerda. Pendure a tampa no gancho da portinhola.',
        'Pare no 3º desarme da bomba.',
        'Recoloque a tampa, gire a chave para a direita e retire. A chave só sai com a tampa no lugar.',
      ],
      dicas: [
        'Tanque de cerca de 55 L. Quando a luz da reserva acende, restam uns 7 L, cerca de 50 km.',
        'Abasteça pelo menos 10 L: menos que isso o marcador e a injeção não reconhecem bem.',
        'Ao trocar de etanol para gasolina ou o contrário, rode uns 10 minutos (ou 5 km) sem desligar logo, para a injeção aprender o combustível.',
        'Um chiado de ar ao abrir a tampa é normal.',
      ],
    },
    {
      id: 'pneus', categoria: 'Dia a dia', titulo: 'Calibragem e rodízio dos pneus', pagina: '137, 149 a 151',
      texto: 'Calibre com os pneus frios, toda semana. As pressões do seu carro estão na etiqueta da coluna da porta do motorista, perto da fechadura: vazio, com carga e para menor consumo.',
      passos: [
        'Estepe: 44 psi (3,0 bar).',
        'Tolerância de 3 psi para mais ou para menos. De 3 a 7 psi abaixo, só por pouco tempo; mais que isso é perigoso.',
        'Rodízio a cada 10.000 km, trocando dianteiro com traseiro do mesmo lado, sem cruzar. Depois, confira balanceamento e alinhamento.',
      ],
      dicas: ['Pressão baixa aumenta o consumo. Os pneus de fábrica são de baixa resistência à rolagem.'],
    },
    {
      id: 'freio', categoria: 'Dia a dia', titulo: 'Fluido de freio', pagina: '143 e 144',
      texto: 'O nível fica perto da marca MAXI. Se baixou, o mais provável é desgaste das pastilhas ou lonas: leve para revisar os freios.',
      dicas: ['Use fluido DOT 4.', 'Quem roda muito na cidade, em trechos curtos, gasta freio mais rápido: vale conferir entre as revisões.'],
    },
    {
      id: 'lampadas', categoria: 'Dia a dia', titulo: 'Trocar lâmpadas', pagina: '115 a 121',
      passos: [
        'Faróis com guia de luz em LED: alto H1, baixo H7, seta PWY24W. Faróis sem LED: alto e baixo H7, seta PY21W. Neblina: PSX24W.',
        'Farol baixo: pelo cofre do motor, puxe a lingueta da tampa de proteção, solte o conector, afaste a mola e troque.',
        'Traseiras: freio P21W, seta PY21W, ré R10W, neblina P21W; terceira luz de freio e placa W5W. A lanterna sai por dentro do porta-malas, tirando a grade do revestimento lateral e a porca.',
      ],
      dicas: [
        'Troque com a luz apagada há alguns minutos: queima.',
        'Não toque no vidro da lâmpada. Use lâmpada anti-UV, da mesma referência.',
        'Farol embaçado por dentro em dia frio ou úmido é normal e some com a luz acesa.',
      ],
    },
    {
      id: 'palhetas', categoria: 'Dia a dia', titulo: 'Palhetas do limpador', pagina: '133',
      passos: [
        'Até um minuto depois de desligar a ignição, acione o limpador: as palhetas param no meio do vidro.',
        'Levante o braço, desencaixe a palheta e coloque a nova. A mais curta vai do lado do passageiro.',
        'Ligue a ignição e acione o limpador de novo para recolher as palhetas.',
      ],
    },
    {
      id: 'controle', categoria: 'Dia a dia', titulo: 'Chave e controle', pagina: '38 e 39',
      passos: [
        'Pilha do controle: CR1620 de 3 V.',
        'Controle sem resposta: desligue o carro, ponha a chave na posição de ignição e aperte logo o cadeado fechado por alguns segundos.',
        'Sem bateria, a porta do motorista abre pela fechadura. As outras travam por um encaixe na lateral da porta, sob uma tampinha preta, usando a ponta da chave.',
      ],
      dicas: ['As portas travam sozinhas acima de 10 km/h. Para desligar ou ligar, segure o botão de travas do painel até o aviso.'],
    },
    {
      id: 'criancas', categoria: 'Dia a dia', titulo: 'Trava para crianças', pagina: '109',
      texto: 'Na borda de cada porta traseira há um comando vermelho. Gire com a chave do carro até o fim: para a esquerda na porta esquerda, para a direita na porta direita. A porta deixa de abrir por dentro. Gire ao contrário para soltar.',
    },
    {
      id: 'revisao', categoria: 'Dia a dia', titulo: 'Aviso de revisão (chave) no painel', pagina: '29 e 30',
      texto: 'Faltando menos de 1.000 km, a chave inglesa acende no painel e a tela mostra quanto falta. Revisão vencida: a chave pisca ao ligar e depois fica acesa.',
      passos: [
        'Para zerar: desligue a ignição, segure o botão que zera o hodômetro parcial e ligue a ignição.',
        'Solte quando a contagem chegar a "=0". A chave some.',
      ],
      dicas: ['O aviso também conta tempo. Siga o plano deste app, que considera km e meses de cada item.'],
    },
    {
      id: 'cambio_auto', categoria: 'Dia a dia', titulo: 'Câmbio automático: uso', pagina: '70 a 72',
      passos: [
        'Partida só em P ou N, com o freio de mão puxado.',
        'Para sair de P: motor ligado e pé no freio. Em R, D ou M o carro anda sozinho em marcha lenta.',
        'Tecla S: modo esportivo. Tecla ECO: troca mais cedo para gastar menos (desliga quando o carro é desligado).',
        'M: trocas manuais, empurrando a alavanca para + ou puxando para –.',
      ],
      dicas: ['Nunca engate N andando, nem P ou R sem o carro totalmente parado.', 'Ladeira: rodas viradas para a guia, freio de mão e alavanca em P.'],
    },
    // Luzes do painel
    {
      id: 'luz_stop', categoria: 'Luzes do painel', titulo: 'Luz STOP', pagina: '24',
      texto: 'Acende junto com outra luz, ligada à pressão do óleo ou à temperatura do motor. Pare assim que for seguro, desligue e chame a assistência.',
    },
    {
      id: 'luz_oleo', categoria: 'Luzes do painel', titulo: 'Luz da pressão do óleo', pagina: '26',
      texto: 'Acesa com o motor ligado: falha na lubrificação. Pare logo e desligue o motor; seguir pode fundir o motor.',
    },
    {
      id: 'luz_injecao', categoria: 'Luzes do painel', titulo: 'Luz do motor (autodiagnóstico)', pagina: '25',
      texto: 'Fixa: falha no sistema antipoluição, procure a oficina em breve. Piscando: falha no controle do motor, com risco de destruir o catalisador; procure a oficina o quanto antes.',
    },
    {
      id: 'luz_bateria', categoria: 'Luzes do painel', titulo: 'Luz da bateria', pagina: '26',
      texto: 'Acesa com o motor ligado: a bateria não está carregando. Pode ser terminal sujo ou solto, ou correia do alternador frouxa ou partida.',
    },
    {
      id: 'luz_freio', categoria: 'Luzes do painel', titulo: 'Luz do freio', pagina: '23 e 25',
      texto: 'Com o freio de mão solto, indica nível do fluido muito baixo: pare. Acesa junto com a luz do ABS, falhou a distribuição de frenagem: pare também.',
    },
    {
      id: 'luz_temp', categoria: 'Luzes do painel', titulo: 'Temperatura do motor', pagina: '26 e 28',
      texto: 'Ponteiro na zona normal: tudo certo. Na zona vermelha, com a luz de temperatura e a STOP: veja "Motor esquentando".',
    },
    {
      id: 'luz_airbag', categoria: 'Luzes do painel', titulo: 'Airbag, ABS e direção', pagina: '25 e 27',
      texto: 'Airbag aceso depois da partida: um dos airbags pode não funcionar. ABS aceso: o freio funciona, mas sem antitravamento. Luz da direção: falha na assistência; siga devagar até a oficina.',
    },
    {
      id: 'luz_service', categoria: 'Luzes do painel', titulo: 'Luz Service e pé no freio', pagina: '23 e 24',
      texto: 'Service acesa por um tempo: alerta menor, leia a mensagem na tela (nível de óleo, direção etc.). Fixa: alerta maior, procure a oficina. O símbolo do pé no freio pede o pedal pressionado para dar a partida ou tirar de P.',
    },
    // Curiosidades
    {
      id: 'ficha', categoria: 'Curiosidades', titulo: 'Ficha técnica (1.6 16V Flex Start)', pagina: '146 a 148',
      passos: [
        '1.587 cm³, 4 cilindros, 16 válvulas.',
        'Potência: 115 cv com gasolina e 122 cv com etanol.',
        'Torque: 152 Nm (15,5 kgfm) com gasolina e 161 Nm (16,4 kgfm) com etanol, a 4.000 rpm.',
        'Marcha lenta: 750 rpm.',
        'Comprimento: 3,97 m. Entre-eixos: 2,54 m.',
      ],
    },
    {
      id: 'capacidades', categoria: 'Curiosidades', titulo: 'Capacidades e fluidos', pagina: '141, 143 e 146',
      passos: [
        'Óleo do motor: 3,25 L com troca do filtro.',
        'Câmbio automático: 5,5 L; manual: 2,0 L. Nos dois, sem troca prevista pelo manual.',
        'Tanque: cerca de 55 L, com uns 7 L de reserva.',
        'Freio: DOT 4. Arrefecimento: líquido indicado pela Peugeot, sem troca prevista.',
      ],
    },
    {
      id: 'chassi', categoria: 'Curiosidades', titulo: 'Onde fica o número do chassi', pagina: '149',
      passos: [
        'Gravado na carroceria, sobre o suporte do amortecedor.',
        'Na travessa de baixo do para-brisa, visível por fora.',
        'Em etiquetas na coluna da porta do passageiro, embaixo do banco do passageiro e no cofre do motor.',
      ],
    },
    {
      id: 'lavagem', categoria: 'Curiosidades', titulo: 'Lavar o motor', pagina: '139',
      texto: 'O manual proíbe lavar o cofre do motor com jato de alta pressão: pode danificar a parte elétrica.',
    },
  ],
};

const TOPICOS_UNIVERSAIS =['pneu', 'chupeta', 'reboque', 'fusiveis', 'capo', 'pneus', 'lampadas', 'luz_oleo', 'luz_injecao', 'luz_bateria', 'luz_freio', 'luz_temp', 'luz_airbag'];

/** Dicas que valem para qualquer carro, para clientes cujo modelo ainda não tem guia. */
export const GUIA_GENERICO: GuiaModelo = {
  catalogo: 'generico',
  fonte: 'Dicas gerais. Locais e valores exatos estão no manual do seu carro.',
  topicos: guiaGM({
    catalogo: 'generico', fonte: '',
    triangulo: 'O triângulo costuma ficar no porta-malas.',
    ferramentas: 'Estepe, macaco e chave de roda costumam ficar no porta-malas, embaixo do carpete.',
    pontosMacaco: 'Use só os pontos de apoio indicados no manual (normalmente marcados na lateral, perto das rodas).',
    ganchoDianteiro: 'O gancho de reboque, quando existe, fica com as ferramentas e rosqueia num furo do para-choque.',
    rebocarOutro: 'Para puxar outro carro, use o ponto de reboque traseiro indicado no manual.',
    capo: 'A alavanca de abertura costuma ficar embaixo do painel, do lado do motorista; depois solte a trava de segurança na frente do carro.',
    fusiveis: ['A caixa de fusíveis costuma ficar embaixo do painel, perto do volante, e há outra no cofre do motor. O mapa vem na tampa ou no manual.'],
    extintor: 'Veja no manual onde fica o extintor, se o carro tiver.',
    travaCriancas: 'A trava para crianças costuma ficar na lateral das portas traseiras, acionada com a chave ou com o dedo.',
    destravarComChave: 'Abrir pela fechadura nem sempre desliga o alarme: veja no manual como desligar.',
    tampaCombustivel: 'Desligue o motor antes de abastecer.',
    etiquetaPressao: 'A pressão certa costuma estar numa etiqueta na portinhola do combustível ou na coluna da porta do motorista.',
    pressoes: ['Use a pressão da etiqueta do seu carro, com mais pressão para carro cheio.'],
    lampadas: ['Faróis e lanternas costumam ser trocados por trás do conjunto, pelo cofre do motor ou pelo porta-malas.'],
    potenciaLampadas: 'A potência de cada lâmpada está no manual.',
    avisoRevisao: 'Muitos carros mostram um aviso de revisão no painel. Ele não substitui o plano de manutenção deste app.',
    capacidades: ['As capacidades de óleo, arrefecimento e tanque estão no manual, seção de especificações.'],
    ficha: ['A ficha técnica completa está no manual, seção de especificações.'],
  }).topicos
    // Só o que vale para qualquer carro: o resto depende do manual do modelo.
    .filter((t) => TOPICOS_UNIVERSAIS.includes(t.id))
    .map((t) => ({ ...t, pagina: undefined })),
};

const GUIAS: readonly GuiaModelo[] = [GUIA_ASTRA, GUIA_VECTRA, GUIA_208, GUIA_GENERICO];

export function guiaDoCatalogo(catalogo: string): GuiaModelo {
  return GUIAS.find((g) => g.catalogo === catalogo) ?? GUIA_GENERICO;
}

/** Busca sem acento e sem diferenciar maiúsculas, em título, texto, passos e dicas. */
export function normalizarBusca(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function textoDoTopico(t: TopicoAjuda): string {
  return normalizarBusca([t.titulo, t.texto ?? '', ...(t.passos ?? []), ...(t.dicas ?? [])].join(' '));
}

export function filtrarTopicos(topicos: readonly TopicoAjuda[], busca: string, categoria?: CategoriaAjuda): TopicoAjuda[] {
  const termos = normalizarBusca(busca).split(/\s+/).filter(Boolean);
  return topicos.filter((t) => (!categoria || t.categoria === categoria) && termos.every((w) => textoDoTopico(t).includes(w)));
}
