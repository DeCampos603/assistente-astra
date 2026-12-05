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

const TOPICOS_UNIVERSAIS = ['pneu', 'chupeta', 'reboque', 'fusiveis', 'capo', 'pneus', 'lampadas', 'luz_oleo', 'luz_injecao', 'luz_bateria', 'luz_freio', 'luz_temp', 'luz_airbag'];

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

const GUIAS: readonly GuiaModelo[] = [GUIA_ASTRA, GUIA_VECTRA, GUIA_GENERICO];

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
