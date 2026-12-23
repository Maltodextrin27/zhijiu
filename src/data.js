// 关卡数据，按难度分两级。每级包含若干鸟类，每种鸟 2 道题。
//
// question 结构：
//   type: 'sound'      → 听声辨鸟，题干下方显示「播放鸟鸣声」按钮
//   type: 'appearance' → 看形识鸟，纯文字选项
//   type: 'image'      → 图片选择题，必须带 optionImages 数组
//                        options 数组保留文字标签（用于 alt、解释），optionImages 才是真正渲染的图片
//                        answerIndex 必须与 optionImages / options 顺序严格对应

const baseLevels = [
  {
    id: 'beginner',
    title: '入门挑战',
    birds: [
      {
        id: 'sparrow',
        name: '麻雀',
        category: 'city',
        level: '入门',
        features:
          '脸颊白色但有一块黑斑，背部栗褐色带黑纹；几乎总在人类活动区成群出现，叫声"叽叽喳喳"。',
        questions: [
          {
            id: 'sparrow-q1',
            type: 'sound',
            question:
              '你在小区楼下听到一阵短促、连续、略带鼻音的"叽叽喳喳"，声音来自一小群在地面蹦跳的小鸟。最可能是？',
            options: ['珠颈斑鸠', '麻雀', '乌鸫', '白鹡鸰'],
            answerIndex: 1,
            explanation:
              '麻雀的群居叫声是典型的"叽叽喳喳"，短促、连续、嘈杂，和珠颈斑鸠低沉的"咕咕"、乌鸫婉转多变的鸣唱、白鹡鸰清脆的"jilin-jilin"形成明显区分。',
          },
        ],
      },
      {
        id: 'spotted-dove',
        name: '珠颈斑鸠',
        category: 'city',
        level: '入门',
        audioUrl: 'https://xeno-canto.org/839569/download',
        features:
          '体形像鸽子，颈部有一圈布满白点的黑色羽带（"珍珠颈"）；叫声是反复、低沉的"咕咕—咕"，鸣叫时身体常伴随点头动作。',
        questions: [
          {
            id: 'dove-q1',
            type: 'sound',
            question:
              '清晨窗外传来反复、低沉的"咕咕—咕"，节奏平稳，像鸽子在叫但更"钝"一些。最可能是：',
            options: ['麻雀', '珠颈斑鸠', '乌鸫', '喜鹊'],
            answerIndex: 1,
            explanation:
              '珠颈斑鸠的鸣声常被描述为"反复的‘咕咕咕’，连续而低沉"，鸣叫时还会做点头状，这是它最稳定的声音标签之一。',
          },
        ],
      },
      {
        id: 'blackbird',
        name: '乌鸫',
        category: 'city',
        level: '入门',
        features:
          '通体黑色，但嘴是鲜明的黄色（雄鸟）或暗褐色（雌鸟/幼鸟），眼圈偏金黄；鸣声极其婉转多变，有"百舌鸟"之称。',
        questions: [
          {
            id: 'blackbird-q1',
            type: 'sound',
            question:
              '一只黑色鸟在树枝上鸣唱，声音嘹亮、婉转、旋律多变，中间还穿插了一段像其他鸟叫的片段。最符合这个声音特征的是：',
            options: ['喜鹊', '乌鸫', '夜鹭', '珠颈斑鸠'],
            answerIndex: 1,
            explanation:
              '乌鸫的鸣唱以"嘹亮且韵律多变"著称，能模仿多种声音，这正是"百舌鸟"之名的来源；喜鹊是粗哑的嘎嘎声，夜鹭是低沉的喉音，珠颈斑鸠是单调的咕咕声。',
          },
        ],
      },
      {
        id: 'light-vented-bulbul',
        name: '白头鹎',
        category: 'city',
        level: '入门',
        features:
          '头顶后部有一块醒目的白色枕斑，像一小撮白发；体羽灰绿，翅缘带黄绿色；叫声洪亮清脆、复杂多变。',
        questions: [
          {
            id: 'bulbul-q1',
            type: 'sound',
            question:
              '你听到一阵洪亮、清脆、变化丰富的鸣唱，声音从高处传来，鸟站在树冠顶端或路灯杆上反复鸣叫。最可能是：',
            options: ['麻雀', '白头鹎', '珠颈斑鸠', '喜鹊'],
            answerIndex: 1,
            explanation:
              '白头鹎喜欢选择制高点鸣唱，鸣声洪亮清脆、复杂多变，和麻雀的嘈杂短促、珠颈斑鸠的低沉咕咕、喜鹊的粗哑嘎嘎都不同。',
          },
        ],
      },
      {
        id: 'magpie-robin',
        name: '鹊鸲',
        category: 'city',
        level: '入门',
        features:
          '黑白相间，像小号的喜鹊，但尾巴常上翘。叫声极其清脆婉转，被称为"四喜鸟"。',
        questions: [
          {
            id: 'magpierobin-q1',
            type: 'sound',
            question:
              '天刚亮，窗外传来一串清脆婉转、悦耳动听的鸣唱，节奏明快，像在为清晨"报喜"。最可能是：',
            options: ['麻雀', '鹊鸲', '珠颈斑鸠', '乌鸫'],
            audio_text: '清脆婉转、节奏明快的连续鸣唱，音韵起伏像在报喜，清晨尤其活跃，因此得名“四喜鸟”。',
            answerIndex: 1,
            explanation:
              '鹊鸲鸣声清脆婉转、富有音韵，因此被称为"四喜鸟"。麻雀是嘈杂的叽叽喳喳，珠颈斑鸠是低沉的咕咕声，乌鸫虽然也会鸣唱但音色更浑厚、旋律更悠长。',
          },
          {
            id: 'magpierobin-q2',
            type: 'appearance',
            question:
              '一只黑白相间的小鸟停在矮墙上，看起来像"小号喜鹊"，但尾巴总是向上翘起。它是：',
            options: ['喜鹊', '鹊鸲', '白鹡鸰', '乌鸫'],
            answerIndex: 1,
            explanation:
              '鹊鸲体型比喜鹊小得多，尾巴常上翘是它的招牌动作；喜鹊体型大、尾巴长而平展，白鹡鸰的尾巴是上下摆动而不是上翘，乌鸫则通体黑色。',
          },
        ],
      },
    ],
  },
  {
    id: 'advanced',
    title: '进阶挑战',
    birds: [
      {
        id: 'white-wagtail',
        name: '白鹡鸰',
        category: 'city',
        level: '入门',
        features:
          '黑白灰配色干净利落，尾巴不停上下摆动；飞行呈波浪式，边飞边叫，声音清脆似"机灵-机灵-"。',
        questions: [
          {
            id: 'wagtail-q1',
            type: 'sound',
            question:
              '一只黑白相间的小鸟波浪式地飞过，边飞边发出清脆响亮的"机灵-机灵-"声。最可能是：',
            options: ['麻雀', '白鹡鸰', '白头鹎', '乌鸫'],
            answerIndex: 1,
            explanation:
              '白鹡鸰的"jilin-jilin"叫声和波浪式飞行是绑定在一起的行为特征，这两个线索叠加时指向性非常强。',
          },
        ],
      },
      {
        id: 'magpie',
        name: '喜鹊',
        category: 'city',
        level: '入门',
        features:
          '黑白分明，头、颈、胸黑色，腹部白色，翅上有白斑，尾长呈楔形；叫声响亮、粗哑、单调的"嘎嘎"声。',
        questions: [
          {
            id: 'magpie-q1',
            type: 'sound',
            question:
              '一只鸟在树上发出响亮、粗哑、单调的"嘎嘎嘎"，声音干燥直接，没有婉转的变化。最可能是：',
            options: ['乌鸫', '喜鹊', '白头鹎', '珠颈斑鸠'],
            answerIndex: 1,
            explanation:
              '喜鹊的叫声被反复描述为"响亮粗哑的嘎嘎声"，和乌鸫的婉转多变、白头鹎的清脆洪亮、珠颈斑鸠的低沉咕咕形成明确反差。',
          },
        ],
      },
      {
        id: 'night-heron',
        name: '夜鹭',
        category: 'water',
        level: '入门',
        features:
          '体较粗胖、颈短，头顶至背部黑绿色带金属光泽；白天常缩脖静立水边，黄昏后活跃。',
        questions: [
          {
            id: 'heron-q1',
            type: 'sound',
            question:
              '黄昏时一只粗胖的水鸟从湖边飞起，发出深沉的"呱呱"喉音。这个声音最可能来自：',
            options: ['白鹭', '夜鹭', '小鸊鷉', '黑水鸡'],
            answerIndex: 1,
            explanation:
              '夜鹭飞行时发出的深沉喉音"wok"或"呱呱"是它声音上的典型特征，而且它多在晨昏活动，和"黄昏飞起"的场景吻合。',
          },
        ],
      },
      {
        id: 'egret',
        name: '白鹭',
        category: 'water',
        level: '入门',
        features:
          '通体白色，体态修长，颈和腿都明显长于夜鹭；通常安静，受惊起飞时发出低沉、嘶哑的"呱——"声。',
        questions: [
          {
            id: 'egret-q1',
            type: 'sound',
            question:
              '一只白色长腿鸟受惊从水边起飞，发出一声低沉、嘶哑的"呱——"。这个声音更符合：',
            options: ['麻雀', '白鹭', '白头鹎', '喜鹊'],
            answerIndex: 1,
            explanation:
              '白鹭通常不常发声，但在受惊起飞时会发出低沉嘶哑的叫声，这和喜鹊的响亮粗哑"嘎嘎"在音色和场景上都有区别。',
          },
        ],
      },
      {
        id: 'kingfisher',
        name: '普通翠鸟',
        category: 'city',
        level: '入门',
        features:
          '嘴长而尖，背部羽毛闪亮蓝色，腹部橙色。常在水边疾飞，捕鱼高手。',
        questions: [
          {
            id: 'kingfisher-q1',
            type: 'appearance',
            question:
              '一只小鸟停在水边的枯枝上，嘴又长又尖，背部羽毛闪着亮蓝色，腹部是橙色的。它是：',
            options: ['普通翠鸟', '白鹭', '夜鹭', '白鹡鸰'],
            answerIndex: 0,
            explanation:
              '"背蓝腹橙 + 长尖嘴"是普通翠鸟最经典的配色与形态组合。白鹭和夜鹭都是大型水鸟、体态完全不同，白鹡鸰是黑白灰配色。',
          },
          {
            id: 'kingfisher-q2',
            type: 'sound',
            question:
              '湖边散步时，突然听到一声尖细短促的"唧——"，一道蓝色影子贴着水面快速掠过。最可能是：',
            options: ['白鹭', '普通翠鸟', '喜鹊', '夜鹭'],
            answerIndex: 1,
            explanation:
              '普通翠鸟飞行时常发出尖细短促的鸣声，贴水疾飞是它标志性的行为；白鹭和夜鹭是低沉嘶哑的喉音，喜鹊则是粗哑的嘎嘎声。',
          },
        ],
      },
    ],
  },
]

// ---------------------------------------------------------------------------
// 关卡鸟种补充题（复合题 / 纯声音题 / 行为题），按鸟 id 追加到上方 baseLevels。
// 设计原则：
//   1. 声音易混淆的鸟（鸭类、鸥类）不出纯声音盲猜题，改用 scene + sound + 局部特征 的复合题；
//   2. 叫声辨识度极高的鸟（杜鹃、山雀）出纯声音题，题干用文字描述声音（“四声一度”“拉锯声”）；
//   3. 选项里尽量放一个同科或近似的“易混淆项”（如山斑鸠之于珠颈斑鸠、灰鹡鸰之于白鹡鸰）。
// 新增 type：'behavior' 行为 / 'habitat' 栖息环境 / 'composite' 复合情境（声音+场景+特征）。
// audio_text：可选字段，用于描述模拟声音，答题页会单独渲染，并作为“播放鸟鸣声”的提示文案。
// ---------------------------------------------------------------------------
const EXTRA_QUESTIONS = {
  sparrow: [
    {
      id: 'sparrow-q3',
      type: 'composite',
      question:
        '夏日午后，小区灌木丛里一群小鸟边跳边发出嘈杂的“叽叽喳喳”。走近看，它们背部栗褐色带黑纹，脸颊上有黑斑，正低头啄食地上的食物碎屑。最可能是？',
      options: ['白腰文鸟', '麻雀', '棕头鸦雀', '灰椋鸟'],
      audio_text: '“叽叽喳喳”——短促、连续、略带鼻音的群鸣，混在一起像一场嘈杂的小集会。',
      answerIndex: 1,
      explanation:
        '成群活动、地面取食、脸颊黑斑三个线索叠加指向麻雀。白腰文鸟与棕头鸦雀虽然也成群，但脸部花纹完全不同；灰椋鸟体型更大。',
    },
  ],
  'spotted-dove': [
    {
      id: 'dove-q3',
      type: 'composite',
      question:
        '清晨在楼下听到低沉稳定的“咕—咕—咕”，三声一度，节奏从容。抬头看见空调外机上站着一只鸽子大小的粉褐色鸟，颈侧隐约有一圈黑底白点。最可能是？',
      options: ['山斑鸠', '珠颈斑鸠', '灰椋鸟', '喜鹊'],
      audio_text: '“咕—咕—咕”，三声一度，音量平稳、音色圆钝，句尾不明显上扬。',
      answerIndex: 1,
      explanation:
        '山斑鸠最容易混淆，但它的颈侧是黑白相间的条纹块，没有珠颈斑鸠那种黑底白点的“珍珠项链”；灰椋鸟和喜鹊的音色完全不同。',
    },
  ],
  blackbird: [
    {
      id: 'blackbird-q3',
      type: 'sound',
      question:
        '黎明时分，从楼顶传来一段婉转多变、音域很宽的鸣唱，中间还夹杂着类似其他鸟叫甚至手机铃声、电动车报警音的片段。最可能是？',
      options: ['乌鸫', '八哥', '大嘴乌鸦', '鹊鸲'],
      audio_text: '乐句结构复杂、旋律自由，中间能穿插模仿其他声音，因此有“百舌鸟”之称。',
      answerIndex: 0,
      explanation:
        '乌鸫以旋律多变、擅长模仿著称；八哥日常更爱集群吵闹、单句响亮；大嘴乌鸦是粗哑的“啊—啊”；鹊鸲音色更清脆、句尾常上扬。',
    },
  ],
  'light-vented-bulbul': [
    {
      id: 'bulbul-q4',
      type: 'composite',
      question:
        '公园里，一只鸟站在路灯杆顶端反复鸣唱，声音洪亮清脆、变化丰富。逆光下能清楚看到它头顶后部有一小块白色羽毛。最可能是？',
      options: ['白头鹎', '红耳鹎', '领雀嘴鹎', '大山雀'],
      audio_text: '鸣声洪亮清脆、句句不同，常在高处连续反复，传播得很远。',
      answerIndex: 0,
      explanation:
        '白头鹎爱站制高点鸣唱，“白头”枕斑一眼可辨；红耳鹎有竖起的黑色羽冠和红色耳斑，领雀嘴鹎嘴更粗厚，大山雀则是白脸颊配“黑领带”。',
    },
  ],
  'magpie-robin': [
    {
      id: 'magpierobin-q4',
      type: 'behavior',
      question:
        '小区矮墙上，一只黑白相间的小鸟停下时总把尾巴高高翘起，还不时下到地面啄虫子，偶尔发出几声清脆短句。它是？',
      options: ['鹊鸲', '白鹡鸰', '喜鹊', '白腰文鸟'],
      answerIndex: 0,
      explanation:
        '尾巴上翘是鹊鸲的招牌动作；白鹡鸰的尾巴是上下摆动，喜鹊体型大得多且尾巴平展，白腰文鸟则是棕色小型鸟。',
    },
  ],
  'white-wagtail': [
    {
      id: 'wagtail-q3',
      type: 'composite',
      question:
        '湿地公园的水泥步道上，一只黑白灰的小鸟贴着地面波浪式飞行，边飞边发出清脆的“jilin-jilin”。落地后它快步走动，尾巴不停上下摆动。最可能是？',
      options: ['白鹡鸰', '灰鹡鸰', '鹊鸲', '喜鹊'],
      audio_text: '“机灵-机灵-”，清脆、节奏均匀的两三个音节连发，飞行时尤为明显。',
      answerIndex: 0,
      explanation:
        '灰鹡鸰是最容易混淆的近亲，但它的下体偏黄、叫声更单薄；鹊鸲是尾巴上翘而非上下摆动；喜鹊的体型与配色完全不同。',
    },
  ],
  magpie: [
    {
      id: 'magpie-q3',
      type: 'composite',
      question:
        '冬天公园的大树上，两只黑白分明的大鸟一边“嘎嘎嘎”地粗哑叫唤，一边晃动长尾。它们头颈胸黑色、腹部白色，翅上还有一块白斑。最可能是？',
      options: ['喜鹊', '灰喜鹊', '大嘴乌鸦', '红嘴蓝鹊'],
      audio_text: '“嘎—嘎—嘎”，响亮、干燥、节奏机械，几乎没有婉转变化。',
      answerIndex: 0,
      explanation:
        '灰喜鹊同样黑白配，但翅尾是天蓝色、体型更小；大嘴乌鸦通体黑色；红嘴蓝鹊红嘴长尾、以蓝色为主。',
    },
  ],
  'night-heron': [
    {
      id: 'heron-q3',
      type: 'composite',
      question:
        '黄昏的湖边，一只粗胖、短颈的水鸟缩着脖子站在石头上，半天不动；受惊飞起时发出一声低沉的“呱”，头顶到背部呈深蓝黑色。最可能是？',
      options: ['夜鹭', '苍鹭', '池鹭', '白鹭'],
      audio_text: '飞行时短促地发出一声低沉的“呱/哇”，闷而短。',
      answerIndex: 0,
      explanation:
        '苍鹭体型更大、脖子更长；池鹭繁殖期头颈栗色、双翅白色；白鹭通体雪白。三者都没有夜鹭“粗胖短颈 + 深蓝黑头背”的组合。',
    },
    {
      id: 'nightHeron-q1',
      type: 'appearance',
      question:
        '白天在公园湖边，看到一只鸟缩着脖子、一动不动地站在水边，体型粗胖，头顶和背部是深蓝黑色的，眼睛是红色的。它是？',
      options: ['白鹭', '苍鹭', '夜鹭', '普通鸬鹚'],
      answerIndex: 2,
      explanation:
        '夜鹭白天常常缩着脖子睡觉或伏击，那红宝石一样的眼睛和深色带金属光泽的背部是它的标志，常被戏称为“企鹅”。',
    },
    {
      id: 'nightHeron-q2',
      type: 'sound',
      question: '夜鹭虽然在夜间活跃，但在黄昏起飞或被惊吓时，通常会发出什么声音？',
      options: ['清脆的哨音', '低沉、粗哑的一声“呱——”', '婉转的鸟鸣', '连续的“叽叽”声'],
      answerIndex: 1,
      explanation: '夜鹭的叫声是低沉干哑的“呱”声，在黄昏的湖面听起来往往有些突兀。',
    },
  ],
  egret: [
    {
      id: 'egret-q3',
      type: 'composite',
      question:
        '水田边，一只通体雪白的鸟迈着长腿缓步觅食，颈部细长、体态挺拔。被惊动起飞时，它发出一声低沉嘶哑的“呱——”。最可能是？',
      options: ['白鹭', '牛背鹭', '池鹭', '夜鹭'],
      audio_text: '平时安静，受惊起飞时才发出低沉嘶哑的一声“呱——”。',
      answerIndex: 0,
      explanation:
        '牛背鹭体型更粗壮、颈短，繁殖期头颈橙黄；池鹭飞行时白色双翅与深色身体对比强烈；夜鹭粗胖短颈、头背深蓝黑。',
    },
    // 原数据 id 为 egret-q1/q2，与关卡内已有题目冲突，顺延为 q4/q5
    {
      id: 'egret-q4',
      type: 'appearance',
      question:
        '一只通体雪白、脖子修长、腿也是黑色的鸟在水浅处行走。最特别的是，它的脚掌是极其鲜艳的黄色，像穿了黄雨靴。它是？',
      options: ['大白鹭', '中白鹭', '白鹭', '牛背鹭'],
      answerIndex: 2,
      explanation:
        '白鹭的特征是体型较小，黑腿，但脚掌是明黄色的，在水里走起来非常明显。还会利用其足部的鲜艳颜色在浅水中搓动，以吸引或刺激小鱼前来。',
    },
    {
      id: 'egret-q5',
      type: 'behavior',
      question: '白鹭在天空中飞行时，典型的姿态是怎样的？',
      options: ['脖子伸得笔直向前', '脖子缩成S型，双脚向后伸直', '像直升机一样悬停', '波浪式起伏'],
      answerIndex: 1,
      explanation:
        '鹭类飞行时，都会把脖子缩成S型，把头靠在背上，这是区分它们和鹤类、鹳类这种飞行时脖子笔直的鸟的重要特征。',
    },
  ],
  kingfisher: [
    {
      id: 'kingfisher-q4',
      type: 'composite',
      question:
        '山涧边，一道蓝橙色的小影子贴水疾飞而过，同时留下一声尖细短促的“唧——”。它停在枯枝上时，长嘴又尖又直，背部闪着亮蓝色，腹部橙色。最可能是？',
      options: ['普通翠鸟', '戴胜', '灰喜鹊', '鹊鸲'],
      audio_text: '“唧——”尖细、短促，常在贴水疾飞时发出。',
      answerIndex: 0,
      explanation:
        '戴胜有羽冠和黑白翅、长嘴向下弯；灰喜鹊翅尾天蓝但体型大、腹部无橙色；鹊鸲是黑白配色且尾巴上翘。',
    },
  ],
}

