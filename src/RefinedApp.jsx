import { useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase, getProfile, getTransactions, saveTransaction, getInstallments, getInstallmentPayments, payInstallment } from './lib/supabase';

const W = 402;
const IMG = {
  login: { file: 'Login.png', w: 402, h: 874 },
  register: { file: 'Register.png', w: 402, h: 874 },
  terms: { file: 'T&C.png', w: 402, h: 3479 },
  'otp-method': { file: 'OTP.png', w: 402, h: 874 },
  'otp-verify': { file: 'OTP-1.png', w: 402, h: 874 },
  home: { file: 'home.png', w: 402, h: 1443, nav: 'home' },
};

const PRODUCTS = [
  // FULL GAMES
  {
    id: 'elden-ring', name: 'Elden Ring', category: 'Games',
    label: 'Full game · PC', price: 599000, original: 699000,
    image: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg?t=1784684281',
    imageFallback: 'https://img.uhdpaper.com/wallpaper/elden-ring-shadow-of-the-erdtree-151%401%40o',
    publisher: 'FromSoftware · Bandai Namco',
    description: 'Explore the Lands Between in FromSoftware’s open-world action RPG. This listing represents the base game, not the Shadow of the Erdtree expansion.',
    platform: 'PC · Steam', delivery: 'Digital key', type: 'Full game', tag: 'Action RPG'
  },
  {
    id: 'hades', name: 'Hades II', category: 'Games',
    label: 'Full game · PC', price: 210000, original: 300000,
    image: 'https://image-3.uhdpaper.com/wallpaper/hades-ii-melinoe-4k-wallpaper-uhdpaper.com-9%403%40b.jpg',
    imageFallback: 'https://imgix.bustle.com/uploads/image/2025/9/24/6f102d93/hades-2-launch.jpg',
    publisher: 'Supergiant Games',
    description: 'Battle beyond the Underworld in this action roguelike sequel, with fast combat and a mythic world to explore.',
    platform: 'PC', delivery: 'Digital key', type: 'Full game', tag: 'Action Roguelike'
  },
  {
    id: 'cyberpunk', name: 'Cyberpunk 2077', category: 'Games',
    label: 'Full game · PC', price: 299000, original: 499000,
    image: 'https://wallpapercg.com/media/ts_orig/17794.webp',
    imageFallback: 'https://cdn.gameleap.com/images/articles/art_0JBnOWuyqW/feature/1x.webp',
    publisher: 'CD Projekt Red',
    description: 'Become a cyberpunk mercenary in Night City. This is the base game; Phantom Liberty is listed separately under DLC & Items.',
    platform: 'PC · Steam', delivery: 'Digital key', type: 'Full game', tag: 'Open-world RPG'
  },
  {
    id: 'dark-souls-3', name: 'Dark Souls III', category: 'Games',
    label: 'Full game · PC', price: 399000, original: 599000,
    image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/374320/header.jpg?t=1748630784',
    imageFallback: 'https://cdn.cloudflare.steamstatic.com/steam/apps/374320/header.jpg',
    publisher: 'FromSoftware · Bandai Namco',
    description: 'A dark fantasy action RPG known for challenging combat, interconnected areas, and formidable bosses.',
    platform: 'PC · Steam', delivery: 'Digital key', type: 'Full game', tag: 'Souls-like'
  },
  {
    id: 'sekiro', name: 'Sekiro: Shadows Die Twice', category: 'Games',
    label: 'Full game · PC', price: 399000, original: 599000,
    image: 'https://xboxwire.thesourcemediaassets.com/sites/4/sekiro_launch_hero-hero.jpg',
    imageFallback: 'https://resource.supercheats.com/library/2019/155361168220190323.jpg',
    publisher: 'FromSoftware · Activision',
    description: 'A precision-focused action adventure set in a reimagined late-1500s Japan.',
    platform: 'PC · Steam', delivery: 'Digital key', type: 'Full game', tag: 'Action Adventure'
  },
  {
    id: 'far-cry-6', name: 'Far Cry 6', category: 'Games',
    label: 'Full game · PC', price: 249000, original: 499000,
    image: 'https://image.api.playstation.com/vulcan/img/rnd/202106/0722/s3zMp9o1SdEtPJK267avcCxT.jpg',
    imageFallback: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2369390/header.jpg',
    publisher: 'Ubisoft',
    description: 'Fight back against a dictatorship on the fictional Caribbean island of Yara in this open-world action shooter.',
    platform: 'PC · Ubisoft Connect', delivery: 'Digital activation', type: 'Full game', tag: 'Open-world FPS'
  },
  {
    id: 'call-of-duty-mw3', name: 'Call of Duty: Modern Warfare III', category: 'Games',
    label: 'Full game · PC', price: 699000, original: 899000,
    image: 'https://xboxwire.thesourcemediaassets.com/sites/2/2023/10/03_PJ_SECONDARY_KA_16_9_BRANDED_083123-Copy-b29025413084014ac21c.jpg',
    imageFallback: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2519060/header.jpg',
    publisher: 'Activision · Sledgehammer Games',
    description: 'A first-person shooter featuring a campaign, competitive multiplayer, and Zombies mode.',
    platform: 'PC · Steam / Battle.net', delivery: 'Digital activation', type: 'Full game', tag: 'FPS'
  },
  {
    id: 'rdr2', name: 'Red Dead Redemption 2', category: 'Games',
    label: 'Full game · PC', price: 349000, original: 899000,
    image: 'https://i0.wp.com/screenhub.blog/wp-content/uploads/2018/08/red-dead-redemption-2-banner-screehub-entrtainment.jpg?fit=1200%2C675&ssl=1',
    imageFallback: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/header.jpg?t=1759502961',
    publisher: 'Rockstar Games',
    description: 'An open-world western following Arthur Morgan and the Van der Linde gang.',
    platform: 'PC · Steam / Rockstar', delivery: 'Digital activation', type: 'Full game', tag: 'Open-world Adventure'
  },
  {
    id: 'hogwarts-legacy', name: 'Hogwarts Legacy', category: 'Games',
    label: 'Full game · PC', price: 349000, original: 899000,
    image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/990080/a3cdc6f40d97df8ac993679c2dd1edeb5222421e/header.jpg?t=1778797474',
    imageFallback: 'https://gameroom.lt/pages/hogwarts-legacy/img/main.png',
    publisher: 'Avalanche Software · Warner Bros. Games',
    description: 'Explore Hogwarts and the wider wizarding world in an open-world action RPG set in the 1800s.',
    platform: 'PC · Steam', delivery: 'Digital key', type: 'Full game', tag: 'Fantasy RPG'
  },
  {
    id: 'black-myth-wukong', name: 'Black Myth: Wukong', category: 'Games',
    label: 'Full game · PC', price: 699000, original: 799000,
    image: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2358720/header.jpg?t=1760601605',
    imageFallback: 'https://cdn.hk01.com/di/media/images/dw/20241025/926449186793066496036789.png/aTp1xqWDBCkwDfC-C7MvxS5DjQBaiuSxdLdLG3S3Sxs?v=w1920',
    publisher: 'Game Science',
    description: 'An action RPG rooted in Chinese mythology, inspired by the legend of the Monkey King.',
    platform: 'PC · Steam', delivery: 'Digital key', type: 'Full game', tag: 'Action RPG'
  },
  {
    id: 'baldurs-gate-3', name: 'Baldur’s Gate 3', category: 'Games',
    label: 'Full game · PC', price: 599000, original: 799000,
    image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/48a2fcbda8565bb45025e98fd8ebde8a7203f6a0/header.jpg?t=1777363040',
    imageFallback: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/header.jpg',
    publisher: 'Larian Studios',
    description: 'A story-rich party-based RPG set in the world of Dungeons & Dragons.',
    platform: 'PC · Steam', delivery: 'Digital key', type: 'Full game', tag: 'Turn-based RPG'
  },
  {
    id: 'monster-hunter-wilds', name: 'Monster Hunter Wilds', category: 'Games',
    label: 'Full game · PC', price: 699000, original: 899000,
    image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2246340/header.jpg?t=1785888380',
    imageFallback: 'https://cdn.hk01.com/di/media/images/dw/20241025/926449186793066496036789.png/aTp1xqWDBCkwDfC-C7MvxS5DjQBaiuSxdLdLG3S3Sxs?v=w1920',
    publisher: 'CAPCOM',
    description: 'Hunt powerful monsters across a living world whose environments change with the forces of nature.',
    platform: 'PC · Steam', delivery: 'Digital key', type: 'Full game', tag: 'Action RPG'
  },
  {
    id: 'rainbow-six-siege-elite', name: 'Rainbow Six Siege X · Elite Edition', category: 'Games',
    label: 'Premium edition · PC', price: 329000, original: 399000,
    image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/359550/dbd0c4a94a49fa7a1a2ee3b1426592334c195f88/header_alt_assets_24.jpg?t=1786117431',
    imageFallback: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/359550/header.jpg',
    publisher: 'Ubisoft',
    description: 'A paid premium-access edition for Rainbow Six Siege X. Free Access already exists for basic modes; this edition adds premium access and unlocks.',
    platform: 'PC · Steam / Ubisoft Connect', delivery: 'Digital activation', type: 'Premium edition', tag: 'Tactical FPS'
  },

  // DLC & EXPANSIONS
  {
    id: 'elden-ring-dlc', name: 'Elden Ring: Shadow of the Erdtree', category: 'DLC & Items',
    label: 'Expansion · Steam', price: 198000, original: 330000,
    image: 'https://img.uhdpaper.com/wallpaper/elden-ring-shadow-of-the-erdtree-151%401%40o',
    imageFallback: 'https://cdn.mos.cms.futurecdn.net/wHCtX63sXA5Sf8Edh2CRZB.jpg',
    publisher: 'FromSoftware · Bandai Namco',
    description: 'An expansion that adds a new region to explore, new bosses, weapons, and story content. The base game is required to play.',
    platform: 'PC · Steam', delivery: 'Digital key', type: 'DLC', tag: 'Action RPG'
  },
  {
    id: 'cyberpunk-dlc', name: 'Cyberpunk 2077: Phantom Liberty', category: 'DLC & Items',
    label: 'Expansion · PC', price: 182000, original: 280000,
    image: 'https://wallpapercg.com/media/ts_orig/17794.webp',
    imageFallback: 'https://cdn.gameleap.com/images/articles/art_0JBnOWuyqW/feature/1x.webp',
    publisher: 'CD Projekt Red',
    description: 'An espionage expansion for Cyberpunk 2077. The base game is required to access this content.',
    platform: 'PC', delivery: 'Digital key', type: 'Expansion', tag: 'RPG'
  },

  // TOP-UPS, CURRENCY AND ACCOUNT PERKS
  {
    id: 'mlbb', name: 'Mobile Legends · 1,000 Diamonds', category: 'Top-up',
    label: 'Diamond top-up', price: 208000, original: 260000,
    image: 'https://3.bp.blogspot.com/-WnOR9vwLCeM/XSeolSecA9I/AAAAAAAAA0E/khhsCSQ6hgUONPLrwh4i4R5SeQ4kA6ngACKgBGAs/w3840-h2400-c/fanny-tigreal-alucard-miya-eudora-mobile-legends-uhdpaper.com-4K-84.jpg',
    imageFallback: 'https://assets.nst.com.my/images/articles/mefjf_1700568076.jpg',
    publisher: 'Moonton',
    description: 'A demo package of Mobile Legends Diamonds. Official top-up flows use a Player ID and Zone ID.',
    platform: 'Mobile', delivery: 'Digital top-up', type: 'In-game currency', tag: 'MOBA'
  },
  {
    id: 'mlbb-408', name: 'Mobile Legends · 408 Diamonds', category: 'Top-up',
    label: 'Diamond top-up', price: 120000, original: 145000,
    image: 'https://3.bp.blogspot.com/-WnOR9vwLCeM/XSeolSecA9I/AAAAAAAAA0E/khhsCSQ6hgUONPLrwh4i4R5SeQ4kA6ngACKgBGAs/w3840-h2400-c/fanny-tigreal-alucard-miya-eudora-mobile-legends-uhdpaper.com-4K-84.jpg',
    imageFallback: 'https://assets.nst.com.my/images/articles/mefjf_1700568076.jpg',
    publisher: 'Moonton',
    description: 'A smaller Diamond bundle for Mobile Legends. Official top-up flows use a Player ID and Zone ID.',
    platform: 'Mobile', delivery: 'Digital top-up', type: 'In-game currency', tag: 'MOBA'
  },
  {
    id: 'valorant', name: 'VALORANT · 2,050 VP', category: 'Top-up',
    label: 'VP top-up', price: 224000, original: 249000,
    image: 'https://img.uhdpaper.com/wallpaper/valorant-agents-386%405%40c',
    imageFallback: 'https://cdn.mos.cms.futurecdn.net/mgHQ8pd9ZEpqqNk7nqtHVN.jpg',
    publisher: 'Riot Games',
    description: 'A VALORANT Points bundle for skins, bundles, and other in-game content. This demo item is not delivered to a Riot account.',
    platform: 'PC', delivery: 'Digital top-up', type: 'In-game currency', tag: 'Tactical FPS'
  },
  {
    id: 'valorant-475', name: 'VALORANT · 475 VP', category: 'Top-up',
    label: 'VP top-up', price: 56000, original: 65000,
    image: 'https://img.uhdpaper.com/wallpaper/valorant-agents-386%405%40c',
    imageFallback: 'https://cdn.mos.cms.futurecdn.net/mgHQ8pd9ZEpqqNk7nqtHVN.jpg',
    publisher: 'Riot Games',
    description: 'A starter VALORANT Points bundle for smaller purchases. Demo listing only.',
    platform: 'PC', delivery: 'Digital top-up', type: 'In-game currency', tag: 'Tactical FPS'
  },
  {
    id: 'genshin', name: 'Genshin Impact · Welkin Moon', category: 'Top-up',
    label: 'Blessing · 30 days', price: 63200, original: 79000,
    image: 'https://2.bp.blogspot.com/-YSRL7xmCD2Q/XQ8eHaJ9wkI/AAAAAAAAHtA/0-bVcL3HJmQ4eCCCJY8Sq9y0tGKoVw3IwCKgBGAs/w0/genshin-impact-uhdpaper.com-4K-1.jpg',
    imageFallback: 'https://techraptor.net/sites/default/files/styles/960_540/public/2020-10/Genshin%20Impact%20Mobile%20Downloads%20Main.jpg?itok=PeEXtt-Y',
    publisher: 'HoYoverse',
    description: 'Blessing of the Welkin Moon, a 30-day Genshin Impact purchase that grants daily Primogems and Genesis Crystals.',
    platform: 'Mobile · PC · PlayStation', delivery: 'Digital top-up', type: '30-day in-game benefit', tag: 'RPG'
  },
  {
    id: 'genshin-crystals', name: 'Genshin Impact · 980 Genesis Crystals', category: 'Top-up',
    label: 'Genesis Crystals', price: 249000, original: 279000,
    image: 'https://2.bp.blogspot.com/-YSRL7xmCD2Q/XQ8eHaJ9wkI/AAAAAAAAHtA/0-bVcL3HJmQ4eCCCJY8Sq9y0tGKoVw3IwCKgBGAs/w0/genshin-impact-uhdpaper.com-4K-1.jpg',
    imageFallback: 'https://techraptor.net/sites/default/files/styles/960_540/public/2020-10/Genshin%20Impact%20Mobile%20Downloads%20Main.jpg?itok=PeEXtt-Y',
    publisher: 'HoYoverse',
    description: 'A Genesis Crystal package for Genshin Impact. Official top-up uses the player account details and server.',
    platform: 'Mobile · PC · PlayStation', delivery: 'Digital top-up', type: 'Premium currency', tag: 'RPG'
  },
  {
    id: 'free-fire-355', name: 'Free Fire · 355 Diamonds', category: 'Top-up',
    label: 'Diamond top-up', price: 45045, original: 52000,
    image: 'https://s2-ge.glbimg.com/6AwXhqKQFerYRShEf1bcnjXiulE%3D/1920x0/filters%3Aformat%28jpeg%29/https%3A/i.s3.glbimg.com/v1/AUTH_bc8228b6673f488aa253bbcb03c80ec5/internal_photos/bs/2021/8/D/qKfir5RNGkJ9oX8tWg6Q/free-fire-divulgacao-garena.jpg',
    imageFallback: 'https://cdn.aplikasikreasi.id/MER_01KPA2MRK10T1THC9V1HP6WDW1/1776716634862_cb72dO_3213213.jpg',
    publisher: 'Garena',
    description: 'A Free Fire Diamonds package. Official top-up asks for the Free Fire Player ID.',
    platform: 'Mobile', delivery: 'Digital top-up', type: 'In-game currency', tag: 'Battle Royale'
  },
  {
    id: 'free-fire-1450', name: 'Free Fire · 1,450 Diamonds', category: 'Top-up',
    label: 'Diamond top-up', price: 180180, original: 205000,
    image: 'https://s2-ge.glbimg.com/6AwXhqKQFerYRShEf1bcnjXiulE%3D/1920x0/filters%3Aformat%28jpeg%29/https%3A/i.s3.glbimg.com/v1/AUTH_bc8228b6673f488aa253bbcb03c80ec5/internal_photos/bs/2021/8/D/qKfir5RNGkJ9oX8tWg6Q/free-fire-divulgacao-garena.jpg',
    imageFallback: 'https://cdn.aplikasikreasi.id/MER_01KPA2MRK10T1THC9V1HP6WDW1/1776716634862_cb72dO_3213213.jpg',
    publisher: 'Garena',
    description: 'A larger Free Fire Diamonds package. Official top-up asks for the Free Fire Player ID.',
    platform: 'Mobile', delivery: 'Digital top-up', type: 'In-game currency', tag: 'Battle Royale'
  },
  {
    id: 'pubgm-300', name: 'PUBG Mobile · 300 UC', category: 'Top-up',
    label: 'UC top-up', price: 81000, original: 85000,
    image: 'https://vexagame.com/_next/image?q=75&url=https%3A%2F%2Fcdn.vexagame.com%2Fproduction%2Fimages%2FBlog%2F74b8d0ff9-61178178-e5cb-4e32-b893-95d8496b3400.jpg&w=1200',
    imageFallback: 'https://cdn.midasbuy.com/images/logo.392cbb01.png',
    publisher: 'Tencent Games',
    description: 'A PUBG Mobile Unknown Cash bundle. Midasbuy is Tencent’s official recharge store; the real flow uses a Player ID.',
    platform: 'Mobile', delivery: 'Digital top-up', type: 'In-game currency', tag: 'Battle Royale'
  },
  {
    id: 'pubgm-1500', name: 'PUBG Mobile · 1,500 UC', category: 'Top-up',
    label: 'UC top-up', price: 405000, original: 425000,
    image: 'https://vexagame.com/_next/image?q=75&url=https%3A%2F%2Fcdn.vexagame.com%2Fproduction%2Fimages%2FBlog%2F74b8d0ff9-61178178-e5cb-4e32-b893-95d8496b3400.jpg&w=1200',
    imageFallback: 'https://cdn.midasbuy.com/images/logo.392cbb01.png',
    publisher: 'Tencent Games',
    description: 'A larger PUBG Mobile Unknown Cash bundle. Midasbuy is Tencent’s official recharge store; the real flow uses a Player ID.',
    platform: 'Mobile', delivery: 'Digital top-up', type: 'In-game currency', tag: 'Battle Royale'
  },
  {
    id: 'osu-supporter-1m', name: 'osu!supporter tag · 1 month', category: 'Top-up',
    label: 'Supporter perk', price: 35000, original: 40000,
    image: 'https://i.ppy.sh/a32af4b09f3ac0f6c79809e33469e04fc85a197a/68747470733a2f2f6f73752e7070792e73682f77696b692f696d616765732f436c69656e742f496e746572666163652f436f6f6b69652f696d672f323031344032782e706e67',
    imageFallback: 'https://osu.ppy.sh/images/layout/osu-logo.png',
    publisher: 'ppy · osu!',
    description: 'A one-month osu!supporter tag. This is a one-time, non-recurring purchase, not an automatically renewing subscription.',
    platform: 'osu! account', delivery: 'Account perk', type: 'Non-recurring supporter tag', tag: 'Rhythm'
  },
  {
    id: 'osu-supporter-12m', name: 'osu!supporter tag · 12 months', category: 'Top-up',
    label: 'Supporter perk', price: 350000, original: 399000,
    image: 'https://i.ppy.sh/a32af4b09f3ac0f6c79809e33469e04fc85a197a/68747470733a2f2f6f73752e7070792e73682f77696b692f696d616765732f436c69656e742f496e746572666163652f436f6f6b69652f696d672f323031344032782e706e67',
    imageFallback: 'https://osu.ppy.sh/images/layout/osu-logo.png',
    publisher: 'ppy · osu!',
    description: 'A 12-month osu!supporter tag. This is a one-time, non-recurring purchase, not an automatically renewing subscription.',
    platform: 'osu! account', delivery: 'Account perk', type: 'Non-recurring supporter tag', tag: 'Rhythm'
  },
  {
    id: 'cs2-prime', name: 'Counter-Strike 2 · Prime Status Upgrade', category: 'Top-up',
    label: 'Account upgrade', price: 249000, original: 279000,
    image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/162664aa5da85f418105350c5d67ca565f6c3713/header.jpg?t=1784564069',
    imageFallback: 'https://cdn.cloudflare.steamstatic.com/steam/apps/730/header.jpg',
    publisher: 'Valve',
    description: 'Counter-Strike 2 is free to play. This listing is the optional Prime Status account upgrade, not a game purchase.',
    platform: 'PC · Steam', delivery: 'Account upgrade', type: 'Prime Status', tag: 'Competitive FPS'
  },
  {
    id: 'hsr-330', name: 'Honkai: Star Rail · 330 Oneiric Shards', category: 'Top-up',
    label: 'Oneiric Shards', price: 78300, original: 90500,
    image: 'https://fastcdn.hoyoverse.com/content-v2/hkrpg/127373/49c48419e93934e116d67a60bee4f26b_842314317669613905.jpg',
    imageFallback: 'https://fastcdn.hoyoverse.com/content-v2/hkrpg/127373/49c48419e93934e116d67a60bee4f26b_842314317669613905.jpg',
    publisher: 'HoYoverse',
    description: 'A premium Oneiric Shard package for Honkai: Star Rail. The real top-up uses the account UID and server.',
    platform: 'Mobile · PC · PlayStation', delivery: 'Digital top-up', type: 'Premium currency', tag: 'Turn-based RPG'
  },
  {
    id: 'wuwa-300', name: 'Wuthering Waves · 300 Lunites', category: 'Top-up',
    label: 'Lunite top-up', price: 75000, original: 85000,
    image: 'https://cdn-media.sforum.vn/storage/app/media/Bookgrinder2/wuthering-waves-vu-khi-5-sao-free-1.jpg',
    imageFallback: 'https://cdn-media.sforum.vn/storage/app/media/Bookgrinder2/wuthering-waves-vu-khi-5-sao-free-1.jpg',
    publisher: 'Kuro Games',
    description: 'A Lunite package for Wuthering Waves. Kuro’s SEA payment notice identifies Midasbuy as the authorized platform for the SEA server.',
    platform: 'Mobile · PC', delivery: 'Digital top-up', type: 'Premium currency', tag: 'Action RPG'
  },
  {
    id: 'hok-400', name: 'Honor of Kings · 400 Tokens', category: 'Top-up',
    label: 'Token top-up', price: 93000, original: 105000,
    image: 'https://cdnmedia.webthethao.vn/uploads/2023-03-03/vuong-gia-vinh-dieu-quoc-te.jpg',
    imageFallback: 'https://cdnmedia.webthethao.vn/uploads/2023-03-03/vuong-gia-vinh-dieu-quoc-te.jpg',
    publisher: 'Level Infinite · TiMi Studio',
    description: 'An Honor of Kings Tokens voucher for passes and premium in-game content.',
    platform: 'Mobile', delivery: 'Voucher code', type: 'In-game currency', tag: 'MOBA'
  },

  // GAMING SUBSCRIPTIONS
  {
    id: 'xbox', name: 'Xbox Game Pass Ultimate · 3 months', category: 'Subscriptions',
    label: 'Subscription · 3 months', price: 540000, original: 600000,
    image: 'https://cs17.pikabu.ru/s/2026/04/07/00/vfquxvcg_lg.png',
    imageFallback: 'https://www.videogameschronicle.com/files/2021/06/Xbox-Game-Pass-PC-Family_Key-Art-1440x810.jpg',
    publisher: 'Xbox',
    description: 'A three-month Xbox Game Pass Ultimate membership demo listing. Plan benefits and library availability depend on region and current tier.',
    platform: 'Xbox · PC', delivery: 'Subscription code', type: '3-month subscription', tag: 'Game library'
  },
  {
    id: 'pc-game-pass', name: 'PC Game Pass · 3 months', category: 'Subscriptions',
    label: 'Subscription · 3 months', price: 390000, original: 450000,
    image: 'https://www.videogameschronicle.com/files/2021/06/Xbox-Game-Pass-PC-Family_Key-Art-1440x810.jpg',
    imageFallback: 'https://cs17.pikabu.ru/s/2026/04/07/00/vfquxvcg_lg.png',
    publisher: 'Xbox',
    description: 'A three-month PC Game Pass membership demo listing for a rotating PC game library.',
    platform: 'PC · Xbox app', delivery: 'Subscription code', type: '3-month subscription', tag: 'Game library'
  },
  {
    id: 'ea-play', name: 'EA Play · 1 month', category: 'Subscriptions',
    label: 'Subscription · 1 month', price: 85000, original: 99000,
    image: 'https://d1lss44hh2trtw.cloudfront.net/assets/article/2020/08/31/ea-play-steam_feature.jpg',
    imageFallback: 'https://d1lss44hh2trtw.cloudfront.net/assets/article/2020/08/31/ea-play-steam_feature.jpg',
    publisher: 'Electronic Arts',
    description: 'EA Play offers a library of EA titles, selected game trials, member rewards, and a discount on EA digital purchases. Demo membership only.',
    platform: 'PC · Xbox · PlayStation', delivery: 'Subscription code', type: '1-month subscription', tag: 'Game library'
  },
  {
    id: 'ea-play-pro', name: 'EA Play Pro · 1 month', category: 'Subscriptions',
    label: 'Subscription · 1 month', price: 239000, original: 269000,
    image: 'https://d1lss44hh2trtw.cloudfront.net/assets/article/2020/08/31/ea-play-steam_feature.jpg',
    imageFallback: 'https://www.ea.com/ea-play',
    publisher: 'Electronic Arts',
    description: 'EA Play Pro is a premium EA membership with access to premium editions of selected titles and additional rewards. Availability varies by platform and region.',
    platform: 'PC · EA app', delivery: 'Subscription code', type: '1-month subscription', tag: 'Premium library'
  },
  {
    id: 'ubisoft-plus', name: 'Ubisoft+ Premium · 1 month', category: 'Subscriptions',
    label: 'Subscription · 1 month', price: 249000, original: 279000,
    image: 'https://store.ubisoft.com/on/demandware.static/-/Library-Sites-shared-library-web/default/dw78fb76da/ubisoftPlusRevampPages/hero-premium-mobile.jpg',
    imageFallback: 'https://store.ubisoft.com/on/demandware.static/-/Library-Sites-shared-library-web/default/dw78fb76da/ubisoftPlusRevampPages/hero-premium-mobile.jpg',
    publisher: 'Ubisoft',
    description: 'Ubisoft+ Premium provides access to a catalogue of Ubisoft games, premium editions, and other membership benefits while active.',
    platform: 'PC · Ubisoft Connect', delivery: 'Subscription activation', type: '1-month subscription', tag: 'Game library'
  },
  {
    id: 'ps-plus-essential', name: 'PlayStation Plus Essential · 12 months', category: 'Subscriptions',
    label: 'Subscription · 12 months', price: 1010000, original: 1120000,
    image: 'https://es.kotaku.com/app/uploads/2026/03/Diseno-sin-titulo-2026-03-27T080649.393.jpg',
    imageFallback: 'https://es.kotaku.com/app/uploads/2026/03/Diseno-sin-titulo-2026-03-27T080649.393.jpg',
    publisher: 'Sony Interactive Entertainment',
    description: 'PlayStation Plus Essential membership for monthly games, online multiplayer, cloud storage, and member discounts.',
    platform: 'PlayStation · Indonesia', delivery: 'Subscription voucher', type: '12-month subscription', tag: 'Console membership'
  },
  {
    id: 'ps-plus-extra', name: 'PlayStation Plus Extra · 12 months', category: 'Subscriptions',
    label: 'Subscription · 12 months', price: 1710000, original: 1850000,
    image: 'https://es.kotaku.com/app/uploads/2026/03/Diseno-sin-titulo-2026-03-27T080649.393.jpg',
    imageFallback: 'https://www.playstation.com/en-id/ps-plus/',
    publisher: 'Sony Interactive Entertainment',
    description: 'PlayStation Plus Extra includes the Essential benefits plus access to a rotating Game Catalog.',
    platform: 'PlayStation · Indonesia', delivery: 'Subscription voucher', type: '12-month subscription', tag: 'Game catalogue'
  },
  {
    id: 'ps-plus-deluxe', name: 'PlayStation Plus Deluxe · 12 months', category: 'Subscriptions',
    label: 'Subscription · 12 months', price: 1990000, original: 2190000,
    image: 'https://es.kotaku.com/app/uploads/2026/03/Diseno-sin-titulo-2026-03-27T080649.393.jpg',
    imageFallback: 'https://www.playstation.com/en-id/ps-plus/',
    publisher: 'Sony Interactive Entertainment',
    description: 'PlayStation Plus Deluxe is the top membership tier offered in Indonesia, adding classics and game trials to the lower-tier benefits.',
    platform: 'PlayStation · Indonesia', delivery: 'Subscription voucher', type: '12-month subscription', tag: 'Premium membership'
  },
  {
    id: 'nintendo-switch-online', name: 'Nintendo Switch Online · 12 months', category: 'Subscriptions',
    label: 'Subscription · 12 months', price: 329000, original: 369000,
    image: 'https://www.nintendo.com/sg/nintendo-switch-online/sns.png',
    imageFallback: 'https://s.yimg.com/ny/api/res/1.2/HmrGdefDp5ZzDSh7gkb6eQ--/YXBwaWQ9aGlnaGxhbmRlcjt3PTk2MDtoPTU1Nw--/https%3A/o.aolcdn.com/hss/storage/midas/351e68eddd07a543ad4a1f312a50178a/205488885/nsodims.jpg',
    publisher: 'Nintendo',
    description: 'A 12-month Nintendo Switch Online membership for online play and the included classic-game libraries. Plan benefits depend on membership tier.',
    platform: 'Nintendo Switch', delivery: 'Subscription code', type: '12-month subscription', tag: 'Console membership'
  },
];

