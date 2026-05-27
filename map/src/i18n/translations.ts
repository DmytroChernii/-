export type Lang = 'en' | 'uk';

export const LANGS: { code: Lang; flag: string; label: string }[] = [
  { code: 'en', flag: '🇬🇧', label: 'English' },
  { code: 'uk', flag: '🇺🇦', label: 'Українська' },
];

type Dict = Record<string, string>;

const en: Dict = {
  // TopNav
  'nav.back': 'Rates',
  'nav.back.title': 'Back to Rates / Converter',
  'nav.brand': 'Global Currency Map',
  'nav.live': 'Live',
  'nav.fullscreen.enter': 'Fullscreen',
  'nav.fullscreen.exit': 'Exit fullscreen',
  'nav.theme.toDark': 'Switch to dark theme',
  'nav.theme.toLight': 'Switch to light theme',
  'nav.lang.toUk': 'Switch to Ukrainian',
  'nav.lang.toEn': 'Switch to English',

  // Search
  'search.placeholder': 'Search country, currency, or ISO code...',

  // Empty state
  'empty.title': 'Pick a country',
  'empty.body': 'Click anywhere on the map to see live FX rates and economic indicators.',

  // Country header
  'header.close': 'Close',
  'header.closePanel': 'Close panel',
  'header.addFav': 'Add to favorites',
  'header.removeFav': 'Remove from favorites',

  // Panel sections
  'section.liveRates': 'Live exchange rates',
  'section.history': 'FX history vs USD',
  'section.indicators': 'Economic indicators',

  // Metric labels
  'metric.gdp': 'GDP',
  'metric.gdp.hint': 'Nominal, current USD',
  'metric.inflation': 'Inflation',
  'metric.inflation.hint': 'CPI, year over year',
  'metric.reserves': 'Reserves',
  'metric.reserves.hint': 'Total reserves incl. gold',
  'metric.population': 'Population',
  'metric.population.wb': 'World Bank',
  'metric.population.atlas': 'Country atlas',
  'metric.status': 'Economic status',
  'metric.status.hint': 'Derived from GDP / capita',
  'metric.strength': 'Currency strength',
  'metric.salary': 'Avg monthly salary',
  'metric.bank': 'Central bank',
  'metric.unavailable': 'Data not available in free APIs',
  'metric.vsUsd': 'vs USD',

  // Strength labels
  'strength.reference': 'Reference',
  'strength.stable': 'Stable YoY',
  'strength.stronger': 'Stronger {pct} YoY',
  'strength.weaker': 'Weaker {pct} YoY',

  // Income bands
  'income.high': 'High income',
  'income.upperMid': 'Upper-middle income',
  'income.lowerMid': 'Lower-middle income',
  'income.low': 'Low income',

  // Heatmap
  'heatmap.none': 'No heatmap',
  'heatmap.inflation': 'Inflation',
  'heatmap.gdp': 'GDP',
  'heatmap.fx': 'FX strength',
  'heatmap.help.range': 'Low → High',
  'heatmap.help.fx': 'Strong → Weak vs USD',

  // Favorites rail
  'fav.label': '★ Favorites',
  'fav.remove': 'Remove',

  // Rate chart
  'chart.loading': 'Loading historical data…',
  'chart.empty': 'No historical data for {code}',
  'chart.change': 'Change',
  'chart.min': 'Min',
  'chart.max': 'Max',

  // Map zoom
  'map.zoomIn': 'Zoom in',
  'map.zoomOut': 'Zoom out',
  'map.reset': 'Reset view',
};

const uk: Dict = {
  // TopNav
  'nav.back': 'Курси',
  'nav.back.title': 'Назад до курсів / конвертера',
  'nav.brand': 'Глобальна валютна мапа',
  'nav.live': 'У ефірі',
  'nav.fullscreen.enter': 'На весь екран',
  'nav.fullscreen.exit': 'Вийти з повного екрана',
  'nav.theme.toDark': 'Перемкнути на темну тему',
  'nav.theme.toLight': 'Перемкнути на світлу тему',
  'nav.lang.toUk': 'Перемкнути на українську',
  'nav.lang.toEn': 'Switch to English',

  // Search
  'search.placeholder': 'Пошук країни, валюти чи ISO-коду...',

  // Empty state
  'empty.title': 'Оберіть країну',
  'empty.body': 'Клацніть будь-де на мапі, щоб побачити курси валют у реальному часі та економічні показники.',

  // Country header
  'header.close': 'Закрити',
  'header.closePanel': 'Закрити панель',
  'header.addFav': 'Додати до обраного',
  'header.removeFav': 'Прибрати з обраного',

  // Panel sections
  'section.liveRates': 'Курси у реальному часі',
  'section.history': 'Історія курсу до USD',
  'section.indicators': 'Економічні показники',

  // Metric labels
  'metric.gdp': 'ВВП',
  'metric.gdp.hint': 'Номінальний, у поточних USD',
  'metric.inflation': 'Інфляція',
  'metric.inflation.hint': 'ІСЦ, рік до року',
  'metric.reserves': 'Резерви',
  'metric.reserves.hint': 'Загальні резерви разом із золотом',
  'metric.population': 'Населення',
  'metric.population.wb': 'Світовий банк',
  'metric.population.atlas': 'Атлас країн',
  'metric.status': 'Економічний статус',
  'metric.status.hint': 'За ВВП на душу населення',
  'metric.strength': 'Сила валюти',
  'metric.salary': 'Середня зарплата',
  'metric.bank': 'Центральний банк',
  'metric.unavailable': 'Дані недоступні у безкоштовних API',
  'metric.vsUsd': 'до USD',

  // Strength labels
  'strength.reference': 'Орієнтир',
  'strength.stable': 'Без змін за рік',
  'strength.stronger': 'Зміцніла на {pct} за рік',
  'strength.weaker': 'Ослабла на {pct} за рік',

  // Income bands
  'income.high': 'Високий дохід',
  'income.upperMid': 'Вище за середній',
  'income.lowerMid': 'Нижче за середній',
  'income.low': 'Низький дохід',

  // Heatmap
  'heatmap.none': 'Без підсвічування',
  'heatmap.inflation': 'Інфляція',
  'heatmap.gdp': 'ВВП',
  'heatmap.fx': 'Сила валюти',
  'heatmap.help.range': 'Мало → Багато',
  'heatmap.help.fx': 'Сильна → Слабка до USD',

  // Favorites rail
  'fav.label': '★ Обране',
  'fav.remove': 'Прибрати',

  // Rate chart
  'chart.loading': 'Завантаження історичних даних…',
  'chart.empty': 'Немає історичних даних для {code}',
  'chart.change': 'Зміна',
  'chart.min': 'Мін',
  'chart.max': 'Макс',

  // Map zoom
  'map.zoomIn': 'Збільшити',
  'map.zoomOut': 'Зменшити',
  'map.reset': 'Скинути вигляд',
};

export const translations: Record<Lang, Dict> = { en, uk };

/** Replace {placeholder} tokens with values from a map. */
export function interpolate(s: string, vars?: Record<string, string | number>): string {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
