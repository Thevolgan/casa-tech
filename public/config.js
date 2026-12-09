/* ============================================================================
 *  CONFIGURAÇÃO DA SUA CASA
 *  Este é o único arquivo que você precisa editar.
 *
 *  1) Depois do deploy, abra o site → ⚙️ Ajustes → "Descobrir dispositivos"
 *     para ver o ID de cada aparelho e os códigos (switch_1, switch_2...).
 *  2) Cole os IDs abaixo em DEVICES.
 *
 *  Coordenadas da planta: em PIXELS da imagem de cada andar (public/plantas/),
 *  contados a partir do canto superior esquerdo, com a imagem "em pé"
 *  (como ela está no arquivo). Na tela ela aparece girada 90° (deitada).
 *  Dica: abra o site com ?editar=1 no final do endereço e toque na planta
 *  para ver as coordenadas do ponto tocado.
 * ========================================================================== */

const DEVICES = {
  corredor:   'eb92f55fbfc8b3f78dst5q',   // interruptor 2 teclas (Geral / Corredor)
  escritorio: 'eb2c81f40b6e8cdafaala6', // tomada wi-fi
  novoDuplo:  'COLE_AQUI_ID_NOVO_INTERRUPTOR', // interruptor 2 teclas (Banheiro / Escada)

  // O interruptor triplo (Cozinha / Lustre / Garagem) não conectou na Tuya e
  // está só no app Mibo. Se um dia conseguir parear na Tuya/Smart Life, cole o
  // ID aqui e apague "app: 'mibo'" das 3 luzes lá embaixo.
  cozinhaGaragem: '',

  // Ar-condicionados Midea e sensor de porta (veja "Clima e sensores" lá embaixo)
  arQuarto:     'COLE_AQUI_ID_AR_QUARTO',
  arEscritorio: 'COLE_AQUI_ID_AR_ESCRITORIO',
  sensorPorta: 'COLE_AQUI_ID_SENSOR_PORTA',
};