const TENORS = [2, 3, 4, 6];
const CATEGORIES = ['All', 'Games', 'Top-up', 'DLC & Items', 'Subscriptions'];

const PAYMENT_METHODS = [
  { id: 'qris', label: 'QRIS', group: 'QR payment', detail: 'Scan with a participating banking or e-wallet app', mark: 'QR', tone: 'qris' },
  { id: 'bca_va', label: 'BCA Virtual Account', group: 'Bank transfer', detail: 'Demo BCA transfer method', mark: 'BCA' },
  { id: 'mandiri_va', label: 'Mandiri Virtual Account', group: 'Bank transfer', detail: 'Demo Mandiri transfer method', mark: 'M' },
  { id: 'bri_va', label: 'BRI Virtual Account', group: 'Bank transfer', detail: 'Demo BRI transfer method', mark: 'BRI' },
  { id: 'bsi_va', label: 'BSI Virtual Account', group: 'Bank transfer', detail: 'Demo Bank Syariah Indonesia transfer method', mark: 'BSI' },
  { id: 'bni_va', label: 'BNI Virtual Account', group: 'Bank transfer', detail: 'Demo BNI transfer method', mark: 'BNI' },
  { id: 'permata_va', label: 'Permata Virtual Account', group: 'Bank transfer', detail: 'Demo Permata transfer method', mark: 'P' },
  { id: 'bank_jago', label: 'Bank Jago', group: 'Bank transfer', detail: 'Demo bank transfer method', mark: 'JAGO' },
  { id: 'neobank', label: 'NeoBank (Bank Neo Commerce)', group: 'Bank transfer', detail: 'Demo bank transfer method', mark: 'NEO' },
  { id: 'gopay', label: 'GoPay', group: 'E-wallet', detail: 'Demo e-wallet payment method', mark: 'Go' },
  { id: 'dana', label: 'DANA', group: 'E-wallet', detail: 'Demo e-wallet payment method', mark: 'D' },
];

