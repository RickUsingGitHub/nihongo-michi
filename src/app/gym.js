/* Practice Gym: rapid-fire Conjugation Trainer, Particle Contrast Drills, and Pitch Accent Minimal Pairs. */
(function () {
  const JT = (window.JT = window.JT || {});
  const { h, icon, shuffle, sample, pick } = JT.ui;
  const { T, R, Kana } = JT;

  // Curated particle contrast drills covering the hardest real-world distinctions.
  const PARTICLE_DRILLS = [
    // は vs が
    { set: 'は vs が', fill: '私[わたし] ＿ 学生[がくせい] です。', en: 'I am a student. (marking topic)', a: 'は', o: ['が'], why: 'は introduces the topic ("as for me…").' },
    { set: 'は vs が', fill: '誰[だれ] ＿ 来[き]ました か。', en: 'Who came? (question word as subject)', a: 'が', o: ['は'], why: 'Question words (誰, 何, どこ) always take が, never は.' },
    { set: 'は vs が', fill: '猫[ねこ] ＿ 好[す]き です。', en: 'I like cats.', a: 'が', o: ['は'], why: '好[す]き/嫌[きら]い/上手[じょうず]/分[わ]かる take が to mark the object of feeling/ability.' },
    { set: 'は vs が', fill: '日本語[にほんご] ＿ 少[すこ]し 分[わ]かります。', en: 'I understand a little Japanese.', a: 'が', o: ['は'], why: 'Potential verbs and 分かる normally mark their target with が.' },
    { set: 'は vs が', fill: 'あっ、 雨[あめ] ＿ 降[ふ]って います！', en: 'Oh, it\'s raining! (new observation)', a: 'が', o: ['は'], why: 'Use が for something you just noticed or new information.' },
    { set: 'は vs が', fill: 'コーヒー ＿ 飲[の]みます が、 お茶[ちゃ] は 飲[の]みません。', en: 'I drink coffee, but not tea. (contrast)', a: 'は', o: ['が'], why: 'は marks explicit contrast between two things.' },
    { set: 'は vs が', fill: 'テーブル の 上[うえ] に 本[ほん] ＿ あります。', en: 'There is a book on the table.', a: 'が', o: ['は'], why: 'ある/いる introduce the existence of something with が.' },
    // に vs で
    { set: 'に vs で', fill: '図書館[としょかん] ＿ 勉強[べんきょう] します。', en: 'I study at the library.', a: 'で', o: ['に'], why: 'で marks the location where an action happens.' },
    { set: 'に vs で', fill: '東京[とうきょう] ＿ 住[す]んで います。', en: 'I live in Tokyo.', a: 'に', o: ['で'], why: '住む (reside), ある/いる (exist), and 働く/勤める use に for location of state.' },
    { set: 'に vs で', fill: '電車[でんしゃ] ＿ 駅[えき] へ 行[い]きます。', en: 'I go to the station by train.', a: 'で', o: ['に'], why: 'で marks means/instrument (transport, tools, language).' },
    { set: 'に vs で', fill: '毎日[まいにち] 7時[しちじ] ＿ 起[お]きます。', en: 'I wake up at 7 every day.', a: 'に', o: ['で'], why: 'に marks a specific point in time (7 o\'clock, Monday, 2026).' },
    { set: 'に vs で', fill: 'ここ ＿ 写真[しゃしん] を 撮[と]らないで ください。', en: 'Please don\'t take photos here.', a: 'で', o: ['に'], why: 'Taking photos is an action → use で for the location.' },
    { set: 'に vs で', fill: '友[とも]だち ＿ 会[あ]います。', en: 'I will meet a friend.', a: 'に', o: ['で'], why: '会う (meet) marks the person with に (or と).' },
    { set: 'に vs で', fill: '日本語[にほんご] ＿ 話[はな]して ください。', en: 'Please speak in Japanese.', a: 'で', o: ['に'], why: 'Language used as a tool/medium takes で.' },
    // を vs が
    { set: 'を vs が', fill: '毎日[まいにち] パン ＿ 食[た]べます。', en: 'I eat bread every day.', a: 'を', o: ['が'], why: 'Transitive verbs (食べる, 飲む, 読む) mark the direct object with を.' },
    { set: 'を vs が', fill: 'おなか ＿ すきました。', en: 'I am hungry.', a: 'が', o: ['を'], why: 'すく is intransitive — your stomach is the subject (が).' },
    { set: 'を vs が', fill: 'ドア ＿ 開[あ]きました。', en: 'The door opened (by itself).', a: 'が', o: ['を'], why: '開く (aku) is intransitive → が; 開ける (akeru) is transitive → を.' },
    { set: 'を vs が', fill: 'ドア ＿ 開[あ]けました。', en: 'I opened the door.', a: 'を', o: ['が'], why: '開ける is transitive (you perform the action on the door) → を.' },
    { set: 'を vs が', fill: '公園[こうえん] ＿ 散歩[さんぽ] します。', en: 'I take a stroll through the park.', a: 'を', o: ['が'], why: 'を marks the space you move through (散歩する, 歩く, 渡る, 出る).' },
    // から vs ので
    { set: 'から vs ので', fill: '雨[あめ] が 降[ふ]った ＿、 試合[しあい] は 中止[ちゅうし] です。', en: 'Because it rained, the match is cancelled. (polite/objective)', a: 'ので', o: ['から'], why: 'ので sounds softer and more objective — ideal for polite explanations.' },
    { set: 'から vs ので', fill: '危[あぶ]ない ＿、 気[き] を つけて ください！', en: 'It\'s dangerous, so be careful! (warning)', a: 'から', o: ['ので'], why: 'Use から before strong commands, invitations, warnings, or personal opinions.' },
    { set: 'から vs ので', fill: '明日[あした] ＿ テスト が あります。', en: 'There\'s a test starting tomorrow. ("from")', a: 'から', o: ['ので'], why: 'から also means "from" (time/place); ので only means "because".' },
    { set: 'から vs ので', fill: '風邪[かぜ] な ＿、 今日[きょう] は 休[やす]みます。', en: 'Because I have a cold, I\'ll take today off.', a: 'ので', o: ['から'], why: 'With nouns/な-adjectives, ので takes な (風邪なので).' }
  ];

  let activeMode = 'conj';
  let conjKind = 'verb';
  let conjForms = new Set(['polite', 'neg', 'past', 'te']);
  let conjInput = 'choice';
  let particleSet = 'all';

  function startConjugation() {
    const Conj = JT.Conj;
    if (!Conj) { JT.ui.toast('Conjugation engine unavailable.'); return; }
    const pool = Conj.extractFromWords(Object.keys(JT.state.srs || {}));
    const items = conjKind === 'verb' ? pool.verbs : pool.adjs;
    const labels = conjKind === 'verb' ? Conj.VERB_FORM_LABELS : Conj.ADJ_FORM_LABELS;
    const selectedForms = [...conjForms].filter(f => labels[f]);
    if (!selectedForms.length) { JT.ui.toast('Pick at least one target form.'); return; }

    const steps = [];
    for (let i = 0; i < 12; i++) {
      const it = pick(items);
      const form = pick(selectedForms);
      const target = Conj.conjugate(it, form);
      if (!target) continue;
      if (conjInput === 'type') {
        steps.push({
          ex: () => ({
            kind: 'type',
            label: `${target.group} → ${labels[form]}`,
            prompt: { jp: it.m, en: it.en, audio: it.m },
            answers: [target.jp, `{${target.jp}|${target.reading}}`],
            kana: true,
            level: 3,
            reveal: { jp: `{${target.jp}|${target.reading}}`, en: `${labels[form]} of ${T.surface(it.m)}` },
            why: target.rule
          })
        });
      } else {
        // Generate plausible wrong distractors from other forms of the same word
        const allF = Object.keys(labels)
          .filter(f => f !== form)
          .map(f => Conj.conjugate(it, f))
          .filter(Boolean);
        const ds = [];
        const seen = new Set([target.jp]);
        for (const x of shuffle(allF)) {
          if (!seen.has(x.jp)) { seen.add(x.jp); ds.push({ jp: `{${x.jp}|${x.reading}}` }); }
          if (ds.length >= 3) break;
        }
        const opts = shuffle([{ jp: `{${target.jp}|${target.reading}}` }, ...ds]);
        const ansIdx = opts.findIndex(o => T.surface(o.jp) === target.jp);
        steps.push({
          ex: () => ({
            kind: 'choice',
            label: `${target.group} → ${labels[form]}`,
            prompt: { jp: it.m, en: it.en, audio: it.m },
            opts,
            ans: ansIdx,
            level: 3,
            optFurigana: 'always',
            reveal: { jp: `{${target.jp}|${target.reading}}`, en: `${labels[form]} of ${T.surface(it.m)}` },
            why: target.rule
          })
        });
      }
    }
    if (!steps.length) { JT.ui.toast('No drills could be generated.'); return; }
    JT.Player({
      title: 'Conjugation Gym',
      steps,
      xpPerCorrect: 2,
      requeueWrong: true,
      onExit: () => JT.go('drills'),
      onFinish: (res, stage) => {
        JT.Store.addXP(10);
        JT.Audio.sfx('done');
        JT.refreshNav();
        JT.ui.clear(stage);
        stage.appendChild(h('div.done-wrap',
          JT.ui.mascot({ size: 120, say: res.score >= 0.85 ? ['じょうず！', 'Conjugation muscle memory unlocked!'] : ['いい れんしゅう！', 'Keep drilling — it gets automatic fast!'] }),
          h('h1', 'Gym set complete!'),
          h('div.done-stats',
            h('div.stat', h('b', Math.round(res.score * 100) + '%'), h('span', 'accuracy')),
            h('div.stat', h('b', `${res.correct}/${res.answered}`), h('span', 'correct'))),
          h('div.row', { style: { justifyContent: 'center' } },
            h('button.btn', { type: 'button', onclick: () => JT.go('drills') }, 'Back to gym'),
            h('button.btn.primary', { type: 'button', onclick: startConjugation }, 'Another set'))));
      }
    });
  }

  function startParticles() {
    const src = particleSet === 'all' ? PARTICLE_DRILLS : PARTICLE_DRILLS.filter(d => d.set === particleSet);
    const list = shuffle(src).slice(0, 12);
    const steps = list.map(d => ({
      ex: () => {
        const parts = d.fill.split('＿');
        const opts = shuffle([d.a, ...d.o]).map(x => ({ jp: x }));
        return {
          kind: 'choice',
          label: `Particle contrast · ${d.set}`,
          prompt: { fill: { before: parts[0] || '', after: parts.slice(1).join('＿') }, en: d.en },
          opts,
          ans: opts.findIndex(o => o.jp === d.a),
          level: 3,
          why: d.why,
          reveal: { jp: d.fill.replace('＿', `*${d.a}*`), en: d.en }
        };
      }
    }));
    JT.Player({
      title: 'Particle Contrast Gym',
      steps,
      xpPerCorrect: 2,
      onExit: () => JT.go('drills'),
      onFinish: (res, stage) => {
        JT.Store.addXP(10);
        JT.Audio.sfx('done');
        JT.refreshNav();
        JT.ui.clear(stage);
        stage.appendChild(h('div.done-wrap',
          h('div.big-emoji', res.score >= 0.85 ? '🎯' : '🧩'),
          h('h1', Math.round(res.score * 100) + '% correct'),
          h('p.muted', 'Particles click fastest when you contrast them side by side.'),
          h('div.row', { style: { justifyContent: 'center' } },
            h('button.btn', { type: 'button', onclick: () => JT.go('drills') }, 'Back to gym'),
            h('button.btn.primary', { type: 'button', onclick: startParticles }, 'Drill again'))));
      }
    });
  }

  function startPitchQuiz() {
    const pairs = JT.PITCH_PAIRS || [];
    if (!pairs.length) { JT.ui.toast('No pitch pairs available.'); return; }
    const steps = shuffle(pairs).map(p => ({
      ex: () => {
        const target = pick(p.items);
        const opts = shuffle(p.items).map(it => ({
          text: `${T.surface(it.m)} — ${it.en} [${it.pitch}]`
        }));
        const ans = opts.findIndex(o => o.text.startsWith(T.surface(target.m) + ' '));
        return {
          kind: 'choice',
          label: `Pitch accent · ${p.reading}`,
          prompt: JT.Audio.available || JT.state.settings.ttsEngine === 'voicevox'
            ? { audio: target.m, hide: true, text: `Which "${p.reading}" did you hear?` }
            : { text: `Which pitch pattern means "${target.en}" (${p.reading})?` },
          opts,
          ans,
          level: 2,
          speakChoice: false,
          why: p.desc,
          reveal: { jp: target.m, en: `${target.en} (pitch [${target.pitch}])` }
        };
      }
    }));
    JT.Player({
      title: 'Pitch Accent Gym',
      steps,
      xpPerCorrect: 2,
      onExit: () => JT.go('drills'),
      onFinish: (res, stage) => {
        JT.Store.addXP(10);
        JT.Audio.sfx('done');
        JT.refreshNav();
        JT.ui.clear(stage);
        stage.appendChild(h('div.done-wrap',
          h('div.big-emoji', '🎵'),
          h('h1', Math.round(res.score * 100) + '% correct'),
          h('p.muted', 'Note: built-in OS voices vary in pitch accuracy. Pair with VOICEVOX in Settings → Audio for crisp native Tokyo pitch.'),
          h('div.row', { style: { justifyContent: 'center' } },
            h('button.btn', { type: 'button', onclick: () => JT.go('drills') }, 'Back to gym'),
            h('button.btn.primary', { type: 'button', onclick: startPitchQuiz }, 'Quiz again'))));
      }
    });
  }

  function page() {
    const pg = h('div.page');
    pg.appendChild(h('div.page-head',
      h('div', h('h1', 'Practice Gym'),
        h('div.sub', 'Rapid-fire muscle memory for verb conjugations, tricky particles, and pitch accent.'))));

    const tabs = h('div.seg', { style: { marginBottom: '18px' } },
      ...[['conj', 'Conjugation'], ['particles', 'Particles'], ['pitch', 'Pitch Accent']].map(([id, label]) => {
        const b = h('button' + (activeMode === id ? '.on' : ''), { type: 'button' }, label);
        b.onclick = () => { activeMode = id; JT.go('drills'); };
        return b;
      }));
    pg.appendChild(tabs);

    if (activeMode === 'conj') {
      const Conj = JT.Conj;
      const labels = conjKind === 'verb' ? Conj.VERB_FORM_LABELS : Conj.ADJ_FORM_LABELS;
      const kindSeg = h('div.seg', ...[['verb', 'Verbs'], ['adj', 'Adjectives']].map(([k, l]) => {
        const b = h('button' + (conjKind === k ? '.on' : ''), { type: 'button' }, l);
        b.onclick = () => {
          conjKind = k;
          conjForms = new Set(k === 'verb' ? ['polite', 'neg', 'past', 'te'] : ['neg', 'past', 'pastNeg', 'te']);
          JT.go('drills');
        };
        return b;
      }));
      const modeSeg = h('div.seg', ...[['choice', 'Multiple choice'], ['type', 'Type it']].map(([k, l]) => {
        const b = h('button' + (conjInput === k ? '.on' : ''), { type: 'button' }, l);
        b.onclick = () => { conjInput = k; JT.go('drills'); };
        return b;
      }));
      const chips = h('div', Object.entries(labels).map(([f, label]) => {
        const c = h('button.chip' + (conjForms.has(f) ? '.on' : ''), { type: 'button' }, label);
        c.onclick = () => {
          if (conjForms.has(f) && conjForms.size > 1) conjForms.delete(f);
          else conjForms.add(f);
          c.classList.toggle('on', conjForms.has(f));
        };
        return c;
      }));
      pg.appendChild(h('div.card.stack', { style: { gap: '16px', padding: '24px' } },
        h('div.row.between', h('div', h('b', 'Target word type'), h('div.small.muted', 'Pulls verbs you\'ve learned first, with core N5/N4 words as backup.')), kindSeg),
        h('div.row.between', h('div', h('b', 'Answer mode')), modeSeg),
        h('div', h('div', { style: { fontWeight: 600, marginBottom: '8px' } }, 'Forms to drill'), chips),
        h('div.row', { style: { justifyContent: 'flex-end' } },
          h('button.btn.primary.lg', { type: 'button', onclick: startConjugation }, icon('bolt'), 'Start 12-question set'))));
    } else if (activeMode === 'particles') {
      const sets = ['all', 'は vs が', 'に vs で', 'を vs が', 'から vs ので'];
      pg.appendChild(h('div.card.stack', { style: { gap: '14px', padding: '24px' } },
        h('div', h('b', 'Choose a particle contrast'), h('div.small.muted', 'Focused fill-in-the-blank drills with explanations of why each particle fits.')),
        h('div', sets.map(s => {
          const c = h('button.chip' + (particleSet === s ? '.on' : ''), { type: 'button' }, s === 'all' ? 'All contrasts' : s);
          c.onclick = () => { particleSet = s; JT.go('drills'); };
          return c;
        })),
        h('div.row', { style: { justifyContent: 'flex-end' } },
          h('button.btn.primary.lg', { type: 'button', onclick: startParticles }, icon('bolt'), 'Start particle drill'))));
    } else {
      const pairs = JT.PITCH_PAIRS || [];
      pg.appendChild(h('div.card', { style: { marginBottom: '16px' } },
        h('div.row.between',
          h('div', h('b', 'Tokyo pitch accent minimal pairs'), h('div.small.muted', 'Learn the high/low melody that separates 雨 (rain) from 飴 (candy) and 橋 from 箸.')),
          h('button.btn.primary', { type: 'button', onclick: startPitchQuiz }, icon('play'), 'Start pitch quiz'))));
      const grid = h('div.grid.g2');
      for (const p of pairs) {
        grid.appendChild(h('div.card',
          h('div.row.between', h('b.jp', { style: { fontSize: '20px' } }, p.reading), h('span.tiny.muted', p.desc)),
          h('div.stack', { style: { gap: '8px', marginTop: '10px' } },
            p.items.map(it => h('div.row', { style: { justifyContent: 'space-between', flexWrap: 'nowrap' } },
              h('div.row', { style: { gap: '8px', flexWrap: 'nowrap' } },
                JT.ui.sayBtn(it.m),
                h('span', T.el(it.m, { furigana: 'always' })),
                h('span.muted.small', it.en)),
              JT.ui.pitchBadge(it.m, it.pitch))))));
      }
      pg.appendChild(grid);
    }
    return pg;
  }

  JT.Gym = { page, startConjugation, startParticles, startPitchQuiz, PARTICLE_DRILLS };
})();
