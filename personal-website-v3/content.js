// 在这里修改昵称、简介、手记和项目。文字放在引号里，项目之间保留逗号。
window.siteContent = {
  siteName: '一只咕咕叽的主页',
  name: '一只咕咕叽',
  intro: '我是太刀和弹反高手',
  about: '联系咕咕',
  showDemoLabel: true,
  cover: {
    src: './ha%20wo.jpg',
    alt: '一位戴着蓝色花冠、伸着双手的白发角色插画',
  },
  // 填好链接后，网站会在「关于我」里显示它们。
  github: 'https://github.com/aguguchicken', // 例如 'https://github.com/你的GitHub用户名'
  email: '2752057321@qq.com', // 填入愿意公开的邮箱地址

  notes: [
    {
      id: 'first-site', // 文章的唯一标记，例如 my-first-post
      date: '2026-12-10', // 年-月-日
      category: '学习', // 选择「学习」或「娱乐」
      title: '我的第一个网站是怎么搭起来的',
      paragraphs: [
        '先写一个可以在浏览器里打开的页面。HTML 负责页面结构，CSS 决定排版和颜色，JavaScript 负责把手记和项目显示出来。',
        '做完第一个版本后，再试试把网页发布到 GitHub Pages。有了网址，就可以请朋友用手机打开看看。',
      ],
    },
    {
      id: 'learning-notes',
      date: '2026-12-08',
      category: '学习',
      title: '给学习笔记留一条线索',
      paragraphs: [
        '每份笔记从一个具体问题开始，再记下自己试过的办法。即使当时没解决，下一次也知道可以从哪里接着做。',
        '最后留一个能复现的例子。过几天回头读，还能用它检验自己有没有真正弄懂。',
      ],
    },
    {
      id: 'what-to-keep',
      date: '2026-12-06',
      category: '娱乐',
      title: '我想在这里留下些什么',
      paragraphs: [
        '有些小发现，当天觉得有意思，一周后就忘了。把它们写下来，日后翻看时，大概还能想起当时在好奇些什么。',
      ],
    },
  ],

  projects: [
    {
      title: '3D 模型观赏',
      description: '旋转查看小小格温和阿狸，挑选动作在舞台上播放。',
      links: [
        {
          label: '小小格温',
          url: './bot/index.html',
          artwork: {
            src: './gwen/gwen.webp', alt: '小小格温手持发光的蓝色剪刀',
            width: 400, height: 300, position: '50% 15%',
          },
        },
        {
          label: '阿狸',
          url: './bot/index.html?model=ahri',
          artwork: {
            src: './ahri/ahri.webp', alt: '阿狸身穿红衣，掌边浮着蓝色法球',
            width: 1280, height: 720, position: '55% 40%', scale: 1.18,
          },
        },
      ],
    },
    {
      mark: '⌘',
      title: '个人主页',
      description: '用 HTML、CSS 和 JavaScript 做的第一个网站，收录我的手记和小项目。',
      linkText: '读建站记录',
      url: '#first-site',
    },
    {
      mark: '▤',
      title: '学习笔记',
      description: '从遇到的问题出发，把试过的办法和例子整理成随时能翻看的笔记。',
      linkText: '读笔记方法',
      url: '#learning-notes',
    },
  ],
};