const localInstallmentsKey = (id) => 'xpay_installments_' + id;
const localPaymentsKey = (id) => 'xpay_installment_payments_' + id;
const dateOnly = (value) => {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  return String(date.getFullYear()) + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');
};
const dateFromOnly = (value) => {
  const parts = String(value || '').split('-').map(Number);
  return new Date(parts[0] || 2000, (parts[1] || 1) - 1, parts[2] || 1);
};
const currentDateOnly = () => dateOnly(new Date());
const displayDateOnly = (value) => dateFromOnly(dateOnly(value)).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

function mapTransactionRow(row) {
  return {
    id: row.transaction_code,
    dbId: row.id,
    productName: row.product_name,
    category: row.product_category,
    total: Number(row.amount),
    tenor: row.installment_count,
    monthly: Number(row.installment_amount),
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapInstallmentRow(row, transactions = []) {
  const transaction = transactions.find((item) => item.dbId === row.transaction_id);
  const rawStatus = row.status || 'scheduled';
  const status = rawStatus !== 'paid' && dateOnly(row.due_date) < currentDateOnly() ? 'overdue' : rawStatus;
  return {
    id: row.id,
    transactionId: row.transaction_id,
    transactionCode: transaction?.id || '',
    productName: transaction?.productName || 'XPay purchase',
    sequence: row.sequence,
    dueDate: dateOnly(row.due_date),
    amount: Number(row.amount),
    status,
    paidAt: row.paid_at || null,
    paymentMethod: row.payment_method || null,
    paymentReference: row.payment_reference || null,
  };
}

function makeLocalInstallments(transaction) {
  return getSchedule(transaction).map((row) => ({
    id: transaction.id + '-inst-' + row.sequence,
    transactionId: transaction.id,
    transactionCode: transaction.id,
    productName: transaction.productName,
    sequence: row.sequence,
    dueDate: dateOnly(row.due),
    amount: row.amount,
    status: 'scheduled',
    paidAt: null,
    paymentMethod: null,
    paymentReference: null,
  }));
}

function getInstallmentStatus(installment) {
  if (installment.status === 'paid') return 'paid';
  return dateOnly(installment.dueDate) < currentDateOnly() ? 'overdue' : 'scheduled';
}

function mapPaymentRow(row, installments = []) {
  const installment = installments.find((item) => item.id === row.installment_id);
  const method = PAYMENT_METHODS.find((item) => item.id === row.payment_method);
  return {
    id: row.id,
    installmentId: row.installment_id,
    productName: installment?.productName || 'XPay purchase',
    sequence: installment?.sequence || null,
    amount: Number(row.amount),
    paymentMethod: row.payment_method,
    paymentMethodLabel: method?.label || row.payment_method,
    paymentReference: row.payment_reference,
    paidAt: row.paid_at,
    status: row.status || 'demo_paid',
  };
}

const money = (value) => 'Rp' + Number(value || 0).toLocaleString('id-ID');
const readStore = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const writeStore = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be unavailable */ } };
const localTransactionsKey = (id) => 'xpay_transactions_' + id;
const getMonthly = (total, tenor) => Math.ceil(total / tenor);

function getSchedule(transaction) {
  const start = transaction.createdAt ? new Date(transaction.createdAt) : new Date();
  return Array.from({ length: Number(transaction.tenor || 4) }, (_, index) => {
    const due = new Date(start.getFullYear(), start.getMonth() + index + 1, 11);
    const amount = index === Number(transaction.tenor || 4) - 1
      ? Number(transaction.total) - getMonthly(transaction.total, transaction.tenor) * (Number(transaction.tenor) - 1)
      : Number(transaction.monthly || getMonthly(transaction.total, transaction.tenor));
    return { sequence: index + 1, due, amount: Math.max(0, amount) };
  });
}

function OriginalScreen({ screen, hotspots = [], inputs = [], nav = false, extra = null, footerHotspots = [] }) {
  const config = IMG[screen];
  return <div className="screen-viewport">
    <div className="screen-scroll">
      <div className={'screen-canvas screen-canvas-' + screen} style={{ aspectRatio: config.w + '/' + config.h }}>
        <img className="screen-image" src={'/screens/' + encodeURIComponent(config.file)} alt={'XPay ' + screen} draggable="false" />
        {['login', 'register', 'otp-method', 'otp-verify', 'terms', 'home'].includes(screen) && <img className={'embedded-brand-logo embedded-brand-logo--' + screen} src="/brand/xpay-logo.webp" alt="XPay official logo" draggable="false" />}
        {hotspots.map((hotspot, index) => <button key={screen + '-h-' + index} className="hotspot" aria-label={hotspot.label} title={hotspot.label} style={{ left: (hotspot.x / W * 100) + '%', top: (hotspot.y / config.h * 100) + '%', width: (hotspot.w / W * 100) + '%', height: (hotspot.h / config.h * 100) + '%' }} onClick={hotspot.onClick} />)}
        {inputs.map((input, index) => <input key={screen + '-i-' + index} className="screen-input" style={{ left: (input.x / W * 100) + '%', top: (input.y / config.h * 100) + '%', width: (input.w / W * 100) + '%', height: (input.h / config.h * 100) + '%', background: input.value ? (input.surface || '#fff') : 'transparent' }} value={input.value} onChange={(event) => input.onChange(event.target.value)} placeholder={input.placeholder} type={input.type || 'text'} autoComplete={input.autoComplete} maxLength={input.maxLength} inputMode={input.inputMode} />)}
        {extra}
      </div>
    </div>
    {nav && <div className="screen-chrome nav-chrome">
      <img src={'/chrome/nav-' + config.nav + '.png'} alt="XPay navigation" />
      {footerHotspots.map((item, index) => <button key={index} className="footer-hotspot" aria-label={item.label} style={{ left: (item.x / W * 100) + '%', width: (item.w / W * 100) + '%' }} onClick={item.onClick} />)}
    </div>}
  </div>;
}

function DesktopSidebar({ active, go, action, back }) {
  const primary = [
    { id: 'home', icon: '⌂', label: 'Overview' },
    { id: 'deals', icon: '◈', label: 'Explore games' },
    { id: 'transactions', icon: '▤', label: 'My activity' },
    { id: 'calendar', icon: '▦', label: 'Installments' },
  ];
  const account = [
    { id: 'profile', icon: '◉', label: 'My profile' },
    { id: 'spending', icon: '◷', label: 'Spending limits' },
    { id: 'rewards', icon: '✧', label: 'XP Rewards' },
    { id: 'help', icon: '?', label: 'Help center' },
  ];
  return <aside className="desktop-sidebar">
    <button className="desktop-brand" onClick={() => go('home')} aria-label="XPay home">
      <img className="desktop-brand-mark" src="/brand/xpay-logo.webp" alt="XPay official logo" /><span><b>XPay</b><small>PAY LATER, BUILT FOR GAMERS</small></span>
    </button>
    <div className="sidebar-label">WORKSPACE</div>
    <nav className="sidebar-nav">{primary.map((item) => <button key={item.id} className={active === item.id ? 'active' : ''} onClick={() => go(item.id)}><span>{item.icon}</span>{item.label}</button>)}</nav>
    <div className="sidebar-label sidebar-account-label">YOUR ACCOUNT</div>
    <nav className="sidebar-nav">{account.map((item) => <button key={item.id} className={active === item.id ? 'active' : ''} onClick={() => go(item.id)}><span>{item.icon}</span>{item.label}</button>)}</nav>
    {back && <button className="desktop-nav-back" onClick={() => go(back)} aria-label="Go back">‹</button>}
    {action && <div className="desktop-nav-action">{action}</div>}
    <div className="sidebar-promo"><img className="sidebar-promo-logo" src="/brand/xpay-logo.webp" alt="XPay logo" /><span>XPAY PAYLATER</span><b>More games.<br/>Smarter payments.</b><button onClick={() => go('apply-identity')}>Explore XPay →</button></div>
    <div className="sidebar-foot"><span className="sidebar-status-dot" /> Prototype environment</div>
  </aside>;
}

function Page({ title, subtitle, go, back, active = 'deals', action, children, noNav = false }) {
  return <div className="page-shell">
    <DesktopSidebar active={active} go={go} action={action} back={back} />
    <section className="page-main">
      <header className="page-header">
        {back && <button className="header-back" onClick={() => go(back)} aria-label="Go back">‹</button>}
        <img className="page-header-brand" src="/brand/xpay-logo.webp" alt="XPay logo" draggable="false" />
        <div className="page-heading">
          <span className="page-kicker">XPAY · PAY LATER, BUILT FOR GAMERS</span>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action && <div className="page-header-action">{action}</div>}
      </header>
      <main className="page-scroll">{children}</main>
      {!noNav && <BottomNav active={active} go={go} />}
    </section>
  </div>;
}

function BottomNav({ active, go }) {
  const items = [
    { id: 'home', icon: '⌂', label: 'Home' },
    { id: 'deals', icon: '◈', label: 'Explore' },
    { id: 'transactions', icon: '▤', label: 'Activity' },
    { id: 'profile', icon: '◉', label: 'Profile' },
  ];
  return <nav className="bottom-nav" aria-label="Main navigation">
    {items.map((item) => <button key={item.id} className={active === item.id ? 'active' : ''} onClick={() => go(item.id)}>
      <span className="bottom-nav-icon">{item.icon}</span><span>{item.label}</span>
    </button>)}
  </nav>;
}