// 鸟名 → 拼音文件名映射（GitHub Pages 对中文 URL 兼容差，统一用拼音命名）
export const BIRD_SLUG = {
  "麻雀": "maque",
  "珠颈斑鸠": "zhujingbanjiu",
  "乌鸫": "wudong",
  "白头鹎": "baitoubei",
  "鹊鸲": "quequ",
  "白鹡鸰": "baijiling",
  "喜鹊": "xique",
  "夜鹭": "yelu",
  "白鹭": "bailu",
  "普通翠鸟": "putongcuiniao",
  "戴胜": "daisheng",
  "大山雀": "dashanque",
  "红头长尾山雀": "hongtouchangweishanque",
  "黑脸噪鹛": "heilianzaomei",
  "灰喜鹊": "huixique",
  "暗绿绣眼鸟": "anlvxiuyanniao",
  "家燕": "jiayan",
  "八哥": "bage",
  "丝光椋鸟": "siguangliangniao",
  "红嘴蓝鹊": "hongzuilanque",
  "棕背伯劳": "zongbeibolao",
  "黄腹山雀": "huangfushanque",
  "画眉": "huamei",
  "黑枕黄鹂": "heizhenhuangli",
  "灰椋鸟": "huiliangniao",
  "金翅雀": "jinchique",
  "黑尾蜡嘴雀": "heiweilazuique",
  "金腰燕": "jinyaoyan",
  "黑领椋鸟": "heilingliangniao",
  "红耳鹎": "hongerbei",
  "领雀嘴鹎": "lingquezuibei",
  "环颈雉": "huanjingzhi",
  "大嘴乌鸦": "dazuiwuya",
  "棕头鸦雀": "zongtouyaque",
  "银喉长尾山雀": "yinhouchangweishanque",
  "松鸦": "songya",
  "白腰文鸟": "baiyaowenniao",
  "斑文鸟": "banwenniao",
  "小鸊鷉": "xiaopiti",
  "黑水鸡": "heishuiji",
  "绿头鸭": "lvtouya",
  "鸳鸯": "yuanyang",
  "大白鹭": "dabailu",
  "普通鸬鹚": "putongluci",
  "白骨顶": "baiguding",
  "斑嘴鸭": "banzuiya",
  "池鹭": "chilu",
  "苍鹭": "canglu",
  "牛背鹭": "niubeilu",
  "中白鹭": "zhongbailu",
  "凤头鸊鷉": "fengtoupiti",
  "白胸苦恶鸟": "baixiongkueniao",
  "灰头麦鸡": "huitoumaiji",
  "凤头麦鸡": "fengtoumaiji",
  "红嘴鸥": "hongzuiou",
  "黑翅长脚鹬": "heichichangjiaoyu",
  "赤麻鸭": "chimaya",
  "绿翅鸭": "lvchiya",
  "赤膀鸭": "chibangya",
  "普通秋沙鸭": "putongqiushaya",
  "黄苇鳽": "huangweijian",
  "纯色山鹪莺": "chunseshanjiaoying",
  "红尾水鸲": "hongweishuiqu",
  "琵嘴鸭": "pizuiya",
  "西伯利亚银鸥": "xiboliyayinou",
  "环颈鸻": "huanjingheng",
  "金眶鸻": "jinkuangheng",
  "长嘴剑鸻": "changzuijianheng",
  "反嘴鹬": "fanzuiyu",
  "白腰草鹬": "baiyaocaoyu",
  "林鹬": "linyu",
  "矶鹬": "jiyu",
  "中华攀雀": "zhonghuapanque",
  "白冠燕尾": "baiguanyanwei",
  "北红尾鸲": "beihongweiqu",
  "山斑鸠": "shanbanjiu",
  "大斑啄木鸟": "dabanzhuomuniao",
  "灰胸竹鸡": "huixiongzhuji",
  "乌灰鸫": "wuhuidong",
  "灰背鸫": "huibeidong",
  "白腹鸫": "baifudong",
  "斑鸫": "bandong",
  "红胁蓝尾鸲": "hongxielanweiqu",
  "黄喉鹀": "huanghouwu",
  "棕扇尾莺": "zongshanweiying",
  "北灰鹟": "beihuiweng",
  "白腹蓝鹟": "baifulanweng",
  "鸲姬鹟": "qujiweng",
  "红尾伯劳": "hongweibolao",
  "燕雀": "yanque",
  "灰鹡鸰": "huijiling",
  "白鹇": "baixian",
  "灰树鹊": "huishuque",
  "栗背短脚鹎": "libeiduanjiaobei",
  "绿翅短脚鹎": "lvchiduanjiaobei",
  "灰头鹀": "huitouwu",
  "三宝鸟": "sanbaoniao",
  "白眉鹀": "baimeiwu",
  "小鹀": "xiaowu",
  "黄眉柳莺": "huangmeiliuying",
  "黄腰柳莺": "huangyaoliuying",
  "极北柳莺": "jibeiliuying",
  "褐柳莺": "heliuying",
  "黄雀": "huangque",
  "强脚树莺": "qiangjiaoshuying",
  "斑姬啄木鸟": "banjizhuomuniao",
  "星头啄木鸟": "xingtouzhuomuniao",
  "棕脸鹟莺": "zonglianwengying",
  "红头穗鹛": "hongtousuimei",
  "红隼": "hongsun",
  "黑翅鸢": "heichiyuan",
  "凤头鹰": "fengtouying",
  "斑头鸺鹠": "bantouxiuliu",
  "四声杜鹃": "sishengdujuan",
  "大杜鹃": "dadujuan",
  "普通鵟": "putongkuang",
  "普通夜鹰": "putongyeying",
  "领角鸮": "lingjiaoxiao",
  "短耳鸮": "duanerxiao",
}
const slugOf = (name) => BIRD_SLUG[name] ?? name
// 图片统一使用 public/images 下的本地资源
const IMAGE_BASE = '/images'
const realImageOf = (name) => `${IMAGE_BASE}/${slugOf(name)}.webp`
const cartoonImageOf = (name) => `${IMAGE_BASE}/${slugOf(name)}_cartoon.webp`

// 多形态显式配置：仅为本地已有的形态图片录入。
// suffix 为空字符串时使用默认主图 realImg。未配置的鸟 forms 为空数组。
const FORM_CONFIG = {
  鸳鸯: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  绿头鸭: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  普通秋沙鸭: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  赤麻鸭: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  环颈雉: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  白鹇: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  普通翠鸟: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  鹊鸲: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  北红尾鸲: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  红胁蓝尾鸲: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  红尾水鸲: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  乌灰鸫: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  灰背鸫: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  白腹鸫: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  鸲姬鹟: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  灰头鹀: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  黄喉鹀: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  白眉鹀: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  大斑啄木鸟: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  红隼: [{ label: '雄鸟', suffix: '' }, { label: '雌鸟', suffix: '_f' }],
  西伯利亚银鸥: [{ label: '成鸟', suffix: '' }, { label: '亚成鸟', suffix: '_j' }],
  红嘴鸥: [{ label: '成鸟', suffix: '' }, { label: '亚成鸟', suffix: '_j' }],
  黑翅鸢: [{ label: '成鸟', suffix: '' }, { label: '亚成鸟', suffix: '_j' }],
  小鸊鷉: [{ label: '繁殖羽', suffix: '' }, { label: '非繁殖羽', suffix: '_nb' }],
  普通鸬鹚: [{ label: '繁殖羽', suffix: '' }, { label: '非繁殖羽', suffix: '_nb' }],
  // 新增的形态（依据本地图片补充）：赤膀鸭 / 绿翅鸭 / 琵嘴鸭 雌鸟，凤头鸊鷉 / 牛背鹭 / 池鹭 非繁殖羽
  赤膀鸭: [
    { label: '雄鸟', suffix: '' },
    { label: '雌鸟', suffix: '_f' },
  ],
  绿翅鸭: [
    { label: '雄鸟', suffix: '' },
    { label: '雌鸟', suffix: '_f' },
  ],
  琵嘴鸭: [
    { label: '雄鸟', suffix: '' },
    { label: '雌鸟', suffix: '_f' },
  ],
  凤头鸊鷉: [
    { label: '繁殖羽', suffix: '' },
    { label: '非繁殖羽', suffix: '_nb' },
  ],
  牛背鹭: [
    { label: '繁殖羽', suffix: '' },
    { label: '非繁殖羽', suffix: '_nb' },
  ],
  池鹭: [
    { label: '繁殖羽', suffix: '' },
    { label: '非繁殖羽', suffix: '_nb' },
  ],
  白腹蓝鹟: [
    { label: '雄鸟', suffix: '' },
    { label: '雌鸟', suffix: '_f' },
    { label: '雄鸟第一年冬羽', suffix: '_m_1w' },
  ],
}

// 根据 FORM_CONFIG 生成 forms 数组；未配置返回空数组。
function formsOf(name) {
  const config = FORM_CONFIG[name]
  if (!config?.length) return []
  const slug = slugOf(name)
  return config.map(({ label, suffix }) => ({
    label,
    imageUrl: suffix ? `${IMAGE_BASE}/${slug}${suffix}.webp` : realImageOf(name),
    desc: `${label}形态`,
  }))
}

// 活动时间与居留状态 Mock 数据；未列出的鸟默认白天活动、留鸟。
const ACTIVITY_BY_BIRD = {
  夜鹭: ['day', 'night'],
  普通夜鹰: ['night'],
  斑头鸺鹠: ['night'],
  领角鸮: ['night'],
  短耳鸮: ['day', 'night'],
  四声杜鹃: ['day', 'night'],
  大杜鹃: ['day', 'night']
}

const RESIDENCY_BY_BIRD = {
  中白鹭: '夏候鸟/旅鸟',
  家燕: '夏候鸟',
  金腰燕: '夏候鸟',
  黑枕黄鹂: '夏候鸟',
  大杜鹃: '夏候鸟',
  四声杜鹃: '夏候鸟',
  三宝鸟: '夏候鸟',
  普通夜鹰: '夏候鸟',
  白腹蓝鹟: '旅鸟',
  鸲姬鹟: '旅鸟',
  红尾伯劳: '夏候鸟',
  绿头鸭: '冬候鸟',
  鸳鸯: '留鸟/冬候鸟',
  普通鸬鹚: '冬候鸟',
  赤麻鸭: '冬候鸟',
  普通秋沙鸭: '冬候鸟',
  红嘴鸥: '冬候鸟',
  西伯利亚银鸥: '冬候鸟',
  凤头麦鸡: '冬候鸟',
  北红尾鸲: '冬候鸟',
  乌灰鸫: '冬候鸟',
  灰背鸫: '冬候鸟',
  白腹鸫: '冬候鸟',
  斑鸫: '冬候鸟',
  黄喉鹀: '冬候鸟',
  灰头鹀: '冬候鸟',
  燕雀: '冬候鸟',
  小鹀: '冬候鸟',
  黄雀: '冬候鸟',
  普通鵟: '冬候鸟',
  短耳鸮: '冬候鸟',
  红胁蓝尾鸲: '冬候鸟',
  黄眉柳莺: '旅鸟',
  黄腰柳莺: '冬候鸟',
  极北柳莺: '旅鸟',
  褐柳莺: '旅鸟',
  灰头麦鸡: '夏候鸟',
  黑翅长脚鹬: '旅鸟',
  反嘴鹬: '冬候鸟',
  金眶鸻: '夏候鸟',
  环颈鸻: '冬候鸟',
  白眉鹀: '冬候鸟',
}

const activityOf = (name) => ACTIVITY_BY_BIRD[name] ?? ['day']
const residencyOf = (name) => RESIDENCY_BY_BIRD[name] ?? '留鸟'

const INTERNATIONAL_BIRD_NAMES = {
  麻雀: { englishName: 'Eurasian Tree Sparrow', scientificName: 'Passer montanus' },
  乌鸫: { englishName: 'Chinese Blackbird', scientificName: 'Turdus mandarinus' },
  珠颈斑鸠: { englishName: 'Spotted Dove', scientificName: 'Spilopelia chinensis' },
  白头鹎: { englishName: 'Light-vented Bulbul', scientificName: 'Pycnonotus sinensis' },
  白鹡鸰: { englishName: 'White Wagtail', scientificName: 'Motacilla alba' },
  喜鹊: { englishName: 'Oriental Magpie', scientificName: 'Pica serica' },
  普通翠鸟: { englishName: 'Common Kingfisher', scientificName: 'Alcedo atthis' },
  鹊鸲: { englishName: 'Oriental Magpie-Robin', scientificName: 'Copsychus saularis' },
  戴胜: { englishName: 'Eurasian Hoopoe', scientificName: 'Upupa epops' },
  大山雀: { englishName: 'Cinereous Tit', scientificName: 'Parus cinereus' },
  红头长尾山雀: { englishName: 'Black-throated Bushtit', scientificName: 'Aegithalos concinnus' },
  黑脸噪鹛: { englishName: 'Masked Laughingthrush', scientificName: 'Pterorhinus perspicillatus' },
  灰喜鹊: { englishName: 'Azure-winged Magpie', scientificName: 'Cyanopica cyanus' },
  暗绿绣眼鸟: { englishName: "Swinhoe's White-eye", scientificName: 'Zosterops simplex' },
  家燕: { englishName: 'Barn Swallow', scientificName: 'Hirundo rustica' },
  八哥: { englishName: 'Crested Myna', scientificName: 'Acridotheres cristatellus' },
  丝光椋鸟: { englishName: 'Red-billed Starling', scientificName: 'Spodiopsar sericeus' },
  红嘴蓝鹊: { englishName: 'Red-billed Blue Magpie', scientificName: 'Urocissa erythroryncha' },
  棕背伯劳: { englishName: 'Long-tailed Shrike', scientificName: 'Lanius schach' },
  黄腹山雀: { englishName: 'Yellow-bellied Tit', scientificName: 'Pardaliparus venustulus' },
  画眉: { englishName: 'Chinese Hwamei', scientificName: 'Garrulax canorus' },
  黑枕黄鹂: { englishName: 'Black-naped Oriole', scientificName: 'Oriolus chinensis' },
  灰椋鸟: { englishName: 'White-cheeked Starling', scientificName: 'Spodiopsar cineraceus' },
  金翅雀: { englishName: 'Oriental Greenfinch', scientificName: 'Chloris sinica' },
  黑尾蜡嘴雀: { englishName: 'Chinese Grosbeak', scientificName: 'Eophona migratoria' },
  金腰燕: { englishName: 'Eastern Red-rumped Swallow', scientificName: 'Cecropis daurica' },
  黑领椋鸟: { englishName: 'Black-collared Starling', scientificName: 'Gracupica nigricollis' },
  红耳鹎: { englishName: 'Red-whiskered Bulbul', scientificName: 'Pycnonotus jocosus' },
  领雀嘴鹎: { englishName: 'Collared Finchbill', scientificName: 'Spizixos semitorques' },
  环颈雉: { englishName: 'Ring-necked Pheasant', scientificName: 'Phasianus colchicus' },
  大嘴乌鸦: { englishName: 'Large-billed Crow', scientificName: 'Corvus macrorhynchos' },
  棕头鸦雀: { englishName: 'Vinous-throated Parrotbill', scientificName: 'Sinosuthora webbiana' },
  银喉长尾山雀: { englishName: 'Silver-throated Bushtit', scientificName: 'Aegithalos glaucogularis' },
  松鸦: { englishName: 'Eurasian Jay', scientificName: 'Garrulus glandarius' },
  白腰文鸟: { englishName: 'White-rumped Munia', scientificName: 'Lonchura striata' },
  斑文鸟: { englishName: 'Scaly-breasted Munia', scientificName: 'Lonchura punctulata' },
  夜鹭: { englishName: 'Black-crowned Night Heron', scientificName: 'Nycticorax nycticorax' },
  白鹭: { englishName: 'Little Egret', scientificName: 'Egretta garzetta' },
  小鸊鷉: { englishName: 'Little Grebe', scientificName: 'Tachybaptus ruficollis' },
  黑水鸡: { englishName: 'Common Moorhen', scientificName: 'Gallinula chloropus' },
  绿头鸭: { englishName: 'Mallard', scientificName: 'Anas platyrhynchos' },
  鸳鸯: { englishName: 'Mandarin Duck', scientificName: 'Aix galericulata' },
  大白鹭: { englishName: 'Great Egret', scientificName: 'Ardea alba' },
  普通鸬鹚: { englishName: 'Great Cormorant', scientificName: 'Phalacrocorax carbo' },
  白骨顶: { englishName: 'Eurasian Coot', scientificName: 'Fulica atra' },
  斑嘴鸭: { englishName: 'Eastern Spot-billed Duck', scientificName: 'Anas zonorhyncha' },
  池鹭: { englishName: 'Chinese Pond Heron', scientificName: 'Ardeola bacchus' },
  苍鹭: { englishName: 'Grey Heron', scientificName: 'Ardea cinerea' },
  牛背鹭: { englishName: 'Eastern Cattle Egret', scientificName: 'Bubulcus coromandus' },
  中白鹭: { englishName: 'Intermediate Egret', scientificName: 'Ardea intermedia' },
  凤头鸊鷉: { englishName: 'Great Crested Grebe', scientificName: 'Podiceps cristatus' },
  白胸苦恶鸟: { englishName: 'White-breasted Waterhen', scientificName: 'Amaurornis phoenicurus' },
  灰头麦鸡: { englishName: 'Grey-headed Lapwing', scientificName: 'Vanellus cinereus' },
  凤头麦鸡: { englishName: 'Northern Lapwing', scientificName: 'Vanellus vanellus' },
  红嘴鸥: { englishName: 'Black-headed Gull', scientificName: 'Chroicocephalus ridibundus' },
  黑翅长脚鹬: { englishName: 'Black-winged Stilt', scientificName: 'Himantopus himantopus' },
  赤麻鸭: { englishName: 'Ruddy Shelduck', scientificName: 'Tadorna ferruginea' },
  绿翅鸭: { englishName: 'Eurasian Teal', scientificName: 'Anas crecca' },
  赤膀鸭: { englishName: 'Gadwall', scientificName: 'Mareca strepera' },
  普通秋沙鸭: { englishName: 'Common Merganser', scientificName: 'Mergus merganser' },
  黄苇鳽: { englishName: 'Yellow Bittern', scientificName: 'Ixobrychus sinensis' },
  纯色山鹪莺: { englishName: 'Zitting Cisticola', scientificName: 'Cisticola juncidis' },
  红尾水鸲: { englishName: 'Plumbeous Water Redstart', scientificName: 'Phoenicurus fuliginosus' },
  琵嘴鸭: { englishName: 'Northern Shoveler', scientificName: 'Spatula clypeata' },
  西伯利亚银鸥: { englishName: 'Vega Gull', scientificName: 'Larus vegae' },
  环颈鸻: { englishName: 'Kentish Plover', scientificName: 'Anarhynchus alexandrinus' },
  金眶鸻: { englishName: 'Little Ringed Plover', scientificName: 'Charadrius dubius' },
  长嘴剑鸻: { englishName: 'Long-billed Plover', scientificName: 'Charadrius placidus' },
  反嘴鹬: { englishName: 'Pied Avocet', scientificName: 'Recurvirostra avosetta' },
  白腰草鹬: { englishName: 'Green Sandpiper', scientificName: 'Tringa ochropus' },
  林鹬: { englishName: 'Wood Sandpiper', scientificName: 'Tringa glareola' },
  矶鹬: { englishName: 'Common Sandpiper', scientificName: 'Actitis hypoleucos' },
  中华攀雀: { englishName: 'Chinese Penduline Tit', scientificName: 'Remiz consobrinus' },
  白冠燕尾: { englishName: 'White-crowned Forktail', scientificName: 'Enicurus leschenaulti' },
  北红尾鸲: { englishName: 'Daurian Redstart', scientificName: 'Phoenicurus auroreus' },
  山斑鸠: { englishName: 'Oriental Turtle Dove', scientificName: 'Streptopelia orientalis' },
  大斑啄木鸟: { englishName: 'Great Spotted Woodpecker', scientificName: 'Dendrocopos major' },
  灰胸竹鸡: { englishName: 'Chinese Bamboo Partridge', scientificName: 'Bambusicola thoracicus' },
  乌灰鸫: { englishName: 'Japanese Thrush', scientificName: 'Turdus cardis' },
  灰背鸫: { englishName: 'Grey-backed Thrush', scientificName: 'Turdus hortulorum' },
  白腹鸫: { englishName: 'Pale Thrush', scientificName: 'Turdus pallidus' },
  斑鸫: { englishName: 'Dusky Thrush', scientificName: 'Turdus eunomus' },
  红胁蓝尾鸲: { englishName: 'Orange-flanked Bluetail', scientificName: 'Tarsiger cyanurus' },
  黄喉鹀: { englishName: 'Yellow-throated Bunting', scientificName: 'Emberiza elegans' },
  棕扇尾莺: { englishName: 'Zitting Cisticola', scientificName: 'Cisticola juncidis' },
  北灰鹟: { englishName: 'Asian Brown Flycatcher', scientificName: 'Muscicapa dauurica' },
  白腹蓝鹟: { englishName: 'Blue-and-white Flycatcher', scientificName: 'Cyanoptila cyanomelana' },
  鸲姬鹟: { englishName: 'Mugimaki Flycatcher', scientificName: 'Ficedula mugimaki' },
  红尾伯劳: { englishName: 'Brown Shrike', scientificName: 'Lanius cristatus' },
  燕雀: { englishName: 'Brambling', scientificName: 'Fringilla montifringilla' },
  灰鹡鸰: { englishName: 'Grey Wagtail', scientificName: 'Motacilla cinerea' },
  白鹇: { englishName: 'Silver Pheasant', scientificName: 'Lophura nycthemera' },
  灰树鹊: { englishName: 'Grey Treepie', scientificName: 'Dendrocitta formosae' },
  栗背短脚鹎: { englishName: 'Chestnut Bulbul', scientificName: 'Hemixos castanonotus' },
  绿翅短脚鹎: { englishName: 'Mountain Bulbul', scientificName: 'Ixos mcclellandii' },
  灰头鹀: { englishName: 'Black-faced Bunting', scientificName: 'Emberiza spodocephala' },
  三宝鸟: { englishName: 'Dollarbird', scientificName: 'Eurystomus orientalis' },
  白眉鹀: { englishName: "Tristram's Bunting", scientificName: 'Emberiza tristrami' },
  小鹀: { englishName: 'Little Bunting', scientificName: 'Emberiza pusilla' },
  黄眉柳莺: { englishName: 'Yellow-browed Warbler', scientificName: 'Phylloscopus inornatus' },
  黄腰柳莺: { englishName: "Pallas's Leaf Warbler", scientificName: 'Phylloscopus proregulus' },
  极北柳莺: { englishName: 'Arctic Warbler', scientificName: 'Phylloscopus borealis' },
  褐柳莺: { englishName: 'Dusky Warbler', scientificName: 'Phylloscopus fuscatus' },
  黄雀: { englishName: 'Eurasian Siskin', scientificName: 'Spinus spinus' },
  强脚树莺: { englishName: 'Brownish-flanked Bush Warbler', scientificName: 'Horornis fortipes' },
  斑姬啄木鸟: { englishName: 'Speckled Piculet', scientificName: 'Picumnus innominatus' },
  星头啄木鸟: { englishName: 'Grey-capped Pygmy Woodpecker', scientificName: 'Yungipicus canicapillus' },
  棕脸鹟莺: { englishName: 'Rufous-faced Warbler', scientificName: 'Abroscopus albogularis' },
  红头穗鹛: { englishName: 'Rufous-capped Babbler', scientificName: 'Cyanoderma ruficeps' },
  红隼: { englishName: 'Common Kestrel', scientificName: 'Falco tinnunculus' },
  黑翅鸢: { englishName: 'Black-winged Kite', scientificName: 'Elanus caeruleus' },
  凤头鹰: { englishName: 'Crested Goshawk', scientificName: 'Accipiter trivirgatus' },
  斑头鸺鹠: { englishName: 'Asian Barred Owlet', scientificName: 'Glaucidium cuculoides' },
  四声杜鹃: { englishName: 'Indian Cuckoo', scientificName: 'Cuculus micropterus' },
  大杜鹃: { englishName: 'Common Cuckoo', scientificName: 'Cuculus canorus' },
  普通鵟: { englishName: 'Eastern Buzzard', scientificName: 'Buteo japonicus' },
  普通夜鹰: { englishName: 'Grey Nightjar', scientificName: 'Caprimulgus jotaka' },
  领角鸮: { englishName: 'Collared Scops Owl', scientificName: 'Otus lettia' },
  短耳鸮: { englishName: 'Short-eared Owl', scientificName: 'Asio flammeus' },
}

