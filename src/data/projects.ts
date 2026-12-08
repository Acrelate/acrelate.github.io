/**
 * Single source of truth for everything the site shows.
 *
 * Adding a project: add one entry here and, if it has a cover, drop its images in
 * public/images/covers/. No page needs to change.
 *
 * This file lives in a public repository. Never add a project that is not public:
 * the repository itself would publish it, whatever `visibility` says.
 */
export type Locale = 'en' | 'zh';
/** Text in every site language. */
export type Localized<T = string> = Record<Locale, T>;

export type ProjectStatus = 'active' | 'experimental' | 'archived';
/** Technical or interaction traits, shown as tags and used by the Experiments filter. */
export type Trait = '3d' | 'interactive' | 'visual' | 'audio' | 'ai';
/**
 * What an experiment *is*, as opposed to the traits it uses. A browser game and a
 * 3D scene can both carry the `3d` trait; only the game is a `playgrounds` item.
 */
export type ExperimentCategory = '3d-worlds' | 'interactive' | 'playgrounds' | 'generative-art' | 'audio-visual' | 'digital-characters';

/** A responsive WebP pair; `src` is the path without its size suffix and extension. */
export interface Cover {
  src: string;
  width: number;
  height: number;
  alt: Localized;
}

export interface Link {
  label: Localized;
  url: string;
}

export interface Project {
  slug: string;
  name: string;
  /** One sentence, used on cards. */
  tagline: Localized;
  category: Localized;
  tech: string[];
  status: ProjectStatus;
  featured: boolean;
  visibility: 'public' | 'private';
  year: number;
  /**
   * `original` is built at Acrelate. `upstream` is somebody else's open-source project
   * that the organisation follows; the site credits its authors and never claims it.
   */
  origin: 'original' | 'upstream';
  /** Copyright holder and licence of an upstream project, taken from its own licence file. */
  upstream?: { owner: string; author?: string; license: string; licenseUrl?: string };
  /** Display weight on the home page. Omitted for projects that only appear on list pages. */
  editorialRole?: 'lead' | 'feature' | 'compact';
  /** Gallery grouping on the Experiments page. Empty for projects that are not experiments. */
  experimentCategory?: ExperimentCategory;
  /** Canonical repository: Acrelate's own, or the upstream for community projects. */
  repo: string;
  /** Acrelate's mirror of an upstream repository. */
  fork?: string;
  demo?: { url: string };
  links?: Link[];
  cover: Cover | null;
  gallery?: Cover[];
  /** Detail page copy. */
  overview: Localized[];
  /** Optional authentic process & design notes; never fabricated when absent. */
  process?: { title: Localized; body: Localized }[];
  highlights: { title: Localized; body: Localized }[];
  /** Non-empty projects are listed on the Experiments page. */
  traits: Trait[];
}

const covers = (name: string, width: number, height: number, alt: Localized): Cover => ({
  src: `/images/covers/${name}`,
  width,
  height,
  alt,
});

