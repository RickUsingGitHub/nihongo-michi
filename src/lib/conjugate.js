/* Japanese verb & adjective conjugation engine (JT.Conj).
 * Produces { jp, reading, rule } for rapid-fire conjugation drills in the Practice Gym.
 */
(function () {
  const JT = (window.JT = window.JT || {});
  const K = JT.Kana;
  const T = JT.T;

  // Common godan verbs ending in -iru / -eru so they aren't misclassified as ichidan.
  const GODAN_IRU_ERU = new Set([
    '帰る', 'かえる', '走る', 'はしる', '入る', 'はいる', '切る', 'きる', '知る', 'しる',
    '要る', 'いる', '減る', 'へる', '滑る', 'すべる', '喋る', 'しゃべる', '握る', 'にぎる',
    '限る', 'かぎる', '蹴る', 'ける', '参る', 'まいる', '散る', 'ちる', '焦る', 'あせる',
    '練る', 'ねる', '照る', 'てる', '混じる', 'まじる', '遮る', 'さえぎる', '湿る', 'しめる'
  ]);

  const GODAN_ROWS = {
    'う': { a: 'わ', i: 'い', e: 'え', o: 'お', te: 'って', ta: 'った' },
    'つ': { a: 'た', i: 'ち', e: 'て', o: 'と', te: 'って', ta: 'った' },
    'る': { a: 'ら', i: 'り', e: 'れ', o: 'ろ', te: 'って', ta: 'った' },
    'む': { a: 'ま', i: 'み', e: 'め', o: 'も', te: 'んで', ta: 'んだ' },
    'ぶ': { a: 'ば', i: 'び', e: 'べ', o: 'ぼ', te: 'んで', ta: 'んだ' },
    'ぬ': { a: 'な', i: 'に', e: 'ね', o: 'の', te: 'んで', ta: 'んだ' },
    'く': { a: 'か', i: 'き', e: 'け', o: 'こ', te: 'いて', ta: 'いた' },
    'ぐ': { a: 'が', i: 'ぎ', e: 'げ', o: 'ご', te: 'いで', ta: 'いだ' },
    'す': { a: 'さ', i: 'し', e: 'せ', o: 'そ', te: 'して', ta: 'した' }
  };

  const I_SOUND = 'いきぎしじちぢにひびぴみり';
  const E_SOUND = 'えけげせぜてでねへべぺめれ';

  function verbGroup(surf, read) {
    if (surf === 'する' || read === 'する') return 'suru';
    if (surf.endsWith('する') && read.endsWith('する')) return 'suru';
    if (surf === '来る' || read === 'くる') return 'kuru';
    if (!read.endsWith('る')) return GODAN_ROWS[read.slice(-1)] ? 'godan' : null;
    if (GODAN_IRU_ERU.has(surf) || GODAN_IRU_ERU.has(read)) return 'godan';
    const prev = read.slice(-2, -1);
    if (I_SOUND.includes(prev) || E_SOUND.includes(prev)) return 'ichidan';
    return 'godan';
  }

  function verbForms(surf, read) {
    const g = verbGroup(surf, read);
    if (!g) return null;
    const isIku = surf === '行く' || read === 'いく';
    const isAru = surf === 'ある' || read === 'ある';
    const stemS = surf.slice(0, -1), stemR = read.slice(0, -1);
    const last = read.slice(-1);
    const r = GODAN_ROWS[last];

    if (g === 'suru') {
      const pS = surf.slice(0, -2), pR = read.slice(0, -2);
      return {
        group: 'Irregular (する)',
        polite: { jp: pS + 'します', reading: pR + 'します', rule: 'する → します' },
        politeNeg: { jp: pS + 'しません', reading: pR + 'しません', rule: 'する → しません' },
        politePast: { jp: pS + 'しました', reading: pR + 'しました', rule: 'する → しました' },
        neg: { jp: pS + 'しない', reading: pR + 'しない', rule: 'する → しない' },
        past: { jp: pS + 'した', reading: pR + 'した', rule: 'する → した' },
        te: { jp: pS + 'して', reading: pR + 'して', rule: 'する → して' },
        potential: { jp: pS + 'できる', reading: pR + 'できる', rule: 'する → できる (special)' },
        volitional: { jp: pS + 'しよう', reading: pR + 'しよう', rule: 'する → しよう' },
        passive: { jp: pS + 'される', reading: pR + 'される', rule: 'する → される' },
        causative: { jp: pS + 'させる', reading: pR + 'させる', rule: 'する → させる' },
        ba: { jp: pS + 'すれば', reading: pR + 'すれば', rule: 'する → すれば' }
      };
    }

    if (g === 'kuru') {
      const pS = surf.slice(0, -2), pR = read.slice(0, -2);
      const K = surf.endsWith('来る') ? '来' : 'く';
      return {
        group: 'Irregular (来る)',
        polite: { jp: pS + (K === '来' ? '来ます' : 'きます'), reading: pR + 'きます', rule: 'くる → きます' },
        politeNeg: { jp: pS + (K === '来' ? '来ません' : 'きません'), reading: pR + 'きません', rule: 'くる → きません' },
        politePast: { jp: pS + (K === '来' ? '来ました' : 'きました'), reading: pR + 'きました', rule: 'くる → きました' },
        neg: { jp: pS + (K === '来' ? '来ない' : 'こない'), reading: pR + 'こない', rule: 'くる → こない (reads こ!)' },
        past: { jp: pS + (K === '来' ? '来た' : 'きた'), reading: pR + 'きた', rule: 'くる → きた' },
        te: { jp: pS + (K === '来' ? '来て' : 'きて'), reading: pR + 'きて', rule: 'くる → きて' },
        potential: { jp: pS + (K === '来' ? '来られる' : 'こられる'), reading: pR + 'こられる', rule: 'くる → こられる' },
        volitional: { jp: pS + (K === '来' ? '来よう' : 'こよう'), reading: pR + 'こよう', rule: 'くる → こよう' },
        passive: { jp: pS + (K === '来' ? '来られる' : 'こられる'), reading: pR + 'こられる', rule: 'くる → こられる' },
        causative: { jp: pS + (K === '来' ? '来させる' : 'こさせる'), reading: pR + 'こさせる', rule: 'くる → こさせる' },
        ba: { jp: pS + (K === '来' ? '来れば' : 'くれば'), reading: pR + 'くれば', rule: 'くる → くれば' }
      };
    }

    if (g === 'ichidan') {
      return {
        group: 'Ichidan (る-verb)',
        polite: { jp: stemS + 'ます', reading: stemR + 'ます', rule: 'Drop る + ます' },
        politeNeg: { jp: stemS + 'ません', reading: stemR + 'ません', rule: 'Drop る + ません' },
        politePast: { jp: stemS + 'ました', reading: stemR + 'ました', rule: 'Drop る + ました' },
        neg: { jp: stemS + 'ない', reading: stemR + 'ない', rule: 'Drop る + ない' },
        past: { jp: stemS + 'た', reading: stemR + 'た', rule: 'Drop る + た' },
        te: { jp: stemS + 'て', reading: stemR + 'て', rule: 'Drop る + て' },
        potential: { jp: stemS + 'られる', reading: stemR + 'られる', rule: 'Drop る + られる' },
        volitional: { jp: stemS + 'よう', reading: stemR + 'よう', rule: 'Drop る + よう' },
        passive: { jp: stemS + 'られる', reading: stemR + 'られる', rule: 'Drop る + られる' },
        causative: { jp: stemS + 'させる', reading: stemR + 'させる', rule: 'Drop る + させる' },
        ba: { jp: stemS + 'れば', reading: stemR + 'れば', rule: 'Drop る + れば' }
      };
    }

    // Godan
    const te = isIku ? 'って' : r.te;
    const ta = isIku ? 'った' : r.ta;
    const teRule = isIku ? '行く exception: く → って' : `${last} → ${r.te}`;
    const taRule = isIku ? '行く exception: く → った' : `${last} → ${r.ta}`;
    return {
      group: 'Godan (う-verb)',
      polite: { jp: stemS + r.i + 'ます', reading: stemR + r.i + 'ます', rule: `${last} → ${r.i} + ます` },
      politeNeg: { jp: stemS + r.i + 'ません', reading: stemR + r.i + 'ません', rule: `${last} → ${r.i} + ません` },
      politePast: { jp: stemS + r.i + 'ました', reading: stemR + r.i + 'ました', rule: `${last} → ${r.i} + ました` },
      neg: isAru ? { jp: 'ない', reading: 'ない', rule: 'ある exception → ない' } : { jp: stemS + r.a + 'ない', reading: stemR + r.a + 'ない', rule: `${last} → ${r.a} + ない` },
      past: { jp: stemS + ta, reading: stemR + ta, rule: taRule },
      te: { jp: stemS + te, reading: stemR + te, rule: teRule },
      potential: { jp: stemS + r.e + 'る', reading: stemR + r.e + 'る', rule: `${last} → ${r.e} + る` },
      volitional: { jp: stemS + r.o + 'う', reading: stemR + r.o + 'う', rule: `${last} → ${r.o} + う` },
      passive: { jp: stemS + r.a + 'れる', reading: stemR + r.a + 'れる', rule: `${last} → ${r.a} + れる` },
      causative: { jp: stemS + r.a + 'せる', reading: stemR + r.a + 'せる', rule: `${last} → ${r.a} + せる` },
      ba: { jp: stemS + r.e + 'ば', reading: stemR + r.e + 'ば', rule: `${last} → ${r.e} + ば` }
    };
  }

  function iAdjForms(surf, read) {
    if (surf === 'いい' || read === 'いい') {
      return {
        group: 'い-adjective (irregular)',
        neg: { jp: 'よくない', reading: 'よくない', rule: 'いい uses stem よ-: いい → よくない' },
        past: { jp: 'よかった', reading: 'よかった', rule: 'いい → よかった' },
        pastNeg: { jp: 'よくなかった', reading: 'よくなかった', rule: 'いい → よくなかった' },
        te: { jp: 'よくて', reading: 'よくて', rule: 'いい → よくて' },
        adv: { jp: 'よく', reading: 'よく', rule: 'いい → よく' }
      };
    }
    const sS = surf.slice(0, -1), sR = read.slice(0, -1);
    return {
      group: 'い-adjective',
      neg: { jp: sS + 'くない', reading: sR + 'くない', rule: 'Drop い + くない' },
      past: { jp: sS + 'かった', reading: sR + 'かった', rule: 'Drop い + かった' },
      pastNeg: { jp: sS + 'くなかった', reading: sR + 'くなかった', rule: 'Drop い + くなかった' },
      te: { jp: sS + 'くて', reading: sR + 'くて', rule: 'Drop い + くて' },
      adv: { jp: sS + 'く', reading: sR + 'く', rule: 'Drop い + く' }
    };
  }

  function naAdjForms(surf, read) {
    return {
      group: 'な-adjective',
      neg: { jp: surf + 'じゃない', reading: read + 'じゃない', rule: 'Stem + じゃない (formal: ではない)' },
      past: { jp: surf + 'だった', reading: read + 'だった', rule: 'Stem + だった' },
      pastNeg: { jp: surf + 'じゃなかった', reading: read + 'じゃなかった', rule: 'Stem + じゃなかった' },
      te: { jp: surf + 'で', reading: read + 'で', rule: 'Stem + で' },
      adv: { jp: surf + 'に', reading: read + 'に', rule: 'Stem + に' }
    };
  }

  const VERB_FORM_LABELS = {
    polite: 'Polite (ます)',
    politeNeg: 'Polite negative (ません)',
    politePast: 'Polite past (ました)',
    neg: 'Negative (ない)',
    past: 'Past (た)',
    te: 'て-form',
    potential: 'Potential (can do)',
    volitional: 'Volitional (let\'s)',
    passive: 'Passive',
    causative: 'Causative (make/let)',
    ba: 'Conditional (ば)'
  };

  const ADJ_FORM_LABELS = {
    neg: 'Negative',
    past: 'Past',
    pastNeg: 'Past negative',
    te: 'て-form (and)',
    adv: 'Adverb form'
  };

  // Curated fallback core verbs & adjectives for learners who haven't learned many yet.
  const CORE_VERBS = [
    ['食[た]べる', 'eat'], ['飲[の]む', 'drink'], ['行[い]く', 'go'], ['来[く]る', 'come'],
    ['見[み]る', 'see / watch'], ['聞[き]く', 'listen / ask'], ['話[はな]す', 'speak'],
    ['読[よ]む', 'read'], ['書[か]く', 'write'], ['買[か]う', 'buy'], ['待[ま]つ', 'wait'],
    ['持[も]つ', 'hold'], ['作[つく]る', 'make'], ['使[つか]う', 'use'], ['寝[ね]る', 'sleep'],
    ['起[お]きる', 'wake up'], ['帰[かえ]る', 'return home'], ['入[はい]る', 'enter'],
    ['泳[およ]ぐ', 'swim'], ['遊[あそ]ぶ', 'play'], ['勉強[べんきょう]する', 'study'],
    ['切[き]る', 'cut'], ['走[はし]る', 'run'], ['知[し]る', 'know']
  ];

  const CORE_ADJS = [
    ['高[たか]い', 'expensive / tall', 'i'], ['安[やす]い', 'cheap', 'i'],
    ['大[おお]きい', 'big', 'i'], ['小[ちい]さい', 'small', 'i'],
    ['新[あたら]しい', 'new', 'i'], ['古[ふる]い', 'old', 'i'],
    ['楽[たの]しい', 'fun', 'i'], ['難[むずか]しい', 'difficult', 'i'],
    ['いい', 'good', 'i'], ['寒[さむ]い', 'cold', 'i'],
    ['静[しず]か', 'quiet', 'na'], ['元気[げんき]', 'energetic / well', 'na'],
    ['便利[べんり]', 'convenient', 'na'], ['好[す]き', 'liked / favorite', 'na']
  ];

  // Try to convert polite-form course words (食べます) into dictionary form (食べる).
  function extractFromWords(keys) {
    const verbs = [], adjs = [];
    const seen = new Set();
    const R = JT.R;
    if (R) {
      for (const k of keys || []) {
        if (!k.startsWith('w:')) continue;
        const w = R.item(k);
        if (!w || !/^to /.test(w.en)) continue;
        const surf = T.surface(w.m), read = T.reading(w.m);
        if (/\s/.test(w.m) || surf.length < 2 || seen.has(surf)) continue;
        const g = verbGroup(surf, read);
        if (!g) continue;
        seen.add(surf);
        verbs.push({ m: w.m, surf, read, en: w.en, kind: 'verb' });
      }
    }
    if (verbs.length < 8) {
      for (const [m, en] of CORE_VERBS) {
        const surf = T.surface(m);
        if (seen.has(surf)) continue;
        seen.add(surf);
        verbs.push({ m, surf, read: T.reading(m), en, kind: 'verb' });
      }
    }
    for (const [m, en, type] of CORE_ADJS) {
      adjs.push({ m, surf: T.surface(m), read: T.reading(m), en, kind: type });
    }
    return { verbs, adjs };
  }

  function conjugate(item, form) {
    const surf = item.surf || T.surface(item.m);
    const read = item.read || T.reading(item.m);
    if (item.kind === 'i') {
      const f = iAdjForms(surf, read);
      return f && f[form] ? Object.assign({ group: f.group }, f[form]) : null;
    }
    if (item.kind === 'na') {
      const f = naAdjForms(surf, read);
      return f && f[form] ? Object.assign({ group: f.group }, f[form]) : null;
    }
    const f = verbForms(surf, read);
    return f && f[form] ? Object.assign({ group: f.group }, f[form]) : null;
  }

  JT.Conj = { verbGroup, verbForms, iAdjForms, naAdjForms, conjugate, extractFromWords, VERB_FORM_LABELS, ADJ_FORM_LABELS, CORE_VERBS, CORE_ADJS };
})();