// 分类学信息（目 / 科 / 属）；未列出的鸟不显示分类行，弹窗回退为「识别特征」标题
const TAXONOMY_BY_BIRD = {
  麻雀: { order: '雀形目', family: '雀科', genus: '麻雀属' },
  乌鸫: { order: '雀形目', family: '鸫科', genus: '鸫属' },
  珠颈斑鸠: { order: '鸽形目', family: '鸠鸽科', genus: '珠颈斑鸠属' },
  白头鹎: { order: '雀形目', family: '鹎科', genus: '鹎属' },
  白鹡鸰: { order: '雀形目', family: '鹡鸰科', genus: '鹡鸰属' },
  喜鹊: { order: '雀形目', family: '鸦科', genus: '鹊属' },
  普通翠鸟: { order: '佛法僧目', family: '翠鸟科', genus: '翠鸟属' },
  鹊鸲: { order: '雀形目', family: '鹟科', genus: '鹊鸲属' },
  戴胜: { order: '犀鸟目', family: '戴胜科', genus: '戴胜属' },
  大山雀: { order: '雀形目', family: '山雀科', genus: '山雀属' },
  红头长尾山雀: { order: '雀形目', family: '长尾山雀科', genus: '长尾山雀属' },
  黑脸噪鹛: { order: '雀形目', family: '噪鹛科', genus: '噪鹛属' },
  灰喜鹊: { order: '雀形目', family: '鸦科', genus: '灰喜鹊属' },
  暗绿绣眼鸟: { order: '雀形目', family: '绣眼鸟科', genus: '绣眼鸟属' },
  家燕: { order: '雀形目', family: '燕科', genus: '燕属' },
  八哥: { order: '雀形目', family: '椋鸟科', genus: '八哥属' },
  丝光椋鸟: { order: '雀形目', family: '椋鸟科', genus: '丝光椋鸟属' },
  红嘴蓝鹊: { order: '雀形目', family: '鸦科', genus: '蓝鹊属' },
  棕背伯劳: { order: '雀形目', family: '伯劳科', genus: '伯劳属' },
  黄腹山雀: { order: '雀形目', family: '山雀科', genus: '黄腹山雀属' },
  画眉: { order: '雀形目', family: '噪鹛科', genus: '噪鹛属' },
  黑枕黄鹂: { order: '雀形目', family: '黄鹂科', genus: '黄鹂属' },
  灰椋鸟: { order: '雀形目', family: '椋鸟科', genus: '丝光椋鸟属' },
  金翅雀: { order: '雀形目', family: '燕雀科', genus: '金翅雀属' },
  黑尾蜡嘴雀: { order: '雀形目', family: '燕雀科', genus: '蜡嘴雀属' },
  金腰燕: { order: '雀形目', family: '燕科', genus: '金腰燕属' },
  黑领椋鸟: { order: '雀形目', family: '椋鸟科', genus: '黑领椋鸟属' },
  红耳鹎: { order: '雀形目', family: '鹎科', genus: '鹎属' },
  领雀嘴鹎: { order: '雀形目', family: '鹎科', genus: '雀嘴鹎属' },
  环颈雉: { order: '鸡形目', family: '雉科', genus: '雉属' },
  大嘴乌鸦: { order: '雀形目', family: '鸦科', genus: '鸦属' },
  棕头鸦雀: { order: '雀形目', family: '鸦雀科', genus: '棕头鸦雀属' },
  银喉长尾山雀: { order: '雀形目', family: '长尾山雀科', genus: '长尾山雀属' },
  松鸦: { order: '雀形目', family: '鸦科', genus: '松鸦属' },
  白腰文鸟: { order: '雀形目', family: '梅花雀科', genus: '文鸟属' },
  斑文鸟: { order: '雀形目', family: '梅花雀科', genus: '文鸟属' },
  夜鹭: { order: '鹈形目', family: '鹭科', genus: '夜鹭属' },
  白鹭: { order: '鹈形目', family: '鹭科', genus: '白鹭属' },
  小鸊鷉: { order: '鸊鷉目', family: '鸊鷉科', genus: '小鸊鷉属' },
  黑水鸡: { order: '鹤形目', family: '秧鸡科', genus: '黑水鸡属' },
  绿头鸭: { order: '雁形目', family: '鸭科', genus: '鸭属' },
  鸳鸯: { order: '雁形目', family: '鸭科', genus: '鸳鸯属' },
  大白鹭: { order: '鹈形目', family: '鹭科', genus: '鹭属' },
  普通鸬鹚: { order: '鲣鸟目', family: '鸬鹚科', genus: '鸬鹚属' },
  白骨顶: { order: '鹤形目', family: '秧鸡科', genus: '骨顶属' },
  斑嘴鸭: { order: '雁形目', family: '鸭科', genus: '鸭属' },
  池鹭: { order: '鹈形目', family: '鹭科', genus: '池鹭属' },
  苍鹭: { order: '鹈形目', family: '鹭科', genus: '鹭属' },
  牛背鹭: { order: '鹈形目', family: '鹭科', genus: '牛背鹭属' },
  中白鹭: { order: '鹈形目', family: '鹭科', genus: '鹭属' },
  凤头鸊鷉: { order: '鸊鷉目', family: '鸊鷉科', genus: '鸊鷉属' },
  白胸苦恶鸟: { order: '鹤形目', family: '秧鸡科', genus: '苦恶鸟属' },
  灰头麦鸡: { order: '鸻形目', family: '鸻科', genus: '麦鸡属' },
  凤头麦鸡: { order: '鸻形目', family: '鸻科', genus: '麦鸡属' },
  红嘴鸥: { order: '鸻形目', family: '鸥科', genus: '棕头鸥属' },
  黑翅长脚鹬: { order: '鸻形目', family: '反嘴鹬科', genus: '长脚鹬属' },
  赤麻鸭: { order: '雁形目', family: '鸭科', genus: '麻鸭属' },
  绿翅鸭: { order: '雁形目', family: '鸭科', genus: '鸭属' },
  赤膀鸭: { order: '雁形目', family: '鸭科', genus: '鸭属' },
  普通秋沙鸭: { order: '雁形目', family: '鸭科', genus: '秋沙鸭属' },
  黄苇鳽: { order: '鹈形目', family: '鹭科', genus: '苇鳽属' },
  纯色山鹪莺: { order: '雀形目', family: '扇尾莺科', genus: '鹪莺属' },
  红尾水鸲: { order: '雀形目', family: '鹟科', genus: '红尾鸲属' },
  琵嘴鸭: { order: '雁形目', family: '鸭科', genus: '鸭属' },
  西伯利亚银鸥: { order: '鸻形目', family: '鸥科', genus: '鸥属' },
  环颈鸻: { order: '鸻形目', family: '鸻科', genus: '弯嘴鸻属' },
  金眶鸻: { order: '鸻形目', family: '鸻科', genus: '鸻属' },
  长嘴剑鸻: { order: '鸻形目', family: '鸻科', genus: '鸻属' },
  反嘴鹬: { order: '鸻形目', family: '反嘴鹬科', genus: '反嘴鹬属' },
  白腰草鹬: { order: '鸻形目', family: '鹬科', genus: '鹬属' },
  林鹬: { order: '鸻形目', family: '鹬科', genus: '鹬属' },
  矶鹬: { order: '鸻形目', family: '鹬科', genus: '鹬属' },
  中华攀雀: { order: '雀形目', family: '攀雀科', genus: '攀雀属' },
  白冠燕尾: { order: '雀形目', family: '鹟科', genus: '燕尾属' },
  北红尾鸲: { order: '雀形目', family: '鹟科', genus: '红尾鸲属' },
  山斑鸠: { order: '鸽形目', family: '鸠鸽科', genus: '斑鸠属' },
  大斑啄木鸟: { order: '鴷形目', family: '啄木鸟科', genus: '啄木鸟属' },
  灰胸竹鸡: { order: '鸡形目', family: '雉科', genus: '竹鸡属' },
  乌灰鸫: { order: '雀形目', family: '鸫科', genus: '鸫属' },
  灰背鸫: { order: '雀形目', family: '鸫科', genus: '鸫属' },
  白腹鸫: { order: '雀形目', family: '鸫科', genus: '鸫属' },
  斑鸫: { order: '雀形目', family: '鸫科', genus: '鸫属' },
  红胁蓝尾鸲: { order: '雀形目', family: '鹟科', genus: '鸲属' },
  黄喉鹀: { order: '雀形目', family: '鹀科', genus: '鹀属' },
  棕扇尾莺: { order: '雀形目', family: '扇尾莺科', genus: '扇尾莺属' },
  北灰鹟: { order: '雀形目', family: '鹟科', genus: '鹟属' },
  白腹蓝鹟: { order: '雀形目', family: '鹟科', genus: '蓝鹟属' },
  鸲姬鹟: { order: '雀形目', family: '鹟科', genus: '姬鹟属' },
  红尾伯劳: { order: '雀形目', family: '伯劳科', genus: '伯劳属' },
  燕雀: { order: '雀形目', family: '燕雀科', genus: '燕雀属' },
  灰鹡鸰: { order: '雀形目', family: '鹡鸰科', genus: '鹡鸰属' },
  白鹇: { order: '鸡形目', family: '雉科', genus: '鹇属' },
  灰树鹊: { order: '雀形目', family: '鸦科', genus: '树鹊属' },
  栗背短脚鹎: { order: '雀形目', family: '鹎科', genus: '短脚鹎属' },
  绿翅短脚鹎: { order: '雀形目', family: '鹎科', genus: '短脚鹎属' },
  灰头鹀: { order: '雀形目', family: '鹀科', genus: '鹀属' },
  三宝鸟: { order: '佛法僧目', family: '佛法僧科', genus: '三宝鸟属' },
  白眉鹀: { order: '雀形目', family: '鹀科', genus: '鹀属' },
  小鹀: { order: '雀形目', family: '鹀科', genus: '鹀属' },
  黄眉柳莺: { order: '雀形目', family: '柳莺科', genus: '柳莺属' },
  黄腰柳莺: { order: '雀形目', family: '柳莺科', genus: '柳莺属' },
  极北柳莺: { order: '雀形目', family: '柳莺科', genus: '柳莺属' },
  褐柳莺: { order: '雀形目', family: '柳莺科', genus: '柳莺属' },
  黄雀: { order: '雀形目', family: '燕雀科', genus: '黄雀属' },
  强脚树莺: { order: '雀形目', family: '树莺科', genus: '树莺属' },
  斑姬啄木鸟: { order: '鴷形目', family: '啄木鸟科', genus: '姬啄木鸟属' },
  星头啄木鸟: { order: '鴷形目', family: '啄木鸟科', genus: '啄木鸟属' },
  棕脸鹟莺: { order: '雀形目', family: '树莺科', genus: '鹟莺属' },
  红头穗鹛: { order: '雀形目', family: '林鹛科', genus: '穗鹛属' },
  红隼: { order: '隼形目', family: '隼科', genus: '隼属' },
  黑翅鸢: { order: '鹰形目', family: '鹰科', genus: '黑翅鸢属' },
  凤头鹰: { order: '鹰形目', family: '鹰科', genus: '鹰属' },
  斑头鸺鹠: { order: '鸮形目', family: '鸱鸮科', genus: '鸺鹠属' },
  四声杜鹃: { order: '鹃形目', family: '杜鹃科', genus: '杜鹃属' },
  大杜鹃: { order: '鹃形目', family: '杜鹃科', genus: '杜鹃属' },
  普通鵟: { order: '鹰形目', family: '鹰科', genus: '鵟属' },
  普通夜鹰: { order: '夜鹰目', family: '夜鹰科', genus: '夜鹰属' },
  领角鸮: { order: '鸮形目', family: '鸱鸮科', genus: '角鸮属' },
  短耳鸮: { order: '鸮形目', family: '鸱鸮科', genus: '耳鸮属' },
}

// 本地鸟鸣音频：文件放在 public/audio/<slug>.mp3，已是裁剪好的完整片段。
// 新增录音后把鸟名加进 AUDIO_BIRDS 即可；未登记的鸟在答题页展示「声音特征」文字卡片。
const AUDIO_BIRDS = new Set([
  '乌鸫',
  '白头鹎',
  '白鹡鸰',
  '喜鹊',
  '夜鹭',
  '白鹭',
  '普通翠鸟',
  '大山雀',
  '黑脸噪鹛',
  '红嘴蓝鹊',
  '黄苇鳽',
  '白胸苦恶鸟',
  '灰胸竹鸡',
  '小鸊鷉',
  '中华攀雀',
  '红尾伯劳',
  '大嘴乌鸦',
  '松鸦',
  '麻雀',
  '珠颈斑鸠',
])

const audioUrlOf = (name) =>
  AUDIO_BIRDS.has(name) ? `/audio/${slugOf(name)}.mp3` : undefined

export const levelsData = baseLevels.map((level) => ({
  ...level,
  birds: level.birds.map((bird) => ({
    ...bird,
    realImg: realImageOf(bird.name),
    cartoonImg: cartoonImageOf(bird.name),
    forms: formsOf(bird.name),
    activity: activityOf(bird.name),
    residency: residencyOf(bird.name),
    ...(INTERNATIONAL_BIRD_NAMES[bird.name] ?? {}),
    taxonomy: TAXONOMY_BY_BIRD[bird.name],
    audioUrl: audioUrlOf(bird.name),
    questions: [...bird.questions, ...(EXTRA_QUESTIONS[bird.id] ?? [])],
  })),
}))

// ---------------------------------------------------------------------------
// 新增鸟种名单（最终版图鉴，题库待补充）：[名称, 分类, 难度]
// 分类 category：city 城市林地 / water 水边湿地 / forest 林地山野 / raptor 猛禽夜行
// 难度 level：入门 / 进阶 / 大师
// 原有 10 种鸟的完整题库保留在上方 levelsData 中，不在此重复。
// ---------------------------------------------------------------------------
const ADDITIONAL_BIRD_LIST = [
  // --- 城市林地 · 入门 ---
  ['戴胜', 'city', '入门'],
  ['大山雀', 'city', '入门'],
  ['红头长尾山雀', 'city', '入门'],
  ['黑脸噪鹛', 'city', '入门'],
  ['灰喜鹊', 'city', '入门'],
  ['暗绿绣眼鸟', 'city', '入门'],
  ['家燕', 'city', '入门'],
  ['八哥', 'city', '入门'],
  ['丝光椋鸟', 'city', '入门'],
  ['红嘴蓝鹊', 'city', '入门'],
  // --- 城市林地 · 进阶 ---
  ['棕背伯劳', 'city', '进阶'],
  ['黄腹山雀', 'city', '进阶'],
  ['画眉', 'city', '进阶'],
  ['黑枕黄鹂', 'city', '进阶'],
  ['灰椋鸟', 'city', '进阶'],
  ['金翅雀', 'city', '进阶'],
  ['黑尾蜡嘴雀', 'city', '进阶'],
  ['金腰燕', 'city', '进阶'],
  ['黑领椋鸟', 'city', '进阶'],
  ['红耳鹎', 'city', '进阶'],
  ['领雀嘴鹎', 'city', '进阶'],
  ['环颈雉', 'city', '进阶'],
  ['大嘴乌鸦', 'city', '进阶'],
  ['棕头鸦雀', 'city', '进阶'],
  ['银喉长尾山雀', 'city', '进阶'],
  ['松鸦', 'city', '进阶'],
  // --- 城市林地 · 大师 ---
  ['白腰文鸟', 'city', '大师'],
  ['斑文鸟', 'city', '大师'],
  // --- 水边湿地 · 入门 ---
  ['小鸊鷉', 'water', '入门'],
  ['黑水鸡', 'water', '入门'],
  ['绿头鸭', 'water', '入门'],
  ['鸳鸯', 'water', '入门'],
  ['大白鹭', 'water', '入门'],
  ['普通鸬鹚', 'water', '入门'],
  // --- 水边湿地 · 进阶 ---
  ['白骨顶', 'water', '进阶'],
  ['斑嘴鸭', 'water', '进阶'],
  ['池鹭', 'water', '进阶'],
  ['苍鹭', 'water', '进阶'],
  ['牛背鹭', 'water', '进阶'],
  ['中白鹭', 'water', '进阶'],
  ['凤头鸊鷉', 'water', '进阶'],
  ['白胸苦恶鸟', 'water', '进阶'],
  ['灰头麦鸡', 'water', '进阶'],
  ['凤头麦鸡', 'water', '进阶'],
  ['红嘴鸥', 'water', '进阶'],
  ['黑翅长脚鹬', 'water', '进阶'],
  ['赤麻鸭', 'water', '进阶'],
  ['绿翅鸭', 'water', '进阶'],
  ['赤膀鸭', 'water', '进阶'],
  ['普通秋沙鸭', 'water', '进阶'],
  ['黄苇鳽', 'water', '进阶'],
  ['纯色山鹪莺', 'water', '进阶'],
  ['红尾水鸲', 'water', '进阶'],
  ['琵嘴鸭', 'water', '进阶'],
  // --- 水边湿地 · 大师 ---
  ['西伯利亚银鸥', 'water', '大师'],
  ['环颈鸻', 'water', '大师'],
  ['金眶鸻', 'water', '大师'],
  ['长嘴剑鸻', 'water', '大师'],
  ['反嘴鹬', 'water', '大师'],
  ['白腰草鹬', 'water', '大师'],
  ['林鹬', 'water', '大师'],
  ['矶鹬', 'water', '大师'],
  ['中华攀雀', 'water', '大师'],
  ['白冠燕尾', 'water', '大师'],
  // --- 林地山野 · 入门 ---
  ['北红尾鸲', 'forest', '入门'],
  ['山斑鸠', 'forest', '入门'],
  ['大斑啄木鸟', 'forest', '入门'],
  ['灰胸竹鸡', 'forest', '入门'],
  // --- 林地山野 · 进阶 ---
  ['乌灰鸫', 'forest', '进阶'],
  ['灰背鸫', 'forest', '进阶'],
  ['白腹鸫', 'forest', '进阶'],
  ['斑鸫', 'forest', '进阶'],
  ['红胁蓝尾鸲', 'forest', '进阶'],
  ['黄喉鹀', 'forest', '进阶'],
  ['棕扇尾莺', 'forest', '进阶'],
  ['北灰鹟', 'forest', '进阶'],
  ['白腹蓝鹟', 'forest', '进阶'],
  ['鸲姬鹟', 'forest', '进阶'],
  ['红尾伯劳', 'forest', '进阶'],
  ['燕雀', 'forest', '进阶'],
  ['灰鹡鸰', 'forest', '进阶'],
  ['白鹇', 'forest', '进阶'],
  ['灰树鹊', 'forest', '进阶'],
  ['栗背短脚鹎', 'forest', '进阶'],
  ['绿翅短脚鹎', 'forest', '进阶'],
  ['灰头鹀', 'forest', '进阶'],
  ['三宝鸟', 'forest', '进阶'],
  // --- 林地山野 · 大师 ---
  ['白眉鹀', 'forest', '大师'],
  ['小鹀', 'forest', '大师'],
  ['黄眉柳莺', 'forest', '大师'],
  ['黄腰柳莺', 'forest', '大师'],
  ['极北柳莺', 'forest', '大师'],
  ['褐柳莺', 'forest', '大师'],
  ['黄雀', 'forest', '大师'],
  ['强脚树莺', 'forest', '大师'],
  ['斑姬啄木鸟', 'forest', '大师'],
  ['星头啄木鸟', 'forest', '大师'],
  ['棕脸鹟莺', 'forest', '大师'],
  ['红头穗鹛', 'forest', '大师'],
  // --- 猛禽夜行 · 入门 ---
  ['红隼', 'raptor', '入门'],
  // --- 猛禽夜行 · 进阶 ---
  ['黑翅鸢', 'raptor', '进阶'],
  ['凤头鹰', 'raptor', '进阶'],
  ['斑头鸺鹠', 'raptor', '进阶'],
  ['四声杜鹃', 'raptor', '进阶'],
  ['大杜鹃', 'raptor', '进阶'],
  // --- 猛禽夜行 · 大师 ---
  ['普通鵟', 'raptor', '大师'],
  ['普通夜鹰', 'raptor', '大师'],
  ['领角鸮', 'raptor', '大师'],
  ['短耳鸮', 'raptor', '大师'],
]

