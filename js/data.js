/* ============================================================
   data.js  门类 · 药物条目
   体例：门以功效所向为纲 / 目以药名拼音为次 / 条下分性情、功能、主治、成分
   说明：文字为演示性纂辑，非校勘定本，亦非医嘱。
   ============================================================ */
(function (global) {
  'use strict';

  var CATS = [
    {
      id: 'anshen', no: 1, name: '安神定志', syn: '宁心 · 镇惊 · 疗不寐',
      blurb: '心藏神，肝藏魂。神不守舍则惊悸、虚烦、目不瞑。此门之药，或养心以安神，或重镇以定惊，或解郁以舒怀。',
      apply: '失眠多梦、心悸怔忡、易惊善恐、健忘恍惚、情志郁结',
      c: { ink: '#38456b', accent: '#6f7fb8', wash: '#e9ecf6', seal: '#a8443c', tint: '#fbf7ec' },
      ready: true,
      list: [
        { id: 'baiziren', n: '柏子仁', py: 'Bǎi Zǐ Rén' },
        { id: 'cishi', n: '磁石', py: 'Cí Shí' },
        { id: 'hehuanpi', n: '合欢皮', py: 'Hé Huān Pí' },
        { id: 'hupo', n: '琥珀', py: 'Hǔ Pò' },
        { id: 'lingzhi', n: '灵芝', py: 'Líng Zhī' },
        { id: 'suanzaoren', n: '酸枣仁', py: 'Suān Zǎo Rén' },
        { id: 'yuanzhi', n: '远志', py: 'Yuǎn Zhì' },
        { id: 'zhusha', n: '朱砂', py: 'Zhū Shā' }
      ]
    },
    {
      id: 'kaiqiao', no: 2, name: '开窍醒神', syn: '通关 · 启闭 · 苏昏厥',
      blurb: '窍闭神昏，非芳香走窜不能启。此门之药气极香烈，能通诸窍、辟秽浊，用治中风、痰厥、暑秽之闭证。',
      apply: '神昏谵语、中风闭证、痰蒙心窍、暑湿秽浊、跌仆昏愦',
      c: { ink: '#6a4a22', accent: '#b3894a', wash: '#f3ead8', seal: '#8c5a2b', tint: '#fdf8ee' },
      list: [
        { n: '麝香', py: 'Shè Xiāng' }, { n: '冰片', py: 'Bīng Piàn' }, { n: '石菖蒲', py: 'Shí Chāng Pú' },
        { n: '苏合香', py: 'Sū Hé Xiāng' }, { n: '安息香', py: 'Ān Xī Xiāng' }, { n: '樟脑', py: 'Zhāng Nǎo' },
        { n: '牛黄', py: 'Niú Huáng' }, { n: '蟾酥', py: 'Chán Sū' }
      ]
    },
    {
      id: 'qingre', no: 3, name: '清热解毒', syn: '泻火 · 凉血 · 化斑',
      blurb: '热者寒之。火邪为病，或蒸于肌表，或燔于营血。此门之药性多寒凉，直折其势，兼能解毒散结。',
      apply: '高热烦渴、咽喉肿痛、疮疡痈肿、湿热黄疸、血热发斑',
      c: { ink: '#145f58', accent: '#2f9e8f', wash: '#e2f1ee', seal: '#a8443c', tint: '#f7fbf8' },
      list: [
        { n: '黄连', py: 'Huáng Lián' }, { n: '黄芩', py: 'Huáng Qín' }, { n: '黄柏', py: 'Huáng Bǎi' },
        { n: '石膏', py: 'Shí Gāo' }, { n: '知母', py: 'Zhī Mǔ' }, { n: '栀子', py: 'Zhī Zǐ' },
        { n: '金银花', py: 'Jīn Yín Huā' }, { n: '连翘', py: 'Lián Qiào' }, { n: '蒲公英', py: 'Pú Gōng Yīng' },
        { n: '青蒿', py: 'Qīng Hāo' }, { n: '板蓝根', py: 'Bǎn Lán Gēn' }, { n: '龙胆', py: 'Lóng Dǎn' }
      ]
    },
    {
      id: 'shugan', no: 4, name: '疏肝解郁', syn: '调畅 · 舒郁 · 宽胸膈',
      blurb: '肝喜条达而恶抑郁。情志不遂则气机郁滞，胸胁胀满、嗳气太息。此门之药理气而疏肝，使木气条畅。',
      apply: '胸胁胀痛、情志抑郁、善太息、月经不调、梅核气',
      c: { ink: '#2f5d50', accent: '#79a893', wash: '#e7f0e9', seal: '#a8564a', tint: '#fbf9f0' },
      list: [
        { n: '柴胡', py: 'Chái Hú' }, { n: '香附', py: 'Xiāng Fù' }, { n: '白芍', py: 'Bái Sháo' },
        { n: '郁金', py: 'Yù Jīn' }, { n: '佛手', py: 'Fó Shǒu' }, { n: '玫瑰花', py: 'Méi Guī Huā' },
        { n: '薄荷', py: 'Bò He' }, { n: '川楝子', py: 'Chuān Liàn Zǐ' }
      ]
    },
    {
      id: 'buyi', no: 5, name: '补益气血', syn: '扶正 · 培元 · 振衰弱',
      blurb: '虚者补之。气血不足则面色少华、倦怠乏力、心悸短气。此门之药培其中土，或益气生血，或滋阴温阳。',
      apply: '气虚乏力、血虚萎黄、久病体弱、产后不足、羸瘦食少',
      c: { ink: '#7b4a1b', accent: '#c08b3e', wash: '#f7ecda', seal: '#a8443c', tint: '#fdf8ec' },
      list: [
        { n: '人参', py: 'Rén Shēn' }, { n: '党参', py: 'Dǎng Shēn' }, { n: '黄芪', py: 'Huáng Qí' },
        { n: '当归', py: 'Dāng Guī' }, { n: '熟地黄', py: 'Shú Dì Huáng' }, { n: '白芍', py: 'Bái Sháo' },
        { n: '阿胶', py: 'Ē Jiāo' }, { n: '枸杞子', py: 'Gǒu Qǐ Zǐ' }, { n: '甘草', py: 'Gān Cǎo' },
        { n: '大枣', py: 'Dà Zǎo' }
      ]
    },
    {
      id: 'huoxue', no: 6, name: '理气活血', syn: '行滞 · 化瘀 · 通经络',
      blurb: '气为血帅，血为气母。气滞则血瘀，痛处固定、面色晦黯。此门之药行气而化瘀，通则不痛。',
      apply: '胸痹心痛、跌打肿痛、痛经闭经、癥瘕痞块、半身不遂',
      c: { ink: '#7d2b26', accent: '#bf5a4b', wash: '#f8e7e2', seal: '#8f2f28', tint: '#fdf6f0' },
      list: [
        { n: '丹参', py: 'Dān Shēn' }, { n: '川芎', py: 'Chuān Xiōng' }, { n: '三七', py: 'Sān Qī' },
        { n: '桃仁', py: 'Táo Rén' }, { n: '红花', py: 'Hóng Huā' }, { n: '延胡索', py: 'Yán Hú Suǒ' },
        { n: '乳香', py: 'Rǔ Xiāng' }, { n: '没药', py: 'Mò Yào' }, { n: '鸡血藤', py: 'Jī Xuè Téng' }
      ]
    },
    {
      id: 'zhike', no: 7, name: '止咳平喘', syn: '肃降 · 化痰 · 定喘促',
      blurb: '肺主气，司呼吸。外邪犯肺或痰浊内阻，则咳逆上气。此门之药或宣或降，或润或燥，以复肺之清肃。',
      apply: '咳嗽痰多、喘息气促、咽喉不利、久咳虚喘、痰饮停肺',
      c: { ink: '#6b5942', accent: '#c9a06a', wash: '#f7f0e2', seal: '#a8443c', tint: '#fdfaf1' },
      list: [
        { n: '麻黄', py: 'Má Huáng' }, { n: '杏仁', py: 'Xìng Rén' }, { n: '桔梗', py: 'Jié Gěng' },
        { n: '川贝母', py: 'Chuān Bèi Mǔ' }, { n: '紫菀', py: 'Zǐ Wǎn' }, { n: '款冬花', py: 'Kuǎn Dōng Huā' },
        { n: '半夏', py: 'Bàn Xià' }, { n: '五味子', py: 'Wǔ Wèi Zǐ' }, { n: '枇杷叶', py: 'Pí Pá Yè' }
      ]
    },
    {
      id: 'jianpi', no: 8, name: '健脾消食', syn: '运中 · 化积 · 进饮食',
      blurb: '脾胃为后天之本。脾失健运则食少腹胀、大便不调。此门之药醒脾化积，使中焦如枢。',
      apply: '食积不化、脘腹胀满、食欲不振、脾虚泄泻、小儿疳积',
      c: { ink: '#6b5220', accent: '#b39243', wash: '#f5eedb', seal: '#8a5a2b', tint: '#fdf9ee' },
      list: [
        { n: '白术', py: 'Bái Zhú' }, { n: '茯苓', py: 'Fú Líng' }, { n: '山药', py: 'Shān Yào' },
        { n: '山楂', py: 'Shān Zhā' }, { n: '神曲', py: 'Shén Qū' }, { n: '麦芽', py: 'Mài Yá' },
        { n: '砂仁', py: 'Shā Rén' }, { n: '陈皮', py: 'Chén Pí' }, { n: '莲子', py: 'Lián Zǐ' }
      ]
    },
    {
      id: 'qufeng', no: 9, name: '祛风除湿', syn: '蠲痹 · 通络 · 缓拘挛',
      blurb: '风寒湿三气杂至，合而为痹。此门之药祛风胜湿，通利关节，使经络无阻而痛止。',
      apply: '关节疼痛、屈伸不利、肢体麻木、腰膝酸痛、历节风痛',
      c: { ink: '#3c5832', accent: '#85a566', wash: '#eaf0e0', seal: '#a8443c', tint: '#fafbf1' },
      list: [
        { n: '羌活', py: 'Qiāng Huó' }, { n: '独活', py: 'Dú Huó' }, { n: '防风', py: 'Fáng Fēng' },
        { n: '秦艽', py: 'Qín Jiāo' }, { n: '威灵仙', py: 'Wēi Líng Xiān' }, { n: '桑寄生', py: 'Sāng Jì Shēng' },
        { n: '薏苡仁', py: 'Yì Yǐ Rén' }, { n: '桂枝', py: 'Guì Zhī' }, { n: '木瓜', py: 'Mù Guā' }
      ]
    },
    {
      id: 'pinggan', no: 10, name: '平肝息风', syn: '潜阳 · 止眩 · 定颤振',
      blurb: '肝阳上亢则眩晕头痛，肝风内动则抽搐震颤。此门之药重镇潜降，或柔肝以息风。',
      apply: '头晕目眩、头痛耳鸣、肢体抽搐、震颤麻木、惊痫',
      c: { ink: '#473a68', accent: '#8b7bb3', wash: '#eee9f6', seal: '#a8443c', tint: '#fbf8f4' },
      list: [
        { n: '天麻', py: 'Tiān Má' }, { n: '钩藤', py: 'Gōu Téng' }, { n: '石决明', py: 'Shí Jué Míng' },
        { n: '代赭石', py: 'Dài Zhě Shí' }, { n: '龙骨', py: 'Lóng Gǔ' }, { n: '牡蛎', py: 'Mǔ Lì' },
        { n: '羚羊角', py: 'Líng Yáng Jiǎo' }, { n: '地龙', py: 'Dì Lóng' }
      ]
    },
    {
      id: 'congming', no: 11, name: '聪耳明目', syn: '益精 · 开窍 · 强视听',
      blurb: '肾开窍于耳，肝开窍于目。精血亏则视物昏渺、耳鸣失聪。此门之药滋养肝肾而精明目。',
      apply: '视物昏花、目生翳障、耳鸣耳聋、青盲雀目、眼干涩痛',
      c: { ink: '#1f5470', accent: '#4f93b0', wash: '#e3eef5', seal: '#a8443c', tint: '#f7fbfd' },
      list: [
        { n: '菊花', py: 'Jú Huā' }, { n: '决明子', py: 'Jué Míng Zǐ' }, { n: '密蒙花', py: 'Mì Méng Huā' },
        { n: '蝉蜕', py: 'Chán Tuì' }, { n: '石斛', py: 'Shí Hú' }, { n: '女贞子', py: 'Nǚ Zhēn Zǐ' },
        { n: '菟丝子', py: 'Tù Sī Zǐ' }, { n: '车前子', py: 'Chē Qián Zǐ' }
      ]
    },
    {
      id: 'runchang', no: 12, name: '润肠通便', syn: '增液 · 导滞 · 通腑实',
      blurb: '大肠传导，以润为用。津枯肠燥则便难，实热内结则腑气不通。此门之药或润或攻，以下为顺。',
      apply: '大便秘结、肠燥津亏、腹满胀痛、痔疮下血、食积停滞',
      c: { ink: '#645530', accent: '#a89a55', wash: '#f3efdf', seal: '#8a5a2b', tint: '#fdfbf0' },
      list: [
        { n: '大黄', py: 'Dài Huáng' }, { n: '芒硝', py: 'Máng Xiāo' }, { n: '火麻仁', py: 'Huǒ Má Rén' },
        { n: '郁李仁', py: 'Yù Lǐ Rén' }, { n: '麦冬', py: 'Mài Dōng' }, { n: '生地黄', py: 'Shēng Dì Huáng' },
        { n: '蜂蜜', py: 'Fēng Mì' }, { n: '当归', py: 'Dāng Guī' }
      ]
    }
  ];

  /* ---------------- 药物条目（安神定志门，已完成细化） ---------------- */
  var DRUGS = {
    suanzaoren: {
      name: '酸枣仁', py: 'Suān Zǎo Rén', latin: 'Ziziphi Spinosae Semen',
      alias: '枣仁、山枣仁、酸枣核',
      origin: '鼠李科植物酸枣 <i>Ziziphus jujuba</i> Mill. var. <i>spinosa</i> (Bunge) Hu ex H. F. Chow 的干燥成熟种子',
      place: '河北、陕西、辽宁、河南',
      nature: '甘、酸，平', meridian: '心、肝、胆',
      effect: '养心补肝，宁心安神，敛汗，生津',
      treat: ['虚烦不眠，惊悸多梦', '体虚多汗，自汗盗汗', '津伤口渴，咽干'],
      dose: '10–15 g，煎服；研末吞服，每次 1.5–2 g',
      caution: '内有实邪郁火、滑泄者慎用。',
      fig: 'suanzaoren',
      canon: {
        text: '味酸，平。主心腹寒热，邪结气聚，四肢酸疼，湿痹。久服安五脏，轻身，延年。',
        src: '《神农本草经》上品 · 酸枣（节录）'
      },
      note: '纂者按：枣仁之用，在「养」不在「镇」。其仁富含油脂，故能润而补肝；其味酸收，故能敛浮越之阳。生用炒用，古有「生治胆热、熟治胆虚」之说，今多炒用入养心安神之剂。',
      formula: '酸枣仁汤（《金匮要略》）：酸枣仁、甘草、知母、茯苓、川芎。治虚劳虚烦不得眠，心悸盗汗，头目眩晕。',
      comps: ['spinosin', 'jujubosideA', 'linoleic', 'ferulic']
    },
    yuanzhi: {
      name: '远志', py: 'Yuǎn Zhì', latin: 'Polygalae Radix',
      alias: '葽绕、棘菀、细草、小草根',
      origin: '远志科植物远志 <i>Polygala tenuifolia</i> Willd. 或卵叶远志 <i>P. sibirica</i> L. 的干燥根',
      place: '山西、陕西、河北、河南',
      nature: '苦、辛，温', meridian: '心、肾、肺',
      effect: '安神益智，交通心肾，祛痰，消肿',
      treat: ['心肾不交之失眠、健忘、惊悸', '痰阻心窍之癫狂、痴呆', '咳痰不爽、痈疽疮毒'],
      dose: '3–10 g，煎服；外用适量',
      caution: '胃炎、胃溃疡者慎用；用量过大易致恶心呕吐。',
      fig: 'yuanzhi',
      canon: {
        text: '味苦，温。主咳逆伤中，补不足，除邪气，利九窍，益智慧，耳目聪明，不忘，强志倍力。',
        src: '《神农本草经》上品 · 远志（节录）'
      },
      note: '纂者按：远志之妙，在「通」与「益」并行。其气辛散能开痰壅，其味苦降能泄心火，佐以益智之甘，故为心肾不交之要药。古方定志丸以之与人参、茯苓、菖蒲同用，取「开心孔、通九窍」之意。',
      formula: '定志丸（《备急千金要方》）：远志、石菖蒲、人参、茯苓。治心神虚怯，惊悸健忘。',
      comps: ['tenuigenin', 'tcmAcid', 'ferulic', 'sucrose']
    },
    zhusha: {
      name: '朱砂', py: 'Zhū Shā', latin: 'Cinnabaris',
      alias: '辰砂、丹砂、赤砂',
      origin: '硫化物类矿物辰砂族辰砂，主含硫化汞（HgS）',
      place: '湖南、贵州、四川、广西',
      nature: '甘，微寒；有毒', meridian: '心',
      effect: '清心镇惊，安神，明目，解毒',
      treat: ['心火亢盛之心神不安、惊悸、失眠多梦', '惊风、癫痫、癫狂', '视物昏花、口疮、疮疡肿毒'],
      dose: '0.1–0.5 g，多入丸散；不宜入煎剂，外用适量',
      caution: '有毒，不宜大量服用，也不宜少量久服；肝功能不全者禁用。',
      fig: 'zhusha',
      canon: {
        text: '甘，微寒，无毒。通血脉，止烦满消渴，益精神，悦泽人面。',
        src: '《本草纲目》石部 · 丹砂（节录；古称「无毒」，今明其有毒）'
      },
      note: '纂者按：朱砂为「重镇安神」之冠，色赤入心，体重坠降。然其质为硫化汞，久服必蓄积为害，古方虽常用，今已列为慎用之品。凡不得已而用者，宜短期、少量，且须依法炮制，不可火煅——火煅则析出游离汞，毒益甚。',
      formula: '朱砂安神丸（《内外伤辨惑论》）：朱砂、黄连、炙甘草、生地黄、当归。治心火亢盛、阴血不足之失眠怔忡。',
      comps: ['hgs', 'freeHg', 'gangue'],
      danger: true
    },
    hupo: {
      name: '琥珀', py: 'Hǔ Pò', latin: 'Succinum',
      alias: '虎魄、血珀、光珀、松脂化石',
      origin: '古代松柏科植物树脂埋藏地下经年久转化而成的化石样物质',
      place: '云南、广西、辽宁、河南',
      nature: '甘，平', meridian: '心、肝、膀胱',
      effect: '镇惊安神，活血散瘀，利尿通淋',
      treat: ['心神不宁、惊悸失眠、小儿惊风', '瘀血阻滞之痛经、闭经、跌打损伤', '血淋、石淋、小便不利'],
      dose: '1.5–3 g，研末冲服；不入煎剂',
      caution: '阴虚内热、无瘀滞者慎用。',
      fig: 'hupo',
      canon: {
        text: '味甘，平。主安五脏，定魂魄，消瘀血，通五淋。',
        src: '《名医别录》上品 · 琥珀（节录）'
      },
      note: '纂者按：琥珀为松脂入地千岁所化，握之温润，捻之生香。其性沉降，故能定惊；其质属木，故能活血；其味淡渗，故能利水。一物而兼三用，古人称为「神品」。今之化学析其主成分为琥珀酸，亦能镇中枢而利胆。',
      formula: '琥珀抱龙丸（《证治准绳》类）：琥珀、朱砂、天竺黄、胆南星等。治小儿急惊、痰喘抽搐。',
      comps: ['succinic', 'abietic', 'resin', 'volatile']
    },
    hehuanpi: {
      name: '合欢皮', py: 'Hé Huān Pí', latin: 'Albiziae Cortex',
      alias: '合昏皮、夜合皮、绒树皮',
      origin: '豆科植物合欢 <i>Albizia julibrissin</i> Durazz. 的干燥树皮',
      place: '湖北、江苏、浙江、安徽',
      nature: '甘，平', meridian: '心、肝、肺',
      effect: '解郁安神，活血消肿',
      treat: ['情志不遂之忿怒忧郁、烦躁失眠', '跌打损伤、骨折肿痛', '肺痈、疮肿'],
      dose: '6–12 g，煎服；外用适量',
      caution: '孕妇慎用。',
      fig: 'hehuanpi',
      canon: {
        text: '合欢，安五脏，和心志，令人欢乐无忧。',
        src: '《神农本草经》中品 · 合欢（节录）'
      },
      note: '纂者按：合欢昼开夜合，故名「合昏」。其花如绒，其皮如纸。凡情志之病，药石难及，惟此物以「欢」名，以「和」用，最合肝郁不舒、忿怒忧郁之心疾。今析其花与皮含 5-羟色胺类物质，与「解郁」之说暗合。',
      formula: '解郁安神汤（今拟示例方）：合欢皮、郁金、酸枣仁、远志、柴胡。治情志抑郁、失眠多梦。',
      comps: ['serotonin', 'albiziaSaponin', 'tannin', 'ferulic']
    },
    lingzhi: {
      name: '灵芝', py: 'Líng Zhī', latin: 'Ganoderma',
      alias: '赤芝、紫芝、丹芝、瑞草',
      origin: '多孔菌科真菌赤芝 <i>Ganoderma lucidum</i> (Leyss. ex Fr.) Karst. 或紫芝 <i>G. sinense</i> Zhao, Xu et Zhang 的干燥子实体',
      place: '全国大部分地区有分布，多生于栎树等阔叶树朽木上',
      nature: '甘，平', meridian: '心、肺、肝、肾',
      effect: '补气安神，止咳平喘',
      treat: ['心神不宁、失眠心悸、虚劳短气', '肺虚咳喘、痰多', '病后体虚、食少乏力'],
      dose: '6–12 g，煎服；研末吞服，每次 2–3 g',
      caution: '实证及外感初起者慎用。',
      fig: 'lingzhi',
      canon: {
        text: '赤芝，味苦，平。主胸中结，益心气，补中，增慧智，不忘。久食轻身不老，延年神仙。',
        src: '《神农本草经》上品 · 赤芝（节录）'
      },
      note: '纂者按：芝生于朽木，得雨露而华，古人视为「瑞草」。其味淡而气平，不寒不燥，故可久服。今析其多糖与三萜，皆与免疫、安神相关。然「久食轻身不老」之说，当以养生之常道视之，不可恃药为仙。',
      formula: '灵芝安神饮（今拟示例方）：灵芝、酸枣仁、龙眼肉、大枣。治虚劳不寐、心悸气短。',
      comps: ['ganoderan', 'ganodericA', 'ergosterol', 'adenosine']
    },
    cishi: {
      name: '磁石', py: 'Cí Shí', latin: 'Magnetitum',
      alias: '玄石、慈石、吸铁石、处石',
      origin: '氧化物类矿物尖晶石族磁铁矿，主含四氧化三铁（Fe₃O₄）',
      place: '河北、山东、辽宁、江苏',
      nature: '咸，寒', meridian: '肝、心、肾',
      effect: '镇惊安神，平肝潜阳，聪耳明目，纳气平喘',
      treat: ['心神不宁、惊悸失眠、癫痫', '肝阳上亢之头晕目眩、耳鸣', '肾虚气喘、目暗不明'],
      dose: '9–30 g，先煎；入丸散每次 1–3 g',
      caution: '脾胃虚弱者慎用，不宜久服。',
      fig: 'cishi',
      canon: {
        text: '味辛，寒。主周痹，风湿，肢节中痛，不可持物，洗洗酸瘠，除大热，烦满。',
        src: '《神农本草经》中品 · 慈石（节录）'
      },
      note: '纂者按：磁石名「慈」者，谓其能吸子如慈母招子。体重而性降，故能潜浮阳、纳肾气；其质含铁，故于耳鸣目暗之属精血不足者，有「镇之使不外越」之功。古方磁朱丸，磁石与朱砂同用，一镇一降，治耳目之疾。',
      formula: '磁朱丸（《备急千金要方》）：磁石、朱砂、神曲。治肾阴不足、心阳偏亢之耳鸣耳聋、视物昏花、心悸失眠。',
      comps: ['fe3o4', 'fe2o3', 'gangue']
    },
    baiziren: {
      name: '柏子仁', py: 'Bǎi Zǐ Rén', latin: 'Platycladi Semen',
      alias: '柏实、柏子、侧柏仁',
      origin: '柏科植物侧柏 <i>Platycladus orientalis</i> (L.) Franco 的干燥成熟种仁',
      place: '山东、河南、河北、陕西',
      nature: '甘，平', meridian: '心、肾、大肠',
      effect: '养心安神，润肠通便，止汗',
      treat: ['心血不足之虚烦失眠、心悸怔忡', '肠燥便秘', '阴虚盗汗'],
      dose: '3–10 g，煎服；便溏者减量',
      caution: '便溏及痰多者慎用。',
      fig: 'baiziren',
      canon: {
        text: '柏实，味甘，平。主惊悸，安五脏，益气，除风湿痹。久服令人润泽美色，耳目聪明。',
        src: '《神农本草经》上品 · 柏实（节录）'
      },
      note: '纂者按：柏子仁与酸枣仁，皆养心安神之要，而柏仁偏润、枣仁偏收。柏经冬不凋，得金气之清，故其仁善敛浮越而宁心；然质润多脂，脾虚滑肠者又当避之。',
      formula: '柏子仁丸（《普济本事方》类）：柏子仁、半夏曲、牡蛎、人参、白术等。治虚烦不寐、盗汗。',
      comps: ['oleic', 'fattyOil', 'vitE', 'phytosterol']
    }
  };

  /* ---------------- 卷首 ---------------- */
  var PREFACE = {
    kicker: '卷 之 一 · 门 类 总 目',
    title: '凡 例',
    lead: '药之所治，即药之门户。是编仿《本草纲目》之体，而不循其十六部之旧，改以「功效所向」为纲——身之疾、心之疾，皆从其所治之门而入。',
    paras: [
      '一曰分门。全典列门十二：安神定志、开窍醒神、清热解毒、疏肝解郁、补益气血、理气活血、止咳平喘、健脾消食、祛风除湿、平肝息风、聪耳明目、润肠通便。每门各系一色，随门而变，以别其气味归向。',
      '二曰列目。门内之药，依今音拼音为次，俾便检索；目下各系药名、性味、归经、功能、主治，以及成分数条。',
      '三曰析微。每条成分皆可另开一叶，具其分子式、分子量、元素组成与立体之构。分子之形，可以指拖转、可以缩放观之。',
      '四曰存疑。凡未及纂者，标以「待纂」，不敢妄填。引文皆节录，间有脱讹，读者鉴之。'
    ],
    tail: '右凡例四条。所录文字为演示性纂辑，非校勘定本，尤非医嘱；方药之施用，须咨询执业医师，切勿据页面自疗。',
    stat: { cats: 12, ready: 1, drugs: 8, comps: 27 }
  };

  global.PHAR = { cats: CATS, drugs: DRUGS, preface: PREFACE };
})(window);