export const projects: Project[] = [
  {
    slug: 'christmas-wonderland',
    name: 'Christmas Wonderland',
    tagline: {
      en: 'An interactive 3D Christmas tree experience, made of light, snow and wonder.',
      zh: '一棵由光、雪与奇思构成的互动 3D 圣诞树。',
    },
    category: { en: 'Interactive Experience', zh: '互动体验' },
    tech: ['Three.js', 'WebGL', 'Vanilla JS'],
    status: 'active',
    featured: true,
    visibility: 'public',
    year: 2026,
    origin: 'original',
    editorialRole: 'lead',
    experimentCategory: '3d-worlds',
    repo: 'https://github.com/Acrelate/ChristmasWonderland',
    demo: { url: 'https://acrelate.github.io/ChristmasWonderland/' },
    cover: covers('christmas-wonderland', 1600, 1000, {
      en: 'A glowing 3D Christmas tree with a gold star, garlands and baubles on a snowy field at night.',
      zh: '夜色雪地中一棵发光的 3D 圣诞树，缀有金色星星、彩带与装饰球。',
    }),
    gallery: [
      covers('christmas-wonderland-magic', 1600, 1000, {
        en: 'The same tree in Magic mode, with brighter lights.',
        zh: '同一棵树在“魔法”模式下的样子，灯光更亮。',
      }),
    ],
    overview: [
      {
        en: 'Christmas Wonderland is a browser-based winter scene built with Three.js. It focuses on one thing: a Christmas tree that is unmistakably a Christmas tree — a layered evergreen silhouette, dense pine foliage, ornaments, glowing garlands, snowfall and an aurora-lit night.',
        zh: 'Christmas Wonderland 是一个用 Three.js 构建的浏览器冬日场景。它只专注于一件事：一棵一眼就能认出来的圣诞树——层次分立的常青树形、茂密的松针、装饰球、发光的彩带、飘雪与极光点缀的夜空。',
      },
      {
        en: 'There is no build step and no backend. It runs on native ES modules, loads Three.js from a CDN and asks only for a browser: drag to orbit, scroll to zoom, click the star or an ornament.',
        zh: '它没有构建步骤，也没有后端。项目基于原生 ES 模块运行，从 CDN 加载 Three.js，只需要一个浏览器：拖动旋转视角，滚轮缩放，点击星星或装饰球。',
      },
    ],
    highlights: [
      {
        title: { en: 'Layered evergreen tree', zh: '层层叠叠的常青树' },
        body: {
          en: 'Seven overlapping foliage tiers, radial branch sprays and thousands of instanced pine needles.',
          zh: '七层相互叠合的枝叶、放射状的枝杈，以及数千根实例化的松针。',
        },
      },
      {
        title: { en: 'Aurora garlands', zh: '极光彩带' },
        body: {
          en: 'Two luminous ribbons wind around the tree, with distant aurora lines across the sky.',
          zh: '两条发光的丝带环绕树身，远处天空中有淡淡的极光线。',
        },
      },
      {
        title: { en: 'Three scene modes', zh: '三种场景模式' },
        body: {
          en: 'Calm for a slow rotation, Magic for brighter lights and a faster spin, Showcase for an automatic camera orbit.',
          zh: '“宁静”缓慢旋转，“魔法”灯光更亮、转速更快，“漫游”则让相机自动环绕。',
        },
      },
      {
        title: { en: 'An interactive camera', zh: '可交互的相机' },
        body: {
          en: 'Drag to orbit, scroll to zoom, click the star for a burst of glow or an ornament to highlight it.',
          zh: '拖动旋转、滚轮缩放，点击星星触发光芒，点击装饰球将其点亮。',
        },
      },
    ],
    traits: ['3d', 'interactive'],
  },
  {
    slug: 'snow-line',
    name: 'SnowLine',
    tagline: {
      en: 'Cold Smoke: an endless, chill downhill ski game in one HTML file. Every picture and every sound is made by code.',
      zh: 'Cold Smoke：一个人、一座山、一直往下滑的单文件滑雪游戏，画面与声音全部由代码生成。',
    },
    category: { en: 'Browser Game', zh: '浏览器游戏' },
    tech: ['WebGPU', 'WebGL2', 'Three.js', 'Procedural'],
    status: 'active',
    featured: true,
    visibility: 'public',
    year: 2026,
    // The main branch is a deployment mirror of huiskylabs/cold-smoke; the homage
    // re-implementation (雪线 SNOW LINE) lives on the repository's `homage` branch.
    origin: 'upstream',
    upstream: { owner: 'huiskylabs', author: 'Huisky', license: 'MIT', licenseUrl: 'https://github.com/huiskylabs/cold-smoke/blob/main/LICENSE' },
    editorialRole: 'feature',
    experimentCategory: 'playgrounds',
    repo: 'https://github.com/huiskylabs/cold-smoke',
    fork: 'https://github.com/Acrelate/SnowLine',
    demo: { url: 'https://acrelate.github.io/SnowLine/' },
    cover: covers('snow-line', 1600, 1000, {
      en: 'A skier in an orange jacket on a sunlit snowy slope, above a sea of clouds and a distant city.',
      zh: '一位穿橙色外套的滑雪者站在阳光下的雪坡上，下方是云海与远处的城市。',
    }),
    gallery: [
      covers('snow-line-ride', 1600, 1000, {
        en: 'Gameplay: carving down a slope between snow-covered trees.',
        zh: '游戏画面：在积雪的树林间沿坡滑降。',
      }),
    ],
    overview: [
      {
        en: 'Cold Smoke is a calm, endless downhill run through a mountain that never repeats. There is no score to chase and nothing to unlock: you carve, jump, tuck, and watch the light change from morning to night.',
        zh: 'Cold Smoke 是一场安静的无限滑降，穿过一座永不重复的山。没有分数要追，也没有东西要解锁：转弯、跳跃、蹲身加速，看光线从清晨一路变到夜晚。',
      },
      {
        en: 'What makes it unusual is what the repository does not contain. There are no image, audio, model or texture files — the mountain, snow, trees, sky, clouds, aurora, the skier and the animals, the music and the wind are all generated at runtime by about 18,000 lines of plain JavaScript and shaders, shipped as one self-contained page.',
        zh: '它的特别之处在于仓库里没有什么：没有图片、音频、模型或贴图文件。山、雪、树、天空、云、极光、滑雪者与动物、音乐与风声，全部由约 18,000 行原生 JavaScript 与着色器在运行时生成，并打包成一个自包含的页面。',
      },
      {
        en: 'It was made by talking to an AI: the author played, described what felt wrong, and the model rewrote the code, over a few days of play-and-feedback rounds.',
        zh: '它是“和 AI 聊出来”的：作者玩、描述哪里不对劲，模型重写代码，在几天里一轮轮地玩与改。',
      },
    ],
    highlights: [
      {
        title: { en: 'An endless mountain', zh: '无尽的山' },
        body: {
          en: 'A shuffled deck of run types — open bowls, steep pitches, woods, ridges, jumps and gates — grown from a shareable seed.',
          zh: '开放雪盆、陡坡、树林、山脊、跳台与旗门组成的随机雪道，由可分享的种子生成。',
        },
      },
      {
        title: { en: 'A full day and night cycle', zh: '完整的昼夜循环' },
        body: {
          en: 'Sun, moon, stars, nebula, aurora, a cloud sea and a far city, with weather from clear skies to heavy snow.',
          zh: '太阳、月亮、星空、星云、极光、云海与远方的城市，天气从晴天一路到大雪。',
        },
      },
      {
        title: { en: 'Snow that reacts', zh: '会回应的雪' },
        body: {
          en: 'Carved tracks, powder plumes and spray lit by the sun, falling snow and wind.',
          zh: '滑出的雪痕、被阳光照亮的粉雪与飞溅，还有飘雪与风。',
        },
      },
      {
        title: { en: 'Synthesised sound and music', zh: '合成的声音与音乐' },
        body: {
          en: 'Everything you hear follows your speed, your turns and your time in the air.',
          zh: '你听到的每一段声音，都跟随你的速度、转弯与滞空时间变化。',
        },
      },
      {
        title: { en: 'WebGPU first', zh: 'WebGPU 优先' },
        body: {
          en: 'Shaders are written once and translated to GLSL for the WebGL2 fallback, so it runs on any recent browser.',
          zh: '着色器只写一次，再翻译为 GLSL 供 WebGL2 回退使用，因此能在所有较新的浏览器里运行。',
        },
      },
    ],
    traits: ['3d', 'interactive', 'audio'],
  },
  {
    slug: 'opentalking',
    name: 'OpenTalking',
    tagline: {
      en: 'An open-source framework for real-time digital-human conversations: LLM, TTS, WebRTC, character voices and pluggable model backends.',
      zh: '开源实时数字人对话框架：LLM、TTS、WebRTC、角色音色与可插拔的模型后端。',
    },
    category: { en: 'AI & Intelligent Tools', zh: 'AI 与智能工具' },
    tech: ['Python', 'FastAPI', 'React', 'WebRTC'],
    status: 'active',
    featured: false,
    visibility: 'public',
    year: 2026,
    origin: 'upstream',
    upstream: { owner: 'datascale-ai', license: 'Apache-2.0' },
    editorialRole: 'compact',
    repo: 'https://github.com/datascale-ai/opentalking',
    fork: 'https://github.com/Acrelate/opentalking',
    links: [
      { label: { en: 'Documentation', zh: '文档' }, url: 'https://datascale-ai.github.io/opentalking/latest/en/' },
    ],
    cover: null,
    overview: [
      {
        en: 'OpenTalking is an open-source orchestration framework for real-time digital-human conversations. It covers the core path of a digital-human conversational product: frontend interaction, session state, LLM replies, STT, TTS and voice selection, interruption control, subtitle events, WebRTC audio and video playback, and calls into local or remote model services.',
        zh: 'OpenTalking 是一个开源的实时数字人对话编排框架，覆盖数字人对话产品的核心链路：前端交互、会话状态、LLM 回复、语音识别与合成、音色选择、打断控制、字幕事件、WebRTC 音视频播放，以及对本地或远程模型服务的调用。',
      },
      {
        en: 'It is designed as a practical production stack. The WebUI, avatar and voice libraries, knowledge bases, memory, multi-session state, model providers, WebRTC playback and model backends live in one project.',
        zh: '它被设计成一套可用于生产的实用技术栈：WebUI、形象与音色库、知识库、记忆、多会话状态、各类模型服务、WebRTC 播放与模型后端都组织在同一个项目里。',
      },
    ],
    highlights: [
      {
        title: { en: 'Fast trial', zh: '快速试跑' },
        body: {
          en: 'A mock mode validates the API, TTS and WebRTC path before any video-model weights are downloaded.',
          zh: '提供 mock 模式，无需下载视频模型权重，即可先验证 API、TTS 与 WebRTC 链路。',
        },
      },
      {
        title: { en: 'Real-time conversation', zh: '实时对话' },
        body: {
          en: 'Connects QuickTalk, Wav2Lip, FlashTalk and other models for interactive digital-human dialogue.',
          zh: '可接入 QuickTalk、Wav2Lip、FlashTalk 等模型，实现互动式的数字人对话。',
        },
      },
      {
        title: { en: 'Private deployment', zh: '私有化部署' },
        body: {
          en: 'Local speech-to-text and text-to-speech, OpenAI-compatible LLMs, knowledge bases, memory and Docker.',
          zh: '支持本地语音识别与合成、兼容 OpenAI 接口的大模型、知识库、记忆与 Docker 部署。',
        },
      },
    ],
    traits: ['ai'],
  },
  {
    slug: 'openfic',
    name: 'OpenFic',
    tagline: {
      en: 'An all-in-one, cross-platform, AI-native writing tool built for fiction authors. Build worlds, design characters and shape the workflow around your own process.',
      zh: '面向小说创作的跨平台 AI 原生写作工具：构建设定、设计角色、定制工作流，让 Agent 适应你的写作流程。',
    },
    category: { en: 'Creative Application', zh: '创意应用' },
    tech: ['Python', 'Agent', 'RAG', 'Desktop'],
    status: 'active',
    featured: false,
    visibility: 'public',
    year: 2026,
    origin: 'upstream',
    upstream: { owner: 'syrizelink', license: 'Apache-2.0' },
    editorialRole: 'compact',
    repo: 'https://github.com/syrizelink/OpenFic',
    fork: 'https://github.com/Acrelate/OpenFic',
    cover: null,
    overview: [
      {
        en: 'OpenFic is an all-in-one, cross-platform, AI-native writing tool built for fiction authors. It helps you build a world, design characters and shape custom workflows, so the Agent fits your writing process instead of forcing you into its own.',
        zh: 'OpenFic 是一款专为小说作者打造的跨平台、AI 原生的一站式写作工具。它帮助你构建设定、设计角色、定制工作流，让 Agent 适应你的写作流程，而非反之。',
      },
      {
        en: 'It is designed for Agent-assisted writing, not one-click novel generation: it is first a writing tool for fiction, and then an Agent system built around that workflow. All project data stays on the user’s own machine.',
        zh: '它的设计目标是“Agent 辅助写作”，而不是一键生成整本小说：它首先是一个小说写作工具，其次才是围绕这套流程构建的 Agent 系统。所有项目数据都保存在用户本机。',
      },
    ],
    highlights: [
      {
        title: { en: 'Built for writing', zh: '为写作而生' },
        body: {
          en: 'An editor designed around long-form fiction, with a comfortable, focused writing experience.',
          zh: '围绕长篇小说设计的编辑器，提供舒适、专注的长时间写作体验。',
        },
      },
      {
        title: { en: 'Custom workflows', zh: '可定制的工作流' },
        body: {
          en: 'A highly configurable Agent system: adapt prompts, agents and workflows to the way you write.',
          zh: '高度可配置的 Agent 系统：提示词、Agent 与工作流都可以按你的写作方式调整。',
        },
      },
      {
        title: { en: 'Human–AI co-writing', zh: '人机协同创作' },
        body: {
          en: 'Agents help with brainstorming, plotting and editing instead of replacing the writing with one-click generation.',
          zh: 'Agent 协助发散思路、构建情节与协同编辑，而不是用一键生成取代写作本身。',
        },
      },
      {
        title: { en: 'Local-first and cost-aware', zh: '本地优先，成本可控' },
        body: {
          en: 'Local persistence, vector-based retrieval for million-word projects and layered context management.',
          zh: '数据本地保存，基于向量检索支撑百万字级项目，并以多层上下文管理控制成本。',
        },
      },
    ],
    traits: ['ai'],
  },
];

/** Only public projects may ever reach a page. */
export const publicProjects = (): Project[] => projects.filter((p) => p.visibility === 'public');

export const findProject = (slug: string): Project | undefined =>
  publicProjects().find((p) => p.slug === slug);

/** Sizes the cover images are exported at; keep in sync with scripts/export-covers.mjs. */
export const COVER_WIDTHS = [960, 1600] as const;

export function coverSources(cover: Cover): { src: string; srcset: string } {
  const widths: number[] = [...COVER_WIDTHS].filter((w) => w <= cover.width);
  const list = widths.length ? widths : [cover.width];
  return {
    src: `${cover.src}-${list[list.length - 1]}.webp`,
    srcset: list.map((w) => `${cover.src}-${w}.webp ${w}w`).join(', '),
  };
}