// 名录鸟种补充题库：按名称索引，未补充的鸟种自动使用空数组
const QUESTION_BANK = {
  戴胜: [
    {
      id: 'hoopoe-q1',
      type: 'appearance',
      question:
        '在公园草地上，有一只鸟用细长的嘴在泥土里探找虫子。它头顶有醒目的羽冠，翅膀是黑白相间的条纹。它是？',
      options: ['戴胜', '大斑啄木鸟', '大山雀', '白鹡鸰'],
      answerIndex: 0,
      explanation:
        '戴胜最典型的特征是头顶的羽冠和黑白相间的翅膀。它们常在地面活动，用长嘴翻开泥土寻找昆虫。虽然啄食的行为会让人联想到啄木鸟，但是它和犀鸟的关系更近哦。',
    },
    {
      id: 'hoopoe-q2',
      type: 'behavior',
      question: '戴胜在受到惊吓或鸣叫时，通常会做出什么动作？',
      options: ['尾巴上下摆动', '头顶的羽冠展开像一把扇子', '原地起跳', '潜入水中'],
      answerIndex: 1,
      explanation:
        '戴胜在激动或鸣叫时，头顶的羽冠会像折扇一样展开，这也是它极具辨识度的行为特征。戴胜的名字也和它的羽冠有关。',
    },
  ],
  大山雀: [
    {
      id: 'greattit-q1',
      type: 'appearance',
      question:
        '一只小鸟停在树枝上，脸颊是纯白色的，但胸腹部有一条明显的黑色纵纹，像系了一条"黑领带"。它是？',
      options: ['黄腹山雀', '大山雀', '白头鹎', '棕头鸦雀'],
      answerIndex: 1,
      explanation: '大山雀最经典的特征就是白脸颊和胸腹部的"黑领带"。',
    },
    {
      id: 'greattit-q2',
      type: 'sound',
      question:
        '在树林里，你听到一种非常有节奏、类似"拉锯子"或"叽叽嘿——叽叽嘿——"的两音节叫声，最可能是哪种鸟？',
      options: ['大山雀', '红头长尾山雀', '乌鸫', '暗绿绣眼鸟'],
      answerIndex: 0,
      explanation:
        '大山雀的叫声极其好认，通常是清脆连续的两音节，听起来像在喊"自-己-吃，自-己-吃"，这是它的声音标签。',
    },
  ],
  红头长尾山雀: [
    {
      id: 'blackthroattit-q1',
      type: 'appearance',
      question:
        '一群体型极小、尾巴很长的小鸟飞过。它们头顶是红棕色的，脸上有黑色的眼罩，喉部有一块黑色斑块。它们是？',
      options: ['暗绿绣眼鸟', '红头长尾山雀', '大山雀', '白腰文鸟'],
      answerIndex: 1,
      explanation:
        '红头长尾山雀外号"小肥啾"，红头顶、黑眼罩和黑喉斑是它的标志。它们通常成群活动，在树枝间跳跃。',
    },
  ],
  黑脸噪鹛: [
    {
      id: 'maskedlaughingthrush-q1',
      type: 'appearance',
      question:
        '一种体色偏褐色的鸟，最显眼的特征是眼睛周围有一大块纯黑色的区域，像戴了一副大"墨镜"。它是？',
      options: ['画眉', '黑脸噪鹛', '乌鸫', '灰树鹊'],
      answerIndex: 1,
      explanation:
        '黑脸噪鹛的"黑脸"和"墨镜"是它名字的由来。它们非常喧闹，经常成群在灌木丛中大声嚷嚷。',
    },
    {
      id: 'maskedlaughingthrush-q2',
      type: 'sound',
      question:
        '在公园的灌木丛里，传来一阵极其嘈杂、大声且混乱的"giao"声，像是一群人在吵架。这多半是哪种鸟的群鸣？',
      options: ['黑脸噪鹛', '大山雀', '珠颈斑鸠', '家燕'],
      answerIndex: 0,
      explanation:
        '黑脸噪鹛集群且极度喧闹，叫声杂乱嘈杂。往往是"只闻其声，难见其影"，听到这种吵架般的群鸣，基本就是它们。说不定他们会从树丛里蹦出来在草丛落叶里希希簌簌地翻找食物。',
    },
  ],
  灰喜鹊: [
    {
      id: 'azurewingedmagpie-q1',
      type: 'appearance',
      question:
        '一只鸟从头顶飞过，头是黑色的，身体灰褐色，但翅膀和长尾巴是极其显眼的天蓝色。它是？',
      options: ['喜鹊', '红嘴蓝鹊', '灰喜鹊', '普通翠鸟'],
      answerIndex: 2,
      explanation:
        '灰喜鹊虽然名字带"灰"，但它翅膀和尾巴上的天蓝色非常亮眼。它常成群活动，飞行时翅膀会露出蓝白相间的斑块。',
    },
  ],
  暗绿绣眼鸟: [
    {
      id: 'japanesewhiteeye-q1',
      type: 'appearance',
      question:
        '在开满花树木灌木上，有一群非常小巧的绿色小鸟在啄食花蜜。它们最特别的地方是眼睛周围有一圈白色的绒毛。它们是？',
      options: ['黄腹山雀', '暗绿绣眼鸟', '柳莺', '大山雀'],
      answerIndex: 1,
      explanation:
        '那一圈白色的羽毛就像绣上去的一样，因此得名"绣眼"。它们体型极小，喜欢在树丛中穿梭觅食，春夏啄食花蜜，秋冬寻找小果实。',
    },
  ],
  家燕: [
    {
      id: 'barNswallow-q1',
      type: 'appearance',
      question:
        '春天到了，经常能看到一种鸟在屋檐下筑巢，或者贴着地面疾飞捕虫，甚至会看到他们落在泥地上啄泥巴。它有深蓝色的背部、白色的腹部、红色的喉部，以及像剪刀一样分叉的尾巴。它是？',
      options: ['金腰燕', '家燕', '鹊鸲', '喜鹊'],
      answerIndex: 1,
      explanation:
        '剪刀尾和赭红色的喉部是家燕的标志。它们极其喜欢在人类的建筑物屋檐下用泥巴筑巢，是最亲近人类的鸟类之一。',
    },
    {
      id: 'barnSwallow-q2',
      type: 'behavior',
      question: '家燕在天空中飞行时，最典型的动作是？',
      options: ['波浪式飞行', '像直升机一样悬停', '低空平飞并急速转弯', '在极高的高空盘旋'],
      answerIndex: 2,
      explanation:
        '家燕为了在空中捕捉飞虫，飞行极其敏捷，经常低空平飞并伴随急速转弯，速度极快，不像白鹡鸰那样是波浪式飞行。',
    },
  ],
  八哥: [
    {
      id: 'crestedMyna-q1',
      type: 'appearance',
      question:
        '一种全身黑色的鸟，停在草地上。当它张开翅膀或者飞起时，两边的翅膀上各有一块白色的斑块，在天空中像写了个"八"字。它是？',
      options: ['乌鸫', '大嘴乌鸦', '八哥', '丝光椋鸟'],
      answerIndex: 2,
      explanation:
        '八哥通体黑色，眼为黄色，但翅膀上有明显的白斑，飞行时呈现"八"字型。此外，它的额头上还有一撮竖起的羽冠——有时被戏称为鼻毛。',
    },
    {
      id: 'crestedMyna-q2',
      type: 'behavior',
      question: '八哥除了外观，在行为上有一个极其著名的特长，是？',
      options: ['善于在水下潜水', '善于模仿其他声音和人类说话', '在垂直的树干上攀爬', '能长途飞行不休息'],
      answerIndex: 1,
      explanation:
        '八哥是著名的效鸣鸟，经过训练能够模仿人类说话和其他各种声音，这是它们在鸟类中非常独特的技能。不建议饲养任何野生鸟类，他们属于山野、河海和天空。',
    },
  ],
  丝光椋鸟: [
    {
      id: 'redbilledstarling-q1',
      type: 'appearance',
      question:
        '在秋冬季节的草地上，有很多鸟在集群觅食。它们有鲜红色的嘴，头部偏白，身体是灰色的。它们是？',
      options: ['麻雀', '丝光椋鸟', '灰喜鹊', '白头鹎'],
      answerIndex: 1,
      explanation:
        '丝光椋鸟名字来源于它头部丝状的白羽。红色的嘴和灰白相间的身体是它最直观的特征，它们常与灰椋鸟混群。',
    },
  ],
  红嘴蓝鹊: [
    {
      id: 'blueMagpie-q1',
      type: 'appearance',
      question:
        '在西湖边的树林里，一只极具视觉冲击力的鸟飞过。它有鲜红色的嘴和脚，蓝色的身体，以及极长极长、带有白斑的尾羽。它是？',
      options: ['灰喜鹊', '红嘴蓝鹊', '普通翠鸟', '松鸦'],
      answerIndex: 1,
      explanation:
        '红嘴、蓝羽、长尾，这三个特征叠加在一起，在杭州的常见鸟里绝对是红嘴蓝鹊的"专属组合"，非常华丽。',
    },
    {
      id: 'blueMagpie-q2',
      type: 'sound',
      question: '红嘴蓝鹊属于鸦科，虽然长得很漂亮，但它的叫声通常是什么样的？',
      options: ['极其婉转多变的鸣唱', '低沉沙哑的"呱呱"声', '尖锐、粗哑且带有噪音感的鸣叫', '完全不会发出声音'],
      answerIndex: 2,
      explanation:
        '千万不要被它华丽的外表骗了，红嘴蓝鹊的叫声非常粗哑、尖锐，甚至像噪音。可有时候却像是学聪明了一样发出一小段的优雅鸣唱，却转眼又开始发出噪音。它们性格凶猛，在繁殖季节会攻击巢穴附近的路人和别的动物。',
    },
  ],
  棕背伯劳: [
    {
      id: 'shrike-q1',
      type: 'appearance',
      question:
        '一只鸟停在电线杆顶端，它的眼睛周围有一大块黑色的区域，像戴了“海盗眼罩”，嘴巴前端带有一个小钩子。它是？',
      options: ['棕背伯劳', '大山雀', '喜鹊', '乌鸫'],
      answerIndex: 0,
      explanation:
        '“黑眼罩”和微带钩的嘴是伯劳科的典型特征。它们虽然体型不大，但性情凶猛，有“小猛禽”之称，甚至会捕食小鸟和昆虫。',
    },
    {
      id: 'shrike-q2',
      type: 'behavior',
      question:
        '如果在野外的树枝上，发现一只被挂在树枝刺上的昆虫尸体，这大概率是哪一种鸟的“杰作”？',
      options: ['大斑啄木鸟', '棕背伯劳', '家燕', '黑枕黄鹂'],
      answerIndex: 1,
      explanation:
        '伯劳有将猎物（如昆虫、青蛙或小鸟）穿在枝头、荆棘或铁丝上风干储存的习性，这在鸟类中非常少见。这种悬挂猎物的行为使伯劳们被称作“屠夫鸟”。',
    },
  ],
  黄腹山雀: [
    {
      id: 'yellowtit-q1',
      type: 'appearance',
      question:
        '一只小巧的山雀在枝头跳跃，与常见的大山雀不同，它的胸腹部是鲜艳的黄色，而不是白色。它是？',
      options: ['暗绿绣眼鸟', '黄腹山雀', '银喉长尾山雀', '棕头鸦雀'],
      answerIndex: 1,
      explanation:
        '“黄腹”是它最直白的名字来源，搭配山雀家族标志性的黑白脸部图案，在绿色丛林里非常显眼。并且，他们没有大山雀的黑色领带，这是另一个显著特征。',
    },
  ],
  画眉: [
    {
      id: 'hwamei-q1',
      type: 'appearance',
      question:
        '在西湖边的灌木丛中，有一只鸟最显著的特征是眼圈是白色的，并且向后延伸出一条长长的白色眉纹，仿佛画上去的一样。它是？',
      options: ['黑脸噪鹛', '画眉', '白头鹎', '大山雀'],
      answerIndex: 1,
      explanation:
        '画眉的名字正是来源于它眼后那道形似画笔勾勒出的白色眉纹，这也是它最漂亮的特征。',
    },
    {
      id: 'hwamei-q2',
      type: 'sound',
      question:
        '画眉是著名的笼养鸟（现在是保护动物）。如果在野外听到一阵极其婉转、洪亮且变化多端的鸣唱，甚至能模仿其他鸟叫，最可能是？',
      options: ['画眉', '珠颈斑鸠', '大嘴乌鸦', '麻雀'],
      audio_text: '极其婉转、洪亮且变化多端的鸣唱，乐句自由，能穿插模仿其他鸟叫，被誉为“林中歌唱家”。',
      answerIndex: 0,
      explanation:
        '画眉的鸣声极其优美、复杂，被古人写进无数诗词中。但请注意，野生画眉属于国家二级保护动物，严禁捕捉买卖。',
    },
  ],
  黑枕黄鹂: [
    {
      id: 'oriole-q1',
      type: 'appearance',
      question:
        '一只通体呈现明亮的金黄色，翅膀和尾巴带点黑色，眼睛到后脑勺有一道黑色条带的鸟飞过。它是？',
      options: ['金翅雀', '黑枕黄鹂', '黄腹山雀', '黄雀'],
      answerIndex: 1,
      explanation:
        '黑枕黄鹂就是古诗里“两个黄鹂鸣翠柳”的主角。通体金黄加上黑色的“眼罩/枕带”，可以说是杭州夏季最耀眼的鸟。',
    },
    {
      id: 'oriole-q2',
      type: 'sound',
      question: '黑枕黄鹂的叫声通常被形容为什么样的音色？',
      options: ['尖锐刺耳的警报声', '极其圆润、响亮的“笛音”或口哨声', '低沉的咕咕声', '像狗叫一样的汪汪声'],
      audio_text: '极其圆润、响亮的“笛音”式鸣唱，类似“oo-ee-oo”，穿透力强，与它耀眼的外表一样令人难忘。',
      answerIndex: 1,
      explanation:
        '黄鹂的叫声是非常圆润的笛音（类似“oo-ee-oo”），极具穿透力，和它美丽的外表非常匹配。',
    },
  ],
  灰椋鸟: [
    {
      id: 'whitecheekedstarling-q1',
      type: 'appearance',
      question:
        '冬天的草地上，有一群灰褐色的鸟在觅食。它们最大的特征是脸颊上有一块明显的白色斑块，嘴巴偏橙红色。它们是？',
      options: ['麻雀', '丝光椋鸟', '灰椋鸟', '白头鹎'],
      answerIndex: 2,
      explanation:
        '灰椋鸟的“白脸颊”非常显著，它们常与丝光椋鸟等椋鸟混群在草地或树冠上，取食浆果或昆虫。',
    },
  ],
  金翅雀: [
    {
      id: 'greenfinch-q1',
      type: 'appearance',
      question:
        '一只小鸟停在枝头，仔细看它的翅膀上有一大块极其亮眼的明黄色斑块，在阳光下金光闪闪，嘴呈肉粉色且较粗壮。它是？',
      options: ['黄雀', '金翅雀', '燕雀', '大山雀'],
      answerIndex: 1,
      explanation:
        '“金翅”指的就是它飞羽上那一抹亮黄色。它们常成群活动，飞行时黄色斑块非常明显。',
    },
  ],
  黑尾蜡嘴雀: [
    {
      id: 'grosbeak-q1',
      type: 'appearance',
      question:
        '一只鸟最夸张的特征是它的嘴：又大、又厚、呈明黄色，像个粗壮的圆锥。雄鸟头部还是黑色的。这种“大嘴鸟”是？',
      options: ['麻雀', '黑尾蜡嘴雀', '松鸦', '画眉'],
      answerIndex: 1,
      explanation:
        '蜡嘴雀的厚实大嘴是用来咬碎坚硬果核和种子的工具。雄性黑头黄嘴，雌性灰头黄嘴，在冬天常成群出现。',
    },
  ],
  金腰燕: [
    {
      id: 'redRumpedSwallow-q1',
      type: 'appearance',
      question:
        '在屋檐下有一排泥巴筑成的“瓶状”巢。一只燕子飞回，它的腰部（下背部）有一块非常明显的淡橙色斑块，腹部有条纹。它是？',
      options: ['家燕', '金腰燕', '普通雨燕', '白鹡鸰'],
      answerIndex: 1,
      explanation:
        '虽然它和家燕经常同框飞行，但金腰燕的“金腰”（淡橙色/栗红色腰部）和腹部细密条纹是区分它们的关键，而且它们的巢呈封闭的瓶状。',
    },
  ],
  黑领椋鸟: [
    {
      id: 'blackCollaredStarling-q1',
      type: 'appearance',
      question:
        '草地上有一只鸟，腹部是白色的，但颈部和胸前有一圈宽阔的黑色羽带，像戴了一条“黑围脖”，眼睛周围的皮肤是黄色的。它是？',
      options: ['八哥', '黑领椋鸟', '灰椋鸟', '喜鹊'],
      answerIndex: 1,
      explanation:
        '“黑领”就是指它脖子上的黑色宽带。它们经常在草坪上踱步，叫声响亮，有时还会模仿其他鸟叫。在众多椋鸟里，就数它的叫声最为嘹亮且具有独特音色，被称作“电音椋鸟”。',
    },
  ],
  红耳鹎: [
    {
      id: 'redWhiskeredBulbul-q1',
      type: 'appearance',
      question:
        '一只鸟头顶有一簇高高的黑色羽冠，就像梳了个“大背头”，而眼睛后下方有一块鲜红色的斑块。它是？',
      options: ['红嘴蓝鹊', '红耳鹎', '戴胜', '领雀嘴鹎'],
      answerIndex: 1,
      explanation:
        '高耸的黑色羽冠和眼后的红斑即“红耳”是它的绝对标志。它在杭州属于比较有扩张性的逃逸种群，叫声清脆。',
    },
  ],
  领雀嘴鹎: [
    {
      id: 'collaredFinchbill-q1',
      type: 'appearance',
      question:
        '一只鸟体色呈橄榄绿色，头部是黑色的，脖子下面有一圈白色的环，嘴巴又厚又黄。它是？',
      options: ['白头鹎', '领雀嘴鹎', '红耳鹎', '灰喜鹊'],
      answerIndex: 1,
      explanation:
        '它和红耳鹎等鹎都是鹎科，但是作为雀嘴鹎，它的特点是粗壮的黄嘴，它还有像戴着白色项圈一样的喉部——“领”之称呼的由来。',
    },
  ],
  环颈雉: [
    {
      id: 'pheasant-q1',
      type: 'appearance',
      question:
        '在郊野的草丛中，惊飞起一只体型较大、尾巴很长、羽毛色彩斑斓（绿头、铜色身体）的鸟，脖子上有一圈白色的环。这是雄性的？',
      options: ['珠颈斑鸠', '环颈雉', '白鹇', '灰胸竹鸡'],
      answerIndex: 1,
      explanation:
        '环颈雉也就是我们俗称的“野鸡”，亦称雉鸡。雄性羽色极其华丽，颈部有明显的白环；而雌性则是低调的灰褐色，用于伪装。',
    },
  ],
  大嘴乌鸦: [
    {
      id: 'largeBilledCrow-q1',
      type: 'appearance',
      question:
        '一只全身黑色的鸟，体型比乌鸫大很多，最明显的特征是它的嘴巴非常粗壮、厚实，且呈拱形。这是？',
      options: ['八哥', '大嘴乌鸦', '乌鸫', '黑领椋鸟'],
      answerIndex: 1,
      explanation:
        '大嘴乌鸦的喙极其粗壮。虽然都是黑鸟，但它和乌鸫（黄嘴、体型小）完全不同，和八哥（有白斑、有羽冠）也容易区分。',
    },
    {
      id: 'largeBilledCrow-q2',
      type: 'sound',
      question: '大嘴乌鸦的叫声是什么样的？',
      options: ['清脆悦耳的连续颤音', '深沉、粗哑的“啊——啊——”声', '类似人类的打呼噜声', '婉转的鸣唱'],
      answerIndex: 1,
      explanation: '乌鸦那标志性的、低沉且略带沙哑的“啊-啊”声，是非常好认的声音特征。',
    },
  ],
  棕头鸦雀: [
    {
      id: 'vinousThroatedParrotbill-q1',
      type: 'appearance',
      question:
        '一群圆滚滚的、像小棕毛球一样的鸟在芦苇荡里跳跃，它们最显著的特征是头部呈红棕色，嘴巴极短且微微向下弯曲，尾巴很长。它们是？',
      options: ['麻雀', '棕头鸦雀', '暗绿绣眼鸟', '黄腹山雀'],
      answerIndex: 1,
      explanation:
        '棕头鸦雀体型小且圆，常被称为“卤蛋”。它们喜欢成群在芦苇或灌木丛中活动，短粗的嘴和红棕色的头顶是标志。',
    },
  ],
  银喉长尾山雀: [
    {
      id: 'longtailtit-q1',
      type: 'appearance',
      question:
        '一只像糯米团子一样的小鸟，尾巴比身体还要长，头部雪白，喉部有黑斑。它是？',
      options: ['红头长尾山雀', '银喉长尾山雀', '暗绿绣眼鸟', '大山雀'],
      answerIndex: 1,
      explanation:
        '银喉长尾山雀和红头长尾山雀不同，它的头顶是两道黑色夹了一道白，宛若“地中海”。他们因独特的银灰色喉部斑块而得名并从北长尾山雀中分出来，是中国特有种。',
    },
  ],
  松鸦: [
    {
      id: 'jay-q1',
      type: 'appearance',
      question:
        '一只鸟飞过林间，身体呈粉褐色，当它张开翅膀时，翅膀上有一块极其亮眼的、带有黑白细纹的亮蓝色斑块。它是？',
      options: ['灰喜鹊', '普通翠鸟', '松鸦', '红嘴蓝鹊'],
      answerIndex: 2,
      explanation:
        '松鸦是一种极其警觉的鸦科鸟类。它平时躲在树冠里，但飞行时翅膀上那几根亮蓝色的羽毛会惊艳所有人。',
    },
    {
      id: 'jay-q2',
      type: 'sound',
      question: '松鸦在森林里发现危险时，通常会发出什么样的声音来警告同伴？',
      options: ['婉转的鸟鸣', '极其粗糙、刺耳的类似“嘎——”的尖叫声', '像猫叫一样的声音', '低沉的咕咕声'],
      answerIndex: 1,
      explanation:
        '松鸦能模仿很多声音，但最常发出的是一种粗糙、拉长的“尖叫”，在安静的山林里极具穿透力。',
    },
  ],
  白腰文鸟: [
    {
      id: 'whiteRumpedMunia-q1',
      type: 'appearance',
      question:
        '几只体型娇小、颜色深褐的小鸟在草丛里。当它们起飞时，你突然发现它们的腰部（即靠近尾巴根部）有一块极其醒目的纯白色区域，像个小灯泡一样。它们是？',
      options: ['麻雀', '白腰文鸟', '斑文鸟', '棕头鸦雀'],
      answerIndex: 1,
      explanation:
        '白腰文鸟的名字就来源于它飞行时极其显眼的白色腰部。此外，它们的尾羽末端尖锐，像一把收起的小剪刀。',
    },
    {
      id: 'whiteRumpedMunia-q2',
      type: 'behavior',
      question: '白腰文鸟在民间常被称为“十姐妹”，这主要是因为它们有什么习性？',
      options: ['能预测天气', '喜欢成群挤在一起，像兄弟姐妹一样亲密', '能像鹦鹉一样学人说话', '会在夜间发光'],
      answerIndex: 1,
      explanation:
        '它们非繁殖期极其喜欢群居，经常几只、十几只紧紧挨在一起站在树枝上，所以被称为“十姐妹”，这也是其驯化后作为宠物的商品名。由于其驯化后性格温顺亲近人，很容易被人训练以取食来摸牌，被用于当“算命鸟”，实际这种算命并无任何科学依据。',
    },
  ],
  斑文鸟: [
    {
      id: 'scalyBreastedMunia-q1',
      type: 'appearance',
      question:
        '一只文鸟停在苇草上。仔细看它的胸部到身体两侧，布满了像鱼鳞一样密密麻麻的深褐色波浪状斑纹。嘴很粗厚，颜色发黑。它是？',
      options: ['白腰文鸟', '斑文鸟', '暗绿绣眼鸟', '麻雀'],
      answerIndex: 1,
      explanation:
        '“斑”文鸟的“斑”指的就是它胸腹部标志性的鳞片状斑纹。这也是它和白腰文鸟最大的外观区别。',
    },
    {
      id: 'scalyBreastedMunia-q2',
      type: 'appearance',
      question: '在野外如何一句话区分白腰文鸟和斑文鸟？',
      options: ['看嘴巴：白腰文鸟嘴黑，斑文鸟嘴白', '看腰部：白腰文鸟有白腰，斑文鸟没有', '看尾巴：斑文鸟没有尾巴', '看体型：白腰文鸟像老鹰一样大'],
      answerIndex: 1,
      explanation:
        '记住口诀：“白腰看腰，斑文看斑”。白腰文鸟飞行时腰部是纯白，斑文鸟腰部是深色，但胸腹部有密集的鳞片斑纹。',
    },
  ],
  小鸊鷉: [
    {
      id: 'greatCrestedGrebe-q1',
      type: 'behavior',
      question:
        '湖面上有一只圆滚滚、几乎没有尾巴的小水鸟。它游着游着，突然一个猛子扎进水里，过了十几秒才在很远的地方浮出来。它是？',
      options: ['绿头鸭', '小鸊鷉', '黑水鸡', '鸳鸯'],
      answerIndex: 1,
      explanation:
        '小鸊鷉（pì tī）是极其擅长潜水的水鸟，遇到危险或捕食时会频繁潜水。因为它们常在水面突然消失，有时也被戏称为“水葫芦”。而在清澈的水里能看到它用十分靠后的两个足来推动自己在水中前进，类似龟鳖划水，故有个不是很雅的称呼“王八鸭子”。',
    },
    {
      id: 'greatCrestedGrebe-q2',
      type: 'sound',
      question: '在繁殖季，小鸊鷉的叫声是什么样子的？',
      options: ['打呼噜', '尖叫', '低沉的吼叫', '完全没有声音'],
      answerIndex: 1,
      explanation: '小鸊鷉的繁殖期鸣叫是一连串快速的颤音，经常在安静的湖面回荡。',
    },
  ],
  黑水鸡: [
    {
      id: 'commonMoorhen-q1',
      type: 'appearance',
      question:
        '一只黑色的水鸟在水面上游动，最引人注目的是它额头到嘴巴根部，有一块鲜红色的“额甲”，嘴尖是黄色的。它是？',
      options: ['乌鸫', '黑水鸡', '白骨顶', '夜鹭'],
      answerIndex: 1,
      explanation:
        '黑水鸡通体黑灰色，那抹鲜艳的红色额甲和黄色嘴尖是它最强的识别特征。它们经常在荷叶或芦苇丛中游动。',
    },
    {
      id: 'commonMoorhen-q2',
      type: 'behavior',
      question: '黑水鸡游泳时，头部通常有什么非常滑稽的独特动作？',
      options: ['一动不动', '脖子前后一耸一耸地伸缩', '时不时把头扎在水里', '左右疯狂摇头'],
      answerIndex: 1,
      explanation:
        '黑水鸡游动时，脖子会一前一后地轻轻抽动，神似家鸡走路探头，这是它非常经典的动作特征，结合红色额甲一眼就能认出。',
    },
  ],
  绿头鸭: [
    {
      id: 'mallard-q1',
      type: 'appearance',
      question:
        '公园湖面上有一只鸭子，雄鸟的头部是带有金属光泽的亮绿色，脖子上有一圈白色的环，胸部是栗色。它是？',
      options: ['斑嘴鸭', '绿头鸭', '鸳鸯', '赤麻鸭'],
      answerIndex: 1,
      explanation:
        '绿头鸭雄鸟的“绿头”和“白颈环”是极其经典的特征。值得一提的是，绿头鸭是家鸭的野生祖先之一。在公园见到的大多只是绿头的家鸭，甚至其头部光泽是紫色的；若想看到真正的绿头鸭，或许要到一些河湖湿地。一些家鸭会被迁徙的鸭子拐跑，后者也可能会混迹于家鸭之中。',
    },
    {
      id: 'mallard-q2',
      type: 'appearance',
      question: '如果你看到一只绿头鸭，但它全身是斑驳的褐色，没有绿头和白环，那它最可能是？',
      options: ['另一种野鸭雄鸟', '绿头鸭的雌鸟', '绿头鸭的幼鸟', '生病的绿头鸭'],
      answerIndex: 1,
      explanation:
        '在鸭科中，雄鸟通常色彩极其艳丽以吸引异性，而雌鸟为了在孵蛋时隐藏自己，通常呈现出低调的褐色斑驳用于保护自身。',
    },
  ],
  鸳鸯: [
    {
      id: 'mandarinDuck-q1',
      type: 'appearance',
      question:
        '一只色彩极其华丽的水鸟，最夸张的是它翅膀上有一对竖起来的橙黄色羽毛，像两张“小帆船”。它是？',
      options: ['绿头鸭', '鸳鸯（雄鸟）', '赤麻鸭', '普通秋沙鸭'],
      answerIndex: 1,
      explanation:
        '鸳鸯雄鸟的“帆状羽”是它独一无二的标志。它们常出没于杭州西湖、西溪湿地等有树荫的水域。',
    },
    {
      id: 'mandarinDuck-q2',
      type: 'behavior',
      question:
        '鸳鸯在自然界中，其实并不像人们想象的那样总是在水面上游，它们还有一个特别的技能是？',
      options: ['能潜水', '把巢筑在树洞里，在树上栖息', '会在冬天飞往南极', '能像啄木鸟一样敲树'],
      answerIndex: 1,
      explanation:
        '鸳鸯是树栖鸭，休息时候会在树上睡觉，它们的巢通常建在离水不远的天然树洞里。刚孵化的小鸳鸯第二天就会从高高的树洞里跳下来，跟着妈妈下水。',
    },
  ],
  大白鹭: [
    {
      id: 'greatEgret-q1',
      type: 'appearance',
      question:
        '一只白色的水鸟站在水边，它体型巨大，脖子极长，最明显的特征是它的嘴是纯黄色的，腿是黑色的。它是？',
      options: ['白鹭', '中白鹭', '大白鹭', '牛背鹭'],
      answerIndex: 2,
      explanation:
        '大白鹭体型是白鹭属里最大的。记住口诀：“大白鹭黄嘴黑腿，小白鹭黑嘴黄脚”。在野外，体型大小和黄嘴是认出大白鹭的关键。还有个更细节的特点：大白鹭的嘴裂很长，能够咧到眼睛后面一段距离，即“嘴裂过眼”。',
    },
  ],
  普通鸬鹚: [
    {
      id: 'cormorant-q1',
      type: 'appearance',
      question:
        '一只通体黑色、体型较大的水鸟站在木桩上。它的嘴巴长且尖端带钩，眼睛呈翠绿色。它是？',
      options: ['大嘴乌鸦', '普通鸬鹚', '黑水鸡', '夜鹭'],
      answerIndex: 1,
      explanation:
        '鸬鹚全身黑色，但眼睛的翠绿色和带钩的嘴非常特殊。它们经常像雕塑一样站在水边的木桩或石头上。',
    },
    {
      id: 'cormorant-q2',
      type: 'behavior',
      question: '普通鸬鹚在水面上捕鱼后，经常会做一个非常经典的标志性动作，是？',
      options: ['仰天长啸', '站在岸边，把翅膀像披风一样张开晾晒', '把鱼抛向空中再接住', '倒挂在树枝上'],
      answerIndex: 1,
      explanation:
        '因为鸬鹚的羽毛缺乏防水油脂，是为了潜水更轻便，所以潜水后羽毛会湿透。它们必须站在阳光下张开双翅晾晒，这是它们最著名的姿态。',
    },
  ],
  白骨顶: [
    {
      id: 'coot-q1',
      type: 'appearance',
      question:
        '水面上有一只黑色的水鸟在游泳，它的额头到嘴巴是一大块纯粹的白色，像头骨露出来了一样。它是？',
      options: ['黑水鸡', '白骨顶', '普通鸬鹚', '小鸊鷉'],
      answerIndex: 1,
      explanation:
        '白骨顶和黑水鸡最大的区别就在额甲颜色：白骨顶是白色额甲，黑水鸡是红色额甲（即“红骨顶”）。',
    },
    {
      id: 'coot-q2',
      type: 'behavior',
      question: '白骨顶在水面上遇到危险或需要长距离移动时，有一个非常滑稽的动作，它会？',
      options: ['像企鹅一样肚皮贴水滑行', '张开翅膀在水面上疯狂奔跑，轻功水上漂', '直接潜入水底半小时不出来', '原地起飞垂直升空'],
      answerIndex: 1,
      explanation:
        '因为白骨顶的脚没有完全长在身体重心后方，起飞比较费劲，所以经常在水面上一边扑腾翅膀一边双脚踩水狂奔。',
    },
  ],
  斑嘴鸭: [
    {
      id: 'spotbill-q1',
      type: 'appearance',
      question:
        '一只鸭子在水面游动，它的体色比较暗淡呈褐色，但仔细看它的嘴，最前端有一个非常明显的黄色小斑块。它是？',
      options: ['绿头鸭', '斑嘴鸭', '赤膀鸭', '琵嘴鸭'],
      answerIndex: 1,
      explanation:
        '“斑嘴”指的就是它黑色嘴巴最前端的那块黄斑。斑嘴鸭在杭州非常常见，它们雌雄同色，脸上还有一道深褐色的贯眼纹。',
    },
  ],
  池鹭: [
    {
      id: 'pondHeron-q1',
      type: 'appearance',
      question:
        '夏天的池塘边，有一只鹭站立着。它的头、脖子和胸部呈深栗色，背部有蓝黑色的羽毛，但飞起来时，翅膀却全是纯白色的。它是？',
      options: ['苍鹭', '白鹭', '池鹭', '牛背鹭'],
      answerIndex: 2,
      explanation:
        '池鹭的夏羽极其好认，深栗色脖子配上白翅膀，飞行时黑白对比非常强烈。但到了冬天，它的羽毛会变成带褐色纵纹的保护色。',
    },
  ],
  苍鹭: [
    {
      id: 'greyHeron-q1',
      type: 'appearance',
      question:
        '一只体型巨大的灰色鹭站在浅水里，它的头侧和脖子是白色的，眼睛后方有一道黑色的条纹延伸至后脑，像戴着黑眼罩。它是？',
      options: ['中白鹭', '苍鹭', '池鹭', '夜鹭'],
      answerIndex: 1,
      explanation:
        '苍鹭是杭州体型最大的鹭类，灰色的背部和白色的长脖子加上“地中海”发型是它的标志。',
    },
    {
      id: 'greyHeron-q2',
      type: 'behavior',
      question: '苍鹭在民间有一个外号叫“长脖老等”，这是因为？',
      options: ['它起飞前需要助跑很久', '它捕鱼时能在浅水区一动不动站立几十分钟，极有耐心', '它总是等其他鸟吃完才去吃', '它在冬天才会出现'],
      answerIndex: 1,
      explanation:
        '苍鹭捕鱼全靠“伏击 + 死等”。它们能像雕塑一样站在水里极长时间，等鱼游到脚边时，以闪电般的速度伸出长脖子啄食。',
    },
  ],
  牛背鹭: [
    {
      id: 'cattleEgret-q1',
      type: 'appearance',
      question:
        '夏日的草地上，一只体型较粗壮、脖子比较短的鹭跟在牛群旁边。它的头、颈和背部呈现出鲜艳的橙黄色，像穿了黄毛衣。它是？',
      options: ['池鹭', '中白鹭', '牛背鹭', '黄苇鳽'],
      answerIndex: 2,
      explanation:
        '牛背鹭在繁殖期会换上橙黄色的羽毛。它们之所以叫“牛背”鹭，是因为它们喜欢跟在大型食草动物或农机旁边，吃被惊飞的昆虫，甚至直接站在牛背上。',
    },
  ],
  中白鹭: [
    {
      id: 'intermediateEgret-q1',
      type: 'appearance',
      question:
        '一只白色的鹭站在水边，体型比小白鹭大，比大白鹭小。它的嘴是黄色的，但最奇怪的是，嘴的最尖端是黑色的。它是？',
      options: ['白鹭', '中白鹭', '大白鹭', '牛背鹭'],
      answerIndex: 1,
      explanation:
        '记住白鹭三兄弟的口诀：“大白黄嘴黑腿，小白黑嘴黄脚，中白黄嘴黑尖”。嘴黄但带有黑尖，是辨认中白鹭最实用的细节。注意其“嘴裂”，嘴裂可以用人的嘴角比喻，并没有像大白鹭那般咧到眼睛后面。',
    },
  ],
  // 原数据 id 为 greatCrestedGrebe-q1/q2，与已存在的小鸊鷉题目冲突，顺延为 crestedGrebe-q1/q2
  凤头鸊鷉: [
    {
      id: 'crestedGrebe-q1',
      type: 'appearance',
      question:
        '湖面上有一只水鸟，它最引人注目的是头顶有黑色的羽冠，脸颊两侧长着红棕色的羽毛，像络腮胡子一样。它是？',
      options: ['小鸊鷉', '凤头鸊鷉', '绿头鸭', '鸳鸯'],
      answerIndex: 1,
      explanation:
        '凤头鸊鷉在繁殖期会换上极其华丽的“饰羽”，黑冠和红棕色络腮胡是它求偶时的骄傲。',
    },
    {
      id: 'crestedGrebe-q2',
      type: 'behavior',
      question: '凤头鸊鷉在求偶时，有一个极其经典且浪漫的舞蹈动作，是？',
      options: ['在水面上快速转圈', '雌雄面对面，胸部相贴，像跳探戈一样在水面直立游动', '互相泼水', '潜入水底吐出泡泡圈'],
      answerIndex: 1,
      explanation:
        '这是著名的“撞胸舞”。两只鸟会在水面上直立起来，踩着水花，胸贴胸互相凝视并快速移动，是极其精彩的鸟类行为。',
    },
  ],
  白胸苦恶鸟: [
    {
      id: 'whiteBreastedWaterhen-q1',
      type: 'appearance',
      question:
        '水边的芦苇丛边，有一只黑白配的鸟走出来，它的脸、脖子和胸部是纯白色的，嘴巴是鲜黄色的，尾巴经常高高翘起。它是？',
      options: ['黑水鸡', '白骨顶', '白胸苦恶鸟', '白鹡鸰'],
      answerIndex: 2,
      explanation:
        '“白胸”直接点明了它的特征。它们虽然属于秧鸡科，但经常跑到开阔地带活动，边走边翘尾巴。',
    },
    {
      id: 'whiteBreastedWaterhen-q2',
      type: 'sound',
      question:
        '在夏天的清晨或傍晚，水边经常传来极其响亮、重复且略带凄凉的“苦恶——苦恶——”声，这是哪种鸟在叫？',
      options: ['四声杜鹃', '白胸苦恶鸟', '黑脸噪鹛', '普通夜鹰'],
      answerIndex: 1,
      explanation: '它的名字正是来源于这种叫声。传说这种叫声像“苦恶、苦恶”，因此得名。',
    },
  ],
  灰头麦鸡: [
    {
      id: 'greyHeadedLapwing-q1',
      type: 'appearance',
      question:
        '一只鸟站在农田里，它的头部是灰色的，背部是褐色的，但飞行时，能清楚看到尾巴末端有一道宽阔的黑色带子，翅膀黑白相间。它是？',
      options: ['凤头麦鸡', '灰头麦鸡', '环颈鸻', '金眶鸻'],
      answerIndex: 1,
      explanation:
        '灰头麦鸡的脸和脖子偏灰。它们常在湿草地或农田里成群活动，飞行时明显的黑白斑块和黑色尾带是它的标志，时不时边飞边大叫，叫声像橡皮鸭子。',
    },
  ],
  凤头麦鸡: [
    {
      id: 'northernLapwing-q1',
      type: 'appearance',
      question:
        '一只鸟在草地觅食，它头顶有一根极其夸张、向上反曲的黑色长冠羽，就像头上插着一根天线。背部的羽毛在阳光下泛着金属绿光。它是？',
      options: ['戴胜', '灰头麦鸡', '凤头麦鸡', '环颈雉'],
      answerIndex: 2,
      explanation:
        '凤头麦鸡的“凤头”是它独一无二的标志，虽然和戴胜都有冠羽，但戴胜的冠羽更宽大像扇子，而凤头麦鸡的像一根根细长的天线。',
    },
  ],
  红嘴鸥: [
    {
      id: 'blackHeadedGull-q1',
      type: 'appearance',
      question:
        '冬天在西湖边，会飞着一种鸥，它们的身体雪白，翅膀偏灰，但嘴和脚都是鲜艳的红色，眼后有一个黑斑。它们是？',
      options: ['西伯利亚银鸥', '普通燕鸥', '红嘴鸥', '白鹭'],
      answerIndex: 2,
      explanation: '红嘴鸥是杭州冬季最常见的鸥类之一。红色的嘴和脚是它们的标志。',
    },
  ],
  黑翅长脚鹬: [
    {
      id: 'blackWingedStilt-q1',
      type: 'appearance',
      question:
        '浅水滩上，有一只鸟长着一双极其修长、粉红色的腿，就像踩着两根高跷，身体背部是黑色的，腹部和脖子是白色的，嘴巴又细又长。它是？',
      options: ['灰头麦鸡', '黑翅长脚鹬', '反嘴鹬', '环颈鸻'],
      answerIndex: 1,
      explanation:
        '黑翅长脚鹬被称为“大长腿”，那标志性的粉红长腿和黑白分明的礼服配色，在浅滩上极其优雅。',
    },
  ],
  赤麻鸭: [
    {
      id: 'ruddyShelduck-q1',
      type: 'appearance',
      question:
        '水边有一只体型较大的野鸭，它全身的羽毛都是鲜艳的橘红色或赤褐色，飞行时翅膀上能看到明显的黑白绿三色对比。它是？',
      options: ['绿头鸭', '鸳鸯', '赤麻鸭', '赤膀鸭'],
      answerIndex: 2,
      explanation:
        '赤麻鸭极其好认，那一身橘红色的羽毛在鸭子家族里独树一帜。虽然叫鸭，但它们其实更接近雁类。据说它是古时候的“鸳鸯”，比现在的鸳鸯更加“忠贞”。',
    },
  ],
  绿翅鸭: [
    {
      id: 'eurasianTeal-q1',
      type: 'appearance',
      question:
        '这是体型最小的野鸭之一。雄鸟的头部是深栗色的，眼睛周围到后脑有一道极其宽阔的绿色带，像戴了绿墨镜，翅膀上也有绿色斑块。它是？',
      options: ['绿头鸭', '绿翅鸭', '斑嘴鸭', '鸳鸯'],
      answerIndex: 1,
      explanation:
        '绿翅鸭体型小巧，雄鸟头部的绿色“墨镜”条纹和翅膀上的绿色翼镜是它的标志。起飞时极其敏捷。',
    },
  ],
  赤膀鸭: [
    {
      id: 'gadwall-q1',
      type: 'appearance',
      question:
        '一只灰褐色的野鸭在水面，当它展翅时，能看到翅膀中间有一块非常醒目的红棕色/栗色斑块。雄鸟身体偏灰色，带有细密的波纹。它是？',
      options: ['赤麻鸭', '赤膀鸭', '普通秋沙鸭', '琵嘴鸭'],
      answerIndex: 1,
      explanation:
        '“赤膀”指的就是它翅膀上那块红棕色的飞羽。鸭子们在水面觅食时，经常把头扎进水里，屁股露出水面，倒立觅食。',
    },
  ],
  普通秋沙鸭: [
    {
      id: 'commonMerganser-q1',
      type: 'appearance',
      question:
        '河面上有一只鸭子，它的嘴巴非常细长，呈鲜艳的红色，且尖端带有小钩，雄鸟的头是黑色的且具有墨绿色光泽，身体是白色的。它是？',
      options: ['绿头鸭', '普通秋沙鸭', '红嘴鸥', '凤头鸊鷉'],
      answerIndex: 1,
      explanation:
        '秋沙鸭的嘴细长且带钩，是为了方便在水下抓鱼。红嘴、黑头、白身子是雄性普通秋沙鸭的经典配色。',
    },
  ],
  黄苇鳽: [
    {
      id: 'yellowBittern-q1',
      type: 'behavior',
      question:
        '在芦苇荡或荷叶间，有一只黄褐色的鸟受到了惊吓，它没有马上飞走，而是把脖子和嘴巴笔直地伸向天空，像一根干枯的芦苇草一样一动不动。它是？',
      options: ['黄苇鳽', '白胸苦恶鸟', '棕头鸦雀', '纯色山鹪莺'],
      answerIndex: 0,
      explanation:
        '黄苇鳽是极其顶级的“伪装大师”。遇到危险时，它会利用自己的体色和笔直的体态，伪装成芦苇或水草的阴影，试图“骗”过天敌。',
    },
    {
      id: 'yellowBittern-q2',
      type: 'sound',
      question: '在芦苇丛里，如果你听到一种极其低沉、粗糙，类似于老牛叫的“嗷——”声，那大概率是哪种鸟发出的？',
      options: ['黄苇鳽', '夜鹭', '普通夜鹰', '大杜鹃'],
      answerIndex: 0,
      explanation: '因为黄苇鳽的叫声像牛，在芦苇荡里听到牛叫，基本就是它了。',
    },
  ],
  纯色山鹪莺: [
    {
      id: 'zittingCisticola-q1',
      type: 'behavior',
      question:
        '在湿地的草丛或灌木顶端，一只羽色极其低调、尾巴较长的小鸟，一边发出像昆虫“吱——”的叫声，一边不停地上下抖动尾巴。它是？',
      options: ['棕扇尾莺', '纯色山鹪莺', '褐柳莺', '棕头鸦雀'],
      answerIndex: 1,
      explanation:
        '纯色山鹪莺喜欢站在高草顶端，一边飞一边叫，或者停歇时高频抖动尾巴。它的叫声非常像金属摩擦或昆虫鸣叫。',
    },
  ],
  红尾水鸲: [
    {
      id: 'plumbeousWaterRedstart-q1',
      type: 'appearance',
      question:
        '在清澈的山涧溪流边，岩石上站着一只暗蓝色的鸟，它最抢眼的是腰部到尾巴这一截是极其鲜艳的红色，且尾巴不停地上下弹动。它是？',
      options: ['红胁蓝尾鸲', '北红尾鸲', '红尾水鸲', '紫啸鸫'],
      answerIndex: 2,
      explanation:
        '红尾水鸲的雄鸟像个小蓝精灵，鲜红色的尾巴是它的标志。它们永远生活在清澈的溪流边，尾巴不断上下扇动是它最典型的动作。而雌鸟和幼鸟则是灰扑扑的，有利于它们在岩石间掩藏自己。',
    },
  ],
  琵嘴鸭: [
    {
      id: 'northernShoveler-q1',
      type: 'appearance',
      question:
        '一只鸭子在水面游动，它的嘴巴极其夸张，又长又宽，前端膨大，看起来像一把大勺子或者铲子。它是？',
      options: ['斑嘴鸭', '琵嘴鸭', '赤麻鸭', '绿头鸭'],
      answerIndex: 1,
      explanation:
        '“琵嘴”就是形容它那形如琵琶的巨嘴。这个大嘴巴是一个完美的过滤器，它们会在水面上把嘴伸进水里左右扫动，过滤水中的食物。',
    },
  ],
  西伯利亚银鸥: [
    {
      id: 'vegaGull-q1',
      type: 'appearance',
      question:
        '冬天的钱塘江边，在一群红嘴鸥中间，有一只体型巨大得多的海鸥。它的背是灰色的，喙呈黄色，且下喙前端有一个红色的斑点。它是？',
      options: ['红嘴鸥', '西伯利亚银鸥', '大白鹭', '普通鸬鹚'],
      answerIndex: 1,
      explanation:
        '西伯利亚银鸥体型硕大，黄嘴加上下嘴端的红点是它的标志。它们经常在江面抢夺其他小鸟的食物，是海盗行为。',
    },
  ],
  环颈鸻: [
    {
      id: 'kentishPlover-q1',
      type: 'appearance',
      question: '沙滩或泥滩上，有一只小巧的鸟在快速奔跑。它的后颈有一圈明显的白色环带。它是？',
      options: ['金眶鸻', '长嘴剑鸻', '环颈鸻', '林鹬'],
      answerIndex: 2,
      explanation: '“环颈”指的就是它脖子上那道白圈，而白圈下的不完整黑色环带也很有意思。它们常在沙滩上快速跑动、停顿，然后啄食，像小糯米糍一样。',
    },
  ],
  金眶鸻: [
    {
      id: 'littleRingedPlover-q1',
      type: 'appearance',
      question:
        '在浅水滩上，一只小小的鸟最特别的地方是它的眼睛周围有一圈金黄色的眼眶，并且胸前有一道完整的黑色环带。它是？',
      options: ['环颈鸻', '金眶鸻', '灰头麦鸡', '白腰草鹬'],
      answerIndex: 1,
      explanation:
        '那圈醒目的“金眼圈”是它名字的由来。和环颈鸻相比，金眶鸻胸前有一道完整的黑带，且黄色眼圈极其亮眼。',
    },
  ],
  长嘴剑鸻: [
    {
      id: 'longBilledPlover-q1',
      type: 'appearance',
      question:
        '在碎石河滩上，有一只鸟和环颈鸻长得很像，但它的嘴巴明显更长。而且它的胸部有一条完整的黑色的横带。它是？',
      options: ['金眶鸻', '长嘴剑鸻', '环颈雉', '白腰草鹬'],
      answerIndex: 1,
      explanation:
        '“长嘴”和“完整黑带”是长嘴剑鸻区别于其他小型鸻类的特征，它们喜欢在溪流中的石滩上活动。',
    },
  ],
  反嘴鹬: [
    {
      id: 'piedAvocet-q1',
      type: 'appearance',
      question:
        '水面上有一只黑白相间的大长腿水鸟，它最夸张的特征是：黑色的嘴巴是向上翘起的，像一把镰刀。它是？',
      options: ['黑翅长脚鹬', '反嘴鹬', '琵嘴鸭', '白腰草鹬'],
      answerIndex: 1,
      explanation:
        '“反嘴”指的正是它那向上弯曲的嘴。它们在浅水里觅食时，会把上翘的嘴伸进水里左右扫动，像扫地机器人一样来捕捉小虾。',
    },
  ],
  白腰草鹬: [
    {
      id: 'greenSandpiper-q1',
      type: 'behavior',
      question:
        '水边有一只深灰色的鸟，停歇时尾巴总是像上了发条一样不停地上下摆动。起飞时，能明显看到它腰部是白色的，背部和翅膀是深褐色的。它是？',
      options: ['林鹬', '矶鹬', '白腰草鹬', '红尾水鸲'],
      answerIndex: 2,
      explanation: '白腰草鹬的辨识口诀是：“腰部白、背部黑、疯狂摆尾”。它们通常在岸边或浅水中单独活动。',
    },
  ],
  林鹬: [
    {
      id: 'woodSandpiper-q1',
      type: 'appearance',
      question:
        '在稻田或沼泽边，一只褐色的水鸟。它的背部布满了非常细密、像撒了白芝麻一样的白色小斑点，眉纹是白色的且非常长。它是？',
      options: ['白腰草鹬', '林鹬', '矶鹬', '长嘴剑鸻'],
      answerIndex: 1,
      explanation:
        '林鹬背部的“白点斑”是非常明显的特征。相比于经常疯狂摆尾的白腰草鹬，林鹬显得文静得多，不过也会摆尾，有时会点头。',
    },
  ],
  矶鹬: [
    {
      id: 'commonSandpiper-q1',
      type: 'behavior',
      question:
        '石头上站着一只鹬类，当你靠近时，它贴着水面快速飞出，飞行时能看到翅膀上有明显的白色，同时伴随“哔——哔——”的尖叫。它是？',
      options: ['白腰草鹬', '林鹬', '矶鹬', '普通翠鸟'],
      answerIndex: 2,
      explanation:
        '矶鹬最典型的特征就是起飞时“翅膀上的白带”和“贴着水面飞行”。而且它们停歇时，也会习惯性地上下点头或摆尾。在不飞起的时候可以看翅膀前方类似肩膀处是否为白色。',
    },
  ],
  中华攀雀: [
    {
      id: 'chinesePendulineTit-q1',
      type: 'appearance',
      question:
        '冬天的湿地公园里，苇荡上有几只体型极小的鸟。它最特别的地方是眼睛周围有一圈黑色的羽毛，像戴了个“黑眼罩”，并且它能在极细的枝条上轻松地倒挂。它是？',
      options: ['暗绿绣眼鸟', '棕头鸦雀', '中华攀雀', '大山雀'],
      answerIndex: 2,
      explanation:
        '在杭州，中华攀雀是冬候鸟。它们非繁殖期没有华丽的巢，但黑色的“眼罩”和能在细枝上如杂技般倒挂攀爬的绝技，是极其鲜明的标志。',
    },
    {
      id: 'chinesePendulineTit-q2',
      type: 'sound',
      question:
        '在冬季的芦苇荡边，你听到一阵极其细弱、连续，听起来有点像小昆虫在“吱——吱——”摩擦的声音。抬头一看是几只沙褐色的小鸟。这大概率是？',
      options: ['纯色山鹪莺', '中华攀雀', '麻雀', '北红尾鸲'],
      answerIndex: 1,
      explanation:
        '中华攀雀的叫声极其细碎、高亢，常被形容为类似昆虫鸣叫或金属丝摩擦的声音。由于它们体型小又喜欢在苇荡活动，往往是“先闻其声，难见其影”。与纯色山鹪莺相比，它会集群活动。',
    },
  ],
  白冠燕尾: [
    {
      id: 'whiteCrownedForktail-q1',
      type: 'appearance',
      question:
        '在山涧溪流的石头上，有一只黑灰色的小鸟。它头顶的羽毛是白色的，尾巴极长且像燕子的尾巴一样分叉。它是？',
      options: ['家燕', '白冠燕尾', '喜鹊', '红尾水鸲'],
      answerIndex: 1,
      explanation:
        '白冠燕尾生活在清澈的溪流边，分叉的长尾巴和头顶的白斑是它的标志，非常优雅。时不时发出拉长的尖声大叫。',
    },
  ],
  北红尾鸲: [
    {
      id: 'daurianRedstart-q1',
      type: 'appearance',
      question:
        '在公园的灌木丛边，一只小鸟停在枝头，它的脸是黑色的，头顶是灰白色的，但肚子和尾巴是极其鲜艳的橘红色。它不停地抖动尾巴。它是？',
      options: ['红尾水鸲', '北红尾鸲（雄鸟）', '红胁蓝尾鸲', '鹊鸲'],
      answerIndex: 1,
      explanation:
        '北红尾鸲是杭州冬季极其常见的候鸟。雄鸟的橘红色腹部和黑白相间的头部对比强烈，加上经常颤动的尾巴，极其好认。而雌鸟则是棕色为主，但是也有红尾。雌雄翅膀上均有块白斑。',
    },
  ],
  山斑鸠: [
    {
      id: 'orientalTurtleDove-q1',
      type: 'appearance',
      question:
        '一只鸽子大小的鸟在草地上走。和常见的珠颈斑鸠不同，它的脖子上没有白点，而是由黑色羽毛交织着红褐色，形成像“斑马纹”一样的颈斑。它的翅膀上的花纹尤其明显。它是？',
      options: ['珠颈斑鸠', '山斑鸠', '灰胸竹鸡', '环颈雉'],
      answerIndex: 1,
      explanation:
        '珠颈斑鸠的颈斑是“黑底白点”，而山斑鸠的颈斑是“黑白相间的条纹”。此外，山斑鸠翅膀上的羽毛边缘呈明显的淡黄-红褐色，像鱼鳞。',
    },
  ],
  大斑啄木鸟: [
    {
      id: 'greatSpottedWoodpecker-q1',
      type: 'appearance',
      question:
        '在树干上，一只鸟用嘴快速敲击木头。它有黑白相间的身体，最引人注目的是它的腹部下方即尾根处有一块鲜红色的羽毛，像穿了红内裤。它是？',
      options: ['戴胜', '大斑啄木鸟', '红嘴蓝鹊', '星头啄木鸟'],
      answerIndex: 1,
      explanation:
        '“红色的尾下覆羽（红内裤）”是辨认大斑啄木鸟最快捷的特征。雄鸟的后脑勺还有一块红斑。',
    },
  ],
  灰胸竹鸡: [
    {
      id: 'chineseBambooPartridge-q1',
      type: 'sound',
      question:
        '在杭州周边的山林步道，突然听到极其响亮、节奏均匀的连续大叫，听起来像在喊“聚宝盆——聚宝盆——”。这通常是哪种鸟的叫声？',
      options: ['环颈雉', '灰胸竹鸡', '四声杜鹃', '白鹇'],
      answerIndex: 1,
      explanation:
        '灰胸竹鸡的叫声极其有穿透力，且节奏感极强，民间根据它的叫声，给它起了“聚宝盆”等称呼。它们常藏在竹林或灌木丛中，只闻其声难见其影。',
    },
  ],
  乌灰鸫: [
    {
      id: 'japaneseThrush-q1',
      type: 'appearance',
      question:
        '在落叶堆里翻找食物的黑鸟。它全身偏黑灰色，但嘴巴是黄色的，眼睛周围有一圈金黄色的眼圈，且没有乌鸫那样的纯黑色羽毛——肚子是白色的且有黑灰色过渡斑点。它是？',
      options: ['乌鸫', '乌灰鸫', '八哥', '大嘴乌鸦'],
      answerIndex: 1,
      explanation:
        '乌灰鸫雄鸟和乌鸫很像，但体型略小，白色的腹部有细微的灰斑，且最明显的特征是金黄色的眼圈和黄色的嘴。',
    },
  ],
  灰背鸫: [
    {
      id: 'greyBackedThrush-q1',
      type: 'appearance',
      question:
        '一只鸟在地面跳跃，它的头部和背部是蓝灰色的，腹部是白色的，但身体两侧（两胁）有一大块极其鲜艳的橘红色斑块。它是？',
      options: ['红胁蓝尾鸲', '灰背鸫（雄鸟）', '白腹鸫', '灰鹡鸰'],
      answerIndex: 1,
      explanation:
        '“灰背”+“橘红两胁”，是辨认雄性灰背鸫的黄金法则。它们在杭州冬季的公园林下非常常见，很喜欢在林下或树丛里翻找食物。',
    },
  ],
  白腹鸫: [
    {
      id: 'paleThrush-q1',
      type: 'appearance',
      question:
        '一只灰褐色的鸫类在灌丛中。它的背部偏淡灰，腹部极其白净，而且它的脸颊是深灰色的，像一个戴着深色面罩的刺客。它是？',
      options: ['斑鸫', '乌灰鸫', '白腹鸫（雄鸟）', '画眉'],
      answerIndex: 2,
      explanation: '白腹鸫的腹部干净洁白，没有斑点，配合深灰色的头部和淡灰的背部，对比非常明显。',
    },
  ],
  斑鸫: [
    {
      id: 'duskyThrush-q1',
      type: 'appearance',
      question:
        '一群棕褐色的鸟落在树上。其中一只最特别，它的胸部和身体两侧布满了密密麻麻的黑色大圆点，像穿了豹纹衣服。它是？',
      options: ['白腹鸫', '斑鸫', '灰背鸫', '树麻雀'],
      answerIndex: 1,
      explanation:
        '“斑”字精准概括了它的特征。斑鸫胸腹部密布的黑色斑点，是它在鸫科中最好认的标志。比起其他冬候鸟的鸫，斑鸫更喜欢待在树顶。',
    },
  ],
  红胁蓝尾鸲: [
    {
      id: 'orangeFlankedBluetail-q1',
      type: 'appearance',
      question:
        '冬季的灌木丛边，一只小鸟背部呈蓝色，尾巴也是蓝色的，但身体两侧（两胁）有一大块鲜艳的橙红色。它经常抖动蓝色的尾巴。它是？',
      options: ['北红尾鸲', '红尾水鸲', '红胁蓝尾鸲（雄鸟）', '红嘴蓝鹊'],
      answerIndex: 2,
      explanation:
        '注意区分：北红尾鸲是肚子红、背黑；红胁蓝尾鸲是背蓝、尾巴蓝、只有两胁（侧面）是橙红色。雌鸟可以用蓝尾和红胁来区分，而且红胁蓝尾鸲的嘴下（喉部）的白色尤为明显。',
    },
  ],
  黄喉鹀: [
    {
      id: 'yellowThroatedBunting-q1',
      type: 'appearance',
      question:
        '一只小鸟在地上觅食，它的头部有高高竖起的黑色羽冠，喉部是鲜艳的黄色，而胸前有一个像“黑月牙”一样的斑块。它是？',
      options: ['黄腹山雀', '黄喉鹀（雄鸟）', '小鹀', '大山雀'],
      answerIndex: 1,
      explanation:
        '黄喉鹀的“黑羽冠 + 黄喉 + 黑月牙”是它的三连击特征。它们常在林下地面跳跃觅食。雌鸟的黄色并没有那么鲜艳，但是黑色部分和雄鸟相似，略显暗淡。',
    },
  ],
  // 原数据 id 为 zittingCisticola-q1，已被纯色山鹪莺占用，顺延为 fanTailedCisticola-q1
  棕扇尾莺: [
    {
      id: 'fanTailedCisticola-q1',
      type: 'behavior',
      question:
        '在开阔的草地上空，一只小褐鸟一边飞行，一边发出像剪刀摩擦一样的“咋、咋”声，飞行轨迹像波浪一样起伏。它是？',
      options: ['家燕', '棕扇尾莺', '纯色山鹪莺', '白鹡鸰'],
      answerIndex: 1,
      explanation:
        '棕扇尾莺典型的飞行姿态就是波浪状起伏，且伴随着独特的“咋咋”声，像一台小型缝纫机在草地上空飞舞。尤爱高草、作物较高的农田，甚至苇荡。',
    },
  ],
  北灰鹟: [
    {
      id: 'asianBrownFlycatcher-q1',
      type: 'behavior',
      question:
        '一只灰褐色的小鸟停在横枝上，它的眼睛极大。突然它飞出去在空中抓了一只虫子，然后又精准地落回原来的树枝上。它是？',
      options: ['大山雀', '北灰鹟', '麻雀', '暗绿绣眼鸟'],
      answerIndex: 1,
      explanation:
        '这种“起飞抓虫再落回原处”的动作叫做“飞击捕食”，是鹟科鸟类的标志性动作。北灰鹟的眼神很呆萌，像戴着大框眼镜。',
    },
  ],
  白腹蓝鹟: [
    {
      id: 'blueAndWhiteFlycatcher-q1',
      type: 'appearance',
      question:
        '在春秋季迁徙季的林间，出现了一只惊艳的鸟。它的背部、翅膀和尾巴是深邃的蓝紫色，腹部纯白，脸部却是黑色的。它是？',
      options: ['红嘴蓝鹊', '白腹蓝鹟（雄鸟）', '普通翠鸟', '三宝鸟'],
      answerIndex: 1,
      explanation:
        '雄性白腹蓝鹟就像穿着深蓝色燕尾服、白衬衫的绅士。它们在春秋迁徙季路过杭州，羽色极其华丽。秋天，一些今年刚出生的雄鸟没能来得及换上成羽，匆匆披上蓝色外套就开始了迁徙，他们的头还是和幼鸟、雌鸟一样的灰褐色。',
    },
  ],
  鸲姬鹟: [
    {
      id: 'mugimakiFlycatcher-q1',
      type: 'appearance',
      question:
        '一只深色背部的小鸟，最惹眼的是它的喉部和胸部呈现出极其鲜艳的橘黄色，且这条橘黄色带在胸部下方有清晰的边界。它是？',
      options: ['红尾水鸲', '鸲姬鹟（雄鸟）', '北红尾鸲', '红胁蓝尾鸲'],
      answerIndex: 1,
      explanation:
        '雄性鸲姬鹟的橘黄色喉胸非常靓丽，上半身偏深灰/褐色，常活跃在林间中下层。以“鸲”来称呼，是因为他们的配色宛如欧亚鸲（知更鸟）。',
    },
  ],
  红尾伯劳: [
    {
      id: 'brownShrike-q1',
      type: 'appearance',
      question:
        '一只鸟停在树顶，它有像海盗一样的黑色眼罩，背部和头部是褐色的，腹部偏白，但最显眼的是它的尾巴是鲜艳的红褐色。它是？',
      options: ['棕背伯劳', '红尾伯劳', '北红尾鸲', '大山雀'],
      answerIndex: 1,
      explanation:
        '和棕背伯劳相比，红尾伯劳体型小一些，背部偏褐色而不是红棕色，最明显的区分点是它有一根红褐色的尾巴。',
    },
    {
      id: 'brownShrike-q2',
      type: 'sound',
      question: '红尾伯劳的叫声比起它漂亮的外表，显得非常粗犷。它的典型叫声是？',
      options: ['婉转的鸣唱', '粗哑、刺耳的“嘎嘎”或“嘎吱”声', '类似猫叫', '低沉的咕咕声'],
      answerIndex: 1,
      explanation:
        '红尾伯劳的警戒叫声粗糙且干哑。如果在野外听到一串粗哑的噪音，抬头可能就能看到它站在高处甩尾巴。',
    },
  ],
  燕雀: [
    {
      id: 'brambling-q1',
      type: 'appearance',
      question:
        '冬天，一群小鸟在地上觅食。其中一只最显眼，它的胸部是明亮的橙黄色，背部是黑色的，但羽毛边缘带有白色的花纹，像鳞片一样。它是？',
      options: ['金翅雀', '燕雀（雄鸟）', '黄腹山雀', '北红尾鸲'],
      answerIndex: 1,
      explanation:
        '雄性燕雀胸部的橙黄色和背部黑底白边的“鳞片状”羽毛非常漂亮。它们是杭州冬季常见的冬候鸟。他们也会集群出现在枝头。',
    },
  ],
  灰鹡鸰: [
    {
      id: 'greyWagtail-q1',
      type: 'appearance',
      question:
        '一只鹡鸰在水边快步走动。与常见的黑白色的白鹡鸰不同，它的背部和头部是灰色的，腹部是黄色的，腰部也带点黄色。它是？',
      options: ['黄腹山雀', '灰鹡鸰', '白鹡鸰', '黄雀'],
      answerIndex: 1,
      explanation: '灰鹡鸰的配色就是“灰 + 黄”，加上它标志性的边走边上下摆动尾巴的动作，非常好认。',
    },
  ],
  白鹇: [
    {
      id: 'silverPheasant-q1',
      type: 'appearance',
      question:
        '在杭州周边的山林里，一只体型硕大的鸟在眼前或闲庭信步。它通体雪白，带有黑色的细纹，脸部和脚呈鲜红色，拖着极长的白色尾羽。它是？',
      options: ['白鹭', '白鹇（雄鸟）', '环颈雉', '灰胸竹鸡'],
      answerIndex: 1,
      explanation:
        '白鹇被称为“林中仙子”，雄性几乎纯白并带有黑纹，红色的脸颊裸皮和长尾巴极具仙气。在西湖群山有稳定种群。雌性白鹇羽色棕灰，但是也有红脸蛋和长尾巴。',
    },
  ],
  灰树鹊: [
    {
      id: 'greyTreepie-q1',
      type: 'appearance',
      question:
        '在树冠层有一只鸟，它的头部和脸部是黑色的，身体大部分是灰白色的，尾巴很长，最特别的是它的尾巴根部（尾下覆羽）有一块橘黄色。它是？',
      options: ['红嘴蓝鹊', '灰树鹊', '喜鹊', '黑领椋鸟'],
      answerIndex: 1,
      explanation:
        '灰树鹊最大的特点是“黑脸”加上“黄屁股”（尾下覆羽为黄色）。它们喜欢在林冠高处发出响亮甚至有些吵闹的叫声，有时宛若嘲笑。',
    },
  ],
  栗背短脚鹎: [
    {
      id: 'chestnutBulbul-q1',
      type: 'appearance',
      question:
        '一只鹎停在枝头。它的头顶是黑色的，背部是栗红色的，喉部是白色的，而且腿非常短小。它是？',
      options: ['白头鹎', '栗背短脚鹎', '红耳鹎', '领雀嘴鹎'],
      answerIndex: 1,
      explanation:
        '“栗背”+“黑头”+“白喉”是它的三大特征。它们喜欢在林间中层活动，叫声也很响亮，清脆动听。',
    },
  ],
  绿翅短脚鹎: [
    {
      id: 'mountainBulbul-q1',
      type: 'appearance',
      question:
        '一只体型较宽的鸟，它的头顶是棕灰色的，身上是橄榄绿色的，喉部有纵向的褐色条纹，像戴了一顶白帽子。它是？',
      options: ['白头鹎', '领雀嘴鹎', '绿翅短脚鹎', '栗背短脚鹎'],
      answerIndex: 2,
      explanation:
        '绿翅短脚鹎的头顶偏棕/银灰色，身体披着橄榄绿，脖子下方有斑纹。它们通常在中高海拔的林间活动。作为短脚鹎，他们的叫声也很独特、响亮。',
    },
  ],
  灰头鹀: [
    {
      id: 'blackFacedBunting-q1',
      type: 'appearance',
      question: '一只小鸟在地上吃草籽。雄鸟的头部是深灰色的，脖子和身体两侧带点橄榄绿，腹部是鲜艳的亮黄色。它是？',
      options: ['黄喉鹀', '灰头鹀（雄鸟）', '暗绿绣眼鸟', '黄腹山雀'],
      answerIndex: 1,
      explanation:
        '灰头鹀雄鸟的灰色头部和黄色腹部搭配，是它区别于其他鹀类的特征。雌鸟则暗淡很多，整体偏褐。',
    },
  ],
  三宝鸟: [
    {
      id: 'dollarbird-q1',
      type: 'appearance',
      question:
        '夏天在九溪或植物园的高大枯枝上，停着一只暗蓝绿色的鸟，身体有些圆胖，嘴巴短而宽，带一点红色。它是？',
      options: ['普通翠鸟', '三宝鸟', '松鸦', '灰喜鹊'],
      answerIndex: 1,
      explanation:
        '三宝鸟属于佛法僧科。它们喜欢停在突出的枯枝顶端，暗蓝绿的身体加上红色的宽嘴，非常有辨识度。幼鸟的嘴是黑色的。',
    },
    {
      id: 'dollarbird-q2',
      type: 'behavior',
      question: '三宝鸟在飞行时，经常会做出什么特殊的动作？',
      options: ['像直升机一样悬停', '在空中连续做翻滚/像翻跟头一样的不规则飞行', '像导弹一样直线俯冲', '一直贴着水面飞'],
      answerIndex: 1,
      explanation: '三宝鸟常在空中捕捉飞虫，飞行时经常在空中做翻滚动作，像是在炫耀或者捕虫。',
    },
  ],
  白眉鹀: [
    {
      id: 'tristramBunting-q1',
      type: 'appearance',
      question:
        '一只小鸟在灌木丛底部跳跃。它的头部有非常鲜明的黑白相间的条纹，最醒目的是眼睛上方那道极其宽阔的白色眉纹，像画了浓妆。它是？',
      options: ['黄喉鹀', '白眉鹀（雄鸟）', '大山雀', '白头鹎'],
      answerIndex: 1,
      explanation: '头部黑白条纹和“大白眉”是白眉鹀的绝对标志。和其他鹀类相比，它的头部对比度最为强烈。',
    },
  ],
  小鹀: [
    {
      id: 'littleBunting-q1',
      type: 'appearance',
      question: '在草地边缘，有一只体型极小、偏褐色的鸟，它的脸颊上有一大块栗红色的斑块，眼睛周围是黑褐色的。它是？',
      options: ['麻雀', '小鹀', '棕头鸦雀', '黄眉柳莺'],
      answerIndex: 1,
      explanation: '小鹀虽然叫“小”，是因为它的体型比其他鹀类都要小巧，不过其栗红色脸颊非常明显。',
    },
  ],
  黄眉柳莺: [
    {
      id: 'yellowBrowedWarbler-q1',
      type: 'appearance',
      question:
        '树冠上一只橄榄绿色的小鸟跳来跳去。它有一道黄绿色的眉纹，最明显的特征是翅膀上有两道宽阔的淡黄色翼斑。它的叫声像“紫—儿”。它是？',
      options: ['黄腰柳莺', '极北柳莺', '黄眉柳莺', '暗绿绣眼鸟'],
      answerIndex: 2,
      explanation: '“两道明显的黄白色翼斑”+“黄绿色眉纹”+“紫-儿”的单音叫声，是辨认黄眉柳莺的三步曲。',
    },
  ],
  黄腰柳莺: [
    {
      id: 'pallasWarbler-q1',
      type: 'appearance',
      question:
        '柳莺家族里，有一只小鸟的头顶中央有一条明显的淡黄色冠纹，而且它的腰部（下背部）有一大块极其鲜艳的黄色。它是？',
      options: ['黄眉柳莺', '黄腰柳莺', '黄腹山雀', '金翅雀'],
      answerIndex: 1,
      explanation:
        '柳莺极难认，但黄腰柳莺是最好认的之一。记住：“头顶黄冠纹，腰间黄腰带”，另外它的叫声是有间隔连续的“句↗”。',
    },
  ],
  极北柳莺: [
    {
      id: 'arcticWarbler-q1',
      type: 'appearance',
      question:
        '一只灰绿色的柳莺，它的眉纹很长且偏白色，但它的头顶没有冠纹，翅膀上的翼斑也不明显。它显得比较修长。它是？',
      options: ['黄眉柳莺', '褐柳莺', '极北柳莺', '红头长尾山雀'],
      answerIndex: 2,
      explanation:
        '极北柳莺体型较修长，整体偏灰绿，没有黄腰柳莺那么黄，白眉纹长。它们常在树冠中上层活动。声音似滋滋虫鸣。',
    },
  ],
  褐柳莺: [
    {
      id: 'duskyWarbler-q1',
      type: 'behavior',
      question:
        '在靠近地面的灌木丛里，有一只纯褐色的莺，没有绿色和黄腰。它的脚是浅粉色的。它在枝桠间极其活跃，经常突然发出“嘎”或“啧”的短促声。它是？',
      options: ['极北柳莺', '褐柳莺', '强脚树莺', '黄腰柳莺'],
      answerIndex: 1,
      explanation: '褐柳莺是柳莺中少数没有绿/黄色调的。记住“浅粉色脚”和“急促的嘎/啧声”，这是它在灌木丛里的暗号。',
    },
  ],
  黄雀: [
    {
      id: 'siskin-q1',
      type: 'appearance',
      question:
        '冬季树林里，一只小鸟正倒挂在树枝上吃种子。它的身体偏黄绿色，翅膀上有明亮的黄色斑块，雄鸟头顶还有一块黑斑。它是？',
      options: ['金翅雀', '黄雀', '黄腹山雀', '暗绿绣眼鸟'],
      answerIndex: 1,
      explanation:
        '黄雀和古人“螳螂捕蝉，黄雀在后”里的黄雀是同一个。它的黄色主要在胸部和翅膀，且雄鸟有标志性的黑顶冠。',
    },
  ],
  强脚树莺: [
    {
      id: 'brownishFlankedBushWarbler-q1',
      type: 'sound',
      question:
        '春夏季的林间，你先听到一种极其嘹亮、清脆的拉长音，再是带有三个音节且音调越来越高的口哨声，听起来极其像在喊“吃——大盘鸡！”。这声音属于？',
      options: ['四声杜鹃', '大山雀', '强脚树莺', '画眉'],
      audio_text:
        '嘹亮清脆的一长音加三声上扬口哨，听起来极像在喊“吃——大盘鸡！”，是春夏山林最标志性的背景声。',
      answerIndex: 2,
      explanation:
        '强脚树莺的叫声是春夏山林最典型的 BGM 之一。虽然它极难见到，全身暗褐色，躲在灌丛里，但这哨音无人不知。而冬季则是和无变化的虫鸣一般。',
    },
  ],
  斑姬啄木鸟: [
    {
      id: 'speckledPiculet-q1',
      type: 'appearance',
      question:
        '一根极细的树枝上，有一只只有麻雀大小、嘴巴很短的鸟。它的背部是橄榄绿色的，但最特别的是它的下半身布满了密集的黑色斑点。它是？',
      options: ['大斑啄木鸟', '斑姬啄木鸟', '星头啄木鸟', '棕头鸦雀'],
      answerIndex: 1,
      explanation:
        '斑姬啄木鸟是体型最小的啄木鸟之一。它长得像一半啄木鸟，一半山雀，因为体型小，经常在极细的竹枝或小树枝上敲击。身手敏捷，能在树枝上倒挂。',
    },
  ],
  星头啄木鸟: [
    {
      id: 'greyCappedPygmyWoodpecker-q1',
      type: 'appearance',
      question:
        '在树干上有一只体型较小的啄木鸟。它的背部和翅膀黑白相间，肚子灰白且带有纵纹，雄鸟眼睛后方有一块红色斑块。它的脑袋显得很小。它是？',
      options: ['大斑啄木鸟', '斑姬啄木鸟', '星头啄木鸟', '戴胜'],
      answerIndex: 2,
      explanation:
        '星头啄木鸟，体型较小，头部像戴了个灰色的头盔。它们没有大斑啄木鸟那样红色的“红内裤”，只有眼睛后面有小块红斑。',
    },
  ],
  棕脸鹟莺: [
    {
      id: 'rufousFacedWarbler-q1',
      type: 'appearance',
      question:
        '一只色彩鲜艳的小鸟在枝叶间跳跃。它的脸部到脸颊是鲜艳的棕红色，头顶有黑色和绿色的相间条纹，腹部是黄色的。它是？',
      options: ['红头长尾山雀', '棕脸鹟莺', '暗绿绣眼鸟', '黄腰柳莺'],
      answerIndex: 1,
      explanation:
        '棕脸鹟莺简直是林间的彩色精灵。那个鲜亮的棕红色“脸罩”和绿黑相间的头顶，是所有小鸟里辨识度最高的之一。',
    },
  ],
  红头穗鹛: [
    {
      id: 'rufousCappedBabbler-q1',
      type: 'appearance',
      question:
        '在竹林或灌丛底层，有一群像小老鼠一样窜来窜去的小鸟。它们头顶有一块非常鲜明的红棕色/栗色，喉部是白色的，发出“唧唧”的群体交流声。它们是？',
      options: ['棕头鸦雀', '红头穗鹛', '画眉', '红头长尾山雀'],
      answerIndex: 1,
      explanation:
        '“红头”是它的标志，穗鹛科通常体型圆润、喜欢在暗处、叫声细碎。它们常结群在灌木丛底部活动，像一群跳动的小老鼠。',
    },
  ],
  红隼: [
    {
      id: 'kestrel-q1',
      type: 'behavior',
      question:
        '在开阔的草地上空，一只体型较小的猛禽正在半空中快速拍打翅膀，像直升机一样停在原地，死死盯着地面的老鼠。这种“悬停”动作是哪种猛禽的技能？',
      options: ['红隼', '黑翅鸢', '普通鵟', '凤头鹰'],
      answerIndex: 0,
      explanation:
        '红隼是体型较小的隼类，它们会在空中扑翅悬停寻找猎物。当它们发现目标时，会悬停锁定，然后突然俯冲。',
    },
    {
      id: 'kestrel-q2',
      type: 'behavior',
      question:
        '在杭州的高架桥或高楼林立的城市中心，你可能看到一只像鸽子大小、红褐色的猛禽停在空调外机或窗台上，或者在两栋楼之间悬停。它在城市里最主要的食物通常是？',
      options: ['大型鱼类', '老鼠和小型鸟类（如麻雀）', '水果和花蜜', '蚊子苍蝇'],
      answerIndex: 1,
      explanation:
        '红隼是城市里最常能见到的猛禽，它们已经把高楼当成了“人造悬崖”。它们主要以爬行动物、老鼠和大型昆虫为食，也会吃小型鸟类和斑鸠幼鸟，是城市生态系统中控制鼠害的得力干将。',
    },
  ],
  黑翅鸢: [
    {
      id: 'blackWingedKite-q1',
      type: 'appearance',
      question:
        '一只猛禽飞过，它的身体是纯白色的，但翅膀和背部是深灰色的，看起来像黑色，最特别的是它的眼睛是红色的，像红宝石。它是？',
      options: ['红隼', '黑翅鸢', '白鹭', '苍鹭'],
      answerIndex: 1,
      explanation:
        '黑翅鸢的配色极其高级，黑白灰分明，且有着标志性的红眼睛。它们常悬停在田野上空寻找老鼠，飞行极其轻盈。',
    },
    {
      id: 'blackWingedKite-q2',
      type: 'behavior',
      question:
        '在郊外的农田或草地上空，一只猛禽也在悬停。但它身体是纯白或浅灰色的，翅膀是黑色的，眼睛是红宝石一样的颜色，像一只白色的风筝。它是？',
      options: ['红隼', '黑翅鸢', '夜鹭', '白鹭'],
      answerIndex: 1,
      explanation:
        '黑翅鸢也擅长悬停，但通常出现在农田草地。它的黑白配色和红眼睛极具辨识度，飞行姿态极其轻盈优雅。',
    },
  ],
  凤头鹰: [
    {
      id: 'crestedGoshawk-q1',
      type: 'appearance',
      question:
        '在西湖边的山林里，一只猛禽从树冠中冲出。它有短而圆的翅膀，长长带横纹的尾巴，且后脑勺有几根略微竖起的羽毛。它是？',
      options: ['凤头鹰', '红隼', '普通鵟', '短耳鸮'],
      answerIndex: 0,
      explanation:
        '凤头鹰是城市公园和山林里相对常见的猛禽。短圆的翅膀让它能在树林间极速穿梭，后脑勺的“小凤头”是它的名字由来。',
    },
  ],
  斑头鸺鹠: [
    {
      id: 'asianBarredOwlet-q1',
      type: 'appearance',
      question:
        '白天在树林里，一只像猫头鹰的小鸟被一群灰喜鹊围攻。它的体型比鸽子稍大，圆头圆脑，没有竖起的长耳羽，浑身布满横斑，眼睛极大。它是？',
      options: ['领角鸮', '短耳鸮', '斑头鸺鹠', '普通夜鹰'],
      answerIndex: 2,
      explanation:
        '斑头鸺鹠是杭州少数会在白天活动的猫头鹰。它没有“耳朵”即耳羽簇，体型小巧，头部圆润，常被小型鸟类群殴。',
    },
  ],
  四声杜鹃: [
    {
      id: 'indianCuckoo-q1',
      type: 'sound',
      question:
        '初夏的山林里，传来极其响亮、节奏均匀的四声一度叫声，听起来像在喊“光棍好苦”或“种豆苞谷”。这是哪种鸟的叫声？',
      options: ['四声杜鹃', '大杜鹃', '强脚树莺', '画眉'],
      audio_text:
        '四声一度的均匀哨音，像“光棍好苦”或“种豆苞谷”，响亮而有节奏，藏在树冠里只闻其声。',
      answerIndex: 0,
      explanation:
        '四声杜鹃的名字来源于它极其标准的四音节叫声。它们通常藏在茂密的树冠里，只闻其声，难见其影。',
    },
  ],
  大杜鹃: [
    {
      id: 'commonCuckoo-q1',
      type: 'sound',
      question: '在公园里，你听到一阵非常熟悉的、两声一度的“布谷——布谷——”声。这是哪种鸟在叫？',
      options: ['四声杜鹃', '大杜鹃', '珠颈斑鸠', '大山雀'],
      audio_text:
        '两声一度的“布谷——布谷——”，圆润低沉，是初夏最具辨识度的声音。',
      answerIndex: 1,
      explanation:
        '大杜鹃也就是我们常说的“布谷鸟”。它的声音就是标准的“布谷”双音节。民间传说它们在催促农民播种。',
    },
    {
      id: 'commonCuckoo-q2',
      type: 'behavior',
      question: '大杜鹃在繁殖期有一个极其“缺德”的习性，它们会？',
      options: ['自己筑巨大的巢', '把蛋下在其他鸟（如苇莺）的巢里让别人代劳', '夫妻共同孵化', '把小树啄断'],
      answerIndex: 1,
      explanation:
        '大杜鹃是“巢寄生”鸟类，它们自己不筑巢，而是把蛋偷偷生在东方大苇莺等鸟类的巢里，让“养父母”帮它们把孩子养大，这也是一种生存智慧。',
    },
  ],
  普通鵟: [
    {
      id: 'easternBuzzard-q1',
      type: 'behavior',
      question:
        '冬天在农田或山林上空，有一只体型巨大的猛禽在盘旋。它展开双翅时，翅膀下方的腕部各有一个深色的斑块。它滑翔时，翅膀呈浅“V”字形。它是？',
      options: ['凤头鹰', '黑翅鸢', '普通鵟', '红隼'],
      answerIndex: 2,
      explanation:
        '普通鵟（kuáng）是杭州冬季常见的冬候鸟。翅膀下方的黑色腕斑和滑翔时的 V 字型姿态是辨认它的关键。',
    },
  ],
  普通夜鹰: [
    {
      id: 'greyNightjar-q1',
      type: 'sound',
      question:
        '夏天的夜晚，在郊外的林间，传来一阵极其连续、快速、像机枪扫射一样的“biubiubiubiubiubiu”声，持续很久都不停。这是哪种鸟？',
      options: ['普通夜鹰', '斑头鸺鹠', '大鹰鹃', '领角鸮'],
      audio_text: '连续、快速、像机枪扫射一样的“biubiu”声，可整夜不停。',
      answerIndex: 0,
      explanation:
        '普通夜鹰的叫声像极了机关枪，常整夜鸣叫。白天它们像一段干枯的树枝一样趴在树干或林地上，伪装极高。',
    },
    {
      id: 'greyNightjar-q2',
      type: 'appearance',
      question: '普通夜鹰在白天休息时，通常会呈现什么状态？',
      options: ['躲在树洞里', '像一段枯树枝一样趴在粗树枝或地面上', '悬停在半空', '成群结队地飞'],
      answerIndex: 1,
      explanation:
        '夜鹰的羽色和树皮几乎一模一样，白天它们会贴着树枝趴着，利用保护色完美隐身，哪怕你走到它面前也极难发现。',
    },
  ],
  领角鸮: [
    {
      id: 'collaredScopsOwl-q1',
      type: 'sound',
      question:
        '夜晚的小区或公园里，传来一阵低沉、缓慢、间隔几秒的“呜——”声，像是有谁在吹闷声口哨。这大概率是哪种猫头鹰在叫？',
      options: ['斑头鸺鹠', '领角鸮', '普通夜鹰', '四声杜鹃'],
      audio_text:
        '低沉、缓慢、间隔几秒的“呜——”声，像有人在吹闷声口哨，常在夜晚的小区响起。',
      answerIndex: 1,
      explanation:
        '领角鸮的叫声是低沉的单音或双音，非常有规律。它们其实就生活在城市公园甚至小区的大树上，只是晚上才出来活动。',
    },
  ],
  短耳鸮: [
    {
      id: 'shortEaredOwl-q1',
      type: 'appearance',
      question:
        '在冬季的荒草地或湿地上空，有一只猫头鹰在低空缓慢飞行巡视。它几乎看不出有耳羽或只有短小突起，飞羽上有一大块浅色的斑块，眼睛是明亮的黄色。它是？',
      options: ['领角鸮', '斑头鸺鹠', '短耳鸮', '普通鵟'],
      answerIndex: 2,
      explanation:
        '短耳鸮（xiāo）是杭州冬季的冬候鸟，喜欢开阔的草地。它们名字里的“短耳”是因为耳羽簇很短，有时看起来像没有耳朵，黄色的眼睛非常锐利，而和眼睛周围的黑色羽毛形成鲜明对比，宛若烟熏妆。',
    },
  ],
}

