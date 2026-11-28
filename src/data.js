export const birdsData = [
  {
    id: 'sparrow',
    name: '麻雀',
    cartoonImg: '/images/sparrow_cartoon.png', // 预留的图片路径
    realImg: '/images/sparrow_real.png',       // 预留的实拍图路径
    features: '脸颊白色但有一块黑斑，背部栗褐色带黑纹；几乎总在人类活动区成群出现，叫声“叽叽喳喳”。',
    questions: [
      {
        id: 'sparrow-q1',
        type: 'sound',
        question: '你在小区楼下听到一阵短促、连续、略带鼻音的“叽叽喳喳”，声音来自一小群在地面蹦跳的小鸟。最可能是？',
        options: ['珠颈斑鸠', '麻雀', '乌鸫', '白鹡鸰'],
        answerIndex: 1,
        explanation: '麻雀的群居叫声是典型的“叽叽喳喳”，短促、连续、嘈杂，和珠颈斑鸠低沉的“咕咕”、乌鸫婉转多变的鸣唱、白鹡鸰清脆的“jilin-jilin”形成明显区分。'
      },
      {
        id: 'sparrow-q2',
        type: 'appearance',
        question: '一只小型鸟在地面啄食，脸颊白色，但脸颊上有一块明显的黑斑。这个“白脸蛋+黑斑”的组合最符合：',
        options: ['白头鹎', '麻雀', '白鹡鸰', '喜鹊'],
        answerIndex: 1,
        explanation: '麻雀的脸颊黑斑是它和许多“小白脸”鸟类区分的关键，白鹡鸰的脸颊虽然也偏白，但整体是黑白灰的干净分区，没有这块黑斑。'
      }
    ]
  },
  {
    id: 'spotted-dove',
    name: '珠颈斑鸠',
    cartoonImg: '/images/dove_cartoon.png',
    realImg: '/images/dove_real.png',
    features: '体形像鸽子，颈部有一圈布满白点的黑色羽带（“珍珠颈”）；叫声是反复、低沉的“咕咕—咕咕”，鸣叫时身体常伴随点头动作。',
    questions: [
      {
        id: 'dove-q1',
        type: 'sound',
        question: '清晨窗外传来反复、低沉的“咕咕—咕咕”，节奏平稳，像鸽子在叫但更“钝”一些。最可能是：',
        options: ['麻雀', '珠颈斑鸠', '乌鸫', '喜鹊'],
        answerIndex: 1,
        explanation: '珠颈斑鸠的鸣声常被描述为“反复的‘咕咕咕’，连续而低沉”，鸣叫时还会做点头状，这是它最稳定的声音标签之一。'
      },
      {
        id: 'dove-q2',
        type: 'appearance',
        question: '一只鸽子大小的鸟在地上走，你注意到它颈侧到后颈有一片黑色区域，上面密布白色小点。这个特征指向：',
        options: ['麻雀', '珠颈斑鸠', '夜鹭', '白鹭'],
        answerIndex: 1,
        explanation: '珠颈斑鸠的“珠颈”就是这片带白点的黑色颈带，在常见鸟里几乎没有其他鸟有同样清晰的“珍珠项链”式标记。'
      }
    ]
  },
  {
    id: 'blackbird',
    name: '乌鸫',
    cartoonImg: '/images/blackbird_cartoon.png',
    realImg: '/images/blackbird_real.png',
    features: '通体黑色，但嘴是鲜明的黄色（雄鸟）或暗褐色（雌鸟/幼鸟），眼圈偏金黄；鸣声极其婉转多变，有“百舌鸟”之称。',
    questions: [
      {
        id: 'blackbird-q1',
        type: 'sound',
        question: '一只黑色鸟在树枝上鸣唱，声音嘹亮、婉转、旋律多变，中间还穿插了一段像其他鸟叫的片段。最符合这个声音特征的是：',
        options: ['喜鹊', '乌鸫', '夜鹭', '珠颈斑鸠'],
        answerIndex: 1,
        explanation: '乌鸫的鸣唱以“嘹亮且韵律多变”著称，能模仿多种声音，这正是“百舌鸟”之名的来源；喜鹊是粗哑的嘎嘎声，夜鹭是低沉的喉音，珠颈斑鸠是单调的咕咕声。'
      },
      {
        id: 'blackbird-q2',
        type: 'appearance',
        question: '一只全黑的鸟站在草地上，你有点犹豫“是乌鸦吗”。最能帮你快速排除乌鸦、确认是乌鸫的特征是：',
        options: ['体型比乌鸦大很多', '嘴呈鲜明的黄色', '尾巴比乌鸦长', '头顶有白色羽毛'],
        answerIndex: 1,
        explanation: '乌鸫的黄色嘴和乌鸦的粗黑嘴形成直接反差，这是入门阶段区分“城市黑鸟”最实用的一眼特征。'
      }
    ]
  },
  {
    id: 'light-vented-bulbul',
    name: '白头鹎',
    cartoonImg: '/images/bulbul_cartoon.png',
    realImg: '/images/bulbul_real.png',
    features: '头顶后部有一块醒目的白色枕斑，像一小撮白发；体羽灰绿，翅缘带黄绿色；叫声洪亮清脆、复杂多变。',
    questions: [
      {
        id: 'bulbul-q1',
        type: 'sound',
        question: '你听到一阵洪亮、清脆、变化丰富的鸣唱，声音从高处传来，鸟站在树冠顶端或路灯杆上反复鸣叫。最可能是：',
        options: ['麻雀', '白头鹎', '珠颈斑鸠', '喜鹊'],
        answerIndex: 1,
        explanation: '白头鹎喜欢选择制高点鸣唱，鸣声洪亮清脆、复杂多变，和麻雀的嘈杂短促、珠颈斑鸠的低沉咕咕、喜鹊的粗哑嘎嘎都不同。'
      },
      {
        id: 'bulbul-q2',
        type: 'appearance',
        question: '一只鸟的头顶后部有一块明显的白色羽毛，身体其余部分偏灰绿色。这个“白头”特征指向：',
        options: ['麻雀', '白头鹎', '白鹡鸰', '白鹭'],
        answerIndex: 1,
        explanation: '白头鹎的“白头”是它名字的来源，也是杭州常见鸟里最容易被新手一眼锁定的头部标记。'
      }
    ]
  },
  {
    id: 'white-wagtail',
    name: '白鹡鸰',
    cartoonImg: '/images/wagtail_cartoon.png',
    realImg: '/images/wagtail_real.png',
    features: '黑白灰配色干净利落，尾巴不停上下摆动；飞行呈波浪式，边飞边叫，声音清脆似“jilin-jilin-”。',
    questions: [
      {
        id: 'wagtail-q1',
        type: 'sound',
        question: '一只黑白相间的小鸟波浪式地飞过，边飞边发出清脆响亮的“jilin-jilin-”声。最可能是：',
        options: ['麻雀', '白鹡鸰', '白头鹎', '乌鸫'],
        answerIndex: 1,
        explanation: '白鹡鸰的“jilin-jilin”叫声和波浪式飞行是绑定在一起的行为特征，这两个线索叠加时指向性非常强。'
      },
      {
        id: 'wagtail-q2',
        type: 'appearance',
        question: '一只黑白灰的小鸟在地面快步走动，停下来时尾巴不停地上下摆动。这个“点头晃尾”的动作最符合：',
        options: ['珠颈斑鸠', '白鹡鸰', '喜鹊', '夜鹭'],
        answerIndex: 1,
        explanation: '白鹡鸰停息时尾羽上下摆动是它最鲜明的行为标签之一，结合干净的黑白灰配色，在常见鸟里辨识度很高。'
      }
    ]
  },
  {
    id: 'magpie',
    name: '喜鹊',
    cartoonImg: '/images/magpie_cartoon.png',
    realImg: '/images/magpie_real.png',
    features: '黑白分明，头、颈、胸黑色，腹部白色，翅上有白斑，尾长呈楔形；叫声响亮、粗哑、单调的“嘎嘎”声。',
    questions: [
      {
        id: 'magpie-q1',
        type: 'sound',
        question: '一只鸟在树上发出响亮、粗哑、单调的“嘎嘎嘎”，声音干燥直接，没有婉转的变化。最可能是：',
        options: ['乌鸫', '喜鹊', '白头鹎', '珠颈斑鸠'],
        answerIndex: 1,
        explanation: '喜鹊的叫声被反复描述为“响亮粗哑的嘎嘎声”，和乌鸫的婉转多变、白头鹎的清脆洪亮、珠颈斑鸠的低沉咕咕形成明确反差。'
      },
      {
        id: 'magpie-q2',
        type: 'appearance',
        question: '一只鸟停在楼顶，黑白分区非常干净：头、颈、胸是黑色，腹部是白色，翅上有一块醒目的白斑。最可能是：',
        options: ['乌鸫', '喜鹊', '白鹡鸰', '夜鹭'],
        answerIndex: 1,
        explanation: '喜鹊的黑白“色块感”在常见鸟里非常突出，乌鸫是全黑，白鹡鸰的黑白灰分区更细碎，夜鹭是深蓝色头顶背部。'
      }
    ]
  },
  {
    id: 'night-heron',
    name: '夜鹭',
    cartoonImg: '/images/heron_cartoon.png',
    realImg: '/images/heron_real.png',
    features: '体较粗胖、颈短，头顶至背部黑绿色带金属光泽；白天常缩脖静立水边，黄昏后活跃。',
    questions: [
      {
        id: 'heron-q1',
        type: 'sound',
        question: '黄昏时一只粗胖的水鸟从湖边飞起，发出深沉的“呱呱”喉音。这个声音最可能来自：',
        options: ['白鹭', '夜鹭', '小䴙䴘', '黑水鸡'],
        answerIndex: 1,
        explanation: '夜鹭飞行时发出的深沉喉音“wok”或“呱呱”是它声音上的典型特征，而且它多在晨昏活动，和“黄昏飞起”的场景吻合。'
      },
      {
        id: 'heron-q2',
        type: 'appearance',
        question: '白天在公园湖边看到一只缩着脖子、半天不动、像企鹅一样站着的鸟，头顶和背部是深蓝色的。最可能是：',
        options: ['白鹭', '夜鹭', '喜鹊', '珠颈斑鸠'],
        answerIndex: 1,
        explanation: '夜鹭白天常静止伏击或休息，粗胖体态和“长时间不动”本身就是它的行为识别标签，白鹭体态修长，不会呈现这种姿态。'
      }
    ]
  },
  {
    id: 'egret',
    name: '白鹭',
    cartoonImg: '/images/egret_cartoon.png',
    realImg: '/images/egret_real.png',
    features: '通体白色，体态修长，颈和腿都明显长于夜鹭；通常安静，受惊起飞时发出低沉、嘶哑的“呱呱”声。',
    questions: [
      {
        id: 'egret-q1',
        type: 'sound',
        question: '一只白色长腿鸟受惊从水边起飞，发出一声低沉、嘶哑的“呱——”。这个声音更符合：',
        options: ['麻雀', '白鹭', '白头鹎', '喜鹊'],
        answerIndex: 1,
        explanation: '白鹭通常不常发声，但在受惊起飞时会发出低沉嘶哑的叫声，这和喜鹊的响亮粗哑“嘎嘎”在音色和场景上都有区别。'
      },
      {
        id: 'egret-q2',
        type: 'appearance',
        question: '一只白色的鸟站在水边，颈和腿都很修长，整体姿态挺拔。和夜鹭相比，这个体态特征更指向：',
        options: ['夜鹭', '白鹭', '珠颈斑鸠', '白鹡鸰'],
        answerIndex: 1,
        explanation: '白鹭是“修长型”水鸟，夜鹭是“粗胖短颈型”，两者并排或先后出现时，体态轮廓的差异比颜色更可靠。'
      }
    ]
  }
];