window.HOME_CONFIG = {
  homeName: 'Minha casa',
  ownerName: '',            // ex.: 'Franklin' → "Boa noite, Franklin"
  refreshSeconds: 30,       // atualização automática enquanto a tela está aberta (sensor de porta)

  //   x/y/w/h = retângulo · points = polígono (cômodos em "L")
  //   kind: 'stairs' (escada), 'void' (vão), 'outdoor' (área externa)
  floors: [
    {
      id: 'terreo',
      name: 'Térreo',
      image: 'plantas/terreo.jpg',
      size: { w: 512, h: 1018 },  // tamanho da imagem em pixels
      rooms: [
        { id: 'garagem', name: 'Garagem / frente', kind: 'outdoor', x: 44, y: 6, w: 425, h: 228 },
        { id: 'sala', name: 'Sala & cozinha',
          points: [[24, 246], [486, 246], [486, 611], [379, 611], [379, 996], [169, 996], [169, 816], [24, 816]] },
        { id: 'lavabo', name: 'Lavabo', x: 24, y: 816, w: 145, h: 180 },
        { id: 'escada', name: 'Escada', kind: 'stairs', x: 379, y: 611, w: 107, h: 345 },
      ],
    },
    {
      id: 'superior',
      name: '1º andar',
      image: 'plantas/superior.jpg',
      size: { w: 407, h: 928 },
      rooms: [
        { id: 'quarto', name: 'Quarto', x: 19, y: 18, w: 272, h: 380 },
        { id: 'banheiro', name: 'Banheiro', x: 19, y: 410, w: 163, h: 133 },
        { id: 'corredor', name: 'Corredor',
          points: [[293, 18], [386, 18], [386, 538], [271, 538], [271, 558], [181, 558], [181, 403], [293, 403]] },
        { id: 'escritorio', name: 'Escritório',
          points: [[19, 558], [271, 558], [271, 793], [386, 793], [386, 908], [19, 908]] },
        { id: 'escada', name: 'Escada', kind: 'stairs', x: 271, y: 538, w: 100, h: 255 },
      ],
    },
  ],

  // Cada tecla de interruptor (ou tomada) é uma "luz".
  // code: switch_1 = 1ª tecla, switch_2 = 2ª, switch_3 = 3ª (confira em "Descobrir dispositivos").
  // x/y: posição do ponto de luz na imagem (padrão: centro do cômodo).
  // spots: [[x, y], [x, y]] → vários pontos acesos pela mesma tecla (aparecem ligados por um tracejado).
  // app: 'mibo' → aparece na planta, mas só é controlada pelo app Mibo Smart.
  lights: [
    { id: 'cozinha', name: 'Cozinha', app: 'mibo', device: DEVICES.cozinhaGaragem, code: 'switch_1', floor: 'terreo', room: 'sala', spots: [[276, 441], [276, 758]] },
    { id: 'lustre',  name: 'Lustre',  app: 'mibo', device: DEVICES.cozinhaGaragem, code: 'switch_2', floor: 'terreo', room: 'sala', x: 144, y: 603 },
    { id: 'garagem', name: 'Garagem', app: 'mibo', device: DEVICES.cozinhaGaragem, code: 'switch_3', floor: 'terreo', room: 'garagem', x: 256, y: 120 },

    { id: 'geral',      name: 'Geral',    device: DEVICES.corredor, code: 'switch_1', floor: 'superior', room: 'corredor', x: 319, y: 478 },
    { id: 'corredor',   name: 'Corredor', device: DEVICES.corredor, code: 'switch_2', floor: 'superior', room: 'corredor', x: 331, y: 211 },
    { id: 'escritorio', name: 'Escritório', type: 'plug', device: DEVICES.escritorio, code: 'switch_1', power: 'cur_power', powerDivisor: 10, floor: 'superior', room: 'escritorio', x: 57, y: 741 },
    // Novo interruptor duplo: cole o ID em DEVICES.novoDuplo quando instalar
    { id: 'banheiro',   name: 'Banheiro', device: DEVICES.novoDuplo, code: 'switch_1', floor: 'superior', room: 'banheiro', x: 117, y: 478 },
    { id: 'escada',     name: 'Escada',   device: DEVICES.novoDuplo, code: 'switch_2', floor: 'superior', room: 'escada',   x: 326, y: 690 },
  ],

  /* ---------------- Clima e sensores ----------------
   * Ar-condicionado: se ele aparecer em "Descobrir dispositivos" (pareado no
   * Smart Life ou num app compatível com Tuya), cole o ID em DEVICES e confira
   * os códigos abaixo. Se só funcionar no app da Midea (MSmartHome / Midea Air),
   * coloque app: 'midea' → o card aparece, mas o controle fica no app da Midea.
   * x/y: posição do ícone na planta (mesmo esquema das luzes). */
  climates: [
    { id: 'ar_quarto',     name: 'Ar do quarto',     device: DEVICES.arQuarto,     floor: 'superior', room: 'quarto',     x: 40, y: 200 },
    { id: 'ar_escritorio', name: 'Ar do escritório', device: DEVICES.arEscritorio, floor: 'superior', room: 'escritorio', x: 46, y: 857 },
  ],
  // Padrão Tuya para ar-condicionado. Se em "Descobrir" a temperatura vier
  // como 240 em vez de 24, troque tempDivisor para 10.
  climateDefaults: {
    codes: { power: 'switch', temp: 'temp_set', current: 'temp_current', mode: 'mode', fan: 'fan_speed_enum' },
    tempDivisor: 1, min: 16, max: 30,
    modes: [['cold', 'Frio'], ['hot', 'Quente'], ['wind', 'Ventilar'], ['wet', 'Secar'], ['auto', 'Auto']],
    fans:  [['auto', 'Auto'], ['low', 'Baixa'], ['middle', 'Média'], ['high', 'Alta']],
  },

  // Sensores de porta: o sensor só AVISA quando a porta é aberta (não diz se fechou).
  // O painel conta as aberturas de hoje e mostra o horário da última, pelo histórico da nuvem.
  // code: o código que aparece em "Descobrir dispositivos" · values: valores que contam como abertura.
  // Se o sensor só funcionar no app da Elgin, coloque app: 'elgin'.
  sensors: [
    { id: 'porta', name: 'Porta da frente', type: 'door', device: DEVICES.sensorPorta, code: 'doorcontact_state',
      values: ['true'], battery: 'battery_percentage', floor: 'terreo', x: 72, y: 300 },
  ],

  // Cenas: "on" acende, "off" apaga. Use '*' para todas as luzes.
  // acOff: ares que desligam ('*' = todos) · acOn: { idDoAr: { temp, mode, fan } } liga com esses ajustes.
  // Tomadas (type: 'plug') só entram no '*' com includePlugs: true.
  // Luzes "app: 'mibo'" são ignoradas pelas cenas.
  scenes: [
    { id: 'off',   name: 'Apagar tudo', subtitle: 'Casa inteira',        icon: 'power', off: ['*'] },
    { id: 'sair',  name: 'Sair de casa', subtitle: 'Luzes e ares off',   icon: 'door',  off: ['*'], acOff: ['*'] },
    { id: 'dormir', name: 'Dormir',     subtitle: 'Ar do quarto a 23°', icon: 'snow', off: ['*'], acOn: { ar_quarto: { temp: 23 } } },
    { id: 'noite', name: 'Noite',       subtitle: 'Só o corredor',       icon: 'moon',  on: ['corredor'], off: ['geral'] },
    { id: 'banho', name: 'Banho',       subtitle: 'Banheiro e corredor', icon: 'sun',   on: ['banheiro', 'corredor'] },
    { id: 'work',  name: 'Trabalho',    subtitle: 'Liga o escritório',   icon: 'plug',  on: ['escritorio'] },
  ],
};
