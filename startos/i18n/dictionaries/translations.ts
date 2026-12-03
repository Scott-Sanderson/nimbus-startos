import { LangDict } from './default'

export default {
  es_ES: {
    '98': 'Red de pares',
    '99': 'Descubrimiento de pares, TCP y QUIC. Elija una puerta de enlace aquí. El tráfico saliente se configura por separado en Tráfico saliente del servicio; seleccione allí la misma puerta de enlace si lo desea.',
    '100':
      'Puerto TCP y UDP de pares. Elija un puerto junto al de QUIC. Cambiar cualquiera de los puertos restablece la selección de dirección pública.',
    '101': 'Puerto UDP de QUIC. Elija un puerto junto al de pares.',
    '102':
      'Los puertos de pares y QUIC deben ser adyacentes y no pueden usar el puerto de API interno.',
    '103':
      'Compruebe los puertos locales, las direcciones activadas y la puerta de enlace saliente.',
    '104':
      'Estas comprobaciones solo prueban puertos locales. StartOS aún no ofrece una prueba externa para puertos agrupados; no se comprueba la accesibilidad de UDP ni QUIC.',
    '95': 'No se anuncia ninguna dirección pública de descubrimiento. Revise Interfaces y Tráfico saliente.',
    '96': 'Puerta de enlace saliente: ${gateway}',
    '97': 'Direcciones QUIC públicas activadas: ${addresses}',
    '71': 'Consenso: ${percent}% (${remaining} ranuras de retraso)',
    '72': 'Consenso: ${percent}% (${remaining} ranuras de retraso; quedan unos ${duration})',
    '73': '${days}d ${hours}h',
    '74': '${hours}h ${minutes}m',
    '75': 'Dirección anunciada a pares',
    '76': 'No hay ninguna dirección IPv4 pública para pares activada',
    '77': 'Esperando una dirección pública de descubrimiento',
    '78': 'La dirección anunciada ${address} no está activada en Interfaces',
    '79': 'Se anuncia ${address}; ${count} dirección(es) pública(s) más activadas',
    '80': 'Se anuncia ${address}',
    '81': 'Probar puertos',
    '82': 'Compruebe los puertos locales y encuentre la prueba TCP externa de StartOS.',
    '83': 'Red',
    '84': 'Escuchando localmente',
    '85': 'No escucha localmente',
    '86': 'TCP de pares ${port}: ${state}',
    '87': 'UDP de descubrimiento ${port}: ${state}',
    '88': 'QUIC UDP ${port}: ${state}',
    '89': 'Direcciones locales: ${addresses}',
    '90': 'Direcciones públicas de pares activadas: ${addresses}',
    '91': 'Ninguna',
    '92': 'Un puerto externo de pares difiere de Ajustes. Haga que coincidan; guardar Ajustes reinicia Nimbus automáticamente.',
    '93': 'Diagnóstico de puertos',
    '94': 'Estas comprobaciones solo prueban los puertos locales. Para probar TCP público, abra Interfaces → Pares de consenso → la dirección pública → Requisitos de dirección (engranaje) → Probar. Esto no prueba UDP ni QUIC desde Internet.',

    '68': 'Ajustes',
    '69': 'Configuración',
    '70': 'Entrantes: ${inbound}, salientes: ${outbound}',

    '67': 'Se puede acceder a la API de ejecución',
    '60': 'Configurar Nethermind',
    '61': 'Configurar Nimbus',
    '62': 'Elija el almacenamiento y los ajustes de pares.',
    '63': 'Elija un almacenamiento con escritura (150 GiB+ para Nimbus; SSD de 2 TB+ recomendado con Nethermind) antes de iniciar Nimbus. Ethereum Mainnet requiere 32 GB+ de RAM (64 GB recomendados); revise el aviso de RAM en Ajustes.',
    '64': 'El servicio se reinicia al cambiar la configuración. Compruebe que los puertos externos anunciados coincidan con los puertos de pares.',
    '65': 'Pares: ${count}',
    '66': 'Proporciona el motor de ejecución Ethereum autenticado.',

    '0': 'Elegir almacenamiento',
    '1': 'Unidad de datos de StartOS',
    '2': 'El volumen seleccionado ya no está disponible',
    '3': 'Almacenamiento de la cadena',
    '4': 'Conceda acceso de lectura y escritura a un volumen compartido en Volúmenes compartidos del sistema antes de seleccionarlo. Cambiar el almacenamiento no mueve los datos existentes.',
    '5': 'Historial de ejecución',
    '6': 'La expiración continua conserva unos cinco meses de bloques y recibos. Post-Merge conserva el historial desde la Fusión. Completo conserva todo el historial de bloques. Para recuperar más historial puede ser necesario sincronizar de nuevo.',
    '7': 'Expiración continua',
    '8': 'Historial posterior a la Fusión',
    '9': 'Historial completo de bloques',
    '10': 'Puerto de pares de ejecución',
    '11': 'Puerto TCP y UDP para los pares de ejecución.',
    '12': 'Puerto de pares de consenso',
    '13': 'Puerto TCP y UDP para los pares de consenso.',
    '14': 'Puerto QUIC de consenso',
    '15': 'Puerto UDP para pares QUIC de consenso.',
    '16': 'Máximo de pares de ejecución',
    '17': 'Objetivo de pares de consenso',
    '18': 'URL de API de beacon de confianza',
    '19': 'URL opcional para sincronización inicial desde un punto de control. Use únicamente un nodo beacon de confianza.',
    '20': 'Configurar nodo Ethereum',
    '21': 'Elija almacenamiento, puertos de pares, historial y límites de pares.',
    '22': 'Elija una ubicación de almacenamiento.',
    '23': 'Conceda acceso de lectura y escritura al volumen seleccionado y vuelva a intentarlo.',
    '24': 'Los puertos de pares deben ser distintos y no pueden usar un puerto interno de API.',
    '25': 'Introduzca una URL HTTP o HTTPS válida para la API beacon.',
    '26': 'Configuración guardada',
    '27': 'Los clientes se reinician al cambiar la configuración. Compruebe que los puertos externos anunciados coincidan con estos puertos de pares.',
    '28': 'Elija almacenamiento disponible con acceso de lectura y escritura antes de iniciar el nodo Ethereum.',
    '29': 'RPC de cartera',
    '30': 'JSON-RPC de Ethereum para carteras y aplicaciones de confianza.',
    '31': 'Pares de ejecución',
    '32': 'TCP de pares de ejecución y UDP de descubrimiento.',
    '33': 'Pares de consenso',
    '34': 'TCP de pares de consenso y UDP de descubrimiento.',
    '35': 'QUIC de consenso',
    '36': 'QUIC de pares de consenso por UDP.',
    '37': 'RPC de ejecución',
    '38': 'El motor de ejecución está listo',
    '39': 'Esperando al motor de ejecución',
    '40': 'API de consenso',
    '41': 'La API de consenso está lista',
    '42': 'Esperando a la API de consenso',
    '43': 'Sincronización de ejecución',
    '44': 'La ejecución se está sincronizando',
    '45': 'La ejecución está lista; esperando al consenso',
    '46': 'La ejecución está sincronizada',
    '47': 'El RPC de ejecución no está disponible',
    '48': 'Sincronización de consenso',
    '49': 'El consenso está esperando a la ejecución',
    '50': 'El consenso se está sincronizando',
    '51': 'El consenso está sincronizado',
    '52': 'La API de consenso no está disponible',
    '53': 'Puertos de pares',
    '54': 'Esperando la asignación de puertos de pares',
    '55': 'Se ha reasignado un puerto de pares. Haga que el puerto externo coincida con el puerto de pares configurado.',
    '56': 'Los puertos de pares coinciden con las asignaciones externas',
    '57': 'Pares',
    '58': 'Ejecución: ${execution}; consenso: ${consensus}',
    '59': 'El número de pares no está disponible',
    '105':
      'Este servidor tiene ~${total} de RAM y funciona sin swap. Ejecutar Nimbus (~5 GiB) junto con Nethermind requiere un mínimo de 32 GB de RAM (64 GB recomendados) y un SSD de 2 TB+ para la pila completa de Ethereum. Ejecutar con menos de 32 GB conlleva riesgo de cierres OOM: mantenga bajos los pares y detenga los demás servicios pesados.',
    '106': 'Unidad de datos de StartOS (${free} libres / ${total})',
    '107':
      'Conceda acceso de lectura y escritura a un volumen compartido en Volúmenes compartidos del sistema antes de seleccionarlo. El consenso podado de mainnet necesita al menos 150 GiB (se recomienda SSD de 2 TB+ para la pila completa con Nethermind). Cambiar el almacenamiento no mueve los datos existentes.',
    '108':
      'Puerto TCP y UDP de pares. QUIC usa automáticamente el puerto siguiente (+1). Cambiar este puerto restablece la selección de dirección pública y reinicia Nimbus.',
    '109':
      'Un límite mayor de pares consume más RAM y ancho de banda. Limitado a 100 en dispositivos con menos de 32 GB de RAM.',
    '110':
      'La unidad de datos de StartOS (${total}) es demasiado pequeña para el consenso de Ethereum Mainnet (se requieren al menos 150 GiB). Conceda y seleccione un volumen compartido más grande.',
    '111':
      'Los puertos de pares y QUIC no pueden usar el puerto de API interno.',
    '112':
      'El puerto de pares fue reasignado a ${assigned} (configurado ${configured}). Haga coincidir el puerto externo en Red de pares.',
    '113':
      'Solo saliente en los puertos ${peerPort}/${quicPort}. Active una IP pública en Red de pares para pares entrantes.',
    '114':
      'La puerta de enlace entrante de Red de pares no coincide con la puerta de enlace saliente. Termine de cambiar ambas a la misma puerta de enlace.',
    '115':
      'Se anuncia ${advertised} en lugar de ${expected}. Esperando actualización de ENR o reinicie Nimbus.',
    '116': 'Entrante y saliente listos en ${ip}:${peerPort}/${quicPort}',
    '117':
      'Entrante y saliente listos en ${ip}:${peerPort}/${quicPort}; ${count} dirección(es) pública(s) más activadas',
    '118': 'Sincronización de consenso completada',
    '119':
      'Nimbus ha terminado de sincronizar la cadena beacon de Ethereum. Finalizado — no confíes, verifica. ⧫',
    '120': 'Espacio en disco',
    '121':
      'Espacio en disco críticamente bajo: ${free} libres de ${total}. Libere espacio o cambie a un volumen más grande.',
    '122':
      '${free} libres de ${total} (bajo — considere liberar espacio o cambiar a un volumen más grande)',
    '123': '${free} libres de ${total}',
    '124': 'Comprobando el espacio en disco',
    '125': 'Origen del punto de control',
    '126':
      'Elija un servidor comunitario de punto de control para mainnet o introduzca una URL de API beacon personalizada. Elija un proveedor de confianza y verifique la raíz finalizada con una fuente independiente.',
    '127': 'Servidor comunitario de punto de control',
    '128': 'Servidor',
    '129':
      'Servidores HTTPS públicos de la lista comunitaria de sincronización por punto de control de Ethereum.',
    '130': 'URL de API beacon personalizada',
    '131':
      'URL HTTP o HTTPS de una API beacon de Ethereum mainnet de confianza.',
    '132': 'Raíz de bloque de confianza (opcional)',
    '133':
      'Raíz de bloque finalizada opcional de 32 bytes (0x...) de una fuente independiente para fijar la verificación de cliente ligero del punto de control descargado.',
    '134': 'Sincronización por punto de control',
    '135':
      'Restablece la base de datos de consenso y sincroniza a un punto de control finalizado reciente en minutos en lugar de semanas.',
    '136':
      'Esto elimina la base de datos de consenso de Nimbus existente (/chain/nimbus/db) y descarga un estado finalizado reciente de la API beacon elegida. Las claves de validador no se tocan. Un servidor malicioso puede engañar a su nodo a menos que verifique la raíz finalizada de forma independiente o proporcione una raíz de bloque de confianza.',
    '137': 'Mantenimiento',
    '138':
      'Elija un almacenamiento disponible con acceso de lectura y escritura antes de ejecutar la sincronización por punto de control.',
    '139':
      'Introduzca una raíz de bloque hexadecimal válida de 32 bytes (64 caracteres hexadecimales, prefijo 0x opcional).',
    '140': 'Error en la sincronización por punto de control: ${detail}',
    '141': 'Sincronización por punto de control completada',
    '142':
      'Se descargó el estado finalizado desde ${url}. Inicie Nimbus para terminar de ponerse al día con la cabecera de la cadena.',
    '143': 'Sincronización inicial por punto de control',
    '144':
      'Se usa al inicializar una base de datos de consenso vacía para que Nimbus sincronice en minutos en lugar de semanas. Para resincronizar una base de datos existente desde un punto de control, detenga Nimbus y ejecute Mantenimiento → Sincronización por punto de control.',
    '145': 'Servidor comunitario de punto de control (recomendado)',
    '146': 'Sincronizar desde génesis (2–3+ semanas)',
    '147': 'Consenso al día; esperando la sincronización de ejecución',
    '148':
      'En la cabecera (esperando ejecución); completando historial: ${percent}% (${rate} ranuras/s, ~${eta} restantes)',
    '149':
      'En la cabecera (esperando ejecución); preparando el relleno histórico',
    '150':
      'En la cabecera (ranura ${slot}); esperando la sincronización de ejecución',
    '151':
      'Sincronización hacia adelante: ${percent}% (${remaining} ranuras atrás, ${rate} ranuras/s, ~${eta} restantes)',
    '152':
      'Sincronización hacia adelante: ${percent}% (${rate} ranuras/s, ~${eta} restantes)',
    '153': 'Sincronización hacia adelante: esperando pares',
    '154':
      'Sincronización hacia adelante: inicializando y calculando el progreso',
    '155':
      'Sincronización hacia adelante: alcanzando la cabecera de la cadena beacon',
    '156':
      'Sincronización hacia adelante: ${percent}% (${remaining} ranuras atrás; quedan unos ${duration})',
    '157':
      'Sincronización hacia adelante: ${percent}% (${remaining} ranuras atrás)',
    '158':
      'Consenso sincronizado (completando historial: ${percent}%, ~${eta} restantes)',
    '159': 'Errores de base de datos / disco',
    '160': 'Errores críticos / falta de memoria',
    '161': 'Errores de autenticación JWT de ejecución',
    '162': 'Errores de comunicación con el motor de ejecución',
    '163': 'Desfase de reloj / retraso alto de ranuras',
    '164': 'Otros errores',
    '165': 'Resumen de registros',
    '166':
      'Ver un resumen por categorías de las advertencias y errores recientes detectados en los registros de Nimbus.',
    '167': 'Resumen de registros',
    '168':
      'Todavía no se ha registrado telemetría de registros. Inicie Nimbus e inténtelo de nuevo.',
    '169': 'Limpio — no se detectaron problemas',
    '170': 'Advertencia — se detectaron problemas recurrentes',
    '171': 'Fallo — se detectó un problema que requiere acción',
    '172': 'Estado: ${status}',
    '173': 'Inicio de sesión: ${time}',
    '174': 'Última actualización: ${time}',
    '175': 'Líneas analizadas: ${scanned} (ruido benigno ignorado: ${ignored})',
    '176': 'Desglose por categoría (últimos ${minutes} min / total de sesión):',
    '177': ' (última vez ${time})',
    '178': 'Líneas de registro relevantes recientes:',
    '179':
      'No se registraron errores ni advertencias relevantes en esta ejecución.',
    '180':
      'Los registros de Nimbus están limpios. Los mensajes benignos de inicio y el tráfico normal de pares se filtran automáticamente.',
    '181': 'Copie este resumen si necesita ayuda en el soporte de Start9.',
    '182': 'Salud de registros',
    '183': 'No se detectaron problemas',
    '184':
      'Se detectó un error de base de datos o disco. Revise Espacio en disco y el estado de la unidad, o ejecute Mantenimiento → Sincronización por punto de control si la base está dañada.',
    '185': 'Error de base de datos o disco de Nimbus',
    '186':
      'Se detectó un error crítico o de falta de memoria en los registros de Nimbus. Revise la RAM del servidor y ejecute Mantenimiento → Resumen de registros.',
    '187': 'Error crítico de Nimbus',
    '188':
      'El motor de ejecución rechazó la autenticación (desajuste de JWT). Reinicie Nimbus o Nethermind para reconectar.',
    '189': 'Error de autenticación de ejecución de Nimbus',
    '190':
      'Se detectó un retraso alto de ranuras o desfase de reloj (${count} ranuras recientes). Revise la hora del sistema StartOS y la carga de CPU/disco.',
    '191': 'Desfase de reloj o carga alta en Nimbus',
    '192':
      'Errores repetidos al comunicarse con Nethermind (${count} en 5 min). Revise el estado de Nethermind o ejecute Mantenimiento → Resumen de registros.',
    '193':
      '${count} errores recurrentes en los últimos 15 minutos. Ejecute Mantenimiento → Resumen de registros para ver detalles.',
    '194': 'Advertencias de desfase de reloj del sistema',
    '195': 'Alta carga del servidor / retrasos de ranuras',
    '196':
      'Se detectó desfase de reloj del sistema en los registros de Nimbus (${count} advertencias recientes). Revise la sincronización NTP de StartOS.',
    '197': 'Desfase de reloj del sistema en Nimbus',
    '198':
      'Alta carga del servidor detectada (${count} ranuras retrasadas en 5 min). Revise la carga de CPU o disco.',
    '199': 'La API de consenso está ocupada; reintentando…',
    '200':
      'El recuento de pares no está disponible temporalmente; reintentando…',
    '201': '${name} (no disponible)',
    '202': 'Protección térmica',
    '203':
      'Protege servidores compactos contra sobrecalentamiento durante la sincronización limitando dinámicamente núcleos de CPU y E/S de disco de Nimbus sin reiniciar. Los cambios se aplican de inmediato sin interrumpir la sincronización.',
    '204': 'Automática (Recomendado)',
    '205': 'Bajo calor / Silencioso',
    '206': 'Solo supervisión',
    '207':
      'Elija almacenamiento, punto de control, límites de pares y protección térmica.',
    '208':
      'Conceda acceso de lectura y escritura a un volumen disponible e inténtelo de nuevo.',
    '209':
      'Protección térmica actualizada inmediatamente sin reiniciar Nimbus.',
    '210': 'Resumen del sistema y registros',
    '211':
      'Ver un resumen copiable de temperaturas, regulación térmica, recursos del sistema y salud reciente de los registros de Nimbus.',
    '212': '=== Diagnóstico de Nimbus ===',
    '213': '=== Sensores térmicos ===',
    '214': 'No se detectaron sensores de temperatura de hardware.',
    '215': '=== Recursos del sistema ===',
    '216': '=== Salud de registros ===',
    '217':
      'Líneas analizadas: ${scanned} (ruido benigno ignorado: ${ignored}, advertencias menores 15m: ${warnings})',
    '218':
      'Copie o descargue este resumen al diagnosticar problemas o supervisar la salud del servidor.',
    '219':
      'Compruebe los puertos locales, direcciones activadas, descubrimiento ENR y la puerta de enlace saliente.',
    '220': 'Descubrimiento ENR anunciado: ${addresses}',
    '221': 'ID de par: ${peerId}',
    '222':
      'Espacio en disco críticamente bajo: ${free} libres de ${total} (${usedPct}% usado). Libere espacio o cambie a un volumen más grande.',
    '223': 'Espacio en disco crítico de Nimbus',
    '224':
      '${free} libres de ${total} (${usedPct}% usado — bajo; considere liberar espacio o cambiar a un volumen más grande)',
    '225': 'Espacio en disco bajo de Nimbus',
    '226': '${free} libres de ${total} (${usedPct}% usado)',
    '227': 'API de consenso lista (${version})',
    '228': 'API de ejecución conectada (${endpoint})',
    '229': 'Motor de ejecución sin conexión — esperando a Nethermind',
    '230': 'regulado térmicamente',
    '231':
      'Sincronizado en ranura ${slot} (completando historial: ${percent}%, ~${eta} restantes)',
    '232':
      'Sincronizado en ranura ${slot} (época ${epoch} • finalizada ${finalized})',
    '233': 'Sincronizado en ranura ${slot} (época ${epoch})',
    '234': '0 / ${max} pares — buscando pares',
    '235':
      '${total} / ${max} (entrantes: ${inbound}, salientes: ${outbound} — pocos pares)',
    '236': '${total} / ${max} (entrantes: ${inbound}, salientes: ${outbound})',
    '237': 'Temperatura',
    '238':
      'Sensores no disponibles • Modo bajo calor activo (${allowed}/${total} núcleos)',
    '239': 'Sensores de temperatura no disponibles en este hardware',
    '240':
      'Servidor sobrecalentado (${temps}). Active la protección térmica automática en Ajustes o mejore la refrigeración.',
    '241':
      'Servidor sobrecalentado (${temps}). Nimbus está fuertemente limitado (${allowed}/${total} núcleos, E/S inactiva). Revise la ventilación y refrigeración.',
    '242': 'Sobrecalentamiento del servidor',
    '243':
      '¡Sobrecalentamiento! ${temps} — Active la protección térmica automática en Ajustes o revise la refrigeración',
    '244':
      '¡Sobrecalentamiento! ${temps} — Limitación fuerte (${allowed}/${total} núcleos, E/S inactiva); revise ventilación/refrigeración',
    '245':
      '${temps} — Limitación térmica fuerte (${allowed}/${total} núcleos, E/S inactiva) para enfriar',
    '246':
      '${temps} — Autolimitado (${allowed}/${total} núcleos, baja prioridad) para enfriar',
    '247':
      '${temps} — Temperatura alta (autolimitación desactivada en Ajustes)',
    '248': '${temps} • Modo bajo calor (${allowed}/${total} núcleos)',
    '249': 'Recursos del sistema',
    '250':
      'RAM críticamente baja: ${summary}. Detenga otros servicios pesados o reduzca el límite de pares en Ajustes.',
    '251': 'Memoria del servidor críticamente baja',
    '252': 'Uso elevado de memoria: ${summary}',
    '253': 'Carga alta de disco (${io}): ${summary}',
    '254': 'Carga alta de CPU: ${summary}',
    '255': 'Leyendo recursos del sistema',
    '256':
      'No se detectaron problemas (${count} advertencia(s) menor(es) en los últimos 15m)',
    '257':
      'Se detectó un error crítico o de falta de memoria en los registros de Nimbus. Revise la RAM del servidor y ejecute Mantenimiento → Resumen del sistema y registros.',
    '258':
      'Errores repetidos al comunicarse con Nethermind (${count} en 5 min). Revise el estado de Nethermind o ejecute Mantenimiento → Resumen del sistema y registros.',
    '259':
      '${count} errores recurrentes en los últimos 15 minutos. Ejecute Mantenimiento → Resumen del sistema y registros para ver detalles.',
    '260': 'Explorador',
    '261': 'Pares conectados',
    '262':
      'Explore sus pares de consenso Ethereum en vivo con banderas de país, gráfico de diversidad de clientes, desglose TCP vs. QUIC, insignia de colaborador y residencial vs. centro de datos (usa consulta GeoIP bajo demanda).',
    '263':
      'La API beacon de Nimbus aún no está lista. Espere a que API de consenso esté lista e inténtelo de nuevo.',
    '264':
      'Aún no hay pares conectados (0 / ${max}). Dé a Nimbus un momento para descubrir pares de consenso en la red Ethereum.',
    '265':
      '🌍 Conectado a **${total} / ${max} pares** en **${countries} países** (⬇️ ${inbound} entrantes • ⬆️ ${outbound} salientes)',
    '266':
      '🌐 Conectado a **${total} / ${max} pares** (⬇️ ${inbound} entrantes • ⬆️ ${outbound} salientes)',
    '267':
      '🏅 **Colaborador comunitario** — Aportando más ranuras entrantes (${inbound}) que salientes (${outbound}) para mantener Ethereum resiliente.',
    '268':
      '🤝 **Colaborador de pares entrantes** — Aceptando ${inbound} par(es) entrante(s) en la red beacon de Ethereum.',
    '269':
      '📡 **Solo saliente** — Active una IP pública en **Red de pares** (y dé unos minutos a discv5 tras iniciar) para aceptar pares entrantes.',
    '270': '🏠 Residencial/ISP: **${home}** • ☁️ Centro de datos: **${cloud}**',
    '271': '⚡ Transporte: **${quic} QUIC** / **${tcp} TCP**',
    '272': '🫧 Custodia PeerDAS: **${count} grupos**',
    '273': '🦄 Héroe de cliente minoritario',
    '274': '🌐 Ciudadano global (${count} países)',
    '275': '⚡ Pionero QUIC',
    '276': 'Insignias',
    '277': 'Principales países',
    '278':
      'La consulta GeoIP no estuvo disponible (sin conexión o limitada); mostrando pares sin banderas.',
    '279': 'Diversidad de clientes de consenso',
    '280': '${count} clientes distintos',
    '281':
      'Ejecutar Nimbus fortalece la diversidad de clientes de consenso de Ethereum.',
    '282': 'Pares conectados (${count})',
    '283':
      'Bandera, ubicación, cliente de consenso, SO/arq, dirección, transporte (TCP/QUIC), tipo de host y punto final.',
    '284': 'ENR de su nodo',
    '285': 'Registro ENR que anuncia su nodo de consenso en discv5.',
    '286': 'ID de par',
    '287': 'Identidad libp2p persistente para su nodo beacon Nimbus.',
    '288': 'Pulso Beacon',
    '289':
      'Inspeccione la finalidad de la cadena Beacon, actividad de época, comité de sincronización, blobs PeerDAS, muro de grafitis de validadores, radar de penalizaciones y puntuaciones BLS — 100% desde su propio nodo.',
    '290':
      'La API de consenso aún no está lista. Espere a que Nimbus inicie e inténtelo de nuevo.',
    '291':
      'Nimbus aún no tiene una ranura cabecera sincronizada. Espere a que avance la sincronización e inténtelo de nuevo.',
    '292':
      'Nimbus se está sincronizando — mostrando estadísticas en su cabecera beacon actual.',
    '293':
      'El consenso está en la cabecera; esperando a que Nethermind termine la sincronización de ejecución.',
    '294': '✅ Finalizando normalmente (${epochs} épocas detrás)',
    '295': '⚠️ Finalidad retrasada (${epochs} épocas detrás)',
    '296': 'Ranura',
    '297': 'Época',
    '298': 'Bifurcación',
    '299': 'Día de la cadena Beacon',
    '300': 'Justificada',
    '301': 'Finalizada',
    '302': 'Depósitos totales',
    '303': 'Latido y finalidad de la cadena Beacon',
    '304': 'Progreso de época',
    '305': 'Actividad de época y comité de sincronización',
    '306': 'Ranuras recientes (${count})',
    '307': 'propuestas',
    '308': 'prom. sesión',
    '309': 'Comité de sincronización',
    '310': 'Último bloque',
    '311': 'blobs',
    '312': 'Total de sesión',
    '313': 'blobs verificados',
    '314': 'Custodia PeerDAS',
    '315': 'grupos',
    '316': 'Blobs y custodia PeerDAS',
    '317': 'Muro de grafitis de validadores',
    '318': 'Radar de validadores y penalizaciones',
    '319': 'Penalizaciones (slashings)',
    '320': 'observadas en esta sesión',
    '321': 'en el pool gossip',
    '322': 'Salidas voluntarias',
    '323': 'esta sesión',
    '324': 'en el pool',
    '325': 'Puntuación de consenso de su nodo',
    '326': 'Tiempo activo',
    '327': 'Ranuras observadas',
    '328': 'Bloques verificados',
    '329': 'Ranuras perdidas',
    '330': 'Atestaciones procesadas',
    '331': 'Blobs verificados',
    '332': 'Velocidad criptográfica',
    '333': 'Bloques Beacon recientes (${count})',
    '334':
      'Ranura, bloque de ejecución, proponente, blobs L2, comité de sincronización, tiempos BLS/estado y grafiti.',
    '335': 'Identidad del cliente Beacon',
    '336':
      'Este servidor tiene ~${total} de RAM y funciona sin swap. Nimbus usa ~5 GiB de RAM por sí solo (~12–16 GiB combinados con Nethermind en modo Servidor compartido); planifique un SSD rápido de 2 TB+ para la pila completa de Ethereum (150 GiB+ solo para Nimbus).',
    '337':
      'Este servidor tiene ~${total} de RAM y funciona sin swap. Nimbus usa ~5 GiB de RAM junto con Nethermind (~12–16 GiB combinados en modo Servidor compartido; 32 GB es el mínimo práctico y 64 GB son recomendables si ejecuta Bitcoin, Mempool y otros servicios pesados) y requiere un SSD rápido de 2 TB+ para la pila completa de Ethereum (150 GiB+ solo para Nimbus).',
  },
  de_DE: {
    '98': 'Peer-Netzwerk',
    '99': 'Peer-Erkennung, TCP und QUIC. Wählen Sie hier ein Gateway. Der ausgehende Datenverkehr wird separat in den Diensteinstellungen festgelegt; wählen Sie dort bei Bedarf dasselbe Gateway.',
    '100':
      'TCP- und UDP-Peer-Port. Wählen Sie einen Port neben dem QUIC-Port. Eine Portänderung setzt die Auswahl der öffentlichen Adresse zurück.',
    '101': 'UDP-QUIC-Port. Wählen Sie einen Port neben dem Peer-Port.',
    '102':
      'Peer- und QUIC-Port müssen benachbart sein und dürfen den internen API-Port nicht verwenden.',
    '103': 'Lokale Ports, aktivierte Adressen und ausgehendes Gateway prüfen.',
    '104':
      'Diese Prüfung testet nur lokale Ports. StartOS bietet für gruppierte Ports derzeit keinen externen Porttest; UDP und QUIC werden nicht auf Erreichbarkeit geprüft.',
    '95': 'Es wird keine öffentliche Discovery-Adresse angekündigt. Prüfen Sie Schnittstellen und ausgehenden Datenverkehr.',
    '96': 'Ausgehendes Gateway: ${gateway}',
    '97': 'Aktivierte öffentliche QUIC-Adressen: ${addresses}',
    '71': 'Konsens: ${percent}% (${remaining} Slots zurück)',
    '72': 'Konsens: ${percent}% (${remaining} Slots zurück; noch etwa ${duration})',
    '73': '${days}T ${hours}Std',
    '74': '${hours}Std ${minutes}Min',
    '75': 'Angekündigte Peer-Adresse',
    '76': 'Keine öffentliche IPv4-Peer-Adresse aktiviert',
    '77': 'Warte auf eine öffentliche Discovery-Adresse',
    '78': 'Die angekündigte Adresse ${address} ist unter Schnittstellen nicht aktiviert',
    '79': '${address} wird angekündigt; ${count} weitere öffentliche Adresse(n) aktiviert',
    '80': '${address} wird angekündigt',
    '81': 'Ports testen',
    '82': 'Lokale Listener prüfen und den externen TCP-Test von StartOS finden.',
    '83': 'Netzwerk',
    '84': 'Lokal aktiv',
    '85': 'Lokal nicht aktiv',
    '86': 'Peer-TCP ${port}: ${state}',
    '87': 'Discovery-UDP ${port}: ${state}',
    '88': 'QUIC UDP ${port}: ${state}',
    '89': 'Lokale Adressen: ${addresses}',
    '90': 'Aktivierte öffentliche Peer-Adressen: ${addresses}',
    '91': 'Keine',
    '92': 'Ein externer Peer-Port weicht von den Einstellungen ab. Gleichen Sie diese an; beim Speichern startet Nimbus automatisch neu.',
    '93': 'Portdiagnose',
    '94': 'Diese Prüfungen testen nur lokale Listener. Für den öffentlichen TCP-Test öffnen Sie Schnittstellen → Konsens-Peers → die öffentliche Adresse → Adressanforderungen (Zahnrad) → Testen. UDP und QUIC aus dem Internet werden nicht geprüft.',

    '68': 'Einstellungen',
    '69': 'Konfiguration',
    '70': 'Eingehend: ${inbound}, ausgehend: ${outbound}',

    '67': 'Die Ausführungs-API ist erreichbar',
    '60': 'Nethermind konfigurieren',
    '61': 'Nimbus konfigurieren',
    '62': 'Speicher und Peer-Einstellungen wählen.',
    '63': 'Wählen Sie vor dem Start von Nimbus beschreibbaren Speicher (150 GiB+ für Nimbus; 2-TB+-SSD mit Nethermind empfohlen). Ethereum Mainnet erfordert 32 GB+ RAM (64 GB bevorzugt); lesen Sie die RAM-Warnung in den Einstellungen.',
    '64': 'Der Dienst startet bei Änderungen neu. Prüfen Sie, dass die angekündigten externen Ports den Peer-Ports entsprechen.',
    '65': 'Peers: ${count}',
    '66': 'Stellt die authentifizierte Ethereum-Ausführungs-Engine bereit.',

    '0': 'Speicher wählen',
    '1': 'StartOS-Datenlaufwerk',
    '2': 'Das zuvor gewählte Volume ist nicht verfügbar',
    '3': 'Blockchain-Speicher',
    '4': 'Gewähren Sie einem freigegebenen Volume unter System → Freigegebene Volumes Lese- und Schreibzugriff, bevor Sie es auswählen. Ein Speicherwechsel verschiebt keine vorhandenen Daten.',
    '5': 'Ausführungshistorie',
    '6': 'Die rollierende Aufbewahrung speichert etwa fünf Monate Blöcke und Belege. Post-Merge speichert die Historie seit dem Merge. Vollständig speichert alle Blöcke. Für ältere Daten kann eine erneute Synchronisierung nötig sein.',
    '7': 'Rollierende Aufbewahrung',
    '8': 'Historie seit dem Merge',
    '9': 'Vollständige Blockhistorie',
    '10': 'Peer-Port der Ausführung',
    '11': 'TCP- und UDP-Port für Ausführungs-Peers.',
    '12': 'Peer-Port des Konsenses',
    '13': 'TCP- und UDP-Port für Konsens-Peers.',
    '14': 'Konsens-QUIC-Port',
    '15': 'UDP-Port für Konsens-QUIC-Peers.',
    '16': 'Maximale Ausführungs-Peers',
    '17': 'Angestrebte Konsens-Peers',
    '18': 'URL einer vertrauenswürdigen Beacon-API',
    '19': 'Optionale URL für die erste Checkpoint-Synchronisierung. Verwenden Sie nur einen vertrauenswürdigen Beacon-Knoten.',
    '20': 'Ethereum-Knoten konfigurieren',
    '21': 'Speicher, Peer-Ports, Historie und Peer-Grenzen auswählen.',
    '22': 'Wählen Sie einen Speicherort.',
    '23': 'Gewähren Sie Lese- und Schreibzugriff auf das gewählte Volume und versuchen Sie es erneut.',
    '24': 'Peer-Ports müssen verschieden sein und dürfen keinen internen API-Port verwenden.',
    '25': 'Geben Sie eine gültige HTTP- oder HTTPS-URL der Beacon-API ein.',
    '26': 'Konfiguration gespeichert',
    '27': 'Die Clients starten bei Änderungen neu. Prüfen Sie, ob die angekündigten externen Ports den Peer-Ports entsprechen.',
    '28': 'Wählen Sie vor dem Start einen verfügbaren Speicher mit Lese- und Schreibzugriff.',
    '29': 'Wallet-RPC',
    '30': 'Ethereum-JSON-RPC für vertrauenswürdige Wallets und Anwendungen.',
    '31': 'Ausführungs-Peers',
    '32': 'TCP für Ausführungs-Peers und UDP für die Erkennung.',
    '33': 'Konsens-Peers',
    '34': 'TCP für Konsens-Peers und UDP für die Erkennung.',
    '35': 'Konsens-QUIC',
    '36': 'QUIC für Konsens-Peers über UDP.',
    '37': 'Ausführungs-RPC',
    '38': 'Die Ausführungs-Engine ist bereit',
    '39': 'Warten auf die Ausführungs-Engine',
    '40': 'Konsens-API',
    '41': 'Die Konsens-API ist bereit',
    '42': 'Warten auf die Konsens-API',
    '43': 'Ausführungssynchronisierung',
    '44': 'Die Ausführung wird synchronisiert',
    '45': 'Ausführung bereit; wartet auf Konsens',
    '46': 'Ausführung synchronisiert',
    '47': 'Ausführungs-RPC nicht verfügbar',
    '48': 'Konsenssynchronisierung',
    '49': 'Konsens wartet auf Ausführung',
    '50': 'Konsens wird synchronisiert',
    '51': 'Konsens synchronisiert',
    '52': 'Konsens-API nicht verfügbar',
    '53': 'Peer-Ports',
    '54': 'Warten auf Peer-Port-Zuweisungen',
    '55': 'Ein Peer-Port wurde neu zugewiesen. Stellen Sie den externen Port auf den konfigurierten Peer-Port ein.',
    '56': 'Peer-Ports entsprechen den externen Zuweisungen',
    '57': 'Peers',
    '58': 'Ausführung: ${execution}; Konsens: ${consensus}',
    '59': 'Peer-Zahlen sind nicht verfügbar',
    '105':
      'Dieser Server hat ~${total} RAM und läuft ohne Swap. Der Betrieb von Nimbus (~5 GiB) neben Nethermind erfordert mindestens 32 GB RAM (64 GB bevorzugt) und eine 2-TB+-SSD für den gesamten Ethereum-Stack. Unter 32 GB besteht hohes OOM-Risiko — halten Sie Peer-Limits niedrig und stoppen Sie alle anderen schweren Dienste.',
    '106': 'StartOS-Datenlaufwerk (${free} frei / ${total})',
    '107':
      'Gewähren Sie Lese-/Schreibzugriff auf ein freigegebenes Volume unter System → Freigegebene Volumes, bevor Sie es auswählen. Ein bereinigter Mainnet-Konsens benötigt mindestens 150 GiB (2-TB+-SSD für den Gesamtstack mit Nethermind empfohlen). Ein Speicherwechsel verschiebt keine vorhandenen Daten.',
    '108':
      'TCP- und UDP-Peer-Port. QUIC verwendet automatisch den nächsten Port (+1). Eine Änderung setzt die Auswahl der öffentlichen Adresse zurück und startet Nimbus neu.',
    '109':
      'Höhere Peer-Limits verbrauchen mehr RAM und Bandbreite. Auf Geräten mit weniger als 32 GB RAM auf 100 begrenzt.',
    '110':
      'Das StartOS-Datenlaufwerk (${total}) ist zu klein für Ethereum-Mainnet-Konsens (mindestens 150 GiB erforderlich). Wählen Sie stattdessen ein größeres freigegebenes Volume.',
    '111': 'Peer- und QUIC-Ports dürfen nicht den internen API-Port verwenden.',
    '112':
      'Peer-Port wurde auf ${assigned} umgeleitet (konfiguriert ${configured}). Passen Sie den externen Port unter Peer-Netzwerk an.',
    '113':
      'Nur ausgehend auf den Ports ${peerPort}/${quicPort}. Aktivieren Sie eine öffentliche IP unter Peer-Netzwerk für eingehende Peers.',
    '114':
      'Eingehendes Peer-Netzwerk-Gateway stimmt nicht mit dem ausgehenden Gateway überein. Stellen Sie beide auf dasselbe Gateway um.',
    '115':
      'Ankündigung von ${advertised} statt ${expected}. Warten auf ENR-Aktualisierung oder Nimbus neu starten.',
    '116': 'Eingehend und ausgehend bereit auf ${ip}:${peerPort}/${quicPort}',
    '117':
      'Eingehend und ausgehend bereit auf ${ip}:${peerPort}/${quicPort}; ${count} weitere öffentliche Adresse(n) aktiviert',
    '118': 'Konsens-Synchronisierung abgeschlossen',
    '119':
      'Nimbus hat die Synchronisierung der Ethereum-Beacon-Chain abgeschlossen. Finalisiert — vertraue nicht, überprüfe. ⧫',
    '120': 'Speicherplatz',
    '121':
      'Kritisch wenig Speicherplatz: ${free} frei von ${total}. Geben Sie Speicherplatz frei oder wechseln Sie zu einem größeren Volume.',
    '122':
      '${free} frei von ${total} (niedrig — Speicherplatz freigeben oder auf ein größeres Volume wechseln)',
    '123': '${free} frei von ${total}',
    '124': 'Speicherplatz wird geprüft',
    '125': 'Checkpoint-Quelle',
    '126':
      'Wählen Sie einen Community-Mainnet-Checkpoint-Endpunkt oder geben Sie eine eigene Beacon-API-URL ein. Wählen Sie einen vertrauenswürdigen Anbieter und prüfen Sie den finalisierten Root über eine unabhängige Quelle.',
    '127': 'Community-Checkpoint-Endpunkt',
    '128': 'Endpunkt',
    '129':
      'Öffentliche HTTPS-Endpunkte aus der von der Ethereum-Community gepflegten Checkpoint-Sync-Liste.',
    '130': 'Eigene Beacon-API-URL',
    '131':
      'HTTP- oder HTTPS-URL einer vertrauenswürdigen Ethereum-Mainnet-Beacon-API.',
    '132': 'Vertrauenswürdiger Block-Root (optional)',
    '133':
      'Optionaler 32-Byte-finalisierter Block-Root (0x...) aus einer unabhängigen Quelle zur Light-Client-Prüfung des heruntergeladenen Checkpoints.',
    '134': 'Checkpoint-Synchronisierung',
    '135':
      'Setzt die Konsens-Datenbank zurück und synchronisiert in Minuten statt Wochen zu einem aktuellen finalisierten Checkpoint.',
    '136':
      'Dies löscht die vorhandene Nimbus-Konsens-Datenbank (/chain/nimbus/db) und lädt einen aktuellen finalisierten Zustand von der gewählten Beacon-API herunter. Validator-Schlüssel bleiben unberührt. Ein bösartiger Endpunkt kann Ihren Knoten täuschen, sofern Sie den finalisierten Root nicht unabhängig prüfen oder einen vertrauenswürdigen Block-Root angeben.',
    '137': 'Wartung',
    '138':
      'Wählen Sie verfügbaren Speicher mit Lese-/Schreibzugriff, bevor Sie die Checkpoint-Synchronisierung ausführen.',
    '139':
      'Geben Sie einen gültigen 32-Byte-Hex-Block-Root ein (64 Hexadezimalzeichen, optionales 0x-Präfix).',
    '140': 'Checkpoint-Synchronisierung fehlgeschlagen: ${detail}',
    '141': 'Checkpoint-Synchronisierung abgeschlossen',
    '142':
      'Finalisierter Zustand von ${url} heruntergeladen. Starten Sie Nimbus, um zur Kettenspitze aufzuholen.',
    '143': 'Erste Checkpoint-Synchronisierung',
    '144':
      'Wird beim Initialisieren einer leeren Konsens-Datenbank verwendet, damit Nimbus in Minuten statt Wochen synchronisiert. Um eine vorhandene Datenbank neu ab einem Checkpoint zu synchronisieren, stoppen Sie Nimbus und führen Sie Wartung → Checkpoint-Synchronisierung aus.',
    '145': 'Community-Checkpoint-Endpunkt (empfohlen)',
    '146': 'Von Genesis synchronisieren (2–3+ Wochen)',
    '147': 'Konsens an der Spitze; warten auf Ausführungs-Synchronisierung',
    '148':
      'An der Spitze (warten auf Ausführung); Historie wird nachgeladen: ${percent}% (${rate} Slots/s, ~${eta} verbleibend)',
    '149':
      'An der Spitze (warten auf Ausführung); historischer Nachlauf wird vorbereitet',
    '150':
      'An der Spitze (Slot ${slot}); warten auf Ausführungs-Synchronisierung',
    '151':
      'Vorwärts-Sync: ${percent}% (${remaining} Slots zurück, ${rate} Slots/s, ~${eta} verbleibend)',
    '152': 'Vorwärts-Sync: ${percent}% (${rate} Slots/s, ~${eta} verbleibend)',
    '153': 'Vorwärts-Sync: warten auf Peers',
    '154': 'Vorwärts-Sync: Initialisierung und Fortschrittsberechnung',
    '155': 'Vorwärts-Sync: Aufholen zur Beacon-Chain-Spitze',
    '156':
      'Vorwärts-Sync: ${percent}% (${remaining} Slots zurück; etwa ${duration} verbleibend)',
    '157': 'Vorwärts-Sync: ${percent}% (${remaining} Slots zurück)',
    '158':
      'Konsens synchronisiert (Historie wird nachgeladen: ${percent}%, ~${eta} verbleibend)',
    '159': 'Datenbank- / Festplattenfehler',
    '160': 'Kritische / Speichermangel-Fehler',
    '161': 'Ausführungs-JWT-Authentifizierungsfehler',
    '162': 'Kommunikationsfehler mit der Ausführungs-Engine',
    '163': 'Uhrzeitabweichung / hohe Slot-Verzögerung',
    '164': 'Sonstige Fehler',
    '165': 'Protokollzusammenfassung',
    '166':
      'Kategorisierte Zusammenfassung aktueller Warnungen und Fehler aus den Nimbus-Protokollen anzeigen.',
    '167': 'Protokollzusammenfassung',
    '168':
      'Es wurden noch keine Protokolldaten erfasst. Starten Sie Nimbus und versuchen Sie es erneut.',
    '169': 'Sauber — keine Probleme erkannt',
    '170': 'Warnung — wiederkehrende Probleme erkannt',
    '171': 'Fehler — handlungsbedürftiges Problem erkannt',
    '172': 'Status: ${status}',
    '173': 'Sitzung gestartet: ${time}',
    '174': 'Zuletzt aktualisiert: ${time}',
    '175':
      'Geprüfte Zeilen: ${scanned} (harmloses Rauschen ignoriert: ${ignored})',
    '176':
      'Aufschlüsselung nach Kategorie (letzte ${minutes} Min. / Sitzung gesamt):',
    '177': ' (zuletzt ${time})',
    '178': 'Aktuelle relevante Protokollzeilen:',
    '179':
      'In diesem Lauf wurden keine relevanten Fehler oder Warnungen erfasst.',
    '180':
      'Die Nimbus-Protokolle sehen sauber aus. Harmlose Startmeldungen und normaler Peer-Verkehr werden automatisch gefiltert.',
    '181':
      'Kopieren Sie diese Zusammenfassung, wenn Sie Hilfe im Start9-Support benötigen.',
    '182': 'Protokollzustand',
    '183': 'Keine Probleme erkannt',
    '184':
      'Datenbank- oder Festplattenfehler erkannt. Prüfen Sie Speicherplatz und Laufwerksstatus oder führen Sie Wartung → Checkpoint-Synchronisierung aus, falls die Datenbank beschädigt ist.',
    '185': 'Nimbus-Datenbank- oder Festplattenfehler',
    '186':
      'Kritischer Fehler oder Speichermangel in den Nimbus-Protokollen erkannt. Prüfen Sie den Server-RAM und führen Sie Wartung → Protokollzusammenfassung aus.',
    '187': 'Kritischer Nimbus-Fehler',
    '188':
      'Ausführungs-Engine lehnte Authentifizierung ab (JWT-Konflikt). Starten Sie Nimbus oder Nethermind neu.',
    '189': 'Nimbus-Ausführungs-Authentifizierungsfehler',
    '190':
      'Hohe Slot-Verzögerung oder Uhrzeitabweichung erkannt (${count} aktuelle Slots). Prüfen Sie StartOS-Systemzeit und CPU-/Festplattenlast.',
    '191': 'Nimbus-Uhrzeitabweichung oder hohe Last',
    '192':
      'Wiederholte Kommunikationsfehler mit Nethermind (${count} in 5 Min.). Prüfen Sie Nethermind oder führen Sie Wartung → Protokollzusammenfassung aus.',
    '193':
      '${count} wiederkehrende Fehler in den letzten 15 Minuten. Führen Sie Wartung → Protokollzusammenfassung für Details aus.',
    '194': 'Warnungen zu Systemuhrzeit-Abweichung',
    '195': 'Hohe Serverlast / verzögerte Slots',
    '196':
      'Abweichung der Systemuhrzeit in den Nimbus-Protokollen erkannt (${count} aktuelle Warnungen). Prüfen Sie die StartOS-NTP-Zeitsynchronisierung.',
    '197': 'Nimbus-Systemuhrzeit-Abweichung',
    '198':
      'Hohe Serverlast erkannt (${count} verzögerte Slots in 5 Min.). Prüfen Sie die CPU- oder Festplattenlast.',
    '199': 'Konsens-API ist ausgelastet; erneuter Versuch…',
    '200': 'Peer-Zahlen vorübergehend nicht verfügbar; erneuter Versuch…',
    '201': '${name} (nicht verfügbar)',
    '202': 'Überhitzungsschutz',
    '203':
      'Schützt kompakte Server während der Synchronisierung vor Überhitzung, indem CPU-Kerne und Festplatten-I/O von Nimbus dynamisch ohne Neustart gedrosselt werden. Änderungen gelten sofort ohne Unterbrechung.',
    '204': 'Automatisch (Empfohlen)',
    '205': 'Wenig Wärme / Leise',
    '206': 'Nur Überwachung',
    '207':
      'Speicher, Checkpoint-Sync, Peer-Limits und Überhitzungsschutz wählen.',
    '208':
      'Gewähren Sie Lese- und Schreibzugriff auf ein verfügbares Volume und versuchen Sie es erneut.',
    '209':
      'Überhitzungsschutz sofort aktualisiert, ohne Nimbus neu zu starten.',
    '210': 'System- & Protokollzusammenfassung',
    '211':
      'Kopierbare Diagnosezusammenfassung von Temperaturen, thermischer Drosselung, Systemressourcen und dem Zustand der Nimbus-Protokolle anzeigen.',
    '212': '=== Nimbus-Diagnose ===',
    '213': '=== Temperatursensoren ===',
    '214': 'Keine Hardware-Temperatursensoren erkannt.',
    '215': '=== Systemressourcen ===',
    '216': '=== Protokollzustand ===',
    '217':
      'Geprüfte Zeilen: ${scanned} (harmloses Rauschen ignoriert: ${ignored}, kleine Warnungen 15m: ${warnings})',
    '218':
      'Kopieren oder laden Sie diese Zusammenfassung herunter, um Probleme zu analysieren oder den Serverzustand zu überwachen.',
    '219':
      'Lokale Ports, aktivierte Adressen, ENR-Erkennung und ausgehendes Gateway prüfen.',
    '220': 'Angekündigte ENR-Erkennung: ${addresses}',
    '221': 'Peer-ID: ${peerId}',
    '222':
      'Kritisch wenig Speicherplatz: ${free} frei von ${total} (${usedPct}% belegt). Geben Sie Speicherplatz frei oder wechseln Sie zu einem größeren Volume.',
    '223': 'Nimbus-Speicherplatz kritisch',
    '224':
      '${free} frei von ${total} (${usedPct}% belegt — niedrig; Speicherplatz freigeben oder auf ein größeres Volume wechseln)',
    '225': 'Nimbus-Speicherplatz niedrig',
    '226': '${free} frei von ${total} (${usedPct}% belegt)',
    '227': 'Konsens-API bereit (${version})',
    '228': 'Ausführungs-API verbunden (${endpoint})',
    '229': 'Ausführungs-Engine offline — warten auf Nethermind',
    '230': 'thermisch gedrosselt',
    '231':
      'Synchronisiert bei Slot ${slot} (Historie wird nachgeladen: ${percent}%, ~${eta} verbleibend)',
    '232':
      'Synchronisiert bei Slot ${slot} (Epoche ${epoch} • finalisiert ${finalized})',
    '233': 'Synchronisiert bei Slot ${slot} (Epoche ${epoch})',
    '234': '0 / ${max} Peers — Suche nach Peers',
    '235':
      '${total} / ${max} (eingehend: ${inbound}, ausgehend: ${outbound} — wenige Peers)',
    '236': '${total} / ${max} (eingehend: ${inbound}, ausgehend: ${outbound})',
    '237': 'Temperatur',
    '238':
      'Sensoren nicht verfügbar • Wenig-Wärme-Modus aktiv (${allowed}/${total} Kerne)',
    '239': 'Temperatursensoren auf dieser Hardware nicht verfügbar',
    '240':
      'Server überhitzt (${temps}). Aktivieren Sie den automatischen Überhitzungsschutz in den Einstellungen oder verbessern Sie die Kühlung.',
    '241':
      'Server überhitzt (${temps}). Nimbus wird stark gedrosselt (${allowed}/${total} Kerne, Leerlauf-I/O). Prüfen Sie Luftstrom und Kühlung.',
    '242': 'Server überhitzt',
    '243':
      'Überhitzung! ${temps} — Automatischen Überhitzungsschutz in Einstellungen aktivieren oder Kühlung prüfen',
    '244':
      'Überhitzung! ${temps} — Starke Drosselung (${allowed}/${total} Kerne, Leerlauf-I/O); Luftstrom/Kühlung prüfen',
    '245':
      '${temps} — Starke thermische Drosselung (${allowed}/${total} Kerne, Leerlauf-I/O) zum Abkühlen',
    '246':
      '${temps} — Automatisch gedrosselt (${allowed}/${total} Kerne, niedrige Priorität) zum Abkühlen',
    '247':
      '${temps} — Läuft heiß (automatische Drosselung in Einstellungen deaktiviert)',
    '248': '${temps} • Wenig-Wärme-Modus (${allowed}/${total} Kerne)',
    '249': 'Systemressourcen',
    '250':
      'Kritisch wenig RAM: ${summary}. Stoppen Sie andere speicherintensive Dienste oder senken Sie das Peer-Limit in den Einstellungen.',
    '251': 'Kritisch wenig Serverspeicher',
    '252': 'Hohe Speicherauslastung: ${summary}',
    '253': 'Hohe Festplattenlast (${io}): ${summary}',
    '254': 'Hohe CPU-Last: ${summary}',
    '255': 'Systemressourcen werden gelesen',
    '256':
      'Keine Probleme erkannt (${count} kleine Warnung(en) in den letzten 15m)',
    '257':
      'Kritischer Fehler oder Speichermangel in den Nimbus-Protokollen erkannt. Prüfen Sie den Server-RAM und führen Sie Wartung → System- & Protokollzusammenfassung aus.',
    '258':
      'Wiederholte Kommunikationsfehler mit Nethermind (${count} in 5 Min.). Prüfen Sie Nethermind oder führen Sie Wartung → System- & Protokollzusammenfassung aus.',
    '259':
      '${count} wiederkehrende Fehler in den letzten 15 Minuten. Führen Sie Wartung → System- & Protokollzusammenfassung für Details aus.',
    '260': 'Explorer',
    '261': 'Verbundene Peers',
    '262':
      'Erkunden Sie Ihre aktiven Ethereum-Konsens-Peers mit Länderflaggen, Client-Vielfalt, TCP- vs. QUIC-Verteilung, Community-Helfer-Abzeichen und Heim- vs. Rechenzentrums-Anteil (GeoIP-Abfrage bei Aufruf).',
    '263':
      'Nimbus-Beacon-API ist noch nicht bereit. Warten Sie auf die Konsens-API und versuchen Sie es erneut.',
    '264':
      'Noch keine Peers verbunden (0 / ${max}). Geben Sie Nimbus einen Moment, um Konsens-Peers zu finden.',
    '265':
      '🌍 Verbunden mit **${total} / ${max} Peers** in **${countries} Ländern** (⬇️ ${inbound} eingehend • ⬆️ ${outbound} ausgehend)',
    '266':
      '🌐 Verbunden mit **${total} / ${max} Peers** (⬇️ ${inbound} eingehend • ⬆️ ${outbound} ausgehend)',
    '267':
      '🏅 **Community-Helfer** — Mehr eingehende (${inbound}) als ausgehende (${outbound}) Verbindungen stärken das Ethereum-Netzwerk!',
    '268':
      '🤝 **Eingehende-Peers-Helfer** — Akzeptiert ${inbound} eingehende Peer-Verbindung(en) im Ethereum-Beacon-Netzwerk.',
    '269':
      '📡 **Nur ausgehend** — Aktivieren Sie eine öffentliche IP unter **Peer-Netzwerk** (und geben Sie discv5 nach dem Start einige Minuten), um eingehende Peers anzunehmen.',
    '270': '🏠 Privat/ISP: **${home}** • ☁️ Rechenzentrum: **${cloud}**',
    '271': '⚡ Transport: **${quic} QUIC** / **${tcp} TCP**',
    '272': '🫧 PeerDAS-Custody: **${count} Gruppen**',
    '273': '🦄 Minderheiten-Client-Held',
    '274': '🌐 Weltbürger (${count} Länder)',
    '275': '⚡ QUIC-Pionier',
    '276': 'Abzeichen',
    '277': 'Top-Länder',
    '278':
      'GeoIP-Abfrage war nicht verfügbar (offline oder limitiert); Peers werden ohne Länderflaggen angezeigt.',
    '279': 'Konsens-Client-Vielfalt',
    '280': '${count} verschiedene Clients',
    '281':
      'Der Betrieb von Nimbus stärkt die Konsens-Client-Vielfalt von Ethereum.',
    '282': 'Verbundene Peers (${count})',
    '283':
      'Flagge, Standort, Konsens-Client, OS/Arch, Richtung, Transport (TCP/QUIC), Hosttyp und Adresse.',
    '284': 'Ihre Knoten-ENR',
    '285': 'Ethereum Node Record Ihres Konsensknotens in discv5.',
    '286': 'Ihre Peer-ID',
    '287': 'Dauerhafte libp2p-Identität Ihres Nimbus-Beacon-Knotens.',
    '288': 'Beacon-Puls',
    '289':
      'Prüfen Sie Beacon-Chain-Finalität, Epochen-Aktivität, Sync-Komitee, PeerDAS-Blobs, Validator-Graffiti, Slashing-Radar und die BLS-Prüfgeschwindigkeit Ihres Knotens — 100 % direkt von Ihrem Knoten.',
    '290':
      'Konsens-API ist noch nicht bereit. Warten Sie, bis Nimbus gestartet ist.',
    '291':
      'Nimbus hat noch keinen synchronisierten Beacon-Head-Slot. Warten Sie auf Sync-Fortschritt und versuchen Sie es erneut.',
    '292':
      'Nimbus synchronisiert derzeit — Live-Daten für Ihren aktuellen Beacon-Stand.',
    '293':
      'Konsens ist an der Kettenspitze; warten auf Abschluss der Nethermind-Ausführungssynchronisierung.',
    '294': '✅ Finalisiert normal (${epochs} Epochen zurück)',
    '295': '⚠️ Finalität verzögert (${epochs} Epochen zurück)',
    '296': 'Slot',
    '297': 'Epoche',
    '298': 'Fork',
    '299': 'Beacon-Chain-Tag',
    '300': 'Justifiziert',
    '301': 'Finalisiert',
    '302': 'Gesamteinzahlungen',
    '303': 'Beacon-Chain-Herzschlag & Finalität',
    '304': 'Epochen-Fortschritt',
    '305': 'Epochen-Aktivität & Sync-Komitee',
    '306': 'Letzte Slots (${count})',
    '307': 'vorgeschlagen',
    '308': 'Sitzungs-Ø',
    '309': 'Sync-Komitee',
    '310': 'Letzter Block',
    '311': 'Blobs',
    '312': 'Sitzung gesamt',
    '313': 'Blobs geprüft',
    '314': 'PeerDAS-Custody',
    '315': 'Gruppen',
    '316': 'Blobs & PeerDAS-Custody',
    '317': 'Validator-Graffiti-Wand',
    '318': 'Validator- & Slashing-Radar',
    '319': 'Slashings',
    '320': 'in dieser Sitzung beobachtet',
    '321': 'im Gossip-Pool',
    '322': 'Freiwillige Ausstiege',
    '323': 'diese Sitzung',
    '324': 'im Pool',
    '325': 'Konsens-Bilanz Ihres Knotens',
    '326': 'Laufzeit',
    '327': 'Beobachtete Slots',
    '328': 'Geprüfte Blöcke',
    '329': 'Verpasste Slots',
    '330': 'Verarbeitete Attestierungen',
    '331': 'Geprüfte Blobs',
    '332': 'Krypto-Geschwindigkeit',
    '333': 'Letzte Beacon-Blöcke (${count})',
    '334':
      'Slot, Ausführungsblock, Proposer-Index, L2-Blobs, Sync-Komitee, BLS-/Zustandsprüfung und Graffiti.',
    '335': 'Beacon-Client-Identität',
    '336':
      'Dieser Server hat ~${total} RAM und läuft ohne Swap. Nimbus benötigt allein ~5 GiB RAM (~12–16 GiB zusammen mit Nethermind im Modus Geteilter Server); planen Sie eine schnelle 2-TB+-SSD für den gesamten Ethereum-Stack ein (150 GiB+ allein für Nimbus).',
    '337':
      'Dieser Server hat ~${total} RAM und läuft ohne Swap. Nimbus benötigt ~5 GiB RAM neben Nethermind (~12–16 GiB zusammen im Modus Geteilter Server — 32 GB sind das praktische Minimum; 64 GB bevorzugt bei parallelem Betrieb mit Bitcoin, Mempool und anderen schweren Diensten) und erfordert eine schnelle 2-TB+-SSD für den gesamten Ethereum-Stack (150 GiB+ allein für Nimbus).',
  },
  pl_PL: {
    '98': 'Sieć węzłów',
    '99': 'Wykrywanie węzłów, TCP i QUIC. Wybierz tutaj bramę. Ruch wychodzący ustawia się osobno w ustawieniu ruchu wychodzącego usługi; w razie potrzeby wybierz tam tę samą bramę.',
    '100':
      'Port TCP i UDP węzłów. Wybierz port sąsiadujący z portem QUIC. Zmiana portu resetuje wybór adresu publicznego.',
    '101': 'Port UDP QUIC. Wybierz port sąsiadujący z portem węzłów.',
    '102':
      'Porty węzłów i QUIC muszą być sąsiednie i nie mogą używać wewnętrznego portu API.',
    '103': 'Sprawdź lokalne porty, włączone adresy i bramę ruchu wychodzącego.',
    '104':
      'Te kontrole sprawdzają tylko porty lokalne. StartOS nie oferuje obecnie zewnętrznego testu zgrupowanych portów; dostępność UDP i QUIC nie jest sprawdzana.',
    '95': 'Nie ogłoszono publicznego adresu wykrywania. Sprawdź interfejsy i ruch wychodzący.',
    '96': 'Brama ruchu wychodzącego: ${gateway}',
    '97': 'Włączone publiczne adresy QUIC: ${addresses}',
    '71': 'Konsensus: ${percent}% (${remaining} slotów w tyle)',
    '72': 'Konsensus: ${percent}% (${remaining} slotów w tyle; pozostało około ${duration})',
    '73': '${days}d ${hours}godz',
    '74': '${hours}godz ${minutes}min',
    '75': 'Ogłaszany adres połączeń',
    '76': 'Nie włączono publicznego adresu IPv4 połączeń',
    '77': 'Oczekiwanie na publiczny adres wykrywania',
    '78': 'Ogłaszany adres ${address} nie jest włączony w Interfejsach',
    '79': 'Ogłaszany jest ${address}; włączono ${count} innych adresów publicznych',
    '80': 'Ogłaszany adres: ${address}',
    '81': 'Testuj porty',
    '82': 'Sprawdź lokalne porty i znajdź zewnętrzny test TCP StartOS.',
    '83': 'Sieć',
    '84': 'Nasłuchuje lokalnie',
    '85': 'Nie nasłuchuje lokalnie',
    '86': 'TCP połączeń ${port}: ${state}',
    '87': 'UDP wykrywania ${port}: ${state}',
    '88': 'QUIC UDP ${port}: ${state}',
    '89': 'Adresy lokalne: ${addresses}',
    '90': 'Włączone publiczne adresy połączeń: ${addresses}',
    '91': 'Brak',
    '92': 'Zewnętrzny port połączeń różni się od ustawień. Dopasuj je; zapisanie ustawień automatycznie uruchomi Nimbus ponownie.',
    '93': 'Diagnostyka portów',
    '94': 'Te kontrole sprawdzają tylko lokalny nasłuch. Aby sprawdzić publiczny TCP, otwórz Interfejsy → Połączenia konsensusu → adres publiczny → Wymagania adresu (koło zębate) → Testuj. Nie sprawdza to UDP ani QUIC z internetu.',

    '68': 'Ustawienia',
    '69': 'Konfiguracja',
    '70': 'Przychodzące: ${inbound}, wychodzące: ${outbound}',

    '67': 'API wykonawcze jest dostępne',
    '60': 'Konfiguruj Nethermind',
    '61': 'Konfiguruj Nimbus',
    '62': 'Wybierz pamięć i ustawienia połączeń.',
    '63': 'Wybierz zapisywalny magazyn blockchain (150 GiB+ dla Nimbusa; zalecany SSD 2 TB+ z Nethermind) przed uruchomieniem Nimbusa. Ethereum Mainnet wymaga 32 GB+ RAM (zalecane 64 GB); zapoznaj się z ostrzeżeniem RAM w Ustawieniach.',
    '64': 'Usługa uruchamia się ponownie po zmianie ustawień. Sprawdź zgodność ogłaszanych portów z portami połączeń.',
    '65': 'Połączenia: ${count}',
    '66': 'Udostępnia uwierzytelniony silnik wykonawczy Ethereum.',

    '0': 'Wybierz pamięć',
    '1': 'Dysk danych StartOS',
    '2': 'Poprzednio wybrany wolumin jest niedostępny',
    '3': 'Pamięć łańcucha bloków',
    '4': 'Przed wyborem przyznaj woluminowi współdzielonemu dostęp do odczytu i zapisu w ustawieniach systemu. Zmiana pamięci nie przenosi istniejących danych.',
    '5': 'Historia wykonania',
    '6': 'Tryb kroczący zachowuje około pięciu miesięcy bloków i potwierdzeń. Post-Merge zachowuje historię od Merge. Pełny zachowuje całą historię bloków. Odzyskanie starszej historii może wymagać ponownej synchronizacji.',
    '7': 'Wygaśnięcie kroczące',
    '8': 'Historia od Merge',
    '9': 'Pełna historia bloków',
    '10': 'Port peerów wykonania',
    '11': 'Port TCP i UDP dla peerów wykonania.',
    '12': 'Port peerów konsensusu',
    '13': 'Port TCP i UDP dla peerów konsensusu.',
    '14': 'Port QUIC konsensusu',
    '15': 'Port UDP dla peerów QUIC konsensusu.',
    '16': 'Maksymalna liczba peerów wykonania',
    '17': 'Docelowa liczba peerów konsensusu',
    '18': 'URL zaufanego API beacon',
    '19': 'Opcjonalny URL do początkowej synchronizacji punktu kontrolnego. Używaj tylko zaufanego węzła beacon.',
    '20': 'Konfiguruj węzeł Ethereum',
    '21': 'Wybierz pamięć, porty peerów, historię i limity peerów.',
    '22': 'Wybierz miejsce przechowywania.',
    '23': 'Przyznaj dostęp do odczytu i zapisu dla wybranego woluminu i spróbuj ponownie.',
    '24': 'Porty peerów muszą być różne i nie mogą używać wewnętrznego portu API.',
    '25': 'Wpisz prawidłowy adres HTTP lub HTTPS API beacon.',
    '26': 'Zapisano konfigurację',
    '27': 'Klienty uruchomią się ponownie po zmianie ustawień. Sprawdź, czy ogłaszane porty zewnętrzne odpowiadają portom peerów.',
    '28': 'Przed uruchomieniem węzła Ethereum wybierz dostępną pamięć z dostępem do odczytu i zapisu.',
    '29': 'RPC portfela',
    '30': 'Ethereum JSON-RPC dla zaufanych portfeli i aplikacji.',
    '31': 'Peery wykonania',
    '32': 'TCP peerów wykonania i UDP wykrywania.',
    '33': 'Peery konsensusu',
    '34': 'TCP peerów konsensusu i UDP wykrywania.',
    '35': 'QUIC konsensusu',
    '36': 'QUIC peerów konsensusu przez UDP.',
    '37': 'RPC wykonania',
    '38': 'Silnik wykonania jest gotowy',
    '39': 'Oczekiwanie na silnik wykonania',
    '40': 'API konsensusu',
    '41': 'API konsensusu jest gotowe',
    '42': 'Oczekiwanie na API konsensusu',
    '43': 'Synchronizacja wykonania',
    '44': 'Trwa synchronizacja wykonania',
    '45': 'Wykonanie gotowe; oczekiwanie na konsensus',
    '46': 'Wykonanie zsynchronizowane',
    '47': 'RPC wykonania jest niedostępne',
    '48': 'Synchronizacja konsensusu',
    '49': 'Konsensus oczekuje na wykonanie',
    '50': 'Trwa synchronizacja konsensusu',
    '51': 'Konsensus zsynchronizowany',
    '52': 'API konsensusu jest niedostępne',
    '53': 'Porty peerów',
    '54': 'Oczekiwanie na przypisanie portów peerów',
    '55': 'Port peera został ponownie przypisany. Ustaw port zewnętrzny zgodnie ze skonfigurowanym portem peera.',
    '56': 'Porty peerów odpowiadają przypisaniom zewnętrznym',
    '57': 'Peery',
    '58': 'Wykonanie: ${execution}; konsensus: ${consensus}',
    '59': 'Liczba peerów jest niedostępna',
    '105':
      'Ten serwer ma ~${total} RAM i działa bez swapu. Uruchamianie Nimbusa (~5 GiB) obok Nethermind wymaga minimum 32 GB RAM (zalecane 64 GB) oraz dysku SSD 2 TB+ dla całego stosu Ethereum. Praca poniżej 32 GB grozi awariami OOM — utrzymuj niskie limity peerów i zatrzymaj wszystkie inne ciężkie usługi.',
    '106': 'Dysk danych StartOS (${free} wolnego / ${total})',
    '107':
      'Przyznaj dostęp do odczytu i zapisu woluminowi współdzielonemu w Woluminach współdzielonych systemu przed jego wyborem. Przycięty konsensus mainnet wymaga co najmniej 150 GiB (zalecany SSD 2 TB+ dla całego stosu z Nethermind). Zmiana pamięci nie przenosi danych.',
    '108':
      'Port TCP i UDP peerów. QUIC automatycznie używa następnego portu (+1). Zmiana tego portu resetuje wybór adresu publicznego i restartuje Nimbusa.',
    '109':
      'Wyższe limity peerów zużywają więcej RAM i pasma. Ograniczone do 100 na urządzeniach z mniej niż 32 GB RAM.',
    '110':
      'Dysk danych StartOS (${total}) jest za mały dla konsensusu Ethereum Mainnet (wymagane co najmniej 150 GiB). Wybierz większy wolumin współdzielony.',
    '111': 'Porty peerów i QUIC nie mogą używać wewnętrznego portu API.',
    '112':
      'Port peerów został ponownie przypisany do ${assigned} (skonfigurowano ${configured}). Dopasuj port zewnętrzny w Sieci węzłów.',
    '113':
      'Tylko ruch wychodzący na portach ${peerPort}/${quicPort}. Włącz publiczne IP w Sieci węzłów dla połączeń przychodzących.',
    '114':
      'Brama przychodząca Sieci węzłów nie pasuje do bramy wychodzącej. Zakończ przełączanie obu na tę samą bramę.',
    '115':
      'Rozgłaszany adres to ${advertised} zamiast ${expected}. Oczekiwanie na aktualizację ENR lub zrestartuj Nimbusa.',
    '116':
      'Ruch przychodzący i wychodzący gotowy na ${ip}:${peerPort}/${quicPort}',
    '117':
      'Ruch przychodzący i wychodzący gotowy na ${ip}:${peerPort}/${quicPort}; włączono jeszcze ${count} adres(ów) publicznych',
    '118': 'Synchronizacja konsensusu zakończona',
    '119':
      'Nimbus zakończył synchronizację łańcucha beacon Ethereum. Sfinalizowano — nie ufaj, weryfikuj. ⧫',
    '120': 'Miejsce na dysku',
    '121':
      'Krytycznie mało miejsca na dysku: ${free} wolnego z ${total}. Zwolnij miejsce lub przełącz na większy wolumin.',
    '122':
      '${free} wolnego z ${total} (mało — rozważ zwolnienie miejsca lub większy wolumin)',
    '123': '${free} wolnego z ${total}',
    '124': 'Sprawdzanie miejsca na dysku',
    '125': 'Źródło punktu kontrolnego',
    '126':
      'Wybierz społecznościowy punkt końcowy mainnetu lub wpisz własny adres URL API beacon. Wybierz zaufanego dostawcę i zweryfikuj sfinalizowany skrót w niezależnym źródle.',
    '127': 'Społecznościowy punkt kontrolny',
    '128': 'Punkt końcowy',
    '129':
      'Publiczne punkty HTTPS z utrzymywanej przez społeczność Ethereum listy synchronizacji z punktu kontrolnego.',
    '130': 'Własny adres URL API beacon',
    '131': 'Adres HTTP lub HTTPS zaufanego API beacon sieci głównej Ethereum.',
    '132': 'Zaufany skrót bloku (opcjonalnie)',
    '133':
      'Opcjonalny 32-bajtowy sfinalizowany skrót bloku (0x...) z niezależnego źródła do przypięcia weryfikacji lekkiego klienta pobranego punktu kontrolnego.',
    '134': 'Synchronizacja z punktu kontrolnego',
    '135':
      'Resetuje bazę danych konsensusu i synchronizuje się do ostatniego sfinalizowanego punktu kontrolnego w kilka minut zamiast tygodni.',
    '136':
      'Spowoduje to usunięcie istniejącej bazy danych konsensusu Nimbus (/chain/nimbus/db) i pobranie ostatniego sfinalizowanego stanu z wybranego API beacon. Klucze walidatora pozostają nietknięte. Złośliwy punkt końcowy może wprowadzić węzeł w błąd, jeśli nie zweryfikujesz sfinalizowanego skrótu niezależnie lub nie podasz zaufanego skrótu bloku.',
    '137': 'Konserwacja',
    '138':
      'Wybierz dostępny magazyn z prawem odczytu i zapisu przed uruchomieniem synchronizacji z punktu kontrolnego.',
    '139':
      'Wpisz prawidłowy 32-bajtowy szesnastkowy skrót bloku (64 znaki szesnastkowe, opcjonalny prefiks 0x).',
    '140': 'Synchronizacja z punktu kontrolnego nie powiodła się: ${detail}',
    '141': 'Synchronizacja z punktu kontrolnego zakończona',
    '142':
      'Pobrano sfinalizowany stan z ${url}. Uruchom Nimbusa, aby dogonić głowę łańcucha.',
    '143': 'Początkowa synchronizacja z punktu kontrolnego',
    '144':
      'Używana przy inicjalizacji pustej bazy konsensusu, aby Nimbus zsynchronizował się w kilka minut zamiast tygodni. Aby ponownie zsynchronizować istniejącą bazę z punktu kontrolnego, zatrzymaj Nimbusa i uruchom Konserwacja → Synchronizacja z punktu kontrolnego.',
    '145': 'Społecznościowy punkt kontrolny (zalecane)',
    '146': 'Synchronizuj od genezy (2–3+ tygodnie)',
    '147': 'Konsensus na bieżąco; oczekiwanie na synchronizację wykonania',
    '148':
      'Na bieżąco (oczekiwanie na wykonanie); uzupełnianie historii: ${percent}% (${rate} slotów/s, ~${eta} pozostało)',
    '149':
      'Na bieżąco (oczekiwanie na wykonanie); przygotowywanie uzupełniania historii',
    '150': 'Na bieżąco (slot ${slot}); oczekiwanie na synchronizację wykonania',
    '151':
      'Synchronizacja w przód: ${percent}% (${remaining} slotów w tyle, ${rate} slotów/s, ~${eta} pozostało)',
    '152':
      'Synchronizacja w przód: ${percent}% (${rate} slotów/s, ~${eta} pozostało)',
    '153': 'Synchronizacja w przód: oczekiwanie na peery',
    '154': 'Synchronizacja w przód: inicjalizacja i obliczanie postępu',
    '155': 'Synchronizacja w przód: doganianie głowy łańcucha beacon',
    '156':
      'Synchronizacja w przód: ${percent}% (${remaining} slotów w tyle; ok. ${duration} pozostało)',
    '157': 'Synchronizacja w przód: ${percent}% (${remaining} slotów w tyle)',
    '158':
      'Konsensus zsynchronizowany (uzupełnianie historii: ${percent}%, ~${eta} pozostało)',
    '159': 'Błędy bazy danych / dysku',
    '160': 'Błędy krytyczne / braku pamięci',
    '161': 'Błędy uwierzytelniania JWT wykonania',
    '162': 'Błędy komunikacji z silnikiem wykonania',
    '163': 'Rozbieżność zegara / duże opóźnienie slotów',
    '164': 'Inne błędy',
    '165': 'Podsumowanie logów',
    '166':
      'Wyświetl skategoryzowane podsumowanie ostatnich ostrzeżeń i błędów wykrytych w logach Nimbusa.',
    '167': 'Podsumowanie logów',
    '168':
      'Nie zapisano jeszcze telemetrii logów. Uruchom Nimbusa i spróbuj ponownie.',
    '169': 'Czysto — nie wykryto problemów',
    '170': 'Ostrzeżenie — wykryto powtarzające się problemy',
    '171': 'Awaria — wykryto problem wymagający działania',
    '172': 'Status: ${status}',
    '173': 'Początek sesji: ${time}',
    '174': 'Ostatnia aktualizacja: ${time}',
    '175': 'Przeskanowano linii: ${scanned} (zignorowano szum: ${ignored})',
    '176': 'Podział na kategorie (ostatnie ${minutes} min / razem w sesji):',
    '177': ' (ostatnio ${time})',
    '178': 'Ostatnie istotne linie logów:',
    '179':
      'W tym uruchomieniu nie zarejestrowano istotnych błędów ani ostrzeżeń.',
    '180':
      'Logi Nimbusa wyglądają czysto. Nieszkodliwe komunikaty startowe i zwykły ruch peerów są filtrowane automatycznie.',
    '181':
      'Skopiuj to podsumowanie, jeśli potrzebujesz pomocy w wsparciu Start9.',
    '182': 'Stan logów',
    '183': 'Nie wykryto problemów',
    '184':
      'Wykryto błąd bazy danych lub dysku. Sprawdź Miejsce na dysku i stan nośnika albo uruchom Konserwacja → Synchronizacja z punktu kontrolnego, jeśli baza jest uszkodzona.',
    '185': 'Błąd bazy danych lub dysku Nimbusa',
    '186':
      'Wykryto błąd krytyczny lub brak pamięci w logach Nimbusa. Sprawdź pamięć RAM serwera i uruchom Konserwacja → Podsumowanie logów.',
    '187': 'Krytyczny błąd Nimbusa',
    '188':
      'Silnik wykonania odrzucił uwierzytelnianie (niezgodność JWT). Zrestartuj Nimbusa lub Netherminda.',
    '189': 'Błąd uwierzytelniania wykonania Nimbusa',
    '190':
      'Wykryto duże opóźnienie slotów lub rozbieżność zegara (${count} ostatnich slotów). Sprawdź czas systemowy StartOS i obciążenie CPU/dysku.',
    '191': 'Rozbieżność zegara lub duże obciążenie Nimbusa',
    '192':
      'Powtarzające się błędy komunikacji z Nethermindem (${count} w 5 min). Sprawdź stan Netherminda lub uruchom Konserwacja → Podsumowanie logów.',
    '193':
      '${count} powtarzających się błędów w ciągu ostatnich 15 minut. Uruchom Konserwacja → Podsumowanie logów po szczegóły.',
    '194': 'Ostrzeżenia o rozbieżności zegara systemowego',
    '195': 'Wysokie obciążenie serwera / opóźnienia slotów',
    '196':
      'Wykryto rozbieżność zegara systemowego w logach Nimbusa (${count} ostatnich ostrzeżeń). Sprawdź synchronizację czasu NTP w StartOS.',
    '197': 'Rozbieżność zegara systemowego w Nimbusie',
    '198':
      'Wykryto wysokie obciążenie serwera (${count} opóźnionych slotów w 5 min). Sprawdź obciążenie CPU lub dysku.',
    '199': 'API konsensusu jest zajęte; ponawianie…',
    '200': 'Liczba peerów chwilowo niedostępna; ponawianie…',
    '201': '${name} (niedostępny)',
    '202': 'Ochrona termiczna',
    '203':
      'Chroni kompaktowe serwery przed przegrzewaniem podczas synchronizacji, dynamicznie ograniczając rdzenie CPU i operacje dyskowe Nimbusa bez restartu. Zmiany działają natychmiast bez przerywania synchronizacji.',
    '204': 'Automatyczna (Zalecana)',
    '205': 'Niska temperatura / Cicha',
    '206': 'Tylko monitorowanie',
    '207':
      'Wybierz pamięć, punkt kontrolny, limity peerów i ochronę termiczną.',
    '208':
      'Przyznaj dostęp do odczytu i zapisu dostępnemu woluminowi i spróbuj ponownie.',
    '209':
      'Ochrona termiczna zaktualizowana natychmiast bez restartowania Nimbusa.',
    '210': 'Podsumowanie systemu i logów',
    '211':
      'Wyświetl podsumowanie diagnostyczne temperatur, ograniczania termicznego, zasobów systemu i stanu logów Nimbusa.',
    '212': '=== Diagnostyka Nimbusa ===',
    '213': '=== Czujniki temperatury ===',
    '214': 'Nie wykryto sprzętowych czujników temperatury.',
    '215': '=== Zasoby systemu ===',
    '216': '=== Stan logów ===',
    '217':
      'Przeskanowano linii: ${scanned} (zignorowano szum: ${ignored}, drobne ostrzeżenia 15m: ${warnings})',
    '218':
      'Skopiuj lub pobierz to podsumowanie podczas rozwiązywania problemów lub monitorowania stanu serwera.',
    '219':
      'Sprawdź lokalne porty, włączone adresy, wykrywanie ENR i bramę ruchu wychodzącego.',
    '220': 'Rozgłaszane wykrywanie ENR: ${addresses}',
    '221': 'ID peera: ${peerId}',
    '222':
      'Krytycznie mało miejsca na dysku: ${free} wolnego z ${total} (zajęto ${usedPct}%). Zwolnij miejsce lub przełącz na większy wolumin.',
    '223': 'Krytycznie mało miejsca na dysku Nimbusa',
    '224':
      '${free} wolnego z ${total} (zajęto ${usedPct}% — mało; rozważ zwolnienie miejsca lub większy wolumin)',
    '225': 'Mało miejsca na dysku Nimbusa',
    '226': '${free} wolnego z ${total} (zajęto ${usedPct}%)',
    '227': 'API konsensusu gotowe (${version})',
    '228': 'API wykonawcze połączone (${endpoint})',
    '229': 'Silnik wykonania offline — oczekiwanie na Netherminda',
    '230': 'ograniczenie termiczne',
    '231':
      'Zsynchronizowano w slocie ${slot} (uzupełnianie historii: ${percent}%, ~${eta} pozostało)',
    '232':
      'Zsynchronizowano w slocie ${slot} (epoka ${epoch} • sfinalizowano ${finalized})',
    '233': 'Zsynchronizowano w slocie ${slot} (epoka ${epoch})',
    '234': '0 / ${max} peerów — wyszukiwanie peerów',
    '235':
      '${total} / ${max} (przychodzące: ${inbound}, wychodzące: ${outbound} — mało peerów)',
    '236':
      '${total} / ${max} (przychodzące: ${inbound}, wychodzące: ${outbound})',
    '237': 'Temperatura',
    '238':
      'Czujniki niedostępne • Tryb niskiej temperatury aktywny (${allowed}/${total} rdzeni)',
    '239': 'Czujniki temperatury są niedostępne na tym sprzęcie',
    '240':
      'Przegrzewanie serwera (${temps}). Włącz automatyczną ochronę termiczną w Ustawieniach lub popraw chłodzenie.',
    '241':
      'Przegrzewanie serwera (${temps}). Nimbus jest mocno ograniczony (${allowed}/${total} rdzeni, bezczynne I/O). Sprawdź przepływ powietrza i chłodzenie.',
    '242': 'Przegrzewanie serwera',
    '243':
      'Przegrzewanie! ${temps} — Włącz automatyczną ochronę termiczną w Ustawieniach lub sprawdź chłodzenie',
    '244':
      'Przegrzewanie! ${temps} — Mocne ograniczenie (${allowed}/${total} rdzeni, bezczynne I/O); sprawdź chłodzenie',
    '245':
      '${temps} — Mocne ograniczenie termiczne (${allowed}/${total} rdzeni, bezczynne I/O) dla schłodzenia',
    '246':
      '${temps} — Automatyczne ograniczenie (${allowed}/${total} rdzeni, niski priorytet) dla schłodzenia',
    '247':
      '${temps} — Wysoka temperatura (automatyczne ograniczanie wyłączone w Ustawieniach)',
    '248': '${temps} • Tryb niskiej temperatury (${allowed}/${total} rdzeni)',
    '249': 'Zasoby systemu',
    '250':
      'Krytycznie mało RAM: ${summary}. Zatrzymaj inne ciężkie usługi lub zmniejsz limit peerów w Ustawieniach.',
    '251': 'Krytycznie mało pamięci serwera',
    '252': 'Wysokie zużycie pamięci: ${summary}',
    '253': 'Wysokie obciążenie dysku (${io}): ${summary}',
    '254': 'Wysokie obciążenie CPU: ${summary}',
    '255': 'Odczyt zasobów systemu',
    '256':
      'Nie wykryto problemów (${count} drobnych ostrzeżeń w ostatnich 15m)',
    '257':
      'Wykryto błąd krytyczny lub brak pamięci w logach Nimbusa. Sprawdź pamięć RAM serwera i uruchom Konserwacja → Podsumowanie systemu i logów.',
    '258':
      'Powtarzające się błędy komunikacji z Nethermindem (${count} w 5 min). Sprawdź stan Netherminda lub uruchom Konserwacja → Podsumowanie systemu i logów.',
    '259':
      '${count} powtarzających się błędów w ciągu ostatnich 15 minut. Uruchom Konserwacja → Podsumowanie systemu i logów po szczegóły.',
    '260': 'Eksplorator',
    '261': 'Połączone peery',
    '262':
      'Przeglądaj połączone peery konsensusu Ethereum z flagami krajów, wykresem różnorodności klientów, podziałem TCP vs. QUIC, odznaką pomocnika społeczności oraz podziałem dom/centrum danych (GeoIP na żądanie).',
    '263':
      'API beacon Nimbusa nie jest jeszcze gotowe. Poczekaj, aż API konsensusu będzie gotowe, i spróbuj ponownie.',
    '264':
      'Brak połączonych peerów (0 / ${max}). Daj Nimbusowi chwilę na odkrycie peerów konsensusu.',
    '265':
      '🌍 Połączono z **${total} / ${max} peerami** w **${countries} krajach** (⬇️ ${inbound} przychodzące • ⬆️ ${outbound} wychodzące)',
    '266':
      '🌐 Połączono z **${total} / ${max} peerami** (⬇️ ${inbound} przychodzące • ⬆️ ${outbound} wychodzące)',
    '267':
      '🏅 **Pomocnik społeczności** — Oddajesz więcej połączeń przychodzących (${inbound}) niż wychodzących (${outbound}), wzmacniając Ethereum!',
    '268':
      '🤝 **Wspierający połączenia przychodzące** — Przyjmujesz ${inbound} połączeń przychodzących w sieci beacon Ethereum.',
    '269':
      '📡 **Tylko wychodzące** — Włącz publiczne IP w **Sieć węzłów** (i daj discv5 kilka minut po starcie), aby przyjmować peery przychodzące.',
    '270': '🏠 Domowe/ISP: **${home}** • ☁️ Centrum danych: **${cloud}**',
    '271': '⚡ Transport: **${quic} QUIC** / **${tcp} TCP**',
    '272': '🫧 Przechowywanie PeerDAS: **${count} grup**',
    '273': '🦄 Bohater klienta mniejszościowego',
    '274': '🌐 Obywatel świata (${count} krajów)',
    '275': '⚡ Pionier QUIC',
    '276': 'Odznaki',
    '277': 'Najczęstsze kraje',
    '278':
      'Wyszukiwanie GeoIP było niedostępne (offline lub limit); wyświetlanie peerów bez flag.',
    '279': 'Różnorodność klientów konsensusu',
    '280': '${count} różnych klientów',
    '281':
      'Uruchamianie Nimbusa wzmacnia różnorodność klientów konsensusu Ethereum.',
    '282': 'Połączone peery (${count})',
    '283':
      'Flaga, lokalizacja, klient konsensusu, OS/arch, kierunek, transport (TCP/QUIC), typ hosta i adres.',
    '284': 'Twój rekord ENR',
    '285': 'Rekord Ethereum Node Record rozgłaszający twój węzeł w discv5.',
    '286': 'Twoje Peer ID',
    '287': 'Trwała tożsamość libp2p twojego węzła beacon Nimbus.',
    '288': 'Puls Beacon',
    '289':
      'Sprawdź finalizację łańcucha Beacon, żywotność epoki, komitet synchronizacji, bloby PeerDAS, ścianę graffiti walidatorów, radar slashingu i szybkość weryfikacji BLS — w 100% z własnego węzła.',
    '290':
      'API konsensusu nie jest jeszcze gotowe. Poczekaj na uruchomienie Nimbusa i spróbuj ponownie.',
    '291':
      'Nimbus nie ma jeszcze zsynchronizowanego slotu głowy. Poczekaj na postęp synchronizacji i spróbuj ponownie.',
    '292':
      'Nimbus jest w trakcie synchronizacji — pokazuję statystyki dla aktualnej głowy beacon.',
    '293':
      'Konsensus jest na szczycie łańcucha; oczekiwanie na zakończenie synchronizacji Netherminda.',
    '294': '✅ Finalizacja prawidłowa (${epochs} epok za głową)',
    '295': '⚠️ Opóźnienie finalizacji (${epochs} epok za głową)',
    '296': 'Slot',
    '297': 'Epoka',
    '298': 'Fork',
    '299': 'Dzień łańcucha Beacon',
    '300': 'Uzasadniona',
    '301': 'Sfinalizowana',
    '302': 'Łączne depozyty',
    '303': 'Tętno i finalizacja łańcucha Beacon',
    '304': 'Postęp epoki',
    '305': 'Żywotność epoki i komitet synchronizacji',
    '306': 'Ostatnie sloty (${count})',
    '307': 'zaproponowane',
    '308': 'śr. w sesji',
    '309': 'Komitet synchronizacji',
    '310': 'Ostatni blok',
    '311': 'blobów',
    '312': 'Razem w sesji',
    '313': 'zweryfikowanych blobów',
    '314': 'PeerDAS Custody',
    '315': 'grup',
    '316': 'Bloby i PeerDAS Custody',
    '317': 'Ściana graffiti walidatorów',
    '318': 'Radar walidatorów i slashingu',
    '319': 'Slashingi',
    '320': 'zaobserwowane w tej sesji',
    '321': 'w puli gossip',
    '322': 'Dobrowolne wyjścia',
    '323': 'ta sesja',
    '324': 'w puli',
    '325': 'Wyniki konsensusu twojego węzła',
    '326': 'Czas działania',
    '327': 'Zaobserwowane sloty',
    '328': 'Zweryfikowane bloki',
    '329': 'Pominięte sloty',
    '330': 'Przetworzone atestacje',
    '331': 'Zweryfikowane bloby',
    '332': 'Szybkość kryptograficzna',
    '333': 'Ostatnie bloki Beacon (${count})',
    '334':
      'Slot, blok wykonania, indeks proponującego, bloby L2, komitet synchronizacji, czasy BLS/stanu i graffiti.',
    '335': 'Tożsamość klienta Beacon',
    '336':
      'Ten serwer ma ~${total} RAM i działa bez swapu. Nimbus zużywa samodzielnie ~5 GiB RAM (~12–16 GiB łącznie z Nethermind w trybie Współdzielony serwer); zaplanuj szybki dysk SSD 2 TB+ dla całego stosu Ethereum (150 GiB+ dla samego Nimbusa).',
    '337':
      'Ten serwer ma ~${total} RAM i działa bez swapu. Nimbus zużywa ~5 GiB RAM obok Nethermind (~12–16 GiB łącznie w trybie Współdzielony serwer — 32 GB to praktyczne minimum; zalecane 64 GB przy Bitcoin, Mempool i innych ciężkich usługach) i wymaga szybkiego SSD 2 TB+ dla całego stosu Ethereum (150 GiB+ dla samego Nimbusa).',
  },
  fr_FR: {
    '98': 'Réseau de pairs',
    '99': 'Découverte des pairs, TCP et QUIC. Choisissez une passerelle ici. Le trafic sortant se règle séparément dans le paramètre Trafic sortant du service ; choisissez-y la même passerelle si vous le souhaitez.',
    '100':
      'Port TCP et UDP des pairs. Choisissez un port adjacent au port QUIC. Modifier un port réinitialise la sélection de l’adresse publique.',
    '101': 'Port UDP QUIC. Choisissez un port adjacent au port des pairs.',
    '102':
      'Les ports des pairs et QUIC doivent être adjacents et ne peuvent pas utiliser le port API interne.',
    '103':
      'Vérifier les ports locaux, les adresses activées et la passerelle sortante.',
    '104':
      'Ces contrôles ne testent que les ports locaux. StartOS ne propose pas actuellement de test externe pour les ports regroupés ; l’accessibilité UDP et QUIC n’est pas testée.',
    '95': 'Aucune adresse publique de découverte n’est annoncée. Vérifiez les interfaces et le trafic sortant.',
    '96': 'Passerelle sortante : ${gateway}',
    '97': 'Adresses QUIC publiques activées : ${addresses}',
    '71': 'Consensus : ${percent}% (${remaining} créneaux de retard)',
    '72': 'Consensus : ${percent}% (${remaining} créneaux de retard ; environ ${duration} restants)',
    '73': '${days}j ${hours}h',
    '74': '${hours}h ${minutes}min',
    '75': 'Adresse annoncée aux pairs',
    '76': 'Aucune adresse IPv4 publique de pair activée',
    '77': 'En attente d’une adresse publique de découverte',
    '78': 'L’adresse annoncée ${address} n’est pas activée dans Interfaces',
    '79': 'Adresse annoncée : ${address} ; ${count} autre(s) adresse(s) publique(s) activée(s)',
    '80': 'Adresse annoncée : ${address}',
    '81': 'Tester les ports',
    '82': 'Vérifiez les ports locaux et trouvez le test TCP externe de StartOS.',
    '83': 'Réseau',
    '84': 'En écoute localement',
    '85': 'Pas d’écoute locale',
    '86': 'TCP des pairs ${port} : ${state}',
    '87': 'UDP de découverte ${port} : ${state}',
    '88': 'QUIC UDP ${port} : ${state}',
    '89': 'Adresses locales : ${addresses}',
    '90': 'Adresses publiques de pairs activées : ${addresses}',
    '91': 'Aucune',
    '92': 'Un port externe de pair diffère des paramètres. Faites-les correspondre ; l’enregistrement redémarre Nimbus automatiquement.',
    '93': 'Diagnostic des ports',
    '94': 'Ces vérifications ne testent que l’écoute locale. Pour tester le TCP public, ouvrez Interfaces → Pairs de consensus → l’adresse publique → Exigences de l’adresse (roue dentée) → Tester. Le test ne vérifie pas UDP ni QUIC depuis Internet.',

    '68': 'Paramètres',
    '69': 'Configuration',
    '70': 'Entrants : ${inbound}, sortants : ${outbound}',

    '67': 'L’API d’exécution est accessible',
    '60': 'Configurer Nethermind',
    '61': 'Configurer Nimbus',
    '62': 'Choisissez le stockage et les paramètres des pairs.',
    '63': 'Choisissez un stockage en écriture (150 Gio+ pour Nimbus ; SSD de 2 To+ recommandé avec Nethermind) avant de démarrer Nimbus. Ethereum Mainnet nécessite 32 Go+ de RAM (64 Go recommandés) ; lisez l’avertissement RAM dans Paramètres.',
    '64': 'Le service redémarre après modification. Vérifiez que les ports externes annoncés correspondent aux ports des pairs.',
    '65': 'Pairs : ${count}',
    '66': 'Fournit le moteur d’exécution Ethereum authentifié.',

    '0': 'Choisir le stockage',
    '1': 'Disque de données StartOS',
    '2': 'Le volume sélectionné précédemment est indisponible',
    '3': 'Stockage de la blockchain',
    '4': 'Accordez un accès en lecture et écriture à un volume partagé dans les volumes partagés du système avant de le sélectionner. Changer de stockage ne déplace pas les données existantes.',
    '5': 'Historique d’exécution',
    '6': 'La conservation glissante garde environ cinq mois de blocs et de reçus. Post-Merge garde l’historique depuis la Fusion. Complet garde tous les blocs. Récupérer plus d’historique peut nécessiter une nouvelle synchronisation.',
    '7': 'Expiration glissante',
    '8': 'Historique depuis la Fusion',
    '9': 'Historique complet des blocs',
    '10': 'Port des pairs d’exécution',
    '11': 'Port TCP et UDP des pairs d’exécution.',
    '12': 'Port des pairs de consensus',
    '13': 'Port TCP et UDP des pairs de consensus.',
    '14': 'Port QUIC de consensus',
    '15': 'Port UDP des pairs QUIC de consensus.',
    '16': 'Nombre maximal de pairs d’exécution',
    '17': 'Nombre cible de pairs de consensus',
    '18': 'URL d’API beacon de confiance',
    '19': 'URL facultative pour la synchronisation initiale par point de contrôle. Utilisez uniquement un nœud beacon de confiance.',
    '20': 'Configurer le nœud Ethereum',
    '21': 'Choisissez le stockage, les ports des pairs, l’historique et les limites de pairs.',
    '22': 'Choisissez un emplacement de stockage.',
    '23': 'Accordez l’accès en lecture et écriture au volume sélectionné, puis réessayez.',
    '24': 'Les ports des pairs doivent être distincts et ne peuvent pas utiliser un port d’API interne.',
    '25': 'Saisissez une URL HTTP ou HTTPS valide pour l’API beacon.',
    '26': 'Configuration enregistrée',
    '27': 'Les clients redémarrent lorsque les réglages changent. Vérifiez que les ports externes annoncés correspondent aux ports des pairs.',
    '28': 'Choisissez un stockage disponible avec accès en lecture et écriture avant de démarrer le nœud Ethereum.',
    '29': 'RPC du portefeuille',
    '30': 'JSON-RPC Ethereum pour les portefeuilles et applications de confiance.',
    '31': 'Pairs d’exécution',
    '32': 'TCP des pairs d’exécution et UDP de découverte.',
    '33': 'Pairs de consensus',
    '34': 'TCP des pairs de consensus et UDP de découverte.',
    '35': 'QUIC de consensus',
    '36': 'QUIC des pairs de consensus sur UDP.',
    '37': 'RPC d’exécution',
    '38': 'Le moteur d’exécution est prêt',
    '39': 'En attente du moteur d’exécution',
    '40': 'API de consensus',
    '41': 'L’API de consensus est prête',
    '42': 'En attente de l’API de consensus',
    '43': 'Synchronisation de l’exécution',
    '44': 'L’exécution se synchronise',
    '45': 'Exécution prête ; attente du consensus',
    '46': 'Exécution synchronisée',
    '47': 'RPC d’exécution indisponible',
    '48': 'Synchronisation du consensus',
    '49': 'Le consensus attend l’exécution',
    '50': 'Le consensus se synchronise',
    '51': 'Consensus synchronisé',
    '52': 'API de consensus indisponible',
    '53': 'Ports des pairs',
    '54': 'En attente de l’attribution des ports des pairs',
    '55': 'Un port de pair a été réattribué. Faites correspondre son port externe au port configuré.',
    '56': 'Les ports des pairs correspondent aux attributions externes',
    '57': 'Pairs',
    '58': 'Exécution : ${execution} ; consensus : ${consensus}',
    '59': 'Nombre de pairs indisponible',
    '105':
      'Ce serveur dispose de ~${total} de RAM et fonctionne sans swap. Exécuter Nimbus (~5 Gio) avec Nethermind nécessite 32 Go de RAM minimum (64 Go recommandés) et un SSD de 2 To+ pour la pile Ethereum complète. En dessous de 32 Go, le risque de plantage OOM est élevé — gardez les limites de pairs basses et arrêtez les autres services lourds.',
    '106': 'Disque de données StartOS (${free} libres / ${total})',
    '107':
      'Accordez l’accès lecture/écriture à un volume partagé dans Volumes partagés du système avant de le sélectionner. Le consensus élagué du mainnet nécessite au moins 150 Gio (SSD de 2 To+ recommandé pour la pile complète avec Nethermind). Changer de stockage ne déplace pas les données.',
    '108':
      'Port TCP et UDP des pairs. QUIC utilise automatiquement le port suivant (+1). Modifier ce port réinitialise la sélection d’adresse publique et redémarre Nimbus.',
    '109':
      'Des limites de pairs plus élevées consomment plus de RAM et de bande passante. Limité à 100 sur les appareils avec moins de 32 Go de RAM.',
    '110':
      'Le disque de données StartOS (${total}) est trop petit pour le consensus Ethereum Mainnet (au moins 150 Gio requis). Sélectionnez un volume partagé plus grand.',
    '111':
      'Les ports des pairs et QUIC ne peuvent pas utiliser le port API interne.',
    '112':
      'Le port des pairs a été réattribué à ${assigned} (configuré ${configured}). Faites correspondre le port externe dans Réseau de pairs.',
    '113':
      'Sortant uniquement sur les ports ${peerPort}/${quicPort}. Activez une IP publique dans Réseau de pairs pour les pairs entrants.',
    '114':
      'La passerelle entrante de Réseau de pairs ne correspond pas à la passerelle sortante. Terminez de basculer les deux sur la même passerelle.',
    '115':
      'Annonce ${advertised} au lieu de ${expected}. En attente de mise à jour ENR ou redémarrez Nimbus.',
    '116': 'Entrant et sortant prêts sur ${ip}:${peerPort}/${quicPort}',
    '117':
      'Entrant et sortant prêts sur ${ip}:${peerPort}/${quicPort} ; ${count} autre(s) adresse(s) publique(s) activée(s)',
    '118': 'Synchronisation du consensus terminée',
    '119':
      'Nimbus a terminé la synchronisation de la chaîne beacon Ethereum. Finalisé — ne faites pas confiance, vérifiez. ⧫',
    '120': 'Espace disque',
    '121':
      'Espace disque critique : ${free} libres sur ${total}. Libérez de l’espace ou passez à un volume plus grand.',
    '122':
      '${free} libres sur ${total} (faible — envisagez de libérer de l’espace ou d’utiliser un volume plus grand)',
    '123': '${free} libres sur ${total}',
    '124': 'Vérification de l’espace disque',
    '125': 'Source du point de contrôle',
    '126':
      'Choisissez un serveur communautaire mainnet ou saisissez une URL d’API beacon personnalisée. Choisissez un fournisseur de confiance et vérifiez la racine finalisée auprès d’une source indépendante.',
    '127': 'Serveur communautaire de point de contrôle',
    '128': 'Serveur',
    '129':
      'Serveurs HTTPS publics issus de la liste communautaire Ethereum de synchronisation par point de contrôle.',
    '130': 'URL d’API beacon personnalisée',
    '131': 'URL HTTP ou HTTPS d’une API beacon Ethereum mainnet de confiance.',
    '132': 'Racine de bloc de confiance (optionnel)',
    '133':
      'Racine de bloc finalisée optionnelle de 32 octets (0x...) issue d’une source indépendante pour épingler la vérification client léger du point de contrôle téléchargé.',
    '134': 'Synchronisation par point de contrôle',
    '135':
      'Réinitialise la base de données de consensus et synchronise vers un point de contrôle finalisé récent en quelques minutes au lieu de semaines.',
    '136':
      'Cela supprime la base de données de consensus Nimbus existante (/chain/nimbus/db) et télécharge un état finalisé récent depuis l’API beacon choisie. Les clés de validateur ne sont pas touchées. Un serveur malveillant peut tromper votre nœud si vous ne vérifiez pas la racine finalisée indépendamment ou ne fournissez pas une racine de bloc de confiance.',
    '137': 'Maintenance',
    '138':
      'Choisissez un stockage disponible avec accès lecture/écriture avant de lancer la synchronisation par point de contrôle.',
    '139':
      'Saisissez une racine de bloc hexadécimale valide de 32 octets (64 caractères hexadécimaux, préfixe 0x optionnel).',
    '140': 'Échec de la synchronisation par point de contrôle : ${detail}',
    '141': 'Synchronisation par point de contrôle terminée',
    '142':
      'État finalisé téléchargé depuis ${url}. Démarrez Nimbus pour finir de rattraper la tête de chaîne.',
    '143': 'Synchronisation initiale par point de contrôle',
    '144':
      'Utilisée lors de l’initialisation d’une base de consensus vide afin que Nimbus synchronise en quelques minutes au lieu de semaines. Pour resynchroniser une base existante depuis un point de contrôle, arrêtez Nimbus et lancez Maintenance → Synchronisation par point de contrôle.',
    '145': 'Serveur communautaire de point de contrôle (recommandé)',
    '146': 'Synchroniser depuis la genèse (2–3+ semaines)',
    '147': 'Consensus à la tête ; en attente de la synchronisation d’exécution',
    '148':
      'À la tête (en attente d’exécution) ; remplissage de l’historique : ${percent}% (${rate} créneaux/s, ~${eta} restant)',
    '149':
      'À la tête (en attente d’exécution) ; préparation du remplissage de l’historique',
    '150':
      'À la tête (créneau ${slot}) ; en attente de la synchronisation d’exécution',
    '151':
      'Synchronisation avant : ${percent}% (${remaining} créneaux de retard, ${rate} créneaux/s, ~${eta} restant)',
    '152':
      'Synchronisation avant : ${percent}% (${rate} créneaux/s, ~${eta} restant)',
    '153': 'Synchronisation avant : en attente de pairs',
    '154': 'Synchronisation avant : initialisation et calcul de la progression',
    '155': 'Synchronisation avant : rattrapage de la tête de la chaîne beacon',
    '156':
      'Synchronisation avant : ${percent}% (${remaining} créneaux de retard ; environ ${duration} restant)',
    '157':
      'Synchronisation avant : ${percent}% (${remaining} créneaux de retard)',
    '158':
      'Consensus synchronisé (remplissage de l’historique : ${percent}%, ~${eta} restant)',
    '159': 'Erreurs de base de données / disque',
    '160': 'Erreurs critiques / manque de mémoire',
    '161': 'Erreurs d’authentification JWT d’exécution',
    '162': 'Erreurs de communication avec le moteur d’exécution',
    '163': 'Dérive d’horloge / retard élevé des créneaux',
    '164': 'Autres erreurs',
    '165': 'Résumé des journaux',
    '166':
      'Afficher un résumé catégorisé des avertissements et erreurs récents détectés dans les journaux de Nimbus.',
    '167': 'Résumé des journaux',
    '168':
      'Aucune télémétrie de journaux n’a encore été enregistrée. Démarrez Nimbus et réessayez.',
    '169': 'Propre — aucun problème détecté',
    '170': 'Avertissement — problèmes récurrents détectés',
    '171': 'Échec — problème nécessitant une action détecté',
    '172': 'Statut : ${status}',
    '173': 'Début de session : ${time}',
    '174': 'Dernière mise à jour : ${time}',
    '175': 'Lignes analysées : ${scanned} (bruit bénin ignoré : ${ignored})',
    '176':
      'Répartition par catégorie (${minutes} dernières min / total de session) :',
    '177': ' (vu à ${time})',
    '178': 'Lignes de journal notables récentes :',
    '179':
      'Aucune erreur ou avertissement notable enregistré durant cette session.',
    '180':
      'Les journaux de Nimbus semblent propres. Les messages bénins de démarrage et le trafic normal des pairs sont filtrés automatiquement.',
    '181':
      'Copiez ce résumé si vous avez besoin d’aide auprès du support Start9.',
    '182': 'Santé des journaux',
    '183': 'Aucun problème détecté',
    '184':
      'Erreur de base de données ou de disque détectée. Vérifiez l’espace disque et l’état du lecteur, ou exécutez Maintenance → Synchronisation par point de contrôle si la base est corrompue.',
    '185': 'Erreur de base de données ou de disque Nimbus',
    '186':
      'Erreur critique ou manque de mémoire détecté dans les journaux Nimbus. Vérifiez la RAM du serveur et exécutez Maintenance → Résumé des journaux.',
    '187': 'Erreur critique Nimbus',
    '188':
      'Le moteur d’exécution a rejeté l’authentification (incompatibilité JWT). Redémarrez Nimbus ou Nethermind.',
    '189': 'Erreur d’authentification d’exécution Nimbus',
    '190':
      'Retard de créneau élevé ou dérive d’horloge détecté (${count} créneaux récents). Vérifiez l’heure système StartOS et la charge CPU/disque.',
    '191': 'Dérive d’horloge ou charge élevée Nimbus',
    '192':
      'Erreurs répétées de communication avec Nethermind (${count} en 5 min). Vérifiez l’état de Nethermind ou exécutez Maintenance → Résumé des journaux.',
    '193':
      '${count} erreurs récurrentes au cours des 15 dernières minutes. Exécutez Maintenance → Résumé des journaux pour plus de détails.',
    '194': 'Avertissements de dérive de l’horloge système',
    '195': 'Charge élevée du serveur / créneaux retardés',
    '196':
      'Dérive de l’horloge système détectée dans les journaux Nimbus (${count} avertissements récents). Vérifiez la synchronisation NTP de StartOS.',
    '197': 'Dérive de l’horloge système Nimbus',
    '198':
      'Charge élevée du serveur détectée (${count} créneaux retardés en 5 min). Vérifiez la charge CPU ou disque.',
    '199': 'API de consensus occupée ; nouvelle tentative…',
    '200': 'Nombre de pairs temporairement indisponible ; nouvelle tentative…',
    '201': '${name} (indisponible)',
    '202': 'Protection thermique',
    '203':
      'Protège les serveurs compacts contre la surchauffe pendant la synchronisation en limitant dynamiquement les cœurs CPU et les E/S disque de Nimbus sans redémarrage. Les changements s’appliquent immédiatement sans interrompre la synchronisation.',
    '204': 'Automatique (Recommandé)',
    '205': 'Faible chaleur / Silencieux',
    '206': 'Surveillance uniquement',
    '207':
      'Choisissez le stockage, la synchronisation par point de contrôle, les limites de pairs et la protection thermique.',
    '208':
      'Accordez l’accès en lecture et écriture à un volume disponible, puis réessayez.',
    '209':
      'Protection thermique mise à jour immédiatement sans redémarrer Nimbus.',
    '210': 'Résumé système et journaux',
    '211':
      'Afficher un résumé copiable des températures, de la limitation thermique, des ressources système et de la santé récente des journaux Nimbus.',
    '212': '=== Diagnostics Nimbus ===',
    '213': '=== Capteurs thermiques ===',
    '214': 'Aucun capteur matériel de température détecté.',
    '215': '=== Ressources système ===',
    '216': '=== Santé des journaux ===',
    '217':
      'Lignes analysées : ${scanned} (bruit bénin ignoré : ${ignored}, avertissements mineurs 15m : ${warnings})',
    '218':
      'Copiez ou téléchargez ce résumé pour le dépannage ou le suivi de la santé du serveur.',
    '219':
      'Vérifier les ports locaux, les adresses activées, la découverte ENR et la passerelle sortante.',
    '220': 'Découverte ENR annoncée : ${addresses}',
    '221': 'ID de pair : ${peerId}',
    '222':
      'Espace disque critique : ${free} libres sur ${total} (${usedPct}% utilisé). Libérez de l’espace ou passez à un volume plus grand.',
    '223': 'Espace disque critique Nimbus',
    '224':
      '${free} libres sur ${total} (${usedPct}% utilisé — faible ; envisagez de libérer de l’espace ou d’utiliser un volume plus grand)',
    '225': 'Espace disque faible Nimbus',
    '226': '${free} libres sur ${total} (${usedPct}% utilisé)',
    '227': 'API de consensus prête (${version})',
    '228': 'API d’exécution connectée (${endpoint})',
    '229': 'Moteur d’exécution hors ligne — en attente de Nethermind',
    '230': 'limité thermiquement',
    '231':
      'Synchronisé au créneau ${slot} (remplissage de l’historique : ${percent}%, ~${eta} restant)',
    '232':
      'Synchronisé au créneau ${slot} (époque ${epoch} • finalisée ${finalized})',
    '233': 'Synchronisé au créneau ${slot} (époque ${epoch})',
    '234': '0 / ${max} pairs — recherche de pairs',
    '235':
      '${total} / ${max} (entrants : ${inbound}, sortants : ${outbound} — peu de pairs)',
    '236': '${total} / ${max} (entrants : ${inbound}, sortants : ${outbound})',
    '237': 'Température',
    '238':
      'Capteurs indisponibles • Mode faible chaleur actif (${allowed}/${total} cœurs)',
    '239': 'Capteurs de température indisponibles sur ce matériel',
    '240':
      'Surchauffe du serveur (${temps}). Activez la protection thermique automatique dans Paramètres ou améliorez le refroidissement.',
    '241':
      'Surchauffe du serveur (${temps}). Nimbus est fortement limité (${allowed}/${total} cœurs, E/S au repos). Vérifiez la ventilation et le refroidissement.',
    '242': 'Surchauffe du serveur',
    '243':
      'Surchauffe ! ${temps} — Activez la protection thermique automatique dans Paramètres ou vérifiez le refroidissement',
    '244':
      'Surchauffe ! ${temps} — Limitation forte (${allowed}/${total} cœurs, E/S au repos) ; vérifiez ventilation/refroidissement',
    '245':
      '${temps} — Limitation thermique forte (${allowed}/${total} cœurs, E/S au repos) pour refroidir',
    '246':
      '${temps} — Auto-limité (${allowed}/${total} cœurs, basse priorité) pour refroidir',
    '247':
      '${temps} — Température élevée (limitation automatique désactivée dans Paramètres)',
    '248': '${temps} • Mode faible chaleur (${allowed}/${total} cœurs)',
    '249': 'Ressources système',
    '250':
      'RAM critique : ${summary}. Arrêtez d’autres services lourds ou réduisez la limite de pairs dans Paramètres.',
    '251': 'Mémoire serveur critique',
    '252': 'Utilisation mémoire élevée : ${summary}',
    '253': 'Charge disque élevée (${io}) : ${summary}',
    '254': 'Charge CPU élevée : ${summary}',
    '255': 'Lecture des ressources système',
    '256':
      'Aucun problème détecté (${count} avertissement(s) mineur(s) sur les 15 dernières min)',
    '257':
      'Erreur critique ou manque de mémoire détecté dans les journaux Nimbus. Vérifiez la RAM du serveur et exécutez Maintenance → Résumé système et journaux.',
    '258':
      'Erreurs répétées de communication avec Nethermind (${count} en 5 min). Vérifiez l’état de Nethermind ou exécutez Maintenance → Résumé système et journaux.',
    '259':
      '${count} erreurs récurrentes au cours des 15 dernières minutes. Exécutez Maintenance → Résumé système et journaux pour plus de détails.',
    '260': 'Explorateur',
    '261': 'Pairs connectés',
    '262':
      'Explorez vos pairs de consensus Ethereum en direct avec drapeaux, graphique de diversité des clients, répartition TCP vs. QUIC, badge communautaire et résidentiel vs. centre de données (GeoIP à la demande).',
    '263':
      'L’API beacon Nimbus n’est pas encore prête. Attendez que l’API de consensus soit prête puis réessayez.',
    '264':
      'Aucun pair connecté pour l’instant (0 / ${max}). Laissez à Nimbus un instant pour découvrir des pairs de consensus.',
    '265':
      '🌍 Connecté à **${total} / ${max} pairs** dans **${countries} pays** (⬇️ ${inbound} entrants • ⬆️ ${outbound} sortants)',
    '266':
      '🌐 Connecté à **${total} / ${max} pairs** (⬇️ ${inbound} entrants • ⬆️ ${outbound} sortants)',
    '267':
      '🏅 **Contributeur communautaire** — Vous offrez plus de connexions entrantes (${inbound}) que sortantes (${outbound}) pour renforcer Ethereum !',
    '268':
      '🤝 **Relais entrant** — Accepte ${inbound} pair(s) entrant(s) sur le réseau beacon Ethereum.',
    '269':
      '📡 **Sortant uniquement** — Activez une IP publique dans **Réseau de pairs** (et laissez quelques minutes à discv5 après le démarrage) pour accepter les pairs entrants.',
    '270':
      '🏠 Résidentiel/FAI : **${home}** • ☁️ Centre de données : **${cloud}**',
    '271': '⚡ Transport : **${quic} QUIC** / **${tcp} TCP**',
    '272': '🫧 Garde PeerDAS : **${count} groupes**',
    '273': '🦄 Héros client minoritaire',
    '274': '🌐 Citoyen du monde (${count} pays)',
    '275': '⚡ Pionnier QUIC',
    '276': 'Badges',
    '277': 'Principaux pays',
    '278':
      'La recherche GeoIP était indisponible (hors ligne ou limitée) ; affichage des pairs sans drapeaux.',
    '279': 'Diversité des clients de consensus',
    '280': '${count} clients distincts',
    '281':
      'Exécuter Nimbus renforce la diversité des clients de consensus d’Ethereum.',
    '282': 'Pairs connectés (${count})',
    '283':
      'Drapeau, localisation, client de consensus, OS/arch, direction, transport (TCP/QUIC), type d’hôte et adresse.',
    '284': 'Votre ENR de nœud',
    '285': 'Enregistrement ENR annonçant votre nœud de consensus sur discv5.',
    '286': 'Votre ID de pair',
    '287': 'Identité libp2p persistante de votre nœud beacon Nimbus.',
    '288': 'Pouls Beacon',
    '289':
      'Consultez la finalité de la chaîne Beacon, la vivacité d’époque, le comité de synchronisation, les blobs PeerDAS, le mur de graffitis des validateurs, le radar de slashing et votre bilan BLS — 100 % depuis votre propre nœud.',
    '290':
      'L’API de consensus n’est pas encore prête. Attendez le démarrage de Nimbus et réessayez.',
    '291':
      'Nimbus n’a pas encore de créneau de tête synchronisé. Attendez l’avancement de la synchronisation et réessayez.',
    '292':
      'Nimbus est en cours de synchronisation — affichage des statistiques à la tête beacon actuelle.',
    '293':
      'Le consensus est à la tête ; en attente de la fin de synchronisation de Nethermind.',
    '294': '✅ Finalisation normale (${epochs} époques derrière)',
    '295': '⚠️ Finalité en retard (${epochs} époques derrière)',
    '296': 'Créneau',
    '297': 'Époque',
    '298': 'Fork',
    '299': 'Jour de la chaîne Beacon',
    '300': 'Justifiée',
    '301': 'Finalisée',
    '302': 'Dépôts totaux',
    '303': 'Battement et finalité de la chaîne Beacon',
    '304': 'Progression de l’époque',
    '305': 'Vivacité d’époque et comité de synchronisation',
    '306': 'Créneaux récents (${count})',
    '307': 'proposés',
    '308': 'moy. session',
    '309': 'Comité de synchronisation',
    '310': 'Dernier bloc',
    '311': 'blobs',
    '312': 'Total session',
    '313': 'blobs vérifiés',
    '314': 'Garde PeerDAS',
    '315': 'groupes',
    '316': 'Blobs et garde PeerDAS',
    '317': 'Mur de graffitis des validateurs',
    '318': 'Radar validateurs et slashing',
    '319': 'Slashings',
    '320': 'observés cette session',
    '321': 'dans le pool gossip',
    '322': 'Sorties volontaires',
    '323': 'cette session',
    '324': 'dans le pool',
    '325': 'Bilan de consensus de votre nœud',
    '326': 'Disponibilité',
    '327': 'Créneaux observés',
    '328': 'Blocs vérifiés',
    '329': 'Créneaux manqués',
    '330': 'Attestations traitées',
    '331': 'Blobs vérifiés',
    '332': 'Vitesse cryptographique',
    '333': 'Blocs Beacon récents (${count})',
    '334':
      'Créneau, bloc d’exécution, proposeur, blobs L2, comité de synchronisation, temps BLS/état et graffiti.',
    '335': 'Identité du client Beacon',
    '336':
      'Ce serveur dispose de ~${total} de RAM et fonctionne sans swap. Nimbus utilise ~5 Gio de RAM seul (~12–16 Gio combinés avec Nethermind en mode Serveur partagé) ; prévoyez un SSD rapide de 2 To+ pour la pile Ethereum complète (150 Gio+ pour Nimbus seul).',
    '337':
      'Ce serveur dispose de ~${total} de RAM et fonctionne sans swap. Nimbus utilise ~5 Gio de RAM avec Nethermind (~12–16 Gio combinés en mode Serveur partagé — 32 Go est le minimum pratique ; 64 Go recommandés avec Bitcoin, Mempool et d’autres services lourds) et nécessite un SSD rapide de 2 To+ pour la pile Ethereum complète (150 Gio+ pour Nimbus seul).',
  },
} satisfies Record<string, LangDict>
