/* ============================================================
   comps.js  成分条目：分子式、类别、药理注、立体模型键
   mol 为空者表示「结构模型待纂」，页面只出分子式与元素组成。
   ============================================================ */
(function (global) {
  'use strict';

  var COMPS = {
    /* —— 安神定志门 —— */
    spinosin: {
      name: '斯皮诺素', en: 'Spinosin', formula: 'C28H32O15', mol: 'spinosin', kind: '黄酮碳苷',
      role: '酸枣仁中含量最高的黄酮类成分之一，文献报道其具镇静、催眠与抗焦虑样作用。',
      note: '为芹菜素（apigenin）的碳苷衍生物：糖基直接以碳-碳键连于黄酮母核，故不易水解。其分子量约 608，亲水性强，是酸枣仁「宁心安神」现代药理研究的主要指标成分。',
      key: true
    },
    jujubosideA: {
      name: '酸枣仁皂苷 A', en: 'Jujuboside A', formula: 'C58H94O26', mol: 'jujubosideA', kind: '三萜皂苷',
      role: '酸枣仁的特征性皂苷，文献报道可延长睡眠时间、减少自发活动。',
      note: '由酸枣仁皂苷元与多分子糖缩合而成，分子量大（约 1207），极性高。皂苷类多具表面活性，能影响细胞膜通透性，其「养心安神」之效或与此相关。',
      key: true
    },
    linoleic: {
      name: '亚油酸', en: 'Linoleic acid', formula: 'C18H32O2', mol: 'linoleate', kind: '不饱和脂肪酸',
      role: '脂肪油的主要成分，为人体必需脂肪酸；润养之性多源于此。',
      note: '十八碳二烯酸，含两个顺式双键（9Z,12Z），故熔点低、易流动。酸枣仁含脂肪油约 30%，其「润」与「补」皆与油脂有关；同门之柏子仁润肠通便，亦赖此。',
      key: false
    },
    ferulic: {
      name: '阿魏酸', en: 'Ferulic acid', formula: 'C10H10O4', mol: 'ferulate', kind: '酚酸类',
      role: '广泛存在于植物细胞壁的酚酸，具抗氧化、改善微循环之效。',
      note: '即 4-羟基-3-甲氧基肉桂酸。分子中兼有酚羟基与羧基，既能清除自由基，又可与多糖、蛋白质结合成酯。酸枣仁、远志、合欢皮三味同门之药皆含之，可谓「安神门」之公共成分。',
      key: false
    },
    tenuigenin: {
      name: '远志皂苷（皂苷元类）', en: 'Tenuigenin / Onjisaponins', formula: null, mol: null, kind: '三萜皂苷（混合物）',
      role: '远志安神益智的主要活性部位，文献报道与改善学习记忆、镇静相关。',
      note: '远志所含皂苷为多种齐墩果烷型三萜皂苷的混合物，分离所得成分分子式各异，故此处不列单一分子式。其苷元（tenuigenin）可经水解获得，是质量研究常用的对照物。',
      key: false
    },
    tcmAcid: {
      name: '3,4,5-三甲氧基肉桂酸', en: '3,4,5-Trimethoxycinnamic acid', formula: 'C12H14O5', mol: 'trimethoxycinnamate', kind: '酚酸类',
      role: '远志中报道的酚酸类成分，与镇静、改善脑功能相关的研究较多。',
      note: '为肉桂酸的三个甲氧基取代物，脂溶性较阿魏酸为高，易透过血脑屏障。其结构所示「多甲氧基」特征，是远志气味辛香而能「开窍」的物质注脚之一。',
      key: false
    },
    sucrose: {
      name: '蔗糖', en: 'Sucrose', formula: 'C12H22O11', mol: 'sucrose', kind: '双糖',
      role: '远志中糖类成分之一，亦为多数皂苷的糖基来源。',
      note: '由一分子葡萄糖与一分子果糖以 α-1,2-糖苷键相连。远志根中寡糖与蔗糖酯类含量不低，古人称其「补不足」，或与糖类之滋养有关。',
      key: false
    },
    hgs: {
      name: '硫化汞', en: 'Mercury(II) sulfide', formula: 'HgS', mol: 'HgS', kind: '无机化合物（矿物）',
      role: '朱砂的主成分，也是其药效与毒性的共同来源；难溶于水，但久服可蓄积。',
      note: '辰砂晶格中汞与硫交替排布，属三方晶系（示意模型以交替格点表之）。HgS 极难溶于水与稀酸，故其急性毒性低于可溶性汞盐；然在体内可缓慢转化为可吸收形态，久服必致蓄积。',
      warn: '含汞。不可火煅，不可久服，肝肾功能不全者禁用。',
      key: true
    },
    freeHg: {
      name: '游离汞与可溶性汞盐', en: 'Free Hg / soluble Hg salts', formula: null, mol: null, kind: '杂质（毒性来源）',
      role: '炮制或储存不当产生的毒性成分，是朱砂安全性的关键控制项。',
      note: '朱砂经火煅或与高锰酸钾等氧化剂接触，可析出游离汞或生成可溶性汞盐，毒性骤增。故《中国药典》规定其不得火煅，并须控制可溶性汞盐限度。',
      warn: '剧毒成分。',
      danger: true
    },
    gangue: {
      name: '伴生矿与硅酸盐杂质', en: 'Gangue / silicates', formula: null, mol: null, kind: '矿物杂质',
      role: '矿石药中常见的伴生组分，影响纯度与用量。',
      note: '朱砂常与雄黄、硅质岩共生；磁石常与石英、钛铁矿伴生。古法「水飞」再三，正是为了去其砂石、取其细纯。',
      key: false
    },
    succinic: {
      name: '琥珀酸', en: 'Succinic acid', formula: 'C4H6O4', mol: 'succinate', kind: '二元羧酸',
      role: '琥珀中可检出的特征成分；亦是三羧酸循环的中间产物，参与能量代谢。',
      note: '学名丁二酸。因最早由蒸馏琥珀而得，故名 succinic（拉丁语 succinum，即琥珀）。其分子极小（分子量 118），两端羧基可成氢键，故琥珀「镇惊」之效，或与此小分子有机酸之中枢作用相关。',
      key: true
    },
    abietic: {
      name: '松香酸', en: 'Abietic acid', formula: 'C20H30O2', mol: 'abietate', kind: '二萜树脂酸',
      role: '松柏树脂的特征成分，提示琥珀的植物来源。',
      note: '为松脂中树脂酸的主要成分。琥珀由远古松柏类树脂埋藏聚合而成，故常能检出松香酸类骨架；其含量随产地与年代而差异甚大，是鉴别真伪的线索之一。',
      key: false
    },
    resin: {
      name: '树脂（聚合物）', en: 'Resinoids', formula: null, mol: null, kind: '天然高分子混合物',
      role: '琥珀的骨体，决定其硬度、色泽与「握之温润」的触感。',
      note: '树脂经长期聚合、氧化而成，分子结构无固定式，故不列分子式。其聚合程度越高，质地越坚、色越深；血珀、金珀之名，多由此而来。',
      key: false
    },
    volatile: {
      name: '挥发油（琥珀香油）', en: 'Volatile oil', formula: null, mol: null, kind: '挥发性混合物',
      role: '琥珀轻捻微香之来源，具轻度芳香开窍之性。',
      note: '挥发油为数十至数百种萜类、芳香族化合物的混合物，无单一分子式。琥珀加热后散发的松香气味即源于此。',
      key: false
    },
    serotonin: {
      name: '5-羟色胺', en: 'Serotonin (5-HT)', formula: 'C10H12N2O', mol: 'serotonin', kind: '吲哚胺类（生物胺）',
      role: '重要的中枢神经递质，参与情绪、睡眠与食欲的调节；合欢花与皮中见文献报道。',
      note: '由色氨酸经两步羟化与脱羧生成。其分子含吲哚环，与褪黑素同源；脑中 5-HT 水平不足常与抑郁、失眠相关。合欢「令人欢乐无忧」之说，与今之 5-HT 假说恰成古今互证——然植物中含量极微，口服未必能直入脑，此处只作文化—药理之对照，不可据以推论疗效。',
      key: true
    },
    albiziaSaponin: {
      name: '合欢皂苷', en: 'Albiziasaponins', formula: null, mol: null, kind: '三萜皂苷（混合物）',
      role: '合欢皮中的主要皂苷类部位，文献报道具镇静、抗焦虑样活性。',
      note: '为多种齐墩果烷型三萜皂苷的合称，具体数目与结构随部位、产地而异，故不列单一分子式。',
      key: false
    },
    tannin: {
      name: '鞣质', en: 'Tannins', formula: null, mol: null, kind: '多酚类混合物',
      role: '树皮类药材的常见成分，具收敛、止血与抗氧化之性。',
      note: '鞣质分子量通常在 500–3000 之间，富含酚羟基，能与蛋白质结合而收敛创面。合欢皮「活血消肿」，其外用之效部分可归于鞣质。',
      key: false
    },
    ganoderan: {
      name: '灵芝多糖', en: 'Ganoderan / Polysaccharides', formula: '(C6H10O5)n', mol: null, kind: '多糖（高分子）',
      role: '灵芝免疫调节与安神作用的主要活性部位之一。',
      note: '以 β-葡聚糖为主，分子量从数万至百万不等。多糖无固定分子式，上列者为其重复单元之「简约式」，n 表示聚合度未定，故分子量不可计算。',
      poly: true,
      key: true
    },
    ganodericA: {
      name: '灵芝酸 A', en: 'Ganoderic acid A', formula: 'C30H44O7', mol: 'ganoderateA', kind: '羊毛甾烷型三萜',
      role: '灵芝苦味与保肝、抗炎活性的代表性三萜。',
      note: '灵芝「味苦」即源于此类三萜。其骨架含四个环与多个羟基、羧基，脂溶性高，是灵芝孢子油中的主要成分之一。',
      key: false
    },
    ergosterol: {
      name: '麦角甾醇', en: 'Ergosterol', formula: 'C28H44O', mol: 'ergosterol', kind: '植物甾醇',
      role: '真菌细胞膜的组成成分；经紫外线照射可转化为维生素 D₂。',
      note: '结构上较胆固醇多两个双键与一个甲基。灵芝经日晒后维生素 D₂ 含量可升高，古代「晒芝」之法，今可由此得解。',
      key: false
    },
    adenosine: {
      name: '腺苷', en: 'Adenosine', formula: 'C10H13N5O4', mol: 'adenosine', kind: '核苷',
      role: '参与能量代谢与睡眠调节的核苷类物质，具扩张血管、抑制中枢兴奋之性。',
      note: '由腺嘌呤与核糖以 β-N9-糖苷键相连。咖啡因提神，机理正在于阻断腺苷受体；灵芝含之而安神，恰成对照。其分子小、水溶性好，煎煮不易破坏。',
      key: true
    },
    fe3o4: {
      name: '四氧化三铁', en: 'Magnetite (Fe₃O₄)', formula: 'Fe3O4', mol: 'Fe3O4', kind: '无机化合物（矿物）',
      role: '磁石的主成分，也是其物理磁性之来源。',
      note: '属尖晶石型结构：氧离子作立方最密堆积，铁离子分占四面体与八面体空隙（示意模型即依此排布）。其中 Fe²⁺ 与 Fe³⁺ 共存，故整体显亚铁磁性——此即「吸铁」之由。',
      key: true
    },
    fe2o3: {
      name: '三氧化二铁', en: 'Hematite (Fe₂O₃)', formula: 'Fe2O3', mol: null, kind: '无机化合物（矿物）',
      role: '磁石中的伴生成分；氧化程度高者磁性减弱。',
      note: '赤铁矿主成分。磁石久曝于空气或受热，表面可氧化为 Fe₂O₃ 而失磁，故药材须密封防潮、避高温。',
      key: false
    },
    oleic: {
      name: '油酸', en: 'Oleic acid', formula: 'C18H34O2', mol: 'oleate', kind: '不饱和脂肪酸',
      role: '柏子仁脂肪油的主要脂肪酸，润肠通便之物质基础。',
      note: '十八碳单不饱和脂肪酸（9Z），含一个顺式双键，室温下为液体。其「润」能滑肠，「养」能润肤，故柏子仁既治便秘，又古称「令人润泽美色」。',
      key: true
    },
    fattyOil: {
      name: '脂肪油（种仁油）', en: 'Fatty oil', formula: null, mol: null, kind: '脂类混合物',
      role: '柏子仁含油约 35%–50%，是其润肠与养心之要。',
      note: '由多种脂肪酸甘油三酯组成，无单一分子式。种仁类药材「多脂质润」的共性，多可归于此类。',
      key: false
    },
    vitE: {
      name: '维生素 E（生育酚）', en: 'Tocopherol', formula: 'C29H50O2', mol: 'tocopherol', kind: '脂溶性维生素',
      role: '油脂中的天然抗氧化成分，护其油质不腐。',
      note: '为苯并二氢吡喃醇衍生物，含长植基侧链。柏子仁、酸枣仁等富含油脂的种子，多同时含之，形成天然的「油—抗氧化剂」配伍。',
      key: false
    },
    phytosterol: {
      name: 'β-谷甾醇', en: 'β-Sitosterol', formula: 'C29H50O', mol: 'sitosterol', kind: '植物甾醇',
      role: '种仁油中常见的不皂化物，与降脂、抗炎研究相关。',
      note: '与胆固醇结构极近，仅侧链多一乙基。植物甾醇在肠道竞争性抑制胆固醇吸收，今已成为功能性食品的重要成分。',
      key: false
    }
  };

  global.PHAR_COMPS = COMPS;
})(window);