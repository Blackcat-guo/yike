/* 忆刻 · static content */
(function () {
  const Yike = (window.Yike = window.Yike || {});

  const categories = {
    working: { id: 'working', name: '工作记忆', short: '在脑中暂存并操作信息', accent: '#5b5ce2', tint: '#eeeefe' },
    visual: { id: 'visual', name: '视觉空间', short: '记住画面与位置', accent: '#2f8bff', tint: '#eaf3ff' },
    verbal: { id: 'verbal', name: '语言联想', short: '词语的提取与连接', accent: '#e99a21', tint: '#fdf4e5' },
    focus: { id: 'focus', name: '专注速度', short: '在干扰中锁定目标', accent: '#20b573', tint: '#e9f8f1' },
    perception: { id: 'perception', name: '综合感知', short: '用直觉量一量与辨一辨', accent: '#7a5af8', tint: '#f3f0ff' }
  };

  const exercises = {
    digit: {
      id: 'digit', name: '数字回响', tag: '工作记忆', cat: 'working',
      short: '按顺序记住一串数字。',
      description: '数字会逐个出现。等它们全部消失后，用键盘按原来的顺序输入。每一轮会多一位。',
      intro: ['数字逐个出现，每个停留 0.7 秒', '按相同顺序输入，错了也没关系', '每答对一轮，序列会变长一位'],
      accent: '#5b5ce2', tint: '#eeeefe', icon: 'i-target', unit: '位', level: '基础', seconds: 110
    },
    reverse: {
      id: 'reverse', name: '数字倒流', tag: '工作记忆', cat: 'working',
      short: '把听到的数字倒着写回来。',
      description: '数字逐个出现，消失后请倒序输入。顺序记忆只是第一步，真正的难度在于把它在脑中翻过来。',
      intro: ['数字逐个出现，每个停留 0.7 秒', '请按相反的顺序输入', '每答对一轮，序列会变长一位'],
      accent: '#7c5ce0', tint: '#f1edff', icon: 'i-shuffle', unit: '位', level: '进阶', seconds: 110
    },
    nback: {
      id: 'nback', name: '流转判断', tag: '工作记忆', cat: 'working',
      short: '判断当前图案是否和上一个相同。',
      description: '图案会一个接一个出现。若和刚出现的那一个相同，点「相同」；不同就点「不同」。它训练的是不断更新的工作记忆。',
      intro: ['图案逐个出现，每个停留约 2 秒', '和「上一个」比较，快速判断', '连续 20 个，答得又快又准最好'],
      accent: '#4b6bd6', tint: '#edf0fd', icon: 'i-bolt', unit: '个', level: '进阶', seconds: 90
    },
    pattern: {
      id: 'pattern', name: '序列光点', tag: '视觉空间', cat: 'visual',
      short: '看光点亮起，再按顺序点回去。',
      description: '九宫格里的光点会依次亮起。记住它们的位置与顺序，然后逐个点击。序列一轮比一轮长。',
      intro: ['光点按顺序亮起，请看完整个序列', '轮到你时，按相同顺序点击方块', '每答对一轮，序列会多一步'],
      accent: '#2f8bff', tint: '#eaf3ff', icon: 'i-grid', unit: '步', level: '基础', seconds: 100
    },
    spatial: {
      id: 'spatial', name: '空间闪现', tag: '视觉空间', cat: 'visual',
      short: '记下同时亮起的格子，再全部找回来。',
      description: '一组格子会同时亮起一瞬间。它们熄灭后，把刚才亮过的格子全部点出来。越多、越准，越好。',
      intro: ['若干格子同时亮起，只停留一秒多', '熄灭后，点出所有亮过的格子', '每答对一轮，下次会多亮一格'],
      accent: '#3f7ee8', tint: '#ecf2fe', icon: 'i-layers', unit: '格', level: '基础', seconds: 100
    },
    pairs: {
      id: 'pairs', name: '成对记忆', tag: '视觉空间', cat: 'visual',
      short: '翻开卡片，把相同的图案配成一对。',
      description: '十二张卡片背面朝上，每次翻开两张。记住图案的位置，用尽量少的步数把六对卡片全部配对。',
      intro: ['每次翻开两张卡片，寻找相同图案', '记住已经看过的位置，减少重复', '六对全部配对即完成，计时 75 秒'],
      accent: '#20b573', tint: '#e9f8f1', icon: 'i-award', unit: '步', level: '基础', seconds: 90
    },
    words: {
      id: 'words', name: '词语迷雾', tag: '语言联想', cat: 'verbal',
      short: '在词语消失后，认出刚才出现过的词。',
      description: '一组词语会出现几秒，然后隐入雾里。从混合的词盘中找出刚才见过的那些词，相似的干扰项会混在其中。',
      intro: ['先看一组词，记住它们的样子', '词会消失，再从词盘中选出见过的词', '选错会扣分，确定后再提交'],
      accent: '#e99a21', tint: '#fdf4e5', icon: 'i-book', unit: '词', level: '基础', seconds: 100
    },
    associates: {
      id: 'associates', name: '词对联想', tag: '语言联想', cat: 'verbal',
      short: '把两个词连在一起，再找回它的搭档。',
      description: '几组词语成对出现。等它们消失后，给出其中一个词，从选项里找回它原来的搭档。',
      intro: ['五组词语成对出现，停留四秒', '词对消失后，逐个找回搭档', '配对越准，记忆越牢'],
      accent: '#d08a1c', tint: '#fdf3e2', icon: 'i-link', unit: '对', level: '进阶', seconds: 110
    },
    schulte: {
      id: 'schulte', name: '舒尔特方格', tag: '专注速度', cat: 'focus',
      short: '从 1 到 25，按顺序找到每一个数字。',
      description: '二十五个数字打乱在一个方格里。按 1 到 25 的顺序逐个点出，视线尽量不离开中心。这是最经典的注意力训练。',
      intro: ['25 个数字随机分布在方格中', '按 1 到 25 的顺序依次点击', '点错会轻微停顿，速度与准确同样重要'],
      accent: '#20b573', tint: '#e9f8f1', icon: 'i-clock', unit: '秒', level: '基础', seconds: 80
    },
    stroop: {
      id: 'stroop', name: '色彩迷阵', tag: '专注速度', cat: 'focus',
      short: '说出文字真实的颜色，而不是它写的字。',
      description: '屏幕上会出现一个颜色词，但它常常用另一种颜色写出。请忽略字面意思，只选出文字真正的颜色。这是经典的干扰抑制训练。',
      intro: ['每个词只停留三秒左右', '选择文字真正的颜色，不是字面意思', '18 题，答得又快又准最好'],
      accent: '#cf5a7e', tint: '#fcecf1', icon: 'i-palette', unit: '题', level: '进阶', seconds: 90
    },
    react: {
      id: 'react', name: '反应闪击', tag: '专注速度', cat: 'focus',
      short: '绿点就点，红叉别动；按毫秒计时，越快越好。',
      description: '绿点或红叉会毫无预告地出现。前段宽容，后段窗口收紧、红叉变多，你要在越来越短的时间里分辨该动还是该忍。它训练的是抑制冲动与快速应答之间的平衡。',
      intro: ['绿点出现：尽快点一下', '红叉出现：不要点', '三档提速，成绩按平均毫秒计'],
      accent: '#e2952a', tint: '#fcf1e1', icon: 'i-zap', unit: '次', level: '基础', seconds: 75
    },
    track: {
      id: 'track', name: '目光追踪', tag: '专注速度', cat: 'focus',
      short: '盯住不断跳动的光点，点中它。',
      description: '一个光点会在场内不停换位置。用视线跟住它，在它停下时点中。30 秒里，既要快，又要控制住不乱点。',
      intro: ['光点会不断跳到新的位置', '点中光点得分，点空会扣分', '持续 30 秒，看你能跟住多少次'],
      accent: '#2a9dc0', tint: '#e8f5f9', icon: 'i-crosshair', unit: '次', level: '进阶', seconds: 45
    },
    direction: {
      id: 'direction', name: '方向迷阵', tag: '工作记忆', cat: 'working',
      short: '记住箭头亮起的顺序，按顺序指回来。',
      description: '一排箭头会按顺序依次亮起。看清每一次的方向，等全部熄灭后，按同样的顺序依次指出来。方向越多，越容易在脑中打结。',
      intro: ['箭头依次亮起，每个停留约 0.7 秒', '全部熄灭后，按相同顺序点击方向', '每答对一轮，箭头会变多一个'],
      accent: '#5b5ce2', tint: '#eeeefe', icon: 'i-arrow-right', unit: '步', level: '基础', seconds: 90
    },
    color: {
      id: 'color', name: '色块回声', tag: '视觉空间', cat: 'visual',
      short: '记住色块亮起的顺序，再依次点回。',
      description: '一排色块会按顺序依次亮起。记住它们出现的次序，熄灭后再按同样的次序逐个点回。颜色相近时，位置就是线索。',
      intro: ['色块依次亮起，请看清顺序', '熄灭后，按相同顺序点击色块', '每答对一轮，序列会多一步'],
      accent: '#2f8bff', tint: '#eaf3ff', icon: 'i-palette', unit: '步', level: '基础', seconds: 90
    },
    chain: {
      id: 'chain', name: '词链回放', tag: '语言联想', cat: 'verbal',
      short: '记住词语出现的顺序，再按序取回。',
      description: '一组词语会按顺序依次出现。记住它们的先后，等全部消失后，从词盘中按顺序把每个词取回来。',
      intro: ['词语依次出现，请记清先后', '消失后，从词盘中按顺序点击', '每答对一轮，词链会多一节'],
      accent: '#e99a21', tint: '#fdf4e5', icon: 'i-link', unit: '词', level: '进阶', seconds: 100
    },
    tone: {
      id: 'tone', name: '音调记忆', tag: '工作记忆', cat: 'working',
      short: '记住音调响起的顺序，再依次点回。',
      description: '一段音调会按顺序依次响起。靠耳朵记住每个音的高低，等安静下来后，按同样的顺序把音调逐个找回来。',
      intro: ['音调依次响起，请听清顺序', '安静后，按相同顺序点击音阶', '每答对一轮，音链会多一个音'],
      accent: '#4b6bd6', tint: '#edf0fd', icon: 'i-zap', unit: '音', level: '进阶', seconds: 90
    },
    addup: {
      id: 'addup', name: '递增心算', tag: '工作记忆', cat: 'working',
      short: '数字逐个出现，心算累计的总和。',
      description: '数字会一个接一个出现，每出现一个就在心里加上它。全部消失后，从选项里选出最后的累计总和。',
      intro: ['数字逐个出现，每个只停留一会儿', '一边看一边在心里累加', '全部消失后选出总和，每轮会多一个数字'],
      accent: '#5b5ce2', tint: '#eeeefe', icon: 'i-num', unit: '连加', level: '基础', seconds: 85
    },
    sentence: {
      id: 'sentence', name: '句子复述', tag: '工作记忆', cat: 'working',
      short: '一句话闪过，从词盘按原序取回。',
      description: '一句话会展示几秒，然后散成词语。请按原来的顺序，把每个词依次点回来。',
      intro: ['一句话完整展示几秒', '消失后词语会打散在词盘里', '按原句顺序依次点回，每轮句子会更长'],
      accent: '#5b5ce2', tint: '#eeeefe', icon: 'i-sentence', unit: '词', level: '进阶', seconds: 105
    },
    position: {
      id: 'position', name: '位置翻牌', tag: '工作记忆', cat: 'working',
      short: '记住同时亮起的格子，再全部点回去。',
      description: '网格里会同时亮起若干格子，只停留一瞬。熄灭后，把刚才亮过的位置全部点出来。',
      intro: ['若干格子同时亮起，留意它们的位置', '熄灭后，把所有亮过的格子点出来', '每答对一轮，下次会多亮一格'],
      accent: '#5b5ce2', tint: '#eeeefe', icon: 'i-grid2', unit: '格', level: '基础', seconds: 95
    },
    rotate: {
      id: 'rotate', name: '旋转图形', tag: '视觉空间', cat: 'visual',
      short: '同一个图形转了个角度，认出它的朝向。',
      description: '一个图形会以某个角度出现，随后消失。请从四个朝向中选出刚才看到的角度。',
      intro: ['图形以随机角度出现，停留几秒', '消失后从四个朝向中选择', '越转越快，看清轮廓的基准边'],
      accent: '#2f8bff', tint: '#eaf3ff', icon: 'i-rotate', unit: '题', level: '基础', seconds: 90
    },
    diff: {
      id: 'diff', name: '找不同', tag: '视觉空间', cat: 'visual',
      short: '两幅网格并排，点出所有差异格。',
      description: '左右两幅网格看起来一样，其实有几格悄悄变了。请把右边所有与左边不同的格子点出来。',
      intro: ['左右两幅网格并排展示', '逐格对比，点出右边所有不同处', '找齐后自动进入下一轮，差异会变多'],
      accent: '#2f8bff', tint: '#eaf3ff', icon: 'i-diff', unit: '处', level: '基础', seconds: 90
    },
    gseq: {
      id: 'gseq', name: '图形序列', tag: '视觉空间', cat: 'visual',
      short: '找规律，选出下一个该出现的图形。',
      description: '图形会按某种规律依次出现。看清颜色、形状和方向的变化，从选项里选出下一个。',
      intro: ['图形按规律逐个出现', '观察规律，从四个选项中选出下一个', '每轮规律会稍微复杂一点'],
      accent: '#2f8bff', tint: '#eaf3ff', icon: 'i-shape', unit: '题', level: '进阶', seconds: 90
    },
    occlude: {
      id: 'occlude', name: '遮挡记忆', tag: '视觉空间', cat: 'visual',
      short: '图形一闪即被遮住，凭记忆认出它。',
      description: '一个图形会短暂出现，然后被遮板挡住。请从四个选项中选出刚才看到的完整图形。',
      intro: ['图形闪现几秒后立刻被遮住', '凭记忆从四个选项中找出它', '形状会越来越接近，留意细节'],
      accent: '#2f8bff', tint: '#eaf3ff', icon: 'i-occlude', unit: '题', level: '进阶', seconds: 90
    },
    sort: {
      id: 'sort', name: '图形分类', tag: '视觉空间', cat: 'visual',
      short: '图形出现，把它归进正确的类别。',
      description: '图形会一个个出现，请根据它的轮廓特征，把它送进正确的类别框。',
      intro: ['每次出现一个图形', '看清轮廓，点击对应的类别框', '分错会短暂停顿，连续分对越多越好'],
      accent: '#2f8bff', tint: '#eaf3ff', icon: 'i-sort', unit: '题', level: '基础', seconds: 85
    },
    idiom: {
      id: 'idiom', name: '成语接龙', tag: '语言联想', cat: 'verbal',
      short: '给出一句成语，接上它的下一句。',
      description: '成语接龙讲究首尾相接。看到上句后，从四个选项里选出能以它末字开头的那一句。',
      intro: ['先看一句成语', '从选项中找出能接住末字的下句', '越接越顺，注意同音干扰项'],
      accent: '#e99a21', tint: '#fdf4e5', icon: 'i-idiom', unit: '题', level: '基础', seconds: 80
    },
    antonym: {
      id: 'antonym', name: '反义词', tag: '语言联想', cat: 'verbal',
      short: '看到词，快速选出意思相反的那个。',
      description: '屏幕上会出现一个词，请在四个选项中找出与它意思相反的词。',
      intro: ['每个词停留几秒', '从四个选项中选出反义词', '相似含义的干扰项会混在其中'],
      accent: '#e99a21', tint: '#fdf4e5', icon: 'i-antonym', unit: '题', level: '基础', seconds: 75
    },
    category: {
      id: 'category', name: '类别速记', tag: '语言联想', cat: 'verbal',
      short: '记住一组同类词，再从混合词里点出它们。',
      description: '一组同类的词会出现几秒，随后混入其他类别的词。请把刚才见过的那些词全部点出来。',
      intro: ['先看一组同类词，记住它们', '词会消失，再混入别的词', '把所有见过的词点出后提交，选错会扣分'],
      accent: '#e99a21', tint: '#fdf4e5', icon: 'i-bucket', unit: '题', level: '进阶', seconds: 95
    },
    pairup: {
      id: 'pairup', name: '词语速配', tag: '语言联想', cat: 'verbal',
      short: '两列词语，点出语义相连的配对。',
      description: '左右两列词被打乱，请把有语义联系的词两两配对。配对越准，留下的词越少。',
      intro: ['左右两列各有一组词', '先点左列一个，再点右列它的搭档', '把全部词配对完成，步数越少越好'],
      accent: '#e99a21', tint: '#fdf4e5', icon: 'i-pair', unit: '对', level: '基础', seconds: 90
    },
    dual: {
      id: 'dual', name: '双目标追踪', tag: '专注速度', cat: 'focus',
      short: '两个目标移动，按提示点中正确的一个。',
      description: '两个光点会在场内移动，其中一个带着标记。按提示盯住它，在它停下时点中。',
      intro: ['两个光点同时移动', '根据颜色提示锁定其中一个', '点中得分，点错或错过都会失分'],
      accent: '#20b573', tint: '#e9f8f1', icon: 'i-dual', unit: '中', level: '进阶', seconds: 80
    },
    disturb: {
      id: 'disturb', name: '干扰搜索', tag: '专注速度', cat: 'focus',
      short: '在众多干扰中找出并点中目标。',
      description: '场内布满相似的干扰符号，请尽快找到顶部提示的目标符号并点中。',
      intro: ['顶部显示本轮要找的目标', '在密集的干扰符号中扫视', '每轮限时，找得越快越准越好'],
      accent: '#20b573', tint: '#e9f8f1', icon: 'i-search', unit: '题', level: '基础', seconds: 75
    },
    rhythm: {
      id: 'rhythm', name: '节奏模仿', tag: '专注速度', cat: 'focus',
      short: '看鼓垫亮起的节奏，再原样敲回来。',
      description: '一排鼓垫会按顺序亮起，形成一小段节奏。请记住顺序和间隔，再按同样的顺序敲回去。',
      intro: ['鼓垫按节奏依次亮起', '看清顺序与快慢', '按相同顺序敲回，每轮会多一拍'],
      accent: '#20b573', tint: '#e9f8f1', icon: 'i-rhythm', unit: '题', level: '进阶', seconds: 85
    },
    colorlight: {
      id: 'colorlight', name: '色光反应', tag: '专注速度', cat: 'focus',
      short: '看到目标色就点，其他颜色别动。',
      description: '屏幕会随机亮起不同颜色的光。看到目标色时尽快点一下，其他颜色要保持不动。',
      intro: ['每轮亮起一种颜色', '是目标色就点，不是就等它熄灭', '反应太慢或误点都会算错'],
      accent: '#20b573', tint: '#e9f8f1', icon: 'i-light', unit: '题', level: '基础', seconds: 75
    },
    glance: {
      id: 'glance', name: '扫视计数', tag: '专注速度', cat: 'focus',
      short: '网格一闪而过，判断亮格的数量。',
      description: '一片网格会闪现一瞬，其中有些格子是亮的。等它消失后，从选项里选出亮格的数量。',
      intro: ['网格短暂闪现', '用余光扫过，记住亮格的数量', '从四个数字选项中选择'],
      accent: '#20b573', tint: '#e9f8f1', icon: 'i-glance', unit: '个', level: '进阶', seconds: 80
    },
    switch: {
      id: 'switch', name: '目标切换', tag: '专注速度', cat: 'focus',
      short: '规则来回切换，只点当前有效的那一类。',
      description: '每轮规则会在「点形状」和「点颜色」之间切换。看清当前指令，在众多图形里点中符合条件的那一个。',
      intro: ['顶部会提示本轮规则', '规则在形状与颜色之间交替', '只点符合当前规则的目标，点错会停顿'],
      accent: '#20b573', tint: '#e9f8f1', icon: 'i-switch', unit: '题', level: '进阶', seconds: 85
    },
    timeest: {
      id: 'timeest', name: '时间估计', tag: '综合感知', cat: 'perception',
      short: '不看钟，估计一段展示持续了多久。',
      description: '屏幕上会有一个光点持续一段时间。它消失后，请从区间选项里选出它大概停留了多久。',
      intro: ['光点出现并停留一段时间', '不要数秒，凭感觉记住长短', '从四个时间区间中选择最接近的'],
      accent: '#7a5af8', tint: '#f3f0ff', icon: 'i-clock2', unit: '题', level: '基础', seconds: 70
    },
    countest: {
      id: 'countest', name: '数量估计', tag: '综合感知', cat: 'perception',
      short: '一簇物品一闪而过，估一估有多少个。',
      description: '一组小圆点会快速闪现。它们消失后，请凭直觉从区间选项里选出数量最接近的一项。',
      intro: ['圆点短暂闪现，来不及逐个清点', '凭整体感觉估计数量', '从四个数量区间中选择'],
      accent: '#7a5af8', tint: '#f3f0ff', icon: 'i-count', unit: '个', level: '基础', seconds: 75
    }
  };

  const order = ['digit', 'reverse', 'nback', 'addup', 'sentence', 'position', 'direction', 'tone', 'pattern', 'spatial', 'color', 'pairs', 'rotate', 'diff', 'gseq', 'occlude', 'sort', 'words', 'associates', 'chain', 'idiom', 'antonym', 'category', 'pairup', 'schulte', 'stroop', 'react', 'track', 'dual', 'disturb', 'rhythm', 'colorlight', 'glance', 'switch', 'timeest', 'countest'];
  const catOrder = ['working', 'visual', 'verbal', 'focus', 'perception'];

  function dayIndex(d) {
    const x = d || new Date();
    return Math.floor(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 86400000);
  }

  // 每天从每个类别里轮换抽一项，凑成今日组合（同一类别不会重复）
  function dailySet(d) {
    const seed = dayIndex(d);
    return catOrder.map((cid, i) => {
      const list = order.filter((t) => exercises[t].cat === cid);
      return list[(seed + i * 3) % list.length];
    });
  }

  function byCategory(cid) {
    return order.filter((t) => exercises[t].cat === cid);
  }

  const tips = [
    {
      text: '分散练习比集中练习更有效。把五分钟拆成早晚两次，比一次练十分钟更容易留住。',
      why: '这叫「间隔效应」：两次提取之间留出一点遗忘，再想起来时，记忆痕迹会被重新加固。'
    },
    {
      text: '先回忆，再核对。合上答案的那几秒，才是记忆真正开始工作的时候。',
      why: '「提取练习」比重复阅读更能形成长期记忆。费力地想起来，比轻松地再看一遍更有价值。'
    },
    {
      text: '给信息编一个画面或故事。越具体、越离奇，越容易被再次找到。',
      why: '大脑更擅长记住画面与空间关系。把零散信息挂到一个熟悉的位置上，是一种古老的记忆术。'
    },
    {
      text: '每天只比昨天多记一点点。稳定的小难度，比偶尔的超常发挥更能积累。',
      why: '在「跳一跳够得到」的难度上练习，学习效率最高。太简单不会进步，太难只会挫败。'
    },
    {
      text: '睡眠会把白天的练习重新整理一遍。练完不要立刻刷很久的短视频。',
      why: '睡眠中的记忆巩固会把新学的内容从临时存储搬进更稳定的网络。睡前留一点安静，是对练习的延长。'
    },
    {
      text: '注意你「怎么记住的」，而不只是「记住了没有」。方法会留下来，答案不会。',
      why: '元记忆——对自己记忆过程的觉察——能帮你选择更有效的策略：分组、编故事，或者用位置做线索。'
    },
    {
      text: '把长串信息切成小组。手机号是 3-4-4，不是十一位。',
      why: '工作记忆一次只能抓住四五个组块。把内容分块，等于用同样的容量装下更多东西。'
    },
    {
      text: '练完之后，用一句话说出今天记住了什么。说出来，比在心里点头更有效。',
      why: '「生成效应」：自己组织并复述过的内容，比单纯读过的内容更容易被提取。'
    }
  ];

  const wordGroups = [
    { name: '自然', words: ['山谷', '溪流', '灯塔', '苔藓', '松果', '雾凇', '峭壁', '沙丘', '潮汐', '篝火', '芦苇', '冰川', '洞穴', '麦田', '石桥', '礁石', '树影', '雨棚', '露水', '远山'] },
    { name: '物件', words: ['铜锁', '信纸', '瓷杯', '怀表', '火柴', '玻璃', '铅笔', '丝带', '钥匙', '灯笼', '沙漏', '书签', '烟斗', '纽扣', '镜子', '算盘', '布袋', '邮票', '钢笔', '纸伞'] },
    { name: '生息', words: ['乌鸦', '锦鲤', '薄荷', '蝴蝶', '麻雀', '银杏', '蜗牛', '白鹭', '蜂巢', '藤蔓', '松针', '萤火', '猫尾', '竹节', '莲蓬', '苔痕', '蚁群', '鸢尾', '蝉壳', '浮萍'] },
    { name: '场所', words: ['车站', '阁楼', '渡口', '书店', '剧场', '走廊', '花园', '钟楼', '码头', '巷口', '月台', '庭院', '教堂', '仓库', '街角', '桥洞', '天台', '地窖', '驿站', '石阶'] },
    { name: '心象', words: ['沉默', '回声', '间隙', '倒影', '余温', '预感', '微光', '涟漪', '悬念', '余音', '缺口', '折痕', '暗涌', '失焦', '空位', '旧梦', '微尘', '迟疑', '恍惚', '暖意'] }
  ];

  // 词对联想：有语义或画面联系的成对词
  const associations = [
    ['太阳', '温暖'], ['钥匙', '门锁'], ['雨伞', '屋檐'], ['灯塔', '海雾'], ['铅笔', '草稿'],
    ['咖啡', '清晨'], ['火柴', '微光'], ['地图', '远方'], ['信纸', '邮戳'], ['雪人', '围巾'],
    ['琴弦', '回音'], ['花盆', '窗台'], ['书签', '旧页'], ['沙漏', '耐心'], ['钟表', '准点'],
    ['风筝', '长风'], ['瓷杯', '热气'], ['镜子', '倒影'], ['船桨', '水声'], ['灯笼', '夜路'],
    ['松果', '松鼠'], ['蜂巢', '甜味'], ['蜗牛', '雨后'], ['麦田', '金黄'], ['冰川', '寂静'],
    ['车站', '告别'], ['渡口', '摆渡'], ['书店', '纸味'], ['剧场', '幕布'], ['天台', '晚风'],
    ['邮局', '远方'], ['厨房', '香气'], ['衣柜', '樟脑'], ['抽屉', '秘密'], ['抽屉', '旧照片'],
    ['闹钟', '惊醒'], ['窗帘', '晨光'], ['门槛', '犹豫'], ['石阶', '苔痕'], ['长椅', '等待']
  ];

  // 成语接龙：上句 → 下句（下句首字接上句末字）
  const idiomPairs = [
    ['一心一意', '意气风发'], ['意气风发', '发扬光大'], ['发扬光大', '大显身手'],
    ['大显身手', '手到擒来'], ['手到擒来', '来日方长'], ['来日方长', '长驱直入'],
    ['长驱直入', '入木三分'], ['入木三分', '分秒必争'], ['分秒必争', '争先恐后'],
    ['争先恐后', '后来居上'], ['后来居上', '上善若水'], ['上善若水', '水到渠成'],
    ['水到渠成', '成竹在胸'], ['成竹在胸', '胸有成竹'], ['胸有成竹', '竹报平安'],
    ['竹报平安', '安然无恙'], ['一鸣惊人', '人山人海'], ['人山人海', '海阔天空'],
    ['海阔天空', '空前绝后'], ['空前绝后', '后来居上'], ['说一不二', '二话不说'],
    ['二话不说', '说三道四'], ['说三道四', '四海为家'], ['四海为家', '家喻户晓']
  ];

  // 反义词对：词 → 反义词
  const antonymPairs = [
    ['高', '低'], ['冷', '热'], ['快', '慢'], ['新', '旧'], ['明', '暗'], ['强', '弱'],
    ['宽', '窄'], ['深', '浅'], ['远', '近'], ['多', '少'], ['早', '晚'], ['进', '退'],
    ['开', '关'], ['聚', '散'], ['安', '危'], ['静', '动'], ['轻', '重'], ['干', '湿'],
    ['甜', '苦'], ['真', '假'], ['难', '易'], ['富', '贫'], ['勇', '怯'], ['生', '死']
  ];

  // 图形集合：每组 8 个 SVG path 字符串（100 × 100 视口），供旋转/找不同/图形序列/遮挡/分类共用
  const shapeSets = [
    [
      'M50 12 L88 84 L12 84 Z',
      'M18 18 H82 V82 H18 Z',
      'M50 8 L92 50 L50 92 L8 50 Z',
      'M50 10 L88 38 L74 84 L26 84 L12 38 Z',
      'M50 8 L86 29 L86 71 L50 92 L14 71 L14 29 Z',
      'M50 12 A38 38 0 1 1 49.9 12 Z',
      'M50 8 L61 38 L92 38 L67 58 L76 90 L50 71 L24 90 L33 58 L8 38 L39 38 Z',
      'M40 10 H60 V40 H90 V60 H60 V90 H40 V60 H10 V40 H40 Z'
    ],
    [
      'M50 8 L82 40 H64 V90 H36 V40 H18 Z',
      'M92 50 L60 18 V36 H10 V64 H60 V82 Z',
      'M50 92 L18 60 H36 V10 H64 V60 H82 Z',
      'M8 50 L40 82 V64 H90 V36 H40 V18 Z',
      'M8 50 L32 26 V42 H68 V26 L92 50 L68 74 V58 H32 V74 Z',
      'M20 10 L60 50 L20 90 L36 90 L76 50 L36 10 Z',
      'M10 78 V22 H40 V40 H28 V60 H90 V78 Z',
      'M50 8 L90 50 L70 50 V90 L30 90 V50 L10 50 Z'
    ],
    [
      'M50 10 A40 40 0 1 0 50.1 10 Z M50 30 A20 20 0 1 1 49.9 30 Z',
      'M62 10 A40 40 0 1 0 62 90 A34 34 0 1 1 62 10 Z',
      'M88 12 C40 12 12 40 12 88 C60 88 88 60 88 12 Z',
      'M50 8 C50 8 82 44 82 62 A32 32 0 0 1 18 62 C18 44 50 8 50 8 Z',
      'M44 10 H56 V38 H84 V50 H56 V78 H44 V50 H16 V38 H44 Z',
      'M8 60 C20 40 32 40 44 60 C56 80 68 80 80 60 L80 80 L8 80 Z',
      'M60 6 L22 58 H44 L38 94 L78 40 H54 Z',
      'M10 50 A40 40 0 0 1 90 50 Z'
    ],
    [
      'M50 8 L90 42 H78 V90 H22 V42 H10 Z',
      'M18 8 V92 M18 12 H82 L70 30 L82 48 H18',
      'M14 50 A18 18 0 1 1 50 50 A18 18 0 1 1 14 50 Z M50 50 H92 M72 50 V66 M84 50 V62',
      'M16 24 H72 V54 A28 28 0 0 1 16 54 Z M72 30 H88 V42 A12 12 0 0 1 76 54',
      'M10 68 H90 L74 88 H26 Z M50 8 V60 M50 12 L82 34 H50 Z',
      'M50 8 L76 44 H62 L82 74 H18 L38 44 H24 Z M46 74 H54 V92 H46 Z',
      'M6 86 L34 30 L52 62 L66 40 L94 86 Z',
      'M50 6 L86 44 L50 94 L14 44 Z M50 6 V94 M14 44 H86'
    ]
  ];

  const symbols = [
    { id: 'moon', name: '月亮', icon: 'i-sym-moon', color: '#5b5ce2', tint: '#eeeeff' },
    { id: 'leaf', name: '叶子', icon: 'i-sym-leaf', color: '#2f9e6b', tint: '#e9f8f0' },
    { id: 'key', name: '钥匙', icon: 'i-sym-key', color: '#d29224', tint: '#fcf3e2' },
    { id: 'wave', name: '水波', icon: 'i-sym-wave', color: '#2f8bff', tint: '#eaf3ff' },
    { id: 'star', name: '星星', icon: 'i-sym-star', color: '#7c5ce0', tint: '#f1edff' },
    { id: 'shell', name: '贝壳', icon: 'i-sym-shell', color: '#d97757', tint: '#fdf0ec' },
    { id: 'flame', name: '火焰', icon: 'i-sym-flame', color: '#e46a3c', tint: '#fdf0e9' },
    { id: 'mountain', name: '远山', icon: 'i-sym-mountain', color: '#487894', tint: '#edf4f7' },
    { id: 'feather', name: '羽毛', icon: 'i-sym-feather', color: '#8a74b8', tint: '#f4f0fb' },
    { id: 'eye', name: '眼睛', icon: 'i-sym-eye', color: '#3b7d7a', tint: '#eaf7f6' },
    { id: 'drop', name: '水滴', icon: 'i-sym-drop', color: '#2f8bff', tint: '#eaf5ff' },
    { id: 'spark', name: '光点', icon: 'i-sparkle', color: '#d9a02b', tint: '#fdf6e6' }
  ];

  const achievementDefs = [
    { id: 'first', name: '初次留痕', desc: '完成第一次训练', icon: 'i-sparkle' },
    { id: 'daily', name: '完整的一天', desc: '完成一次今日组合', icon: 'i-check' },
    { id: 'streak3', name: '三日不断', desc: '连续训练 3 天', icon: 'i-flame' },
    { id: 'streak7', name: '一周之约', desc: '连续训练 7 天', icon: 'i-calendar' },
    { id: 'digit8', name: '八位回声', desc: '数字广度达到 8 位', icon: 'i-target' },
    { id: 'reverse6', name: '倒背如流', desc: '数字倒流达到 6 位', icon: 'i-shuffle' },
    { id: 'pattern7', name: '七步光路', desc: '序列光点达到 7 步', icon: 'i-grid' },
    { id: 'spatial6', name: '一目六格', desc: '空间闪现一次记住 6 格', icon: 'i-layers' },
    { id: 'words100', name: '雾中取词', desc: '词语准确度达到 100%', icon: 'i-book' },
    { id: 'assoc100', name: '心有灵犀', desc: '词对联想全部配对', icon: 'i-link' },
    { id: 'pairs12', name: '十二步成双', desc: '12 步以内完成配对', icon: 'i-award' },
    { id: 'schulte35', name: '一目十行', desc: '35 秒内完成舒尔特方格', icon: 'i-clock' },
    { id: 'nback90', name: '心流判断', desc: '流转判断正确率 90%', icon: 'i-bolt' },
    { id: 'all12', name: '条条皆通', desc: '全部 ' + order.length + ' 个练习都留下记录', icon: 'i-trend' },
    { id: 'stroop90', name: '心无旁骛', desc: '色彩迷阵正确率 90%', icon: 'i-palette' },
    { id: 'reactFast', name: '电光石火', desc: '平均反应 400 ms 以内', icon: 'i-zap' },
    { id: 'track20', name: '目不转睛', desc: '目光追踪命中 20 次', icon: 'i-crosshair' },
    { id: 'sessions20', name: '习惯成形', desc: '累计完成 20 次训练', icon: 'i-trend' },
    { id: 'hardFirst', name: '挑战起步', desc: '在挑战难度下完成第一次训练', icon: 'i-bolt' },
    { id: 'hardFive', name: '高难尝试', desc: '5 种练习在挑战难度下留下记录', icon: 'i-flame' },
    { id: 'levelBroad', name: '三档走遍', desc: '简单、标准、挑战三档都练过', icon: 'i-layers' },
    { id: 'dir7', name: '七向迷阵', desc: '方向迷阵达到 7 步', icon: 'i-arrow-right' },
    { id: 'col7', name: '七色回声', desc: '色块回声达到 7 步', icon: 'i-palette' },
    { id: 'chain6', name: '六词成链', desc: '词链回放达到 6 词', icon: 'i-link' },
    { id: 'tone6', name: '六音成调', desc: '音调记忆达到 6 音', icon: 'i-zap' },
    { id: 'newFour', name: '新技上手', desc: '4 个新练习都留下记录', icon: 'i-sparkle' },
    { id: 'hardStroop', name: '高压专注', desc: '挑战难度色彩迷阵正确率 90%', icon: 'i-palette' },
    { id: 'hardReact', name: '极限速度', desc: '挑战难度反应闪击 400 ms 内', icon: 'i-zap' },
    { id: 'streak14', name: '半月之约', desc: '连续训练 14 天', icon: 'i-calendar' },
    { id: 'percFirst', name: '感知入门', desc: '完成第一次综合感知训练', icon: 'i-sparkle' },
    { id: 'perc3', name: '感知三练', desc: '综合感知类别累计完成 3 次训练', icon: 'i-layers' },
    { id: 'new20', name: '新鲜二十', desc: '20 个新练习都留下记录', icon: 'i-trend' }
  ];

  const resultLines = [
    { min: 85, title: '记得很稳。', copy: '这一次的提取很顺畅。保持一点难度，下次可以再远一点。' },
    { min: 65, title: '状态不错。', copy: '记忆正在找到自己的路径。短暂的遗忘，也是练习的一部分。' },
    { min: 40, title: '正在建立连接。', copy: '不用追求一次到位。明天在相似的地方再走一遍，路会更深。' },
    { min: 0, title: '先热一热身。', copy: '今天的一次尝试已经留下痕迹。放轻松，从更短的序列重新开始。' }
  ];

  // 难度档位：每个练习按 简单/标准/挑战 调整起步跨度、节奏与题量
  const levels = {
    easy: { id: 'easy', name: '简单', desc: '起步更短、节奏更从容' },
    standard: { id: 'standard', name: '标准', desc: '保持日常节奏，稳步进步' },
    hard: { id: 'hard', name: '挑战', desc: '更长的序列、更快的节奏' }
  };
  const LEVEL_IDS = ['easy', 'standard', 'hard'];

  const diffs = {
    digit:   { easy: { start: 3, perMs: 820, rounds: 5 }, standard: { start: 4, perMs: 720, rounds: 5 }, hard: { start: 5, perMs: 620, rounds: 6 } },
    reverse:  { easy: { start: 3, perMs: 820, rounds: 5 }, standard: { start: 4, perMs: 720, rounds: 5 }, hard: { start: 5, perMs: 620, rounds: 6 } },
    nback:    { easy: { total: 16, limitMs: 2600, sameRate: 0.25 }, standard: { total: 20, limitMs: 2100, sameRate: 0.32 }, hard: { total: 26, limitMs: 1700, sameRate: 0.42 } },
    direction:{ easy: { start: 3, perMs: 800, rounds: 5 }, standard: { start: 3, perMs: 700, rounds: 5 }, hard: { start: 4, perMs: 580, rounds: 6 } },
    tone:     { easy: { count: 3, perMs: 850, rounds: 4 }, standard: { count: 4, perMs: 750, rounds: 5 }, hard: { count: 5, perMs: 620, rounds: 6 } },
    pattern:  { easy: { start: 3, perMs: 820, rounds: 5 }, standard: { start: 3, perMs: 760, rounds: 5 }, hard: { start: 4, perMs: 640, rounds: 6 } },
    spatial:  { easy: { start: 3, baseMs: 1250, perCell: 130, rounds: 5 }, standard: { start: 3, baseMs: 1100, perCell: 110, rounds: 5 }, hard: { start: 4, baseMs: 950, perCell: 95, rounds: 6 } },
    color:    { easy: { start: 3, perMs: 820, rounds: 5 }, standard: { start: 3, perMs: 720, rounds: 5 }, hard: { start: 4, perMs: 600, rounds: 6 } },
    pairs:    { easy: { pairs: 4, seconds: 90 }, standard: { pairs: 6, seconds: 75 }, hard: { pairs: 8, seconds: 60 } },
    words:    { easy: { rounds: 4, perRound: 4, showMs: 3400 }, standard: { rounds: 5, perRound: 5, showMs: 3200 }, hard: { rounds: 6, perRound: 6, showMs: 2900 } },
    associates:{ easy: { pairs: 4, showMs: 5000 }, standard: { pairs: 5, showMs: 4200 }, hard: { pairs: 6, showMs: 3400 } },
    chain:    { easy: { count: 4, rounds: 4, showMs: 1800 }, standard: { count: 5, rounds: 5, showMs: 1500 }, hard: { count: 6, rounds: 6, showMs: 1200 } },
    schulte:  { easy: { size: 16 }, standard: { size: 25 }, hard: { size: 36 } },
    stroop:   { easy: { total: 14, limitMs: 3000, conflict: 0.6 }, standard: { total: 18, limitMs: 2600, conflict: 0.74 }, hard: { total: 24, limitMs: 2000, conflict: 0.85 } },
    react:    { easy: { stages: [[1300, 0.20, 7], [1100, 0.30, 7], [900, 0.40, 6]] }, standard: { stages: [[1100, 0.25, 7], [900, 0.35, 7], [700, 0.45, 6]] }, hard: { stages: [[950, 0.30, 8], [780, 0.42, 7], [600, 0.55, 6]] } },
    track:    { easy: { duration: 25, stepMs: 1400, cap: 20 }, standard: { duration: 30, stepMs: 1150, cap: 26 }, hard: { duration: 30, stepMs: 850, cap: 32 } },
    addup:    { easy: { start: 3, perMs: 900, rounds: 4 }, standard: { start: 4, perMs: 760, rounds: 5 }, hard: { start: 5, perMs: 620, rounds: 6 } },
    sentence: { easy: { start: 3, perMs: 950, rounds: 4 }, standard: { start: 4, perMs: 820, rounds: 5 }, hard: { start: 5, perMs: 700, rounds: 6 } },
    position: { easy: { start: 3, baseMs: 1250, perCell: 140, rounds: 4 }, standard: { start: 4, baseMs: 1080, perCell: 120, rounds: 5 }, hard: { start: 5, baseMs: 900, perCell: 100, rounds: 6 } },
    rotate:   { easy: { rounds: 4, showMs: 1400 }, standard: { rounds: 5, showMs: 1200 }, hard: { rounds: 6, showMs: 1000 } },
    diff:     { easy: { grid: 4, diffs: 2, rounds: 3 }, standard: { grid: 5, diffs: 3, rounds: 4 }, hard: { grid: 6, diffs: 4, rounds: 4 } },
    gseq:     { easy: { rounds: 4, len: 3 }, standard: { rounds: 5, len: 4 }, hard: { rounds: 6, len: 5 } },
    occlude:  { easy: { rounds: 4, showMs: 1200 }, standard: { rounds: 5, showMs: 1000 }, hard: { rounds: 6, showMs: 800 } },
    sort:     { easy: { rounds: 4, items: 6 }, standard: { rounds: 5, items: 8 }, hard: { rounds: 6, items: 10 } },
    idiom:    { easy: { rounds: 4, options: 3 }, standard: { rounds: 5, options: 4 }, hard: { rounds: 6, options: 4 } },
    antonym:  { easy: { rounds: 4, options: 3 }, standard: { rounds: 5, options: 4 }, hard: { rounds: 6, options: 4 } },
    category: { easy: { rounds: 4, showMs: 2600, targets: 3, pool: 7 }, standard: { rounds: 5, showMs: 2200, targets: 4, pool: 9 }, hard: { rounds: 6, showMs: 1900, targets: 5, pool: 11 } },
    pairup:   { easy: { pairs: 3, rounds: 3 }, standard: { pairs: 4, rounds: 4 }, hard: { pairs: 5, rounds: 4 } },
    dual:     { easy: { rounds: 6, moveMs: 1300 }, standard: { rounds: 8, moveMs: 1000 }, hard: { rounds: 10, moveMs: 800 } },
    disturb:  { easy: { trials: 8, cells: 16, targetMs: 5200 }, standard: { trials: 10, cells: 25, targetMs: 4200 }, hard: { trials: 12, cells: 36, targetMs: 3200 } },
    rhythm:   { easy: { rounds: 4, len: 3, perMs: 620 }, standard: { rounds: 5, len: 4, perMs: 520 }, hard: { rounds: 6, len: 5, perMs: 430 } },
    colorlight:{ easy: { trials: 8, limitMs: 1900 }, standard: { trials: 12, limitMs: 1550 }, hard: { trials: 16, limitMs: 1250 } },
    glance:   { easy: { rounds: 4, grid: 9, showMs: 820 }, standard: { rounds: 5, grid: 12, showMs: 680 }, hard: { rounds: 6, grid: 16, showMs: 540 } },
    switch:   { easy: { trials: 8, limitMs: 2400 }, standard: { trials: 12, limitMs: 2000 }, hard: { trials: 16, limitMs: 1650 } },
    timeest:  { easy: { rounds: 4, minMs: 800, maxMs: 4000 }, standard: { rounds: 5, minMs: 600, maxMs: 5000 }, hard: { rounds: 6, minMs: 500, maxMs: 6000 } },
    countest: { easy: { rounds: 4, count: 6, showMs: 900 }, standard: { rounds: 5, count: 9, showMs: 760 }, hard: { rounds: 6, count: 12, showMs: 620 } }
  };

  function levelOf(id, level) {
    return LEVEL_IDS.indexOf(level) >= 0 ? level : 'standard';
  }
  function diffOf(id, level) {
    const d = diffs[id] || {};
    return d[levelOf(id, level)] || d.standard || {};
  }

  Yike.data = {
    exercises,
    categories,
    catOrder,
    order,
    tips,
    wordGroups,
    associations,
    idiomPairs,
    antonymPairs,
    shapeSets,
    symbols,
    achievementDefs,
    resultLines,
    levels,
    LEVEL_IDS,
    diffs,
    levelOf,
    diffOf,
    dailySet,
    dayIndex,
    byCategory,
    getExercise(id) { return exercises[id]; }
  };
})();
