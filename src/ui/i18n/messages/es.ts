import type { MessageKey } from './en'

export const es: Record<MessageKey, string> = {
  'searchPanel.heading': 'Buscar',
  'searchPanel.searchLabel': 'Buscar por ciudad',
  'searchPanel.searchPlaceholder': 'Buscar por ciudad',
  'searchPanel.disclaimer':
    'La información proporcionada por esta aplicación del clima es solo para fines informativos generales. ' +
    'Todos los datos meteorológicos, pronósticos y alertas se obtienen de fuentes de terceros y se ofrecen ' +
    '"tal cual", sin garantía de ningún tipo, ni expresa ni implícita. Si bien nos esforzamos por ofrecer ' +
    'información precisa y oportuna, no realizamos declaraciones ni garantías de ningún tipo respecto de la ' +
    'exactitud, integridad, confiabilidad o idoneidad de los datos meteorológicos presentados.',
  'searchPanel.changeApiKey': 'Cambiar clave de API',
  'searchPanel.suggestionsLoading': 'Buscando…',
  'searchPanel.suggestionsEmpty': 'No se encontraron ciudades',

  'weatherPanel.heading': 'Clima',
  'weatherPanel.disclaimer':
    'Se recomienda a los usuarios consultar fuentes gubernamentales oficiales y usar su propio criterio al ' +
    'tomar decisiones basadas en las condiciones climáticas. La aplicación y sus desarrolladores no son ' +
    'responsables de ningún daño o pérdida directa, indirecta, incidental o consecuente derivada del uso o la ' +
    'confianza en la información proporcionada por la aplicación. Al usar esta aplicación, aceptas asumir toda ' +
    'la responsabilidad por las decisiones o acciones tomadas con base en su contenido.',
  'weatherPanel.unitToggleLabel': 'Unidad de temperatura',
  'weatherPanel.currentWeatherLabel': 'Clima actual en {cityName}',

  'forecast.heading': 'Pronóstico de 5 días',
  'forecast.today': 'Hoy',
  'forecast.low': 'Mín',
  'forecast.high': 'Máx',

  'status.emptyTitle': 'Busca una ciudad',
  'status.emptyMessage': 'Ingresa el nombre de una ciudad a la izquierda para ver el clima actual y el pronóstico de 5 días.',
  'status.loadingMessage': 'Obteniendo el pronóstico para "{query}"…',
  'status.errorTitle': 'No se pudo cargar el pronóstico',

  'errors.cityNotFound': 'No encontramos "{query}". Verifica la ortografía e intenta de nuevo.',
  'errors.missingApiKey':
    'No hay una clave de API de OpenWeatherMap configurada. Usa "Cambiar clave de API" en la barra lateral ' +
    'para agregar una.',
  'errors.invalidApiKey':
    'OpenWeatherMap rechazó tu clave de API. Usa "Cambiar clave de API" en la barra lateral para actualizarla.',
  'errors.generic': 'Ocurrió un error al obtener el clima. Inténtalo de nuevo.',

  'apiKeySetup.heading': 'Conecta tu cuenta de OpenWeatherMap',
  'apiKeySetup.description':
    'Esta aplicación llama a la API de OpenWeatherMap directamente desde tu navegador, por lo que necesita tu ' +
    'propia clave de API para obtener los pronósticos. La clave se guarda solo en el almacenamiento local de ' +
    'este navegador: nunca se envía a ningún otro lugar excepto a OpenWeatherMap, y nunca se incluye en la ' +
    'aplicación en sí.',
  'apiKeySetup.label': 'Clave de API de OpenWeatherMap',
  'apiKeySetup.placeholder': 'p. ej. c1c9fac5b96n8vf0cv539c256d5a148d',
  'apiKeySetup.submit': 'Guardar y continuar',
  'apiKeySetup.getKeyLink': '¿No tienes una clave? Obtén una gratis en OpenWeatherMap →',

  'languageSwitcher.label': 'Idioma',
}