function DesktopAuth({ screen, fields, update, go, login, register, verifyOtp, acceptedTerms, setAcceptedTerms, notify, busy }) {
  if (screen === 'terms') return <div className="desktop-auth-terms"><OriginalScreen screen="terms" hotspots={[{ x: 20, y: 3400, w: 362, h: 60, label: 'Agree to terms', onClick: () => { setAcceptedTerms(true); go('register'); } }]} /></div>;
  return <div className="desktop-auth">
    <section className="desktop-auth-brand">
      <div className="desktop-auth-pattern">XPAY · GAMES · TOP-UP · XPAY · SUBSCRIPTION ·</div>
      <img className="desktop-auth-logo" src="/brand/xpay-logo.webp" alt="XPay official logo" />
      <div className="desktop-auth-message"><span>PAY LATER, BUILT FOR GAMERS</span><h1>Level up your<br/>gaming experience.</h1><p>Discover your next favourite game and make every purchase feel more flexible.</p></div>
      <div className="desktop-auth-foot"><span>XPAY PROTOTYPE</span><span>PLAY MORE. PLAN SMARTER.</span></div>
    </section>
    <section className="desktop-auth-form-wrap">
      <div className="desktop-auth-form">
        {screen === 'login' && <>
          <span className="form-eyebrow">WELCOME BACK</span><h2>Sign in to XPay</h2><p className="form-intro">Pick up where your next gaming purchase begins.</p>
          <label className="field-label">Email address<input value={fields.email} onChange={(event) => update('email', event.target.value)} type="email" autoComplete="email" placeholder="you@example.com"/></label>
          <label className="field-label">Password<input value={fields.password} onChange={(event) => update('password', event.target.value)} type="password" autoComplete="current-password" placeholder="Enter your password"/></label>
          <div className="auth-form-meta"><button onClick={() => { if (!fields.email.trim()) return notify('Enter your email address first.'); if (!supabase) return notify('Password recovery requires Supabase email configuration.'); supabase.auth.resetPasswordForEmail(fields.email.trim().toLowerCase(), { redirectTo: window.location.origin }).then(({error}) => notify(error ? error.message : 'Password reset email requested.')); }}>Forgot password?</button></div>
          <button className="button button-primary auth-submit" onClick={login} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <button className="button button-google" onClick={async () => { if (!supabase) return notify('Google sign-in requires OAuth configuration.'); const result = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } }); if (result.error) notify(result.error.message); }}>Continue with Google</button>
          <div className="auth-form-divider"><span>NEW TO XPAY?</span></div>
          <button className="button button-outline" onClick={() => go('register')}>Create an account</button>
          <button className="auth-guest-link" onClick={() => go('home', { id: 'guest', name: 'Guest', email: '', mode: 'guest' })}>Explore as guest</button>
        </>}
        {screen === 'register' && <>
          <span className="form-eyebrow">GET STARTED</span><h2>Create your account</h2><p className="form-intro">A few details, then you're ready to explore XPay.</p>
          <label className="field-label">Full name<input value={fields.fullName} onChange={(event) => update('fullName', event.target.value)} autoComplete="name" placeholder="Your full name"/></label>
          <label className="field-label">Email address<input value={fields.email} onChange={(event) => update('email', event.target.value)} type="email" autoComplete="email" placeholder="you@example.com"/></label>
          <label className="field-label">Phone number<input value={fields.phone} onChange={(event) => update('phone', event.target.value)} type="tel" autoComplete="tel" placeholder="+62"/></label>
          <div className="auth-two-fields"><label className="field-label">Password<input value={fields.password} onChange={(event) => update('password', event.target.value)} type="password" autoComplete="new-password" placeholder="At least 8 characters"/></label><label className="field-label">Confirm password<input value={fields.confirmPassword} onChange={(event) => update('confirmPassword', event.target.value)} type="password" autoComplete="new-password" placeholder="Repeat password"/></label></div>
          <label className="auth-consent"><input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)}/> <span>I agree to the <button onClick={() => go('terms')}>Terms & Conditions</button> and Privacy Policy.</span></label>
          <button className="button button-primary auth-submit" onClick={register} disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
          <p className="auth-switch">Already have an account? <button onClick={() => go('login')}>Sign in</button></p>
        </>}
        {screen === 'otp-method' && <>
          <span className="form-eyebrow">ACCOUNT VERIFICATION</span><h2>Verify your account</h2><p className="form-intro">Choose a demo verification method to continue.</p>
          <button className="verify-method" onClick={() => notify('WhatsApp delivery is not connected. Use demo OTP 1234.')}><b>WhatsApp</b><small>Demo delivery is not connected</small></button>
          <button className="verify-method" onClick={() => notify('SMS delivery is not connected. Use demo OTP 1234.')}><b>SMS</b><small>Demo delivery is not connected</small></button>
          <button className="button button-primary auth-submit" onClick={() => { notify('Demo OTP: 1234'); go('otp-verify'); }}>Continue</button>
        </>}
        {screen === 'otp-verify' && <>
          <span className="form-eyebrow">ONE-TIME PASSWORD</span><h2>Enter your code</h2><p className="form-intro">Use the four-digit demo code shown during registration.</p>
          <label className="field-label">4-digit verification code<input value={fields.otp} onChange={(event) => update('otp', event.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" maxLength={4} placeholder="1234"/></label>
          <button className="button button-primary auth-submit" onClick={verifyOtp} disabled={busy}>Verify and continue</button>
          <button className="auth-guest-link" onClick={() => go('register')}>Back to registration</button>
        </>}
        <p className="auth-demo-disclaimer">XPay is an academic prototype. Credit approval and real payment processing are not available.</p>
      </div>
    </section>
  </div>;
}

function DesktopDashboard({ go, userName, transactions, totalUsed, nextPayment, upcomingInstallments, formattedDate, points, setCategory, onChooseProduct }) {
  const games = PRODUCTS.filter((product) => product.category === 'Games');
  const topups = PRODUCTS.filter((product) => product.category === 'Top-up');
  const subscriptions = PRODUCTS.filter((product) => product.category === 'Subscriptions');
  const heroSlides = [
    'black-myth-wukong',
    'elden-ring',
    'cyberpunk',
    'elden-ring-dlc',
    'mlbb',
    'valorant',
    'genshin',
    'xbox',
  ].map((id) => PRODUCTS.find((product) => product.id === id)).filter(Boolean);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [heroDirection, setHeroDirection] = useState(1);
  const heroProduct = heroSlides[heroSlideIndex] || games[0];
  // Dedicated landscape hero art: deliberately separate from the smaller catalogue card artwork.
  const HERO_ARTWORK = {
    'black-myth-wukong': {
      src: 'https://4kwallpapers.com/images/wallpapers/black-myth-wukong-3840x2160-17948.jpeg',
      position: '62% 50%',
      credit: '4K Wallpapers',
    },
    'elden-ring': {
      src: 'https://img.uhdpaper.com/wallpaper/elden-ring-tarnished-289%401%40g-pc-4k.jpg',
      position: '62% 50%',
      credit: 'UHDpaper',
    },
    'cyberpunk': {
      src: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgkdZFh2WVBKaTIt-WwRB3RcCbrAJzjAjzTqnemC64-MifPt1xaz0pehjzq_dqQIjc6iLEwroC7waklVAX14iW2Ck7EJWJ3iVefFOW6PY9-b05sqrdk5NRLtVyZkBDWbKvXStLVoSVG4R3a/w0/cyberpunk-2077-city-night-v-car-uhdpaper.com-4K-64.jpg',
      position: '62% 50%',
      credit: 'UHDpaper',
    },
    'elden-ring-dlc': {
      src: 'https://images.wallpapersden.com/image/download/elden-ring-shadow-of-the-erdtree-landscape_bmdtaWuUmZqaraWkpJRobWllrWdma2U.jpg',
      position: '58% 50%',
      credit: 'WallpapersDen',
    },
    'mlbb': {
      src: 'https://images.hdqwalls.com/download/mobile-legends-bang-bang-4k-vb-3840x2160.jpg?dl=1',
      position: '58% 50%',
      credit: 'HDQWalls',
    },
    'valorant': {
      src: 'https://images.hdqwalls.com/wallpapers/valorant-4k-7x.jpg',
      position: '58% 50%',
      credit: 'HDQWalls',
    },
    'genshin': {
      src: 'https://wallpapers.com/images/hd/genshin-impact-4k-s3g03eql604ck6kd.jpg',
      position: '62% 50%',
      credit: 'Wallpaper by grande from Wallpapers.com',
    },
    'xbox': {
      src: 'https://rog.asus.com/media/1640147325492.jpg',
      position: '60% 50%',
      credit: 'ASUS ROG · Microsoft',
    },
  };
  const currentHeroArtwork = HERO_ARTWORK[heroProduct?.id];
  const gamePicks = games.filter((product) => ['elden-ring','hades','cyberpunk','black-myth-wukong'].includes(product.id)).slice(0,4);
  const topupPicks = topups.filter((product) => ['mlbb','valorant','genshin','free-fire-355'].includes(product.id)).slice(0,4);
  const subscriptionPicks = subscriptions.slice(0,3);
  const categoryCounts = [
    { label: 'Games', icon: '✳', category: 'Games', count: games.length, number: '01', descriptor: 'Full games & premium editions' },
    { label: 'Top-up', icon: '↗', category: 'Top-up', count: topups.length, number: '02', descriptor: 'Currency, points & perks' },
    { label: 'DLC & Items', icon: '◇', category: 'DLC & Items', count: PRODUCTS.filter((product) => product.category === 'DLC & Items').length, number: '03', descriptor: 'Expansions & add-ons' },
    { label: 'Subscriptions', icon: '∞', category: 'Subscriptions', count: subscriptions.length, number: '04', descriptor: 'Game libraries & memberships' },
  ];
  const image = (product, className, alt) => <img
    className={className}
    src={product?.image}
    alt={alt || product?.name || 'XPay game artwork'}
    loading="lazy"
    decoding="async"
    onError={(event) => {
      if (product?.imageFallback && event.currentTarget.src !== product.imageFallback) event.currentTarget.src = product.imageFallback;
    }}
  />;
  const selectHeroSlide = (nextIndex, direction = 1) => {
    setHeroDirection(direction);
    setHeroSlideIndex((nextIndex + heroSlides.length) % heroSlides.length);
  };
  useEffect(() => {
    if (heroSlides.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setHeroDirection(1);
      setHeroSlideIndex((current) => (current + 1) % heroSlides.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  // Warm the next high-resolution image before the carousel advances.
  useEffect(() => {
    const nextProduct = heroSlides[(heroSlideIndex + 1) % heroSlides.length];
    const nextSource = HERO_ARTWORK[nextProduct?.id]?.src;
    if (!nextSource) return undefined;
    const preload = new window.Image();
    preload.decoding = 'async';
    preload.src = nextSource;
    return () => { preload.onload = null; preload.onerror = null; };
  }, [heroSlideIndex, heroSlides.length]);
  const heroImage = <img
    key={heroProduct?.id}
    className={'editorial-hero-image ' + (heroDirection >= 0 ? 'hero-slide-from-left' : 'hero-slide-from-right')}
    src={currentHeroArtwork?.src}
    alt={heroProduct?.name + ' high-resolution landscape artwork'}
    style={{ objectPosition: currentHeroArtwork?.position || 'center center' }}
    fetchPriority="high"
    loading="eager"
    decoding="async"
    referrerPolicy="no-referrer"
    onError={(event) => { event.currentTarget.style.opacity = '0'; }}
  />;
  return <Page title={'Welcome back, ' + userName} subtitle="Your next gaming session starts here." go={go} active="home" action={<button className="dashboard-notify" onClick={() => go('notifications')}>♧ <span>Notifications</span></button>}>
    <div className="desktop-home">
      <section className="xpay-editorial-hero" aria-roledescription="carousel" aria-label="Featured XPay products">
        {heroImage}
        <div className="editorial-hero-shade" />
        <div className="editorial-hero-content">
          <span className="editorial-overline"><i /> THE GAMING WALLET, REIMAGINED</span>
          <h1>Play more.<br/><em>Pay smarter.</em></h1>
          <p>Your next favourite game is closer than you think. Discover games, top-ups, DLCs, and subscriptions with flexible monthly payments.</p>
          <div className="editorial-hero-actions">
            <button className="editorial-primary-cta" onClick={() => go('deals')}>Explore the store <span>↗</span></button>
            <button className="editorial-secondary-cta" onClick={() => go('calendar')}>Manage installments</button>
          </div>
          <div className="editorial-hero-caption"><span>01 / XPAY EXPERIENCE</span><span>GAMES · TOP-UP · DLC · MEMBERSHIPS</span></div>
        </div>
        <div className="editorial-hero-side">
          <button className="hero-carousel-product" onClick={() => heroProduct && onChooseProduct(heroProduct)} aria-label={'View ' + heroProduct?.name}>
            <div className="hero-carousel-product-top"><span>NOW FEATURING</span><span>{heroSlideIndex + 1} / {heroSlides.length}</span></div>
            <span className="hero-carousel-category">{heroProduct?.category} · {heroProduct?.platform}</span>
            <b>{heroProduct?.name}</b>
            <strong>{money(heroProduct?.price || 0)}</strong>
            <span className="hero-carousel-explore">Explore this pick <i>↗</i></span>
          </button>
          <div className="hero-floating-note"><span className="hero-floating-icon">↗</span><div><b>One place for every play</b><small>Browse. Choose. Split monthly.</small></div></div>
        </div>
        <div className="hero-carousel-controls" aria-label="Featured product controls">
          <button className="hero-carousel-arrow" onClick={() => selectHeroSlide(heroSlideIndex - 1, -1)} aria-label="Previous featured product">←</button>
          <div className="hero-carousel-dots">
            {heroSlides.map((product, index) => <button key={product.id} className={index === heroSlideIndex ? 'active' : ''} onClick={() => selectHeroSlide(index, index > heroSlideIndex ? 1 : -1)} aria-label={'Show ' + product.name} aria-current={index === heroSlideIndex ? 'true' : undefined} />)}
          </div>
          <button className="hero-carousel-arrow" onClick={() => selectHeroSlide(heroSlideIndex + 1, 1)} aria-label="Next featured product">→</button>
          <span className="hero-carousel-autoplay">AUTO · 3 SEC</span>
        </div>
        <div className="editorial-hero-index">XP<span>08</span></div>
      </section>

      <section className="editorial-red-ribbon">
        <div><span>XPAY PAYLATER</span><b>Your game library, on your terms.</b></div>
        <div className="ribbon-separator" />
        <p>Discover more, plan your payments, and keep every installment in view.</p>
        <button onClick={() => go('deals')}>Find your next game <span>↗</span></button>
      </section>

      <section className="editorial-category-section">
        <div className="editorial-section-intro">
          <span className="editorial-kicker">A WORLD OF PLAY</span>
          <h2>What are you<br/><em>in the mood for?</em></h2>
          <p>From full game releases to in-game currency and memberships, jump straight into what you need.</p>
          <button className="editorial-text-link" onClick={() => go('deals')}>Explore the catalogue <span>↗</span></button>
        </div>
        <div className="editorial-category-grid">
          {categoryCounts.map((item) => <button className={'editorial-category-tile category-' + item.category.toLowerCase().replace(/[^a-z]+/g,'-')} key={item.category} onClick={() => { setCategory(item.category); go('deals'); }}>
            <span className="category-index">{item.number}</span><span className="category-glyph">{item.icon}</span>
            <b>{item.label}</b><small>{item.descriptor}</small><span className="category-count">{item.count} items <i>↗</i></span>
          </button>)}
        </div>
      </section>

      <section className="editorial-featured-games">
        <div className="editorial-section-heading">
          <div><span className="editorial-kicker">HANDPICKED FOR YOUR NEXT SESSION</span><h2>Featured <em>games.</em></h2></div>
          <button className="editorial-text-link" onClick={() => { setCategory('Games'); go('deals'); }}>View all games <span>↗</span></button>
        </div>
        <div className="editorial-game-grid">
          {gamePicks.map((product, index) => <button className={'editorial-game-card editorial-game-card-' + (index + 1)} key={product.id} onClick={() => onChooseProduct(product)}>
            {image(product, 'editorial-game-image')}
            <span className="editorial-game-overlay" />
            <span className="editorial-game-number">0{index + 1}</span>
            <span className="editorial-game-info"><small>{product.tag} · {product.platform}</small><b>{product.name}</b><span>Explore title <i>↗</i></span></span>
          </button>)}
        </div>
      </section>

      <section className="editorial-benefits-band">
        <div className="benefits-band-heading"><span className="editorial-kicker">THE XPAY WAY</span><h2>Big on games.<br/><em>Clear on payments.</em></h2><p>A simple way to keep every purchase and monthly installment organised.</p></div>
        <div className="benefits-band-steps">
          <article><span>01</span><b>Choose what you love</b><p>Find a game, top-up package, or gaming subscription in one catalogue.</p></article>
          <article><span>02</span><b>Pick your plan</b><p>Review the available demo installment options before checkout.</p></article>
          <article><span>03</span><b>Stay on top of it</b><p>Keep due dates, outstanding balances, and payment history together.</p></article>
        </div>
        <div className="benefits-band-stamp"><img src="/brand/xpay-logo.webp" alt="XPay logo"/><span>PAY LATER<br/>PLAY SMARTER</span></div>
      </section>

      <section className="editorial-topups-section">
        <div className="editorial-section-heading">
          <div><span className="editorial-kicker">KEEP YOUR GAME GOING</span><h2>Top-up <em>essentials.</em></h2></div>
          <button className="editorial-text-link" onClick={() => { setCategory('Top-up'); go('deals'); }}>All top-ups <span>↗</span></button>
        </div>
        <div className="editorial-horizontal-products">{topupPicks.map((product) => <ProductCard key={product.id} product={product} onClick={() => onChooseProduct(product)} />)}</div>
      </section>

      <section className="editorial-membership-section">
        <div className="membership-art">
          {image(subscriptions[0], 'membership-art-image')}
          <span className="membership-art-label">MORE PLAY<br/>LESS PAUSE.</span>
        </div>
        <div className="membership-copy">
          <span className="editorial-kicker">STAY IN THE GAME</span><h2>Good games.<br/><em>Great memberships.</em></h2>
          <p>Explore subscriptions for your console and PC library, all in one place.</p>
          <div className="membership-list">{subscriptionPicks.map((product, index) => <button key={product.id} onClick={() => onChooseProduct(product)}><span>0{index + 1}</span><b>{product.name}</b><strong>{money(product.price)}</strong><i>↗</i></button>)}</div>
          <button className="editorial-dark-cta" onClick={() => { setCategory('Subscriptions'); go('deals'); }}>Browse subscriptions <span>↗</span></button>
        </div>
      </section>

      <section className="editorial-account-section">
        <div className="account-intro"><span className="editorial-kicker">YOUR XPAY SPACE</span><h2>Your account,<br/><em>in control.</em></h2><p>A quick look at your demo wallet and monthly repayments.</p></div>
        <div className="account-stat-cards">
          <article><span>AVAILABLE SPENDING LIMIT</span><b>{money(Math.max(0, 2500000 - totalUsed))}</b><small>Demo account limit · Rp2.500.000</small><div className="stat-progress"><i style={{width: Math.min(100, totalUsed / 2500000 * 100) + '%'}}/></div></article>
          <article><span>NEXT INSTALLMENT</span><b>{nextPayment ? money(nextPayment.amount) : 'Rp0'}</b><small>{nextPayment ? 'Due ' + formattedDate(nextPayment.due) : 'No upcoming payments'}</small><button onClick={() => go('calendar')}>View installments ↗</button></article>
          <article><span>XP REWARDS BALANCE</span><b>{points.toLocaleString('id-ID')} XP</b><small>Keep exploring and collecting points</small><button onClick={() => go('rewards')}>Explore rewards ↗</button></article>
        </div>
        <aside className="account-upcoming-card"><div><span>UP NEXT</span><b>Monthly payments</b></div>{upcomingInstallments?.length ? upcomingInstallments.slice(0,2).map((item) => <button key={item.id} onClick={() => go('calendar')}><span>{item.sequence} / {item.product}</span><small>{displayDateOnly(item.dueDate)}</small><strong>{money(item.amount)}</strong></button>) : <p>No installments due yet. Explore the catalogue to get started.</p>}<button className="upcoming-all-link" onClick={() => go('calendar')}>Open installment centre ↗</button></aside>
      </section>

      <footer className="editorial-footer">
        <div className="editorial-footer-brand"><img src="/brand/xpay-logo.webp" alt="XPay logo"/><span>XPAY<br/><small>PAY LATER, BUILT FOR GAMERS</small></span></div>
        <p>More games. Smarter payments.<br/><small>Gaming purchases and demo installment tracking in one place.</small></p>
        <div className="editorial-footer-links"><button onClick={() => go('deals')}>Explore store</button><button onClick={() => go('calendar')}>Installments</button><button onClick={() => go('help')}>Help center</button></div>
        <small className="editorial-footer-note">Academic prototype · Demo payments only · Genshin wallpaper: <a href="https://wallpapers.com/wallpapers/genshin-impact-4k-s3g03eql604ck6kd.html" target="_blank" rel="noreferrer">Wallpaper by grande from Wallpapers.com</a></small>
      </footer>
    </div>
  </Page>;
}

function ArtCrop({ product, className = '' }) {
  return <img
    className={'art-crop ' + className}
    src={product.image}
    alt={product.name + ' game artwork'}
    loading="lazy"
    decoding="async"
    referrerPolicy="no-referrer"
    onError={(event) => {
      const fallback = product.imageFallback;
      if (fallback && event.currentTarget.src !== fallback) event.currentTarget.src = fallback;
      else event.currentTarget.style.visibility = 'hidden';
    }}
  />;
}
function ProductCard({ product, onClick, featured = false }) {
  const hasDiscount = Number(product.original) > Number(product.price);
  return <button className={'product-card ' + (featured ? 'featured-product-card' : '')} onClick={onClick}>
    <ArtCrop product={product} className="product-card-art" />
    <div className="product-card-copy">
      <div className="product-card-meta"><span>{product.label}</span>{hasDiscount && <span className="discount-badge">-{Math.round((1 - product.price / product.original) * 100)}%</span>}</div>
      <strong>{product.name}</strong>
      <div className="product-card-price">{money(product.price)} {hasDiscount && <del>{money(product.original)}</del>}</div>
      {hasDiscount && <span className="save-copy">Save {money(product.original - product.price)}</span>}
    </div>
  </button>;
}

function EmptyState({ title, description, action, actionLabel }) {
  return <div className="empty-state">
    <div className="empty-state-icon">◈</div><h3>{title}</h3><p>{description}</p>
    {action && <button className="button button-primary" onClick={action}>{actionLabel || 'Explore games'}</button>}
  </div>;
}

function AuthImage({ screen, fields, update, go, login, register, verifyOtp, acceptedTerms, setAcceptedTerms, notify, busy }) {
  if (screen === 'login') return <OriginalScreen screen="login" inputs={[
    { x: 63, y: 392, w: 315, h: 50, value: fields.email, onChange: (v) => update('email', v), placeholder: 'Enter your email address', type: 'email', autoComplete: 'email', surface: '#fff' },
    { x: 63, y: 484, w: 270, h: 50, value: fields.password, onChange: (v) => update('password', v), placeholder: 'Enter your password', type: 'password', autoComplete: 'current-password', surface: '#f2f3f5' },
  ]} hotspots={[
    { x: 20, y: 580, w: 296, h: 54, label: 'Log in', onClick: login },
    { x: 275, y: 544, w: 108, h: 28, label: 'Forgot password', onClick: async () => { if (!fields.email) return notify('Enter your email first.'); if (!supabase) return notify('Password recovery requires a connected email service.'); const result = await supabase.auth.resetPasswordForEmail(fields.email.trim().toLowerCase(), { redirectTo: window.location.origin }); notify(result.error ? result.error.message : 'Password reset email requested.'); } },
    { x: 328, y: 580, w: 54, h: 54, label: 'Biometric login', onClick: () => notify('Biometric sign-in is not configured for this web prototype. Use email and password instead.') },
    { x: 116, y: 785, w: 168, h: 28, label: 'Browse as guest', onClick: () => go('home', { id: 'guest', name: 'Guest', email: '', mode: 'guest' }) },
    { x: 242, y: 828, w: 100, h: 30, label: 'Sign up', onClick: () => go('register') },
    { x: 20, y: 674, w: 362, h: 55, label: 'Continue with Google', onClick: async () => { if (!supabase) return notify('Google sign-in requires Supabase and Google OAuth configuration.'); const result = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } }); if (result.error) notify(result.error.message); } },
  ]} />;
  if (screen === 'register') return <OriginalScreen screen="register" inputs={[
    { x: 63, y: 236, w: 315, h: 50, value: fields.fullName, onChange: (v) => update('fullName', v), placeholder: 'Enter your full name', autoComplete: 'name' },
    { x: 63, y: 324, w: 315, h: 50, value: fields.email, onChange: (v) => update('email', v), placeholder: 'Enter your email address', type: 'email', autoComplete: 'email' },
    { x: 63, y: 412, w: 315, h: 50, value: fields.phone, onChange: (v) => update('phone', v), placeholder: 'Enter your phone number', type: 'tel', autoComplete: 'tel' },
    { x: 63, y: 500, w: 270, h: 50, value: fields.password, onChange: (v) => update('password', v), placeholder: 'Create a password', type: 'password', autoComplete: 'new-password' },
    { x: 63, y: 589, w: 270, h: 50, value: fields.confirmPassword, onChange: (v) => update('confirmPassword', v), placeholder: 'Confirm your password', type: 'password', autoComplete: 'new-password' },
  ]} hotspots={[
    { x: 20, y: 671, w: 28, h: 28, label: 'Accept terms', onClick: () => setAcceptedTerms(!acceptedTerms) },
    { x: 20, y: 705, w: 362, h: 54, label: 'Create account', onClick: register },
    { x: 180, y: 674, w: 170, h: 24, label: 'Terms and conditions', onClick: () => go('terms') },
    { x: 275, y: 771, w: 85, h: 35, label: 'Log in', onClick: () => go('login') },
  ]} extra={acceptedTerms ? <div className="terms-check">✓</div> : null} />;
  if (screen === 'terms') return <OriginalScreen screen="terms" hotspots={[{ x: 20, y: 3400, w: 362, h: 60, label: 'Agree to terms', onClick: () => { setAcceptedTerms(true); go('register'); } }]} />;
  if (screen === 'otp-method') return <OriginalScreen screen="otp-method" hotspots={[
    { x: 20, y: 207, w: 362, h: 54, label: 'WhatsApp', onClick: () => notify('WhatsApp delivery is not connected. The current demo OTP is 1234.') },
    { x: 20, y: 273, w: 362, h: 54, label: 'SMS', onClick: () => notify('SMS delivery is not connected. The current demo OTP is 1234.') },
    { x: 20, y: 770, w: 362, h: 54, label: 'Continue', onClick: () => { notify('Demo OTP: 1234'); go('otp-verify'); } },
  ]} />;
  if (screen === 'otp-verify') return <OriginalScreen screen="otp-verify" inputs={[{ x: 50, y: 249, w: 302, h: 64, value: fields.otp, onChange: (v) => update('otp', v.replace(/\D/g, '').slice(0, 4)), placeholder: '• • • •', inputMode: 'numeric', maxLength: 4 }]} hotspots={[
    { x: 20, y: 768, w: 362, h: 54, label: 'Verify OTP', onClick: verifyOtp },
    { x: 152, y: 350, w: 100, h: 35, label: 'Resend OTP', onClick: () => notify('Demo OTP: 1234') },
  ]} />;
  return null;
}

function App() {
  const [screen, setScreen] = useState(() => window.location.hash.replace('#', '') || (!supabase && readStore('xpay_session', null) ? 'home' : 'login'));
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 900px)').matches);
  const [user, setUser] = useState(() => supabase ? null : readStore('xpay_session', null));
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState(() => {
    const saved = readStore('xpay_session', null);
    return saved?.mode === 'local' ? readStore(localTransactionsKey(saved.id), []) : [];
  });
  const [installments, setInstallments] = useState(() => {
    const saved = readStore('xpay_session', null);
    if (saved?.mode !== 'local') return [];
    const stored = readStore(localInstallmentsKey(saved.id), null);
    return stored || readStore(localTransactionsKey(saved.id), []).flatMap(makeLocalInstallments);
  });
  const [installmentPayments, setInstallmentPayments] = useState(() => {
    const saved = readStore('xpay_session', null);
    return saved?.mode === 'local' ? readStore(localPaymentsKey(saved.id), []) : [];
  });
  const [selectedInstallment, setSelectedInstallment] = useState(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [installmentFilter, setInstallmentFilter] = useState('unpaid');
  const [fields, setFields] = useState({ email: '', password: '', fullName: '', phone: '', confirmPassword: '', otp: '', pin: '' });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0]);
  const [tenor, setTenor] = useState(4);
  const [currentTransaction, setCurrentTransaction] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const [monthlyCap, setMonthlyCap] = useState(() => readStore('xpay_monthly_cap', 1000000));
  const [capDraft, setCapDraft] = useState(() => String(readStore('xpay_monthly_cap', 1000000)));
  const [favourites, setFavourites] = useState(() => readStore('xpay_favourites', []));
  const [preferences, setPreferences] = useState(() => readStore('xpay_preferences', { reminders: true, biometric: false }));
  const [paymentMethods, setPaymentMethods] = useState(() => readStore('xpay_methods', [{ id: 'demo-ewallet', label: 'Demo e-wallet', detail: 'Prototype payment method', last4: '0000' }]));
  const [methodName, setMethodName] = useState('');
  const [methodLast4, setMethodLast4] = useState('');
  const [faqOpen, setFaqOpen] = useState(0);
  const [application, setApplication] = useState({ identityName: '', birthDate: '', occupation: 'Student', monthlyIncome: '', address: '', consent: false });

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(window.__xpayToastTimer);
    window.__xpayToastTimer = window.setTimeout(() => setToast(''), 3000);
  };
  const go = (next, nextUser) => {
    if (nextUser) {
      setUser(nextUser);
      writeStore('xpay_session', nextUser);
      if (nextUser.mode === 'local') {
        const savedTransactions = readStore(localTransactionsKey(nextUser.id), []);
        const savedInstallments = readStore(localInstallmentsKey(nextUser.id), null) || savedTransactions.flatMap(makeLocalInstallments);
        setTransactions(savedTransactions);
        setInstallments(savedInstallments);
        setInstallmentPayments(readStore(localPaymentsKey(nextUser.id), []));
      }
      if (nextUser.mode === 'guest') {
        setTransactions([]); setInstallments([]); setInstallmentPayments([]);
      }
    }
    setScreen(next);
    window.location.hash = next;
    document.querySelector('.screen-scroll, .page-scroll')?.scrollTo({ top: 0, behavior: 'auto' });
  };
  const update = (key, value) => setFields((old) => ({ ...old, [key]: value }));
  const userName = profile?.full_name || user?.name || 'Gamer';
  const isGuest = !user || user.mode === 'guest';

  useEffect(() => {
    const media = window.matchMedia('(min-width: 900px)');
    const updateViewport = (event) => setIsDesktop(event.matches);
    setIsDesktop(media.matches);
    media.addEventListener('change', updateViewport);
    return () => media.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    const applySession = async (session) => {
      if (!active) return;
      if (!session?.user) {
        setUser(null); setProfile(null); setTransactions([]); setInstallments([]); setInstallmentPayments([]); writeStore('xpay_session', null);
        return;
      }
      const authUser = session.user;
      const nextUser = { id: authUser.id, email: authUser.email, name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0], mode: 'supabase' };
      setUser(nextUser); writeStore('xpay_session', nextUser);
      if (!window.location.hash) setScreen('home');
      try {
        const results = await Promise.all([
          getProfile(authUser.id), getTransactions(authUser.id),
          getInstallments(authUser.id), getInstallmentPayments(authUser.id)
        ]);
        if (!active) return;
        const mappedTransactions = results[1].map(mapTransactionRow);
        const mappedInstallments = results[2].map((row) => mapInstallmentRow(row, mappedTransactions));
        setProfile(results[0]);
        setTransactions(mappedTransactions);
        setInstallments(mappedInstallments);
        setInstallmentPayments(results[3].map((row) => mapPaymentRow(row, mappedInstallments)));
      } catch (error) { if (active) notify('Account data could not be loaded: ' + error.message); }
    };
    supabase.auth.getSession().then(({ data, error }) => { if (error) notify(error.message); applySession(data?.session); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => queueMicrotask(() => applySession(session)));
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    const onHashChange = () => setScreen(window.location.hash.replace('#', '') || (user ? 'home' : 'login'));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [user]);

  const filteredProducts = useMemo(() => PRODUCTS.filter((product) => {
    const categoryMatch = category === 'All' || product.category === category;
    const query = search.trim().toLowerCase();
    const searchMatch = !query || (product.name + ' ' + product.publisher + ' ' + product.tag).toLowerCase().includes(query);
    return categoryMatch && searchMatch;
  }), [category, search]);

  const updatePreference = (key, value) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next); writeStore('xpay_preferences', next);
    notify('Preference updated.');
  };

  async function login() {
    if (!fields.email.trim() || !fields.password) return notify('Enter your email and password.');
    setBusy(true);
    try {
      if (!supabase) {
        const accounts = readStore('xpay_accounts', []);
        const passwordHash = await awaitHash(fields.password);
        const account = accounts.find((item) => item.email.toLowerCase() === fields.email.trim().toLowerCase() && item.passwordHash === passwordHash);
        if (!account) throw new Error('Account not found or password is incorrect.');
        go('home', { id: account.id, email: account.email, name: account.fullName, mode: 'local' });
      } else {
        const result = await supabase.auth.signInWithPassword({ email: fields.email.trim().toLowerCase(), password: fields.password });
        if (result.error) throw result.error;
        const authUser = result.data.user;
        const nextUser = { id: authUser.id, email: authUser.email, name: authUser.user_metadata?.full_name || authUser.email.split('@')[0], mode: 'supabase' };
        go('home', nextUser);
        try {
          const values = await Promise.all([
            getProfile(authUser.id), getTransactions(authUser.id),
            getInstallments(authUser.id), getInstallmentPayments(authUser.id)
          ]);
          const mappedTransactions = values[1].map(mapTransactionRow);
          const mappedInstallments = values[2].map((row) => mapInstallmentRow(row, mappedTransactions));
          setProfile(values[0]);
          setTransactions(mappedTransactions);
          setInstallments(mappedInstallments);
          setInstallmentPayments(values[3].map((row) => mapPaymentRow(row, mappedInstallments)));
        } catch (error) { notify('Signed in, but account data could not be loaded: ' + error.message); }
      }
    } catch (error) {
      notify(/email not confirmed/i.test(error.message) ? 'Please confirm your email before signing in.' : (error.message || 'Login failed.'));
    } finally { setBusy(false); }
  }

  async function register() {
    if (!fields.fullName.trim() || !fields.email.trim() || !fields.phone.trim() || !fields.password) return notify('Complete all registration fields.');
    if (!acceptedTerms) return notify('Please agree to the Terms & Conditions and Privacy Policy.');
    if (fields.password.length < 8) return notify('Password must contain at least 8 characters.');
    if (fields.password !== fields.confirmPassword) return notify('Passwords do not match.');
    setBusy(true);
    try {
      const normalizedEmail = fields.email.trim().toLowerCase();
      if (supabase) {
        const result = await supabase.auth.signUp({ email: normalizedEmail, password: fields.password, options: { data: { full_name: fields.fullName.trim(), phone: fields.phone.trim() }, emailRedirectTo: window.location.origin } });
        if (result.error) throw result.error;
        update('email', normalizedEmail);
        if (result.data.session?.user) go('home', { id: result.data.user.id, email: result.data.user.email, name: fields.fullName.trim(), mode: 'supabase' });
        else { go('login'); notify('Account created. Confirm the email link, then sign in.'); }
      } else {
        const accounts = readStore('xpay_accounts', []);
        if (accounts.some((item) => item.email.toLowerCase() === normalizedEmail)) throw new Error('An account with this email already exists.');
        const bytes = new TextEncoder().encode(fields.password);
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        const passwordHash = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
        const account = { id: crypto.randomUUID(), fullName: fields.fullName.trim(), email: normalizedEmail, phone: fields.phone.trim(), passwordHash };
        writeStore('xpay_accounts', [...accounts, account]);
        update('email', normalizedEmail); notify('Demo OTP: 1234'); go('otp-method');
      }
    } catch (error) { notify(error.message || 'Registration failed.'); }
    finally { setBusy(false); }
  }

  async function awaitHash(value) {
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function verifyOtp() {
    if (fields.otp !== '1234') return notify('Use the demo OTP 1234.');
    const accounts = readStore('xpay_accounts', []);
    const account = accounts.find((item) => item.email.toLowerCase() === fields.email.trim().toLowerCase());
    if (!account) return notify('Registration session not found. Please register again.');
    go('home', { id: account.id, email: account.email, name: account.fullName, mode: 'local' });
    notify('Welcome to XPay!');
  }

  async function logout() {
    try { if (supabase && user?.mode === 'supabase') await supabase.auth.signOut(); }
    catch (error) { notify('Sign out issue: ' + error.message); }
    setUser(null); setProfile(null); setTransactions([]); setInstallments([]); setInstallmentPayments([]); setSelectedInstallment(null); setSelectedPaymentMethod(null); writeStore('xpay_session', null); go('login');
  }

  function chooseProduct(product) {
    setSelectedProduct(product); setTenor(4); setScreen('product'); window.location.hash = 'product';
  }

  function startCheckout() {
    if (isGuest) { notify('Sign in to make a demo purchase.'); go('login'); return; }
    setScreen('checkout'); window.location.hash = 'checkout';
  }

  function confirmPurchase() {
    if (isGuest) { notify('Sign in to continue.'); go('login'); return; }
    const transaction = {
      id: 'XPY-' + new Date().toISOString().slice(0, 10).replaceAll('-', '') + '-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
      productName: selectedProduct.name,
      category: selectedProduct.category,
      total: selectedProduct.price,
      tenor,
      monthly: getMonthly(selectedProduct.price, tenor),
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      productId: selectedProduct.id,
    };
    setCurrentTransaction(transaction);
    update('pin', '');
    setScreen('pin'); window.location.hash = 'pin';
  }

  async function completePinPayment() {
    if (!currentTransaction || isGuest) { notify('Please sign in again to complete this demo purchase.'); go('login'); return; }
    setBusy(true);
    try {
      if (supabase && user.mode === 'supabase') {
        await saveTransaction(user.id, currentTransaction);
        const [transactionRows, installmentRows, paymentRows] = await Promise.all([
          getTransactions(user.id), getInstallments(user.id), getInstallmentPayments(user.id)
        ]);
        const mappedTransactions = transactionRows.map(mapTransactionRow);
        const mappedInstallments = installmentRows.map((row) => mapInstallmentRow(row, mappedTransactions));
        setTransactions(mappedTransactions);
        setInstallments(mappedInstallments);
        setInstallmentPayments(paymentRows.map((row) => mapPaymentRow(row, mappedInstallments)));
      } else {
        const previous = readStore(localTransactionsKey(user.id), []);
        const next = [currentTransaction, ...previous];
        const createdInstallments = makeLocalInstallments(currentTransaction);
        const nextInstallments = [...createdInstallments, ...readStore(localInstallmentsKey(user.id), [])];
        writeStore(localTransactionsKey(user.id), next);
        writeStore(localInstallmentsKey(user.id), nextInstallments);
        setTransactions(next);
        setInstallments(nextInstallments);
      }
      setScreen('success'); window.location.hash = 'success';
      notify('Demo purchase recorded. Monthly installments have been scheduled.');
    } catch (error) { notify('Could not save the demo transaction: ' + error.message); }
    finally { setBusy(false); }
  }

  function addPinDigit(digit) {
    const next = (fields.pin + digit).slice(0, 6);
    update('pin', next);
    if (next.length === 6) window.setTimeout(() => completePinPayment(), 180);
  }

  function beginInstallmentPayment(installment) {
    const item = { ...installment, status: getInstallmentStatus(installment) };
    const parentTransaction = transactions.find((transaction) => transaction.dbId === item.transactionId || transaction.id === item.transactionId || transaction.id === item.transactionCode);
    if (parentTransaction) setSelectedTransaction(parentTransaction);
    if (item.status === 'paid') return notify('This installment is already marked as paid.');
    setSelectedInstallment(item);
    setSelectedPaymentMethod(null);
    go('payment-methods');
  }

  function chooseInstallmentMethod(method) {
    if (!selectedInstallment) return notify('Choose an installment first.');
    setSelectedPaymentMethod(method);
    go('payment-instructions');
  }

  function viewInstallmentReceipt(installment) {
    const item = { ...installment, status: 'paid' };
    const parentTransaction = transactions.find((transaction) => transaction.dbId === item.transactionId || transaction.id === item.transactionId || transaction.id === item.transactionCode);
    if (parentTransaction) setSelectedTransaction(parentTransaction);
    setSelectedInstallment(item);
    setSelectedPaymentMethod(PAYMENT_METHODS.find((method) => method.id === item.paymentMethod) || null);
    go('payment-success');
  }

  async function completeInstallmentPayment() {
    if (!selectedInstallment || !selectedPaymentMethod) return notify('Choose a payment method first.');
    if (isGuest) { notify('Sign in to pay an installment.'); go('login'); return; }
    setBusy(true);
    try {
      const reference = 'XPY-DEMO-' + crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase();
      const paidAt = new Date().toISOString();
      let paymentRecord;
      if (supabase && user.mode === 'supabase') {
        await payInstallment(selectedInstallment.id, selectedPaymentMethod.id);
        const [transactionRows, installmentRows, paymentRows] = await Promise.all([
          getTransactions(user.id), getInstallments(user.id), getInstallmentPayments(user.id)
        ]);
        const mappedTransactions = transactionRows.map(mapTransactionRow);
        const mappedInstallments = installmentRows.map((row) => mapInstallmentRow(row, mappedTransactions));
        const mappedPayments = paymentRows.map((row) => mapPaymentRow(row, mappedInstallments));
        setTransactions(mappedTransactions);
        setInstallments(mappedInstallments);
        setInstallmentPayments(mappedPayments);
        paymentRecord = mappedPayments.find((row) => row.installmentId === selectedInstallment.id) || {
          id: reference, installmentId: selectedInstallment.id, amount: selectedInstallment.amount,
          paymentMethod: selectedPaymentMethod.id, paymentMethodLabel: selectedPaymentMethod.label,
          paymentReference: selectedInstallment.paymentReference || reference, paidAt, status: 'demo_paid',
        };
      } else {
        const nextInstallments = installments.map((item) => item.id === selectedInstallment.id
          ? { ...item, status: 'paid', paidAt, paymentMethod: selectedPaymentMethod.id, paymentReference: reference }
          : item);
        const record = {
          id: reference, installmentId: selectedInstallment.id, productName: selectedInstallment.productName,
          sequence: selectedInstallment.sequence, amount: selectedInstallment.amount,
          paymentMethod: selectedPaymentMethod.id, paymentMethodLabel: selectedPaymentMethod.label,
          paymentReference: reference, paidAt, status: 'demo_paid',
        };
        const nextPayments = [record, ...installmentPayments];
        setInstallments(nextInstallments);
        setInstallmentPayments(nextPayments);
        writeStore(localInstallmentsKey(user.id), nextInstallments);
        writeStore(localPaymentsKey(user.id), nextPayments);
        paymentRecord = record;
      }
      setSelectedInstallment((old) => old ? { ...old, status: 'paid', paidAt, paymentMethod: selectedPaymentMethod.id, paymentReference: paymentRecord.paymentReference || reference } : old);
      setScreen('payment-success');
      window.location.hash = 'payment-success';
      notify('Demo installment marked as paid. No real money was transferred.');
    } catch (error) {
      notify('Could not record demo payment: ' + error.message);
    } finally {
      setBusy(false);
    }
  }

  function setCap() {
    const value = Number(capDraft.replace(/[^\d]/g, ''));
    if (!Number.isFinite(value) || value < 10000) return notify('Enter a monthly cap of at least Rp10.000.');
    setMonthlyCap(value); writeStore('xpay_monthly_cap', value);
    notify('Monthly spending cap saved.');
  }

  function addPaymentMethod() {
    if (!methodName.trim() || !/^\d{4}$/.test(methodLast4)) return notify('Enter a payment label and exactly four ending digits.');
    const next = [{ id: crypto.randomUUID(), label: methodName.trim(), detail: 'Demo payment method', last4: methodLast4 }, ...paymentMethods];
    setPaymentMethods(next); writeStore('xpay_methods', next); setMethodName(''); setMethodLast4('');
    notify('Demo payment method added. No payment account is connected.');
  }

  function removePaymentMethod(id) {
    const next = paymentMethods.filter((item) => item.id !== id);
    setPaymentMethods(next); writeStore('xpay_methods', next); notify('Demo payment method removed.');
  }

  const now = new Date();
  const totalUsed = transactions.filter((item) => { const date = new Date(item.createdAt || 0); return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear(); }).reduce((sum, item) => sum + Number(item.total || 0), 0);
  const points = 1250 + transactions.length * 25;
  const enrichedInstallments = installments.map((item) => ({
    ...item,
    status: getInstallmentStatus(item),
    due: dateFromOnly(item.dueDate),
  })).map((item) => ({
    ...item,
    product: transactions.find((transaction) => transaction.dbId === item.transactionId || transaction.id === item.transactionId || transaction.id === item.transactionCode)?.productName || item.productName || 'XPay purchase',
  }));
  const nextPayment = enrichedInstallments.filter((item) => item.status !== 'paid').sort((a, b) => a.due - b.due)[0];
  const formattedDate = (date) => date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const homeFooter = [
    { label: 'Home', x: 20, w: 75, onClick: () => go('home') },
    { label: 'Explore', x: 105, w: 85, onClick: () => go('deals') },
    { label: 'Activity', x: 208, w: 85, onClick: () => go('transactions') },
    { label: 'Profile', x: 312, w: 78, onClick: () => go('profile') },
  ];

  let view = null;

  if (['login', 'register', 'terms', 'otp-method', 'otp-verify'].includes(screen)) {
    view = isDesktop
      ? <DesktopAuth screen={screen} fields={fields} update={update} go={go} login={login} register={register} verifyOtp={verifyOtp} acceptedTerms={acceptedTerms} setAcceptedTerms={setAcceptedTerms} notify={notify} busy={busy} />
      : <AuthImage screen={screen} fields={fields} update={update} go={go} login={login} register={register} verifyOtp={verifyOtp} acceptedTerms={acceptedTerms} setAcceptedTerms={setAcceptedTerms} notify={notify} busy={busy} />;
  } else if (screen === 'home') {
    view = isDesktop
      ? <DesktopDashboard go={go} userName={userName} transactions={transactions} totalUsed={totalUsed} nextPayment={nextPayment} upcomingInstallments={enrichedInstallments.filter((item) => item.status !== 'paid').sort((a,b) => a.due - b.due)} formattedDate={formattedDate} points={points} setCategory={setCategory} onChooseProduct={chooseProduct} />
      : <OriginalScreen screen="home" nav footerHotspots={homeFooter} hotspots={[
        { x: 262, y: 94, w: 33, h: 48, label: 'Payment calendar', onClick: () => go('calendar') },
        { x: 306, y: 94, w: 35, h: 48, label: 'Notifications', onClick: () => go('notifications') },
        { x: 347, y: 94, w: 40, h: 48, label: 'Profile', onClick: () => go('profile') },
        { x: 20, y: 258, w: 362, h: 180, label: 'Spending limit details', onClick: () => go('spending') },
        { x: 20, y: 454, w: 362, h: 125, label: 'Upcoming installments', onClick: () => go('calendar') },
        { x: 20, y: 593, w: 87, h: 84, label: 'Browse games', onClick: () => { setCategory('Games'); go('deals'); } },
        { x: 108, y: 593, w: 93, h: 84, label: 'Browse top-ups', onClick: () => { setCategory('Top-up'); go('deals'); } },
        { x: 203, y: 593, w: 94, h: 84, label: 'Browse DLC and items', onClick: () => { setCategory('DLC & Items'); go('deals'); } },
        { x: 300, y: 593, w: 92, h: 84, label: 'Browse subscriptions', onClick: () => { setCategory('Subscriptions'); go('deals'); } },
        { x: 20, y: 812, w: 362, h: 130, label: 'See all upcoming installments', onClick: () => go('calendar') },
        { x: 20, y: 947, w: 362, h: 162, label: 'Explore XP rewards', onClick: () => go('rewards') },
        { x: 20, y: 1130, w: 362, h: 165, label: 'Manage spending reminder', onClick: () => go('spending') },
      ]} extra={<div className="dynamic-greeting">Hey, {userName}!</div>} />;
  } else if (screen === 'deals') {
    view = <Page title="XPay Deals" subtitle="Exclusive discounts when you pay with XPay." go={go} active="deals" action={<span className="header-discount">UP TO<br /><b>40% OFF</b></span>}>
      <section className="catalog-savings"><div><span>Your XPay savings</span><strong>{money(180000)}</strong><small>saved across 6 purchases</small></div><b>40%<small>OFF</small></b></section>
      <p className="catalog-demo-note">Prototype catalogue · Displayed prices are illustrative demo prices. No real top-up, game key, or subscription is fulfilled.</p>
      <div className="catalog-tools">
        <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search games, top-ups, DLC..." aria-label="Search products" />{search && <button onClick={() => setSearch('')} aria-label="Clear search">×</button>}</label>
        <div className="category-row">{CATEGORIES.map((item) => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
      </div>
      <div className="catalog-content">
        {category === 'All' && !search && <><h2>Featured deal</h2><ProductCard product={PRODUCTS[0]} featured onClick={() => chooseProduct(PRODUCTS[0])} /></>}
        <div className="section-heading"><h2>{category === 'All' ? 'More XPay-only deals' : category}</h2><span>{filteredProducts.length} items</span></div>
        {filteredProducts.filter((item) => !(category === 'All' && !search && item.id === 'elden-ring')).length
          ? <div className="product-grid">{filteredProducts.filter((item) => !(category === 'All' && !search && item.id === 'elden-ring')).map((product) => <ProductCard key={product.id} product={product} onClick={() => chooseProduct(product)} />)}</div>
          : <EmptyState title="No matching games found" description="Try another keyword or switch to a different category." action={() => { setSearch(''); setCategory('All'); }} actionLabel="Show all deals" />}
      </div>
    </Page>;
  } else if (screen === 'product') {
    const product = selectedProduct;
    const discount = Math.round((1 - product.price / product.original) * 100);
    view = <Page title="Product details" subtitle="Review the item before choosing your plan." go={go} back="deals" active="deals" noNav action={<button className="favorite-toggle" onClick={() => { const next = favourites.includes(product.id) ? favourites.filter((id) => id !== product.id) : [...favourites, product.id]; setFavourites(next); writeStore('xpay_favourites', next); notify(next.includes(product.id) ? 'Added to favourites.' : 'Removed from favourites.'); }} aria-label="Toggle favourite">{favourites.includes(product.id) ? '♥' : '♡'}</button>}>
      <div className="product-detail-page">
        <ArtCrop product={product} className="product-hero-art" />
        <div className="product-detail-content">
          <div className="product-tags"><span>{product.category}</span><span>{product.platform}</span><span>{product.tag}</span></div>
          <h2>{product.name}</h2><p className="publisher-line">{product.publisher}</p>
          <div className="price-panel"><div><strong>{money(product.price)}</strong><del>{money(product.original)}</del></div><span className="save-pill">Save {money(product.original - product.price)}</span><p>{discount}% off · {tenor} × {money(getMonthly(product.price, tenor))} with XPay PayLater · 0% interest</p></div>
          <h3>Choose your plan</h3>
          <div className="plan-grid">{TENORS.map((count) => <button key={count} className={tenor === count ? 'plan-option active' : 'plan-option'} onClick={() => setTenor(count)}><b>{count}x</b><strong>{money(getMonthly(product.price, count))}</strong><span>/ month</span></button>)}</div>
          <h3>About this product</h3><p className="body-copy">{product.description}</p>
          <div className="spec-list"><div><span>Platform</span><b>{product.platform}</b></div><div><span>Type</span><b>{product.type}</b></div><div><span>Delivery</span><b>{product.delivery}</b></div><div><span>Region</span><b>Indonesia</b></div></div>
          <h3>Why buy with XPay</h3><ul className="benefit-list"><li>Up to 40% off selected gaming products</li><li>0% interest and no hidden fees in this demo</li><li>Earn +25 XP on this purchase</li></ul>
        </div>
        <div className="sticky-actions"><button className="button button-primary" onClick={startCheckout}>Continue with XPay</button></div>
      </div>
    </Page>;
  } else if (screen === 'checkout') {
    const product = selectedProduct;
    const schedule = getSchedule({ total: product.price, tenor, monthly: getMonthly(product.price, tenor) });
    view = <Page title="Installment summary" subtitle="Review your plan before confirming." go={go} back="product" noNav>
      <div className="checkout-content">
        <div className="checkout-product"><ArtCrop product={product} className="checkout-art" /><div><span>{product.label}</span><strong>{product.name}</strong><small>XPAY DEAL · SAVE {money(product.original - product.price)}</small></div></div>
        <h3>Choose your plan</h3><div className="plan-grid">{TENORS.map((count) => <button key={count} className={tenor === count ? 'plan-option active' : 'plan-option'} onClick={() => setTenor(count)}><b>{count}x</b><strong>{money(getMonthly(product.price, count))}</strong><span>/ month</span></button>)}</div>
        <h3>Cost breakdown</h3>
        <section className="summary-card"><div><span>Item price</span><b>{money(product.original)}</b></div><div><span>XPay discount</span><b className="positive">−{money(product.original - product.price)}</b></div><div><span>Service fee</span><b>Rp0</b></div><div><span>Interest (0%)</span><b>Rp0</b></div><div className="summary-total"><strong>Total payment</strong><strong>{money(product.price)}</strong></div></section>
        <section className="monthly-highlight"><span>Installment amount</span><strong>{money(getMonthly(product.price, tenor))}</strong><small>/ month × {tenor} · 0% interest · demo schedule</small></section>
        <h3>Repayment schedule</h3><section className="schedule-card">{schedule.map((item) => <div className="schedule-row" key={item.sequence}><span className="schedule-number">{item.sequence}</span><div><b>{formattedDate(item.due)}</b><small>{item.sequence === 1 ? 'First installment' : item.sequence === tenor ? 'Final installment' : 'Scheduled installment'}</small></div><strong>{money(item.amount)}</strong></div>)}</section>
        <section className="limit-card"><div><b>✓</b><strong>Your spending limit</strong></div><p>Available after this purchase</p><strong className="limit-amount">{money(Math.max(0, 2500000 - totalUsed - product.price))}</strong><small>This is a simulated limit for this prototype.</small></section>
        <div className="prototype-note">Prototype only. XPay does not make a credit decision or process a real payment.</div>
      </div>
      <div className="sticky-actions"><button className="button button-primary" onClick={confirmPurchase}>Confirm and continue</button></div>
    </Page>;
  } else if (screen === 'pin') {
    view = <Page title="Confirm purchase" subtitle="Enter any 6 digits to complete this demo checkout." go={go} back="checkout" noNav>
      <div className="pin-page"><div className="pin-symbol">⌑</div><h2>Confirm your demo payment</h2><p>{currentTransaction?.productName || selectedProduct.name}</p><strong>{money(currentTransaction?.total || selectedProduct.price)}</strong>
        <div className="pin-dots">{Array.from({ length: 6 }, (_, index) => <span key={index} className={index < fields.pin.length ? 'filled' : ''} />)}</div>
        <div className="pin-keypad">{['1','2','3','4','5','6','7','8','9','','0','⌫'].map((digit, index) => digit ? <button key={index} onClick={() => digit === '⌫' ? update('pin', fields.pin.slice(0, -1)) : addPinDigit(digit)}>{digit}</button> : <span key={index} />)}</div>
        <p className="prototype-note">No real payment PIN is stored. The six digits are only a demo confirmation step.</p>
      </div>
    </Page>;
  } else if (screen === 'success') {
    view = <Page title="Payment confirmed" subtitle="Your demo purchase has been recorded." go={go} active="home">
      <div className="success-panel"><div className="success-check">✓</div><h2>You're all set!</h2><p>{currentTransaction?.productName}</p><strong>{money(currentTransaction?.total)}</strong><span>Order {currentTransaction?.id}</span><p className="prototype-note">This is a prototype ledger entry. No money was charged.</p><button className="button button-primary" onClick={() => go('transactions')}>View activity</button><button className="button button-quiet" onClick={() => go('home')}>Back to home</button></div>
    </Page>;
  } else if (screen === 'transactions') {
    view = <Page title="Activity" subtitle="Your XPay purchases and repayment plans." go={go} active="transactions">
      <div className="activity-content">{transactions.length ? transactions.map((item) => <button className="activity-card" key={item.id} onClick={() => { setSelectedTransaction(item); go('transaction-detail'); }}><span className="activity-icon">◈</span><span className="activity-main"><b>{item.productName}</b><small>{item.category} · {formattedDate(new Date(item.createdAt || Date.now()))}</small><small>{item.tenor} monthly installments · {money(item.monthly)}/month</small></span><span className="activity-total"><b>{money(item.total)}</b><small className={'status-pill ' + (item.status || 'confirmed')}>{item.status || 'confirmed'}</small></span></button>) : <EmptyState title="No activity yet" description="Your XPay purchases and installment plans will appear here." action={() => go('deals')} />}</div>
    </Page>;
  } else if (screen === 'transaction-detail') {
    const transaction = selectedTransaction || transactions[0];
    const transactionKey = transaction?.dbId || transaction?.id;
    const transactionInstallments = enrichedInstallments.filter((item) => item.transactionId === transactionKey || item.transactionCode === transaction?.id);
    const remainingBalance = transactionInstallments.filter((item) => item.status !== 'paid').reduce((sum, item) => sum + item.amount, 0);
    view = <Page title="Order details" subtitle="Your transaction and monthly repayment plan." go={go} back="transactions">
      {transaction ? <div className="detail-content">
        <section className="detail-order"><span>ORDER ID</span><strong>{transaction.id}</strong><h2>{transaction.productName}</h2><strong className="detail-price">{money(transaction.total)}</strong><small className="status-pill confirmed">Purchase recorded</small><div className="detail-balance"><span>Remaining installments</span><b>{money(remainingBalance)}</b></div></section>
        <div className="installment-section-heading"><h3>Monthly installments</h3><span>{transactionInstallments.filter((item) => item.status === 'paid').length}/{transactionInstallments.length} paid</span></div>
        <section className="schedule-card">{transactionInstallments.map((item) => <div className="schedule-row schedule-row-payment" key={item.id}>
          <span className="schedule-number">{item.sequence}</span>
          <div><b>{displayDateOnly(item.dueDate)}</b><small>Installment {item.sequence} of {transaction.tenor}</small>{item.status === 'paid' && item.paymentMethod && <small>Paid via {PAYMENT_METHODS.find((method) => method.id === item.paymentMethod)?.label || item.paymentMethod}</small>}</div>
          <div className="schedule-row-end"><strong>{money(item.amount)}</strong><span className={'installment-status ' + item.status}>{item.status === 'paid' ? 'Paid' : item.status === 'overdue' ? 'Overdue' : 'Upcoming'}</span>{item.status !== 'paid' ? <button className="mini-pay-button" onClick={() => beginInstallmentPayment(item)}>Pay now</button> : <button className="mini-pay-button receipt-link" onClick={() => viewInstallmentReceipt(item)}>View receipt</button>}</div>
        </div>)}</section>
        <p className="prototype-note">Installment payments on XPay are simulated for this prototype. No bank transfer, QRIS payment, or real money movement takes place.</p>
      </div> : <EmptyState title="Order not found" description="Return to activity and choose another order." action={() => go('transactions')} actionLabel="Back to activity" />}
    </Page>;
  } else if (screen === 'profile') {
    view = <Page title="My profile" subtitle="Your account and preferences." go={go} active="profile">
      <div className="profile-content"><section className="profile-card"><div className="avatar">{(userName || 'G').slice(0, 1).toUpperCase()}</div><div><small>XPAY ID · {String(user?.id || 'DEMO').slice(0, 10).toUpperCase()}</small><h2>{userName}</h2><p>{user?.email || 'Guest browsing'}</p></div><span className="profile-xp">{points.toLocaleString('id-ID')} XP</span></section>
        <h3>Account settings</h3>
        <button className="settings-row" onClick={() => go('security')}><span>♧</span><b>Security and PIN</b><i>›</i></button>
        <button className="settings-row" onClick={() => go('saved-payment-methods')}><span>▣</span><b>Saved demo methods</b><i>›</i></button>
        <button className="settings-row" onClick={() => go('notifications')}><span>♧</span><b>Reminders and notifications</b><i>›</i></button>
        <button className="settings-row" onClick={() => go('spending')}><span>◷</span><b>Spending limits</b><i>›</i></button>
        <button className="settings-row" onClick={() => go('rewards')}><span>✧</span><b>XP rewards</b><i>›</i></button>
        <button className="settings-row" onClick={() => go('help')}><span>?</span><b>Help center</b><i>›</i></button>
        <button className="settings-row logout-row" onClick={logout}><span>↪</span><b>Log out</b><i>›</i></button>
      </div>
    </Page>;
  } else if (screen === 'security') {
    view = <Page title="Security and PIN" subtitle="Manage your demo account preferences." go={go} back="profile">
      <div className="settings-content"><section className="settings-info"><b>Account security</b><p>Authentication is handled by Supabase when connected. These additional controls are local prototype preferences.</p></section>
        <div className="toggle-row"><div><b>Biometric sign-in</b><small>Remember your preference for a future native app.</small></div><button className={preferences.biometric ? 'toggle on' : 'toggle'} onClick={() => updatePreference('biometric', !preferences.biometric)} aria-pressed={preferences.biometric}><span /></button></div>
        <div className="toggle-row"><div><b>Payment reminders</b><small>Show upcoming installment reminders in the app.</small></div><button className={preferences.reminders ? 'toggle on' : 'toggle'} onClick={() => updatePreference('reminders', !preferences.reminders)} aria-pressed={preferences.reminders}><span /></button></div>
        <button className="settings-row" onClick={() => notify('For account security, reset your password using the Forgot password link on the login screen.')}><span>⌑</span><b>Reset account password</b><i>›</i></button>
        <button className="settings-row" onClick={() => notify('Device management is not available in this browser prototype.')}><span>▣</span><b>Manage devices</b><i>›</i></button>
      </div>
    </Page>;
  } else if (screen === 'payment-methods') {
    const groups = ['QR payment', 'Bank transfer', 'E-wallet'];
    view = <Page title="Choose payment method" subtitle="Select how you want to settle this monthly installment." go={go} back="calendar" active="calendar">
      <div className="payment-method-content">
        <section className="payment-due-summary"><span>INSTALLMENT PAYMENT</span><b>{money(selectedInstallment?.amount || 0)}</b><small>{selectedInstallment?.productName || 'XPay purchase'} · Installment {selectedInstallment?.sequence || '-'}</small><small>Due {selectedInstallment ? displayDateOnly(selectedInstallment.dueDate) : '-'}</small></section>
        {groups.map((group) => <section className="payment-method-group" key={group}><h3>{group}</h3><div className="payment-method-grid">{PAYMENT_METHODS.filter((method) => method.group === group).map((method) => <button key={method.id} className="payment-method-option" onClick={() => chooseInstallmentMethod(method)}><span className={'payment-method-mark ' + (method.tone || '')}>{method.mark}</span><span><b>{method.label}</b><small>{method.detail}</small></span><i>›</i></button>)}</div></section>)}
        <p className="prototype-note">Demo only. These options preview the intended XPay payment experience. No real QRIS code or bank virtual account will be issued.</p>
      </div>
    </Page>;
  } else if (screen === 'payment-instructions') {
    const method = selectedPaymentMethod || PAYMENT_METHODS[0];
    const isQris = method.id === 'qris';
    const isEwallet = method.group === 'E-wallet';
    view = <Page title="Payment instructions" subtitle="Review the demo payment details before confirming." go={go} back="payment-methods" active="calendar">
      <div className="payment-instructions-content">
        <section className="payment-instruction-summary"><span>PAYMENT AMOUNT</span><strong>{money(selectedInstallment?.amount || 0)}</strong><small>{selectedInstallment?.productName || 'XPay purchase'} · Installment {selectedInstallment?.sequence || '-'}</small></section>
        <section className="payment-instruction-method"><span className="payment-method-mark">{method.mark}</span><div><small>SELECTED METHOD</small><b>{method.label}</b><span>{isQris ? 'QR payment' : isEwallet ? 'E-wallet payment' : 'Bank transfer'}</span></div><button onClick={() => go('payment-methods')}>Change</button></section>
        {isQris ? <section className="demo-qr-panel"><div className="demo-qr-pattern" aria-hidden="true">{Array.from({length: 121}, (_, index) => <i key={index} className={(index * 7 + Math.floor(index / 11) * 3) % 5 < 2 || [0,1,2,3,4,5,11,16,22,27,33,38,44,49,55,56,57,58,59,60,66,71,77,82,88,93,99,100,101,102,103,104,110,115,116,117,118,119,120].includes(index) ? 'dark' : ''} />)}</div><b>QRIS preview</b><span>This is a visual placeholder, not a scannable QR code.</span></section>
          : <section className="demo-transfer-panel"><div className="demo-transfer-icon">{isEwallet ? '◉' : '▤'}</div><span>{isEwallet ? 'E-WALLET PAYMENT PREVIEW' : 'VIRTUAL ACCOUNT PREVIEW'}</span><b>{method.label}</b><strong>DEMO ONLY</strong><small>No real virtual account number or payment request is generated in this prototype.</small></section>}
        <section className="payment-instruction-steps"><h3>How this demo works</h3><div><span>1</span><p>Review the installment amount and selected payment channel.</p></div><div><span>2</span><p>Use the button below to simulate a successful payment.</p></div><div><span>3</span><p>XPay updates the installment to Paid and saves a demo receipt.</p></div></section>
        <p className="prototype-note">Do not transfer money or scan anything for this screen. XPay is not connected to a payment gateway.</p>
        <div className="payment-instruction-actions"><button className="button button-primary" onClick={completeInstallmentPayment} disabled={busy}>Simulate successful payment</button><button className="button button-quiet" onClick={() => go('calendar')}>Cancel payment</button></div>
      </div>
    </Page>;
  } else if (screen === 'payment-success') {
    const method = PAYMENT_METHODS.find((item) => item.id === selectedInstallment?.paymentMethod) || selectedPaymentMethod;
    view = <Page title="Installment paid" subtitle="Your demo repayment has been recorded." go={go} back="calendar" active="calendar" noNav>
      <div className="payment-success-content">
        <div className="success-check">✓</div><h2>Installment paid!</h2><p>Your XPay repayment has been marked as complete.</p>
        <section className="payment-receipt"><span>PAYMENT RECEIPT · DEMO</span><strong>{money(selectedInstallment?.amount || 0)}</strong><div><small>Product</small><b>{selectedInstallment?.productName || 'XPay purchase'}</b></div><div><small>Installment</small><b>{selectedInstallment?.sequence || '-'} of {selectedTransaction?.tenor || '-'}</b></div><div><small>Payment method</small><b>{method?.label || 'Demo payment'}</b></div><div><small>Paid at</small><b>{selectedInstallment?.paidAt ? new Date(selectedInstallment.paidAt).toLocaleString('en-GB') : new Date().toLocaleString('en-GB')}</b></div><div><small>Reference</small><b>{selectedInstallment?.paymentReference || 'XPY-DEMO'}</b></div><small className="receipt-demo">No real money was transferred. This receipt is for prototype demonstration only.</small></section>
        <button className="button button-primary" onClick={() => go('calendar')}>Back to installments</button><button className="button button-quiet" onClick={() => go('transactions')}>View purchase activity</button>
      </div>
    </Page>;
  } else if (screen === 'saved-payment-methods') {
    view = <Page title="Saved demo methods" subtitle="Saved labels for the prototype. These are not connected to real accounts." go={go} back="profile">
      <div className="settings-content"><div className="prototype-note">No bank or e-wallet provider is connected. These entries are labels only and cannot be charged.</div>
        {paymentMethods.map((method) => <div className="method-card" key={method.id}><span className="method-icon">▣</span><div><b>{method.label}</b><small>{method.detail} · •••• {method.last4}</small></div><button onClick={() => removePaymentMethod(method.id)} aria-label={'Remove ' + method.label}>Remove</button></div>)}
        <h3>Add a demo method</h3><label className="field-label">Method name<input value={methodName} onChange={(event) => setMethodName(event.target.value)} placeholder="e.g. GoPay demo" /></label><label className="field-label">Last four digits<input value={methodLast4} onChange={(event) => setMethodLast4(event.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" maxLength={4} placeholder="0000" /></label><button className="button button-primary" onClick={addPaymentMethod}>Add demo method</button>
      </div>
    </Page>;
  } else if (screen === 'spending') {
    const remaining = Math.max(0, monthlyCap - totalUsed);
    view = <Page title="Spending limits" subtitle="Monitor the demo spending cap for this account." go={go} back="profile">
      <div className="spending-content"><section className="spending-card"><span>Monthly demo cap</span><strong>{money(monthlyCap)}</strong><div className="spending-track"><i style={{ width: Math.min(100, totalUsed / Math.max(1, monthlyCap) * 100) + '%' }} /></div><div className="spending-stats"><div><small>Used</small><b>{money(totalUsed)}</b></div><div><small>Remaining</small><b>{money(remaining)}</b></div></div></section>
        <h3>Set your monthly cap</h3><label className="field-label">Amount in IDR<input value={capDraft} onChange={(event) => setCapDraft(event.target.value.replace(/[^\d]/g, ''))} inputMode="numeric" placeholder="1000000" /></label><button className="button button-primary" onClick={setCap}>Save spending cap</button><p className="prototype-note">This cap is stored in this browser for demonstration. It does not control real credit or payments.</p><button className="settings-row" onClick={() => go('transactions')}><span>▤</span><b>Review purchase activity</b><i>›</i></button>
      </div>
    </Page>;
  } else if (screen === 'notifications') {
    const notificationItems = [
      ...transactions.slice(0, 5).map((item) => ({ id: item.id, title: 'Purchase recorded', description: item.productName + ' · ' + money(item.total), action: 'transactions' })),
      ...(nextPayment ? [{ id: 'next-payment', title: 'Upcoming installment', description: money(nextPayment.amount) + ' due ' + formattedDate(nextPayment.due), action: 'calendar' }] : []),
      { id: 'xpay-offer', title: 'New deals are waiting', description: 'Browse the latest games and top-ups in XPay Deals.', action: 'deals' },
    ];
    view = <Page title="Notifications" subtitle="Updates and reminders from your XPay demo." go={go} back="home">
      <div className="notifications-content">{notificationItems.map((item) => <button className="notification-card" key={item.id} onClick={() => go(item.action)}><span className="notification-icon">♢</span><span><b>{item.title}</b><small>{item.description}</small></span><i>›</i></button>)}</div>
    </Page>;
  } else if (screen === 'calendar') {
    const dueInstallments = enrichedInstallments.filter((item) => item.status !== 'paid');
    const paidInstallments = enrichedInstallments.filter((item) => item.status === 'paid');
    const visibleInstallments = enrichedInstallments.filter((item) => installmentFilter === 'all' || (installmentFilter === 'unpaid' ? item.status !== 'paid' : item.status === 'paid')).sort((a, b) => a.due - b.due);
    const dueTotal = dueInstallments.reduce((sum, item) => sum + item.amount, 0);
    const overdueTotal = dueInstallments.filter((item) => item.status === 'overdue').reduce((sum, item) => sum + item.amount, 0);
    const paidTotal = paidInstallments.reduce((sum, item) => sum + item.amount, 0);
    view = <Page title="Installments" subtitle="Your monthly repayments, due dates, and payment history." go={go} back="home" active="calendar">
      <div className="calendar-content installment-center">
        <div className="installment-overview-grid">
          <section className="installment-overview-card installment-overview-main"><span>Total outstanding</span><strong>{money(dueTotal)}</strong><small>{dueInstallments.length} installments remaining</small></section>
          <section className="installment-overview-card"><span>Overdue</span><strong className={overdueTotal ? 'amount-overdue' : ''}>{money(overdueTotal)}</strong><small>{dueInstallments.filter((item) => item.status === 'overdue').length} past-due installments</small></section>
          <section className="installment-overview-card"><span>Already paid</span><strong>{money(paidTotal)}</strong><small>{paidInstallments.length} successful demo payments</small></section>
        </div>
        <div className="installment-payment-callout"><div><span>NEXT PAYMENT</span><b>{nextPayment ? money(nextPayment.amount) : 'All caught up'}</b><small>{nextPayment ? nextPayment.product + ' · Due ' + displayDateOnly(nextPayment.dueDate) : 'You have no outstanding installments.'}</small></div>{nextPayment && <button className="button button-primary" onClick={() => beginInstallmentPayment(nextPayment)}>Pay now</button>}</div>
        <div className="installment-list-heading"><div><span>YOUR REPAYMENT PLAN</span><h2>Monthly installments</h2></div><span>{enrichedInstallments.length} total</span></div>
        <div className="installment-filter-row">
          <button className={installmentFilter === 'unpaid' ? 'active' : ''} onClick={() => setInstallmentFilter('unpaid')}>To pay ({dueInstallments.length})</button>
          <button className={installmentFilter === 'paid' ? 'active' : ''} onClick={() => setInstallmentFilter('paid')}>Paid ({paidInstallments.length})</button>
          <button className={installmentFilter === 'all' ? 'active' : ''} onClick={() => setInstallmentFilter('all')}>All ({enrichedInstallments.length})</button>
        </div>
        {visibleInstallments.length ? <div className="installment-list">{visibleInstallments.map((item) => <article className="installment-card" key={item.id}>
          <div className="installment-card-date"><span>{dateFromOnly(item.dueDate).toLocaleDateString('en-GB', { day: '2-digit' })}</span><small>{dateFromOnly(item.dueDate).toLocaleDateString('en-GB', { month: 'short' })}</small></div>
          <div className="installment-card-main"><b>{item.product}</b><small>Installment {item.sequence} · Due {displayDateOnly(item.dueDate)}</small>{item.status === 'paid' && <small>Paid {item.paymentMethod ? 'via ' + (PAYMENT_METHODS.find((method) => method.id === item.paymentMethod)?.label || item.paymentMethod) : ''}</small>}</div>
          <div className="installment-card-end"><strong>{money(item.amount)}</strong><span className={'installment-status ' + item.status}>{item.status === 'paid' ? 'Paid' : item.status === 'overdue' ? 'Overdue' : 'Upcoming'}</span>{item.status !== 'paid' ? <button className="mini-pay-button" onClick={() => beginInstallmentPayment(item)}>Pay now</button> : <button className="mini-pay-button receipt-link" onClick={() => viewInstallmentReceipt(item)}>View receipt</button>}</div>
        </article>)}</div> : <EmptyState title={installmentFilter === 'paid' ? 'No payments yet' : 'You are all caught up'} description={installmentFilter === 'paid' ? 'Completed installment payments will appear here.' : 'Your unpaid monthly installments will appear here after a demo purchase.'} action={installmentFilter === 'paid' ? undefined : () => go('deals')} actionLabel="Explore games" />}
        <p className="prototype-note">Demo payment centre. Marking an installment as paid updates your XPay prototype ledger only. It does not transfer money or contact a bank.</p>
      </div>
    </Page>;
  } else if (screen === 'rewards') {
    view = <Page title="XP Rewards" subtitle="Earn points as you explore the XPay demo." go={go} back="home">
      <div className="rewards-content"><section className="rewards-balance"><span>Your XP balance</span><strong>{points.toLocaleString('id-ID')} XP</strong><p>Keep exploring XPay and collecting rewards.</p><div className="xp-track"><i style={{ width: Math.min(100, points % 2000 / 20) + '%' }} /></div><small>{2000 - (points % 2000)} XP to the next demo milestone</small></section>
        <h3>How to earn XP</h3><div className="reward-rule"><b>+25 XP</b><span>Complete a demo purchase</span></div><div className="reward-rule"><b>+10 XP</b><span>Explore a new game listing</span></div><div className="reward-rule"><b>+5 XP</b><span>Review your installment schedule</span></div>
        <button className="button button-primary" onClick={() => go('deals')}>Explore deals</button><p className="prototype-note">XP points are simulated locally and have no cash value.</p>
      </div>
    </Page>;
  } else if (screen === 'help') {
    const faqs = [
      ['How does XPay PayLater work?', 'Choose a supported item, select a 2, 3, 4, or 6 month demo plan, then confirm the prototype checkout. No real financing is provided.'],
      ['Will I be charged?', 'No. This is an academic prototype. Purchases are stored as demo records and are not sent to a payment gateway.'],
      ['Why can I not use Google or biometrics?', 'Those features require separate OAuth or device authentication setup and are not connected to this web demo.'],
      ['Where can I see my installments?', 'Open Activity to view an order, or Payment calendar to see the generated demo due dates.'],
    ];
    view = <Page title="Help center" subtitle="Answers to common XPay prototype questions." go={go} back="profile">
      <div className="help-content"><section className="help-hero"><b>Need a hand?</b><p>Browse the common questions below.</p></section>
        {faqs.map((faq, index) => <button key={faq[0]} className="faq-item" onClick={() => setFaqOpen(faqOpen === index ? -1 : index)}><span><b>{faq[0]}</b>{faqOpen === index && <small>{faq[1]}</small>}</span><i>{faqOpen === index ? '−' : '+'}</i></button>)}
        <button className="button button-primary" onClick={() => notify('Support contact is not connected in this prototype. Please contact your project team for assistance.')}>Contact support</button>
      </div>
    </Page>;
  } else if (screen === 'apply-identity' || screen === 'apply-finance' || screen === 'apply-review') {
    const step = screen === 'apply-identity' ? 1 : screen === 'apply-finance' ? 2 : 3;
    view = <Page title="XPay account application" subtitle={'Step ' + step + ' of 3 · Demo application only.'} go={go} back={step === 1 ? 'profile' : step === 2 ? 'apply-identity' : 'apply-finance'}>
      <div className="application-content"><div className="progress-steps">{[1,2,3].map((number) => <span key={number} className={number <= step ? 'done' : ''}>{number}</span>)}</div>
        {step === 1 && <><h3>Identity information</h3><label className="field-label">Full legal name<input value={application.identityName} onChange={(event) => setApplication({ ...application, identityName: event.target.value })} placeholder="Your full name" /></label><label className="field-label">Date of birth<input type="date" value={application.birthDate} onChange={(event) => setApplication({ ...application, birthDate: event.target.value })} /></label><label className="field-label">Address<input value={application.address} onChange={(event) => setApplication({ ...application, address: event.target.value })} placeholder="City and address" /></label><div className="prototype-note">Do not enter sensitive identity numbers or upload real identity documents in this prototype.</div><button className="button button-primary" onClick={() => application.identityName.trim() && application.birthDate ? go('apply-finance') : notify('Enter your name and date of birth to continue.')}>Continue</button></>}
        {step === 2 && <><h3>Financial details</h3><label className="field-label">Occupation<select value={application.occupation} onChange={(event) => setApplication({ ...application, occupation: event.target.value })}><option>Student</option><option>Employed</option><option>Self-employed</option><option>Other</option></select></label><label className="field-label">Monthly income range<select value={application.monthlyIncome} onChange={(event) => setApplication({ ...application, monthlyIncome: event.target.value })}><option value="">Select a range</option><option>Below Rp3.000.000</option><option>Rp3.000.000–Rp5.000.000</option><option>Rp5.000.000–Rp10.000.000</option><option>Above Rp10.000.000</option></select></label><button className="button button-primary" onClick={() => application.monthlyIncome ? go('apply-review') : notify('Choose a monthly income range to continue.')}>Review application</button></>}
        {step === 3 && <><h3>Review your information</h3><div className="review-list"><div><span>Name</span><b>{application.identityName || 'Not provided'}</b></div><div><span>Date of birth</span><b>{application.birthDate || 'Not provided'}</b></div><div><span>Occupation</span><b>{application.occupation}</b></div><div><span>Monthly income</span><b>{application.monthlyIncome || 'Not provided'}</b></div><div><span>Address</span><b>{application.address || 'Not provided'}</b></div></div><label className="consent-row"><input type="checkbox" checked={application.consent} onChange={(event) => setApplication({ ...application, consent: event.target.checked })} /> I confirm these are demo details and understand no credit assessment will be performed.</label><button className="button button-primary" onClick={() => { if (!application.consent) return notify('Please confirm the demo application notice.'); notify('Demo application submitted. No eligibility decision was made.'); go('home'); }}>Submit demo application</button></>}
      </div>
    </Page>;
  } else {
    view = <Page title="XPay" subtitle="Page not found." go={go} back="home"><EmptyState title="This page is unavailable" description="Go back to the XPay dashboard." action={() => go('home')} /></Page>;
  }

  return <div className="app-stage"><div className="device-shell">{view}{toast && <div className="toast" role="status">{toast}</div>}{busy && <div className="busy-indicator" aria-live="polite">Please wait…</div>}</div><div className="stage-caption">{isSupabaseConfigured ? 'SUPABASE CONNECTED' : 'LOCAL DEMO MODE'} · XPay prototype</div></div>;
}

export default App;