// 名录鸟种简介：仅补充原先为占位文案的鸟种，已有正式简介的鸟保持原样
const FEATURE_NOTES = {
  戴胜: '头顶有醒目的羽冠，受惊或鸣叫时会像扇子一样展开；翅膀黑白相间，嘴巴细长且向下弯曲，常在地面翻找虫子。',
  大山雀:
    '脸颊是纯白色的，胸腹部有一条明显的黑色纵纹，像系了一条“黑领带”。叫声清脆，像在喊“叽叽啾”。',
  红头长尾山雀:
    '体型极小，头顶呈红棕色，脸上有黑色眼罩，喉部有黑斑；尾羽很长，常成群在树枝间倒挂跳跃。',
  黑脸噪鹛:
    '眼睛周围有一大块纯黑色的区域，像戴了一副大“墨镜”。性情喧闹，常成群在灌木丛中发出嘈杂的吵架声。',
  灰喜鹊:
    '头是黑色的，身体偏灰褐色，但翅膀和长尾巴是极其显眼的天蓝色，常成群活动，飞行时蓝白斑块非常明显。',
  暗绿绣眼鸟:
    '体型小巧，背部呈暗绿色，最特别的是眼睛周围有一圈白色的绒毛，像绣上去的一样。喜欢在花丛中穿梭吸食花蜜。',
  家燕:
    '背部深蓝黑色，喉部栗红色，腹部白色。最典型的特征是呈剪刀状分叉的尾巴，喜欢在人类屋檐下用泥巴筑巢。',
  八哥:
    '全身黑色，额头有一撮竖起的羽冠；翅膀上有明显的白斑，飞行时呈“八”字型。极其聪明，善于模仿人类说话。',
  丝光椋鸟:
    '嘴巴鲜红，头部偏白，羽毛有丝绸光泽，身体灰褐色。秋冬季节常与灰椋鸟混群，在草地上觅食浆果或昆虫。',
  红嘴蓝鹊:
    '极其华丽，有鲜红色的嘴和脚，蓝色的身体，以及极长且带有白斑的尾羽。属于鸦科，叫声粗哑，性情较凶猛。',
  棕背伯劳:
    '眼睛周围有黑色“海盗眼罩”，嘴巴带钩。性情凶猛，有“小猛禽”之称，会将猎物穿在荆棘上风干储存。',
  黄腹山雀: '体型小巧的山雀，与大山雀不同，它的胸腹部是鲜艳的黄色。常成群在树枝间跳跃觅食。',
  画眉:
    '眼圈白色并向后延伸出长长的白色眉纹，仿佛画上去的一样。鸣声极其婉转洪亮，是著名的笼养鸟，现为国家二级保护动物，严禁捕捉买卖。',
  黑枕黄鹂:
    '通体明亮的金黄色，眼睛到后脑勺有一道黑色条带。就是古诗“两个黄鹂鸣翠柳”的主角，叫声是极其圆润的笛音。',
  灰椋鸟:
    '体色灰褐，最明显的特征是脸颊上有一块明显的白色斑块，嘴巴偏橙红色，常成群在草地觅食。',
  金翅雀:
    '翅膀上有一大块极其亮眼的明黄色斑块，在阳光下金光闪闪；嘴呈肉粉色且较粗壮，常成群活动。',
  黑尾蜡嘴雀:
    '嘴巴又大又厚，呈明黄色，像个粗壮的圆锥，专门用来咬碎坚硬果核。雄鸟头部为黑色，雌鸟为灰褐色。',
  金腰燕:
    '腰部（下背部）有一块明显的栗红色/橘红色斑块，腹部有细密条纹。喜欢在屋檐下用泥巴筑成封闭的“瓶状”巢。',
  黑领椋鸟:
    '颈部和胸前有一圈宽阔的黑色羽带，像戴了一条“黑围脖”；眼睛周围的皮肤是黄色的，常在草坪上踱步。',
  红耳鹎:
    '头顶有高耸的黑色羽冠，眼后下方有一块鲜红色的斑块即红耳。在杭州属于逃逸种群，叫声清脆。',
  领雀嘴鹎:
    '体色呈橄榄绿色，头部黑色，脖子下面有一圈白色的环，嘴巴又厚又黄，像戴着白色项圈。',
  环颈雉:
    '俗称“野鸡”。雄性羽色极其华丽，颈部有明显的白环，尾巴很长；雌性则是低调的灰褐色用于伪装。',
  大嘴乌鸦:
    '体型大，全身黑色，最明显的特征是嘴巴非常粗壮、厚实且呈拱形。叫声是深沉粗哑的“啊——啊——”。',
  棕头鸦雀:
    '体型极小，像圆滚滚的小黄毛球，头部呈红棕色，嘴巴极短且微向下弯。常成群在芦苇或灌木丛中活动。',
  银喉长尾山雀:
    '像糯米团子一样的小鸟，尾巴比身体还长，头部有如地中海的黑白配，喉部有银灰色斑块，常成群在枝头跳跃。',
  松鸦:
    '身体呈粉褐色，平时隐蔽。但飞行时，翅膀上会露出带有黑白细纹的亮蓝色斑块，极具惊艳感，叫声粗糙刺耳。',
  白腰文鸟:
    '体型娇小，深褐色。最醒目的特征是飞行时腰部有一大块纯白色区域。喜欢几只十几只紧紧挨在一起，俗称“十姐妹”。',
  斑文鸟: '嘴粗厚发黑。最明显的特征是胸部到身体两侧布满了像鱼鳞一样密集的深褐色波浪状斑纹。',
  小鸊鷉:
    '圆滚滚的没有尾巴，是潜水高手。常在水面游着游着突然一个猛子扎进水里，十几秒后才在远处浮出来。',
  黑水鸡:
    '通体黑灰色，最引人注目的是额头到嘴巴根部有一块鲜红色的“额甲”，嘴尖黄色。游泳时脖子会前后一耸一耸。',
  绿头鸭:
    '雄鸟头部是亮绿色，脖子上有白环，胸部栗色；雌鸟全身褐色斑驳。它是我们常见家鸭的野生祖先之一。',
  鸳鸯:
    '雄鸟极其华丽，翅膀上有一对竖起的橙黄色“帆状羽”。喜欢在有树荫的水域活动，而且喜欢把巢筑在树洞里。',
  大白鹭:
    '白鹭家族里体型最大的，脖子极长。记住口诀：“大白鹭黄嘴黑腿”，它的嘴是纯黄色的，腿是黑色的。',
  普通鸬鹚:
    '全身黑色，嘴长且尖端带钩，眼睛呈翠绿色。潜水捕鱼后，羽毛会湿透，所以经常站在岸边把翅膀像披风一样张开晾晒。',
  白骨顶:
    '黑色水鸟，额甲是纯白色的，像头骨露出来了一样。起飞时经常在水面上张开翅膀疯狂奔跑。',
  斑嘴鸭:
    '雌雄同色，体色暗淡呈褐色。最明显的特征是黑色的嘴巴最前端有一块黄色的斑点，脸上有一道深褐色的贯眼纹。',
  池鹭: '夏羽极其好认：深栗色的脖子配上纯白色的翅膀，飞行时黑白对比强烈；冬季则变成低调的褐色保护色。',
  苍鹭:
    '杭州体型最大的鹭类。灰色背部，白色的长脖子上有黑色的纵纹。捕鱼时能在浅水区一动不动站几十分钟，俗称“老等”。',
  牛背鹭:
    '体型较粗壮、脖子短。繁殖期头颈和背部呈鲜艳的黄色。喜欢跟在牛或农机旁边，吃被惊飞的昆虫。',
  中白鹭: '体型介于大小白鹭之间。记住口诀：“中白黄嘴带黑尖”，它的嘴巴是黄色的，但最尖端是黑色的。',
  凤头鸊鷉:
    '头顶有黑色的羽冠，脸颊两侧长着红棕色的“络腮胡”。求偶时会跳出极其浪漫的“撞胸舞”，在水面上游动起舞。',
  白胸苦恶鸟:
    '脸部、脖子和胸部是纯白色的，嘴巴鲜黄，尾巴经常高高翘起。因叫声极其响亮凄凉，像在喊“苦恶”，因此得名。',
  灰头麦鸡:
    '头部和脖子偏灰色。飞行时，翅膀黑白相间，尾巴末端有一道宽阔的黑色带子，常在农田或湿草地成群活动。',
  凤头麦鸡:
    '头顶有一根极其夸张、向上反曲的黑色长冠羽，像插着天线。背部的羽毛在阳光下泛着金属绿光。',
  红嘴鸥: '杭州冬季最常见的水鸟之一。身体雪白，翅膀偏灰，嘴和脚都是鲜艳的红色。',
  黑翅长脚鹬:
    '被称为“鸟界超模”，有一双极其修长、粉红色的腿，像踩着高跷。背部黑色，腹部白色，姿态极其优雅。',
  赤麻鸭:
    '全身羽毛呈鲜艳的橘红色或赤褐色，在鸭子家族里独树一帜。飞行时翅膀上能看到明显的黑白绿三色对比。',
  绿翅鸭:
    '体型最小的野鸭之一。雄鸟眼睛周围到后脑有一道宽阔的绿色带，像戴了绿墨镜，起飞时极其敏捷。',
  赤膀鸭:
    '雄鸟身体偏灰色带细纹。展翅时，翅膀中间有一块非常醒目的红棕色/栗色斑块，在水面经常头扎进水里倒立觅食。',
  普通秋沙鸭:
    '嘴巴细长呈红色，且尖端带小钩，方便在水下抓鱼。雄鸟头是墨绿色的，身体是白色的，配色非常鲜明。',
  黄苇鳽:
    '顶级的“伪装大师”。遇到危险时，会把脖子和嘴巴笔直伸向天空，像一根干枯的芦苇一样一动不动。叫声像牛叫。',
  纯色山鹪莺:
    '羽色低调，喜欢站在高草顶端。最典型的特征是停歇时高频抖动尾巴，叫声像金属摩擦或昆虫鸣叫。',
  红尾水鸲:
    '生活在清澈的溪流边。雄鸟呈暗蓝色，腰部到尾巴是一截极其鲜艳的红色，且尾巴不停地上下弹动。',
  琵嘴鸭:
    '嘴巴极其夸张，又长又宽，前端膨大，看起来像一把大勺子或琵琶。觅食时会在水面上用嘴左右扫动过滤食物。',
  西伯利亚银鸥:
    '体型硕大的海鸥，背部灰色，喙呈黄色且下喙前端有一个红色斑点。性格霸道，经常在江面抢夺其他小鸟的食物。',
  环颈鸻:
    '小巧的沙滩/泥滩鸟类。颈部有一圈明显的白色环带，胸前有黑色不连续斑块。常在沙滩上快速跑动、停顿，像小陀螺一样。',
  金眶鸻:
    '最特别的地方是眼睛周围有一圈金黄色的眼眶，胸前有一道完整的黑色环带。常在水边浅滩上快速跑动觅食。',
  长嘴剑鸻: '嘴巴明显比环颈鸻长，且没有金眶，喜欢在溪流中的碎石河滩上活动。',
  反嘴鹬:
    '最夸张的特征是黑色的嘴巴向上翘起，像一把镰刀。在浅水里觅食时，会把上翘的嘴伸进水里左右扫动过滤食物。',
  白腰草鹬:
    '腰部白，背部灰，疯狂摆尾。停歇时尾巴像上了发条一样不停地上下摆动，起飞时能明显看到白色的腰部。',
  林鹬: '背部和翅膀布满了细密、像撒了白芝麻一样的白色小斑点。也会摆尾。',
  矶鹬:
    '停歇时也会习惯性上下点头或摆尾。起飞时贴着水面飞行，翅膀上有明显的白斑，同时伴随“哔——哔——”的尖叫。',
  中华攀雀:
    '杭州的冬候鸟。眼睛周围有一圈黑色羽毛，像戴了个“黑眼罩”。极其擅长在细软的枝条上倒挂攀爬，叫声细弱像昆虫鸣叫。',
  白冠燕尾: '生活在清澈的山涧溪流边。头顶的羽毛是白色的，尾巴极长且像燕子一样分叉。',
  北红尾鸲:
    '杭州冬季极常见。雄鸟脸黑、头顶灰白，肚子和尾巴极其鲜艳的橘红色，停在枝头时经常不停地颤动尾巴。雌鸟整体为褐色，雌雄鸟都有红尾和翅膀上的白斑',
  山斑鸠:
    '脖子上的羽毛是黑红相间的条纹，像斑马纹，而不是珠颈斑鸠那样的白点。翅膀边缘呈淡黄-红褐色，像鱼鳞一样。',
  大斑啄木鸟:
    '黑白相间，最引人注目的是它的腹部下方（尾根处）有一块鲜红色的羽毛，像穿了“红内裤”。雄鸟后脑勺还有红斑。',
  灰胸竹鸡:
    '隐藏在竹林或灌木丛中。虽然很难见到，但叫声极其响亮、节奏均匀，听起来像在喊“聚宝盆”。',
  乌灰鸫: '雄鸟全身偏黑灰色，但最明显的特征是金黄色的眼圈和黄色的嘴。常在林下落叶堆里翻找食物。',
  灰背鸫:
    '雄鸟头部和背部是蓝灰色的，腹部白色，最惹眼的是身体两侧（两胁）有一大块鲜艳的橘红色斑块。',
  白腹鸫: '背部偏灰褐色，腹部极其白净。最特别的是它的脸颊是深灰色的，像戴了一个深色面罩。',
  斑鸫: '胸部和身体两侧布满了密密麻麻的黑色大圆点，像穿了豹纹衣服。在鸫科中，它的斑点是最密集的。',
  红胁蓝尾鸲:
    '背部蓝色，尾巴也是蓝色的，但身体两侧（两胁）有一大块鲜艳的橙红色。常停在灌木丛边，不停地抖动蓝色的尾巴。',
  黄喉鹀:
    '头部有高高竖起的黑色羽冠，喉部是鲜艳的黄色，胸前有一个像“黑月牙”一样的斑块。常在林下地面跳跃觅食。',
  棕扇尾莺:
    '喜欢在开阔的草地上空做波浪状起伏飞行，同时发出像剪刀摩擦一样的“咋、咋”声，像一台小型缝纫机。',
  北灰鹟:
    '眼睛极大，像戴着大框眼镜。它的招牌动作是停在树枝上，突然飞出去在空中抓虫，然后精准地落回原来的树枝上。',
  白腹蓝鹟:
    '像穿着深蓝色燕尾服、白衬衫的绅士。雄鸟背部深蓝紫，腹部纯白，脸部是黑色的。春秋迁徙季路过杭州。',
  鸲姬鹟: '雄鸟的喉部和胸部呈现出极其鲜艳的橘黄色，且这条橘黄色带在胸部下方有清晰的边界线。',
  红尾伯劳: '戴着黑色的海盗眼罩，背部褐色，但最显眼的是它有一根鲜艳的红褐色尾巴。叫声粗哑干涩。',
  燕雀:
    '雄鸟胸部是明亮的橙黄色，背部的黑色羽毛边缘带白色，像鳞片一样。杭州冬季常见的冬候鸟，常成群觅食。',
  灰鹡鸰: '配色是“灰+黄”，背部和头部灰色，腹部黄色。走路时会有标志性的上下摆动尾巴的动作。',
  白鹇:
    '雄鸟通体雪白带黑色细纹，脸部和脚呈鲜红色，拖着极长的白色尾羽，在西湖群山有稳定种群。',
  灰树鹊:
    '黑色的脸加上灰白色的身体。最特别的是它的尾巴根部（尾下覆羽）有一块鲜橙色，叫声有似嘲笑。',
  栗背短脚鹎: '“栗背”+“黑头”+“白喉”是它的三大特征。腿非常短小，喜欢在林间中层活动，叫声响亮。',
  绿翅短脚鹎:
    '头顶偏棕灰色，身体披着橄榄绿色，喉部有纵向的褐色条纹，通常在中高海拔林间活动。',
  灰头鹀: '雄鸟的头部是深灰色的，胸腹部是鲜艳的亮黄色。雌鸟则暗淡很多，整体偏褐。',
  三宝鸟:
    '暗蓝绿色的身体，嘴巴短而宽且带红色。喜欢停在突出的枯枝顶端，飞行时经常在空中做翻滚动作捕食飞虫。',
  白眉鹀:
    '头部有非常鲜明的黑白相间条纹，最醒目的是眼睛上方那道极其宽阔的白色眉纹，像画了浓妆，对比度极强。',
  小鹀: '体型极小、偏褐色。最明显的特征是脸颊上有一大块栗红色的斑块，常在地面或灌丛边缘活动。',
  黄眉柳莺: '有一道黄绿色的眉纹，翅膀上有两道宽阔的淡黄色翼斑。叫声是单音节的“滋-儿”声。',
  黄腰柳莺:
    '柳莺中辨识度较高的一种。头顶中央有一条淡黄色冠纹，腰部（下背部）有一大块极其鲜艳的黄色“黄腰带”。叫声类似单声的“句↗”。',
  极北柳莺: '整体偏灰绿色，白色的眉纹很长，头顶没有冠纹，翅膀上的翼斑不明显，体型显得比较修长。',
  褐柳莺:
    '柳莺中少数纯褐色的种类，没有绿色和黄色，脚呈浅粉色。常在近地面的灌木丛里活动，发出“嘎”或“啧”的短促声。',
  黄雀: '身体偏黄绿色，翅膀上有明亮的黄色斑块，雄鸟头顶还有一块黑斑。常倒挂在树枝上吃种子。',
  强脚树莺:
    '全身暗褐色，极难见到，但叫声极其嘹亮，是春夏山林的标志。声音像在喊“吃——大盘鸡！”的一长音三短音口哨。',
  斑姬啄木鸟:
    '体型最小的啄木鸟之一。背部橄榄绿色，下半身密布黑色斑点。因为体型小，常在极细的竹枝或小树枝上敲击。',
  星头啄木鸟:
    '体型较小，脑袋显得很小，像戴了个灰色的头盔。腹部灰白带纵纹，雄鸟眼睛后方有一块红色斑块。',
  棕脸鹟莺: '林间的彩色精灵。脸部是鲜艳的棕红色，头顶有黑色和绿色的相间条纹，腹部是黄色的。',
  红头穗鹛:
    '头顶有一块非常鲜明的红棕色。喜欢结群在灌木丛底部活动，像一群跳动的小老鼠，发出“唧唧”的群体交流声。',
  红隼:
    '城市高架或高楼上空常见的红褐色猛禽。翅膀尖锐，擅长在空中像直升机一样“悬停”寻找猎物，主要吃蜥蜴老鼠等小动物。',
  黑翅鸢:
    '身体浅灰白，翅膀深灰，有红宝石般的眼睛。也擅长悬停，但常出现在农田草地上空，飞行极其轻盈像风筝。',
  凤头鹰:
    '短圆的翅膀和长且带横纹的尾巴，后脑勺有小冠羽。能在树林间极速穿梭，是城市山林和公园里相对常见的猛禽。',
  斑头鸺鹠:
    '少数会在白天活动的猫头鹰。体型像鸽子，没有竖起的耳羽，头部圆润，浑身布满横斑，常被灰喜鹊等小鸟群起围攻。',
  四声杜鹃:
    '常藏于茂密的树冠中，只闻其声难见其影。叫声极其响亮，四声一度，听起来像在喊“光棍好苦”或“种豆苞谷”。',
  大杜鹃:
    '即常说的“布谷鸟”，叫声为两声一度的“布谷”。有“巢寄生”习性，自己不筑巢，会把蛋下在其他鸟类的巢里让别人代劳。',
  普通鵟:
    '大型猛禽，杭州冬季常见。滑翔时翅膀呈浅“V”字型，最明显的特征是翅膀下方腕部各有一个深色的斑块。',
  普通夜鹰:
    '白天像一段干枯的树枝一样贴在树干上，伪装极强。夜晚会发出极其连续、快速、像机枪扫射一样的“biubiubiubiubiubiu”声。',
  领角鸮:
    '夜间活动的猫头鹰，有竖起的耳羽。常在夜晚发出低沉、缓慢、间隔几秒的“呜”声，其实就生活在城市小区的大树上。',
  短耳鸮:
    '冬季冬候鸟，喜欢开阔草地。耳羽极短，像没长耳朵羽，有着锐利的黄眼睛，常在白天或黄昏的低空缓慢飞行巡视。',
}

