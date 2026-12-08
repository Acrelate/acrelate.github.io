import type { Locale, Localized } from '../data/projects';

export const locales: Locale[] = ['en', 'zh'];
export const defaultLocale: Locale = 'en';

export const localeMeta: Record<Locale, { label: string; htmlLang: string; og: string }> = {
  en: { label: 'English', htmlLang: 'en', og: 'en_US' },
  zh: { label: '中文', htmlLang: 'zh-CN', og: 'zh_CN' },
};

/** URL of a page in one language. `path` is the English route, e.g. `/work/`. */
export function hrefFor(lang: Locale, path: string): string {
  return lang === defaultLocale ? path : `/${lang}${path}`;
}

/** The text of a localised value in one language. */
export function pick<T>(lang: Locale, value: Localized<T>): T {
  return value[lang];
}

const dict = {
  en: {
    'nav.home': 'Home',
    'nav.work': 'Work',
    'nav.experiments': 'Experiments',
    'nav.about': 'About',
    'nav.skip': 'Skip to content',
    'nav.menu': 'Open menu',
    'nav.close': 'Close menu',
    'nav.github': 'Acrelate on GitHub',
    'action.work': 'Explore Work',
    'action.github': 'Visit GitHub',
    'action.demo': 'Live Demo',
    'action.play': 'Play',
    'action.open': 'Open demo',
    'action.view': 'View project',
    'action.all': 'View all',
    'action.back': 'Back to all work',
    'action.next': 'Next project',
    'action.top': 'Back to top',
    'status.active': 'Active',
    'status.experimental': 'Experimental',
    'status.archived': 'Archived',
    'label.category': 'Category',
    'label.status': 'Status',
    'label.year': 'Year',
    'label.stack': 'Stack',
    'label.origin.original': 'Built at Acrelate',
    'label.origin.upstream': 'Open source',
    'badge.original': 'Acrelate Original',
    'badge.upstream': 'Upstream',
    'exp.3d-worlds': '3D Worlds',
    'exp.interactive': 'Interactive',
    'exp.playgrounds': 'Playgrounds',
    'exp.generative-art': 'Generative Art',
    'exp.audio-visual': 'Audio Visual',
    'exp.digital-characters': 'Digital Characters',
    'label.overview': 'Overview',
    'label.highlights': 'Highlights',
    'label.gallery': 'In pictures',
    'label.upstream': 'Upstream repository',
    'label.fork': 'Acrelate mirror',
    'label.license': 'License',
    'trait.all': 'All',
    'trait.3d': '3D',
    'trait.interactive': 'Interactive',
    'trait.visual': 'Visual',
    'trait.audio': 'Audio',
    'trait.ai': 'AI',
    'footer.tagline': 'Ideas into Experiences.',
    'footer.explore': 'Explore',
    'footer.connect': 'Connect',
    'footer.language': 'Language',
    'footer.github': 'GitHub',
    'footer.org': 'github.com/Acrelate',
    'footer.built': 'Built with Astro. Open source.',
    'footer.closing': 'Keep exploring. Keep building.',
    'notfound.title': 'Page not found',
    'notfound.body': 'The page you are looking for has moved, or never existed.',
    'notfound.home': 'Back home',
  },
  zh: {
    'nav.home': '首页',
    'nav.work': '作品',
    'nav.experiments': '实验',
    'nav.about': '关于',
    'nav.skip': '跳到正文',
    'nav.menu': '打开菜单',
    'nav.close': '关闭菜单',
    'nav.github': 'Acrelate 的 GitHub',
    'action.work': '探索作品',
    'action.github': '访问 GitHub',
    'action.demo': '在线体验',
    'action.play': '试玩',
    'action.open': '打开 Demo',
    'action.view': '查看详情',
    'action.all': '查看全部',
    'action.back': '返回作品列表',
    'action.next': '下一个项目',
    'action.top': '回到顶部',
    'status.active': '持续更新',
    'status.experimental': '实验性',
    'status.archived': '已归档',
    'label.category': '分类',
    'label.status': '状态',
    'label.year': '年份',
    'label.stack': '技术栈',
    'label.origin.original': 'Acrelate 自研',
    'label.origin.upstream': '开源项目',
    'badge.original': 'Acrelate 原创',
    'badge.upstream': '上游开源',
    'exp.3d-worlds': '3D 空间',
    'exp.interactive': '互动实验',
    'exp.playgrounds': '网页游乐场',
    'exp.generative-art': '生成艺术',
    'exp.audio-visual': '音画互动',
    'exp.digital-characters': '虚拟角色',
    'label.overview': '概览',
    'label.highlights': '亮点',
    'label.gallery': '画面',
    'label.upstream': '上游仓库',
    'label.fork': 'Acrelate 镜像',
    'label.license': '许可证',
    'trait.all': '全部',
    'trait.3d': '3D',
    'trait.interactive': '交互',
    'trait.visual': '视觉',
    'trait.audio': '声音',
    'trait.ai': 'AI',
    'footer.tagline': '让想法成为体验。',
    'footer.explore': '探索',
    'footer.connect': '联系',
    'footer.language': '语言',
    'footer.github': 'GitHub',
    'footer.org': 'github.com/Acrelate',
    'footer.built': '基于 Astro 构建，代码开源。',
    'footer.closing': 'Keep exploring. Keep building.',
    'notfound.title': '页面不存在',
    'notfound.body': '你要找的页面已经移动，或者从未存在过。',
    'notfound.home': '返回首页',
  },
} satisfies Record<Locale, Record<string, string>>;

export type UIKey = keyof (typeof dict)['en'];

/** Interface text in one language. Falls back to English for a missing key. */
export function t(lang: Locale, key: UIKey): string {
  return dict[lang][key] ?? dict[defaultLocale][key];
}
