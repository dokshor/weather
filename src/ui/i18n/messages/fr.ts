import type { MessageKey } from './en'

export const fr: Record<MessageKey, string> = {
  'searchPanel.heading': 'Rechercher',
  'searchPanel.searchLabel': 'Rechercher par ville',
  'searchPanel.searchPlaceholder': 'Rechercher par ville',
  'searchPanel.disclaimer':
    "Les informations fournies par cette application météo sont destinées uniquement à des fins d'information " +
    "générale. Toutes les données météorologiques, prévisions et alertes proviennent de sources tierces et " +
    'sont fournies "telles quelles", sans garantie d\'aucune sorte, expresse ou implicite. Bien que nous ' +
    "nous efforcions de fournir des informations précises et à jour, nous ne faisons aucune déclaration ni " +
    "garantie quant à l'exactitude, l'exhaustivité, la fiabilité ou la pertinence des données météorologiques " +
    'présentées.',
  'searchPanel.changeApiKey': 'Changer la clé API',
  'searchPanel.suggestionsLoading': 'Recherche…',
  'searchPanel.suggestionsEmpty': 'Aucune ville trouvée',

  'weatherPanel.heading': 'Météo',
  'weatherPanel.disclaimer':
    'Il est conseillé aux utilisateurs de consulter les sources gouvernementales officielles et de faire ' +
    "preuve de discernement lorsqu'ils prennent des décisions basées sur les conditions météorologiques. " +
    "L'application et ses développeurs ne sont pas responsables des dommages ou pertes directs, indirects, " +
    "accessoires ou consécutifs résultant de l'utilisation ou de la confiance accordée aux informations " +
    "fournies par l'application. En utilisant cette application, vous acceptez d'assumer l'entière " +
    'responsabilité des décisions ou actions prises sur la base de son contenu.',
  'weatherPanel.unitToggleLabel': 'Unité de température',
  'weatherPanel.currentWeatherLabel': 'Météo actuelle à {cityName}',

  'forecast.heading': 'Prévisions sur 5 jours',
  'forecast.today': "Aujourd'hui",
  'forecast.low': 'Min',
  'forecast.high': 'Max',

  'status.emptyTitle': 'Recherchez une ville',
  'status.emptyMessage': "Saisissez le nom d'une ville à gauche pour voir la météo actuelle et les prévisions sur 5 jours.",
  'status.loadingMessage': 'Récupération des prévisions pour « {query} »…',
  'status.errorTitle': 'Impossible de charger les prévisions',

  'errors.cityNotFound': "Nous n'avons pas trouvé « {query} ». Vérifiez l'orthographe et réessayez.",
  'errors.missingApiKey':
    "Aucune clé API OpenWeatherMap n'est configurée. Utilisez « Changer la clé API » dans la barre latérale " +
    'pour en ajouter une.',
  'errors.invalidApiKey':
    'OpenWeatherMap a rejeté votre clé API. Utilisez « Changer la clé API » dans la barre latérale pour la ' +
    'mettre à jour.',
  'errors.generic': "Une erreur s'est produite lors de la récupération de la météo. Veuillez réessayer.",

  'apiKeySetup.heading': 'Connectez votre compte OpenWeatherMap',
  'apiKeySetup.description':
    "Cette application appelle l'API OpenWeatherMap directement depuis votre navigateur ; elle a donc besoin " +
    "de votre propre clé API pour récupérer les prévisions. La clé est enregistrée uniquement dans le " +
    "stockage local de ce navigateur : elle n'est jamais envoyée ailleurs qu'à OpenWeatherMap, et elle n'est " +
    "jamais intégrée à l'application elle-même.",
  'apiKeySetup.label': 'Clé API OpenWeatherMap',
  'apiKeySetup.placeholder': 'ex. c1c9fac5b96n8vf0cv539c256d5a148d',
  'apiKeySetup.submit': 'Enregistrer et continuer',
  'apiKeySetup.getKeyLink': "Vous n'avez pas de clé ? Obtenez-en une gratuitement sur OpenWeatherMap →",

  'languageSwitcher.label': 'Langue',
}