// 由名单生成完整鸟种对象：id 从 bird-011 起递增（前 10 号为原有关卡鸟），
// 图片按中文名动态拼接；未上传的图片由前端逐级回退到占位卡片。
export const additionalBirds = ADDITIONAL_BIRD_LIST.map(
  ([name, category, level], i) => ({
    id: `bird-${String(i + 11).padStart(3, '0')}`,
    name,
    category,
    level,
    cartoonImg: cartoonImageOf(name),
    realImg: realImageOf(name),
    forms: formsOf(name),
    activity: activityOf(name),
    residency: residencyOf(name),
    ...(INTERNATIONAL_BIRD_NAMES[name] ?? {}),
    taxonomy: TAXONOMY_BY_BIRD[name],
    audioUrl: audioUrlOf(name),
    features: FEATURE_NOTES[name] ?? `${name}的识别要点与习性介绍即将补充，敬请期待。`,
    questions: QUESTION_BANK[name] ?? [],
  }),
)

// 图鉴 / 答题统一的数据源：10 种带完整关卡题库的鸟 + 109 种名录鸟
export const allBirds = [...levelsData.flatMap((level) => level.birds), ...additionalBirds]

// 答题池完全按图鉴的 level 标签划分，不再沿用作答关卡的数组归属，
// 保证「图鉴显示什么难度，就进哪个难度的题库」。未补题的鸟自动排除。
const birdsWithQuestions = allBirds.filter((bird) => bird.questions.length > 0)

export const quizBirdsByLevel = {
  beginner: birdsWithQuestions.filter((bird) => bird.level === '入门'),
  advanced: birdsWithQuestions.filter((bird) => bird.level === '进阶'),
  master: birdsWithQuestions.filter((bird) => bird.level === '大师'),
}
