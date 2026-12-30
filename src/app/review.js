/* Reviews (spaced repetition), learning new items from the JLPT decks, and extra practice. */
(function () {
  const JT = (window.JT = window.JT || {});
  const { h, icon, shuffle, pick } = JT.ui;
  const { R, T } = JT;

  const TYPE_NAMES = { k: 'Kana', w: 'Words', j: 'Kanji', g: 'Grammar' };

  function startReview(keys, title = 'Review') {
    keys = keys.filter(k => R.item(k));
    if (!keys.length) { JT.ui.toast('Nothing to review right now.'); return; }
    const before = {};
    for (const k of keys) before[k] = JT.SRS.box(k);
    JT.Player({
      title,
      steps: shuffle(keys).map(k => ({ ex: () => JT.Ex.G.forItem(k), key: k })),
      xpPerCorrect: 1,
      grade: (k, ok, meta) => { JT.SRS.grade(k, ok, meta); JT.Store.save(); },
      onExit: () => { JT.refreshNav(); JT.go('review'); },
      onFinish: (res, stage) => {
        JT.Store.addXP(5);
        JT.Audio.sfx('done');
        JT.refreshNav();
        const wrong = res.results.filter(r => !r.correct).map(r => r.key).filter(Boolean);
        const up = res.results.filter(r => r.correct).length;
        const promoted = res.results.filter(r => {
          if (!r.correct || !r.key || !before[r.key]) return false;
          const s0 = JT.SRS.stageOf(before[r.key]), s1 = JT.SRS.stageOf(JT.SRS.box(r.key));
          return s0 && s1 && s0.id !== s1.id;
        }).length;
        JT.ui.clear(stage);
        stage.appendChild(h('div.done-wrap',
          JT.ui.mascot({ size: 120, say: res.score >= 0.9 ? ['かんぺき！', 'Perfect memory!'] : res.score >= 0.7 ? ['おつかれさま！', 'Nice work — see you next review.'] : ['だいじょうぶ！', 'No worries — the tricky ones come back sooner.'] }),
          h('h1', 'Review done!'),
          h('div.done-stats',
            h('div.stat', h('b', Math.round(res.score * 100) + '%'), h('span', 'accuracy')),
            h('div.stat', h('b', up), h('span', promoted ? `remembered (${promoted} new stage)` : 'remembered')),
            h('div.stat', h('b', wrong.length), h('span', 'to see again soon'))),
          wrong.length ? h('div.card', { style: { maxWidth: '620px', margin: '0 auto 18px', textAlign: 'left' } },
            h('div.step-label', 'Items to focus on'),
            h('div', [...new Set(wrong)].slice(0, 16).map(k => itemChip(k)))) : null,
          h('div.row', { style: { justifyContent: 'center' } },
            h('button.btn', { type: 'button', onclick: () => JT.go('review') }, 'Back to reviews'),
            JT.SRS.due().length ? h('button.btn.primary', { type: 'button', onclick: () => startDue() }, 'Keep reviewing (' + JT.SRS.due().length + ')') : null)));
      }
    });
  }

  function itemChip(k) {
    const it = R.item(k);
    if (!it) return null;
    let label = R.label(k), sub = '';
    if (k[0] === 'w') sub = it.en;
    else if (k[0] === 'j') sub = it.meaning.split(', ')[0];
    else if (k[0] === 'k') sub = it.r;
    return h('span.chip', { title: sub }, h('span.jp', label), sub ? h('span.muted', ' · ' + sub.slice(0, 28)) : null);
  }

  function startDue() {
    const n = JT.state.settings.reviewBatch || 20;
    startReview(JT.SRS.due().slice(0, n), 'Daily review');
  }

  // Learn new deck items: cards in groups of 5, each group followed by quick checks.
  function learnNew(type, jlpt, n) {
    const items = R.deckProgress(type, jlpt).next.slice(0, n);
    if (!items.length) { JT.ui.toast('You have learned every item in this deck. すごい！'); return; }
    const steps = [];
    const level = R.JLPT_LEVEL[jlpt];
    const pool = R.deckItems(type, jlpt);
    for (let i = 0; i < items.length; i += 5) {
      const grp = items.slice(i, i + 5);
      for (const k of grp) {
        if (type === 'w') steps.push({ card: () => JT.Cards.word(R.item(k), level, 'New word · N' + jlpt) });
        else steps.push({ card: () => JT.Cards.kanji(k.slice(2), 'New kanji · N' + jlpt) });
      }
      if (type === 'w') {
        if (grp.length >= 3) steps.push({ ex: () => JT.Ex.G.match(grp, level) });
        for (const k of shuffle(grp)) steps.push({ ex: () => JT.Ex.G.word(k, pick(['jp2en', 'en2jp', 'reading']), pool), key: k });
      } else {
        for (const k of shuffle(grp)) steps.push({ ex: () => JT.Ex.G.kanji(k.slice(2), 'meaning', pool), key: k });
        for (const k of shuffle(grp).slice(0, 2)) steps.push({ ex: () => JT.Ex.G.kanji(k.slice(2), 'reading', pool), key: k });
      }
    }
    JT.Player({
      title: `New ${type === 'w' ? 'words' : 'kanji'} · N${jlpt}`,
      steps,
      xpPerCorrect: 2,
      onExit: () => JT.go('review'),
      onFinish: (res, stage) => {
        items.forEach(k => JT.SRS.add(k));
        JT.Store.addXP(10);
        JT.Store.save();
        JT.Audio.sfx('done');
        JT.refreshNav();
        JT.ui.clear(stage);
        stage.appendChild(h('div.done-wrap',
          h('div.big-emoji', '🌱'),
          h('h1', `${items.length} new ${type === 'w' ? 'words' : 'kanji'} learned`),
          h('p.muted', 'They are now in your review deck — you will see them again tomorrow, then at growing intervals.'),
          h('div', { style: { maxWidth: '640px', margin: '10px auto 20px' } }, items.map(itemChip)),
          h('div.row', { style: { justifyContent: 'center' } },
            h('button.btn', { type: 'button', onclick: () => JT.go('review') }, 'Back'),
            h('button.btn.primary', { type: 'button', onclick: () => learnNew(type, jlpt, n) }, 'Learn ' + n + ' more'))));
      }
    });
  }

  function practiceWeak(prefix) {
    const keys = JT.SRS.weakest(15, k => !prefix || k.startsWith(prefix));
    if (!keys.length) { JT.ui.toast('Complete a lesson first — then you can practice here.'); return; }
    JT.Player({
      title: 'Extra practice',
      steps: shuffle(keys).map(k => ({ ex: () => JT.Ex.G.forItem(k), key: k })),
      xpPerCorrect: 1,
      onExit: () => JT.go('review'),
      onFinish: (res, stage) => {
        JT.ui.clear(stage);
        stage.appendChild(h('div.done-wrap', h('div.big-emoji', '💪'), h('h1', 'Practice complete'),
          h('p.muted', Math.round(res.score * 100) + '% correct. Extra practice doesn\'t change your review schedule.'),
          h('button.btn.primary', { type: 'button', onclick: () => JT.go('review') }, 'Back')));
      }
    });
  }

  // ---------- hands-free audio loop (commute / shadowing mode) ----------
  function startAudioLoop(keys) {
    keys = (keys || []).filter(k => R.item(k));
    if (!keys.length) { JT.ui.toast('No items available for audio loop.'); return; }
    if (!JT.Audio.available && JT.state.settings.ttsEngine !== 'voicevox') {
      JT.ui.toast('Turn on Japanese audio first — see Settings → Audio.');
      return;
    }
    let idx = 0, running = true, paused = false;
    const jpEl = h('div.big-jp', { style: { minHeight: '64px' } });
    const enEl = h('div.en', { style: { fontSize: '20px', minHeight: '28px' } });
    const stepEl = h('div.small.muted', '');
    const progEl = h('div.tiny.muted', '');
    const pauseBtn = h('button.btn', { type: 'button' }, 'Pause');
    const skipBtn = h('button.btn', { type: 'button' }, 'Next →');
    const trickyBtn = h('button.btn.sm', { type: 'button' }, 'Mark tricky');
    let m;
    const closeAll = () => { running = false; JT.Audio.stop(); };
    m = JT.ui.modal([
      h('div.step-label', '🎧 Hands-Free Audio Loop'),
      h('div.center', { style: { padding: '16px 0' } },
        progEl, jpEl, enEl, stepEl,
        h('div.row', { style: { justifyContent: 'center', marginTop: '20px', gap: '10px' } },
          pauseBtn, skipBtn, trickyBtn))
    ], { onClose: closeAll });

    const wait = ms => new Promise(res => setTimeout(res, ms));
    const itemText = k => {
      const it = R.item(k);
      if (!it) return null;
      if (k[0] === 'w') return { jp: it.m, en: it.en };
      if (k[0] === 'k') return { jp: it.c, en: 'kana: ' + it.r };
      if (k[0] === 'j') return { jp: it.ex && it.ex[0] ? it.ex[0][0] : it.c, en: it.meaning.split(', ')[0] };
      if (k[0] === 'g') return { jp: it.e && it.e[0] ? it.e[0][0] : it.t, en: it.e && it.e[0] ? it.e[0][1] : (it.m || '') };
      return null;
    };
    let jump = false;
    pauseBtn.onclick = () => { paused = !paused; pauseBtn.textContent = paused ? 'Resume' : 'Pause'; if (paused) JT.Audio.stop(); };
    skipBtn.onclick = () => { jump = true; JT.Audio.stop(); };
    trickyBtn.onclick = () => {
      const k = keys[idx];
      if (k && JT.state.srs[k]) { JT.state.srs[k].l = (JT.state.srs[k].l || 0) + 1; JT.Store.save(); JT.ui.toast('Marked as tricky — it will come back sooner.'); }
    };

    (async () => {
      while (running && idx < keys.length) {
        while (paused && running) await wait(200);
        if (!running) break;
        jump = false;
        const k = keys[idx];
        const info = itemText(k);
        if (!info) { idx++; continue; }
        progEl.textContent = `${idx + 1} / ${keys.length}`;
        jpEl.innerHTML = T.html(info.jp, { furigana: 'smart' });
        enEl.textContent = '';
        stepEl.textContent = 'Listen & recall…';
        await JT.Audio.speak(info.jp, { silent: true });
        if (!running) break;
        if (!jump) {
          await wait(1600);
          if (!running || paused) continue;
          if (!jump) {
            stepEl.textContent = 'Slow repeat — shadow out loud!';
            await JT.Audio.speak(info.jp, { slow: true, silent: true });
          }
        }
        if (!running) break;
        if (!jump) {
          enEl.textContent = info.en;
          stepEl.textContent = 'Meaning';
          await wait(1500);
        }
        idx++;
      }
      if (running) { stepEl.textContent = '✓ Audio loop complete!'; }
    })();
  }

  // ---------- leech management modal ----------
  function showLeechModal(leeches) {
    const body = h('div.stack', { style: { gap: '10px' } });
    for (const k of leeches.slice(0, 20)) {
      const it = R.item(k);
      if (!it) continue;
      const lapses = (JT.state.srs[k] && JT.state.srs[k].l) || 0;
      const noteInp = h('input', { type: 'text', value: JT.SRS.getNote(k), placeholder: 'Add a personal memory hook…' });
      const saveBtn = h('button.btn.sm', { type: 'button', onclick: () => { JT.SRS.setNote(k, noteInp.value); JT.ui.toast('Saved note.'); } }, 'Save');
      const meaning = k[0] === 'w' ? it.en : k[0] === 'j' ? it.meaning.split(', ').slice(0, 2).join(', ') : k[0] === 'k' ? it.r : (it.m || '');
      let extra = null;
      if (k[0] === 'j' && JT.KANJICOMP && JT.KANJICOMP[k.slice(2)] && JT.KANJICOMP[k.slice(2)][1].length) {
        extra = h('div.tiny.muted', 'Similar: ' + JT.KANJICOMP[k.slice(2)][1].join(' '));
      }
      body.appendChild(h('div.card.flat', { style: { padding: '12px 14px' } },
        h('div.row.between', h('div', h('b.jp', { style: { fontSize: '20px', marginRight: '8px' } }, R.label(k)), h('span.muted.small', meaning)),
          h('span.pill.red', `${lapses} misses`)),
        extra,
        h('div.row', { style: { marginTop: '8px', flexWrap: 'nowrap', gap: '6px' } }, noteInp, saveBtn)));
    }
    JT.ui.modal([
      h('h2', 'Tricky items & memory hooks'),
      h('p.muted.small', 'Items you have missed 4+ times. Add a short personal hook — it appears whenever you miss that item again.'),
      body
    ], { wide: true });
  }

  // ---------- page ----------
  function page() {
    const due = JT.SRS.due();
    const byType = {};
    for (const k of due) byType[k[0]] = (byType[k[0]] || 0) + 1;
    const counts = JT.SRS.counts();
    const leeches = JT.SRS.leeches ? JT.SRS.leeches(4) : [];
    const pg = h('div.page');
    pg.appendChild(h('div.page-head', h('div', h('h1', 'Review & Learn'), h('div.sub', 'Spaced repetition shows each item just before you would forget it.')),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => startAudioLoop(due.length ? due.slice(0, 20) : JT.SRS.weakest(15)) }, '🎧 Audio loop'),
        h('button.btn.blue', { type: 'button', onclick: () => JT.go('drills') }, icon('bolt'), 'Practice gym'))));

    const nextT = JT.SRS.nextDue();
    const hero = h('div.card.review-hero', { style: { display: 'flex', gap: '24px', alignItems: 'center', padding: '22px 26px' } },
      JT.ui.ring(due.length ? 1 : 0, 104, `<b style="font-size:28px">${due.length}</b><br><span class="tiny muted">due</span>`, 'var(--accent)'),
      h('div.grow',
        h('div', { style: { fontSize: '20px', fontWeight: 750 } }, due.length ? `${due.length} item${due.length > 1 ? 's' : ''} ready for review` : 'All caught up! 🎉'),
        h('div.muted.small', due.length ? Object.entries(byType).map(([t, n]) => `${n} ${TYPE_NAMES[t]}`).join(' · ') :
          isFinite(nextT) ? 'Next review ' + JT.ui.timeUntil(nextT) + '. Learn something new below!' : 'Finish a lesson or learn new words to start your deck.')),
      due.length ? h('button.btn.primary.lg', { type: 'button', onclick: startDue }, icon('review'), 'Start review') :
        h('button.btn.lg', { type: 'button', onclick: () => practiceWeak() }, 'Extra practice'));
    pg.appendChild(hero);

    // leech rescue card
    if (leeches.length) {
      pg.appendChild(h('div.card.leech-card', { style: { marginTop: '14px' } },
        h('div.row.between',
          h('div', h('b', `🩹 ${leeches.length} tricky item${leeches.length > 1 ? 's' : ''} (leeches)`),
            h('div.small.muted', 'Items missed 4 or more times. Drill them or add a personal memory hook.')),
          h('div.row',
            h('button.btn.sm', { type: 'button', onclick: () => showLeechModal(leeches) }, 'Edit notes'),
            h('button.btn.sm.primary', { type: 'button', onclick: () => startReview(leeches.slice(0, 15), 'Tricky items drill') }, 'Drill leeches'))),
        h('div', { style: { marginTop: '10px' } }, leeches.slice(0, 10).map(itemChip))));
    }

    // stage distribution
    if (counts.total) {
      const dist = h('div.card', { style: { marginTop: '14px' } },
        h('div.row.between', h('b', `${counts.total} items in your deck`), h('span.small.muted', 'Learning → Familiar → Strong → Mastered')));
      const barRow = h('div', { style: { display: 'flex', height: '12px', borderRadius: '99px', overflow: 'hidden', marginTop: '10px', background: 'var(--surface2)' } });
      for (const s of JT.SRS.STAGES) if (counts[s.id]) barRow.appendChild(h('div', { style: { width: (counts[s.id] / counts.total * 100) + '%', background: s.color }, title: s.name + ': ' + counts[s.id] }));
      dist.appendChild(barRow);
      dist.appendChild(h('div.row', { style: { marginTop: '10px', gap: '16px' } }, JT.SRS.STAGES.map(s => h('span.small', h('span', { style: { color: s.color } }, '● '), `${s.name} ${counts[s.id]}`))));
      pg.appendChild(dist);
    }

    pg.appendChild(h('h2', 'Learn new vocabulary & kanji'));
    pg.appendChild(h('p.muted.small', { style: { marginTop: '-6px' } }, 'Complete JLPT decks — about 8,000 words and 2,200 kanji from N5 to N1. Words you meet in lessons count automatically. Tip: learn a small batch every day rather than a big pile once a week.'));
    const grid = h('div.grid.g2');
    for (const jlpt of [5, 4, 3, 2, 1]) {
      const wv = R.deckProgress('w', jlpt), kv = R.deckProgress('j', jlpt);
      const unlocked = R.levelUnlocked(Math.max(0, R.JLPT_LEVEL[jlpt] - (jlpt === 5 ? 4 : 0)));
      const deckRow = (label, p, type, n) => h('div', { style: { marginTop: '12px' } },
        h('div.row.between', h('span.small', h('b', label), ` ${p.learned} / ${p.total}`),
          h('button.btn.sm' + (unlocked ? '.blue' : ''), { type: 'button', disabled: !p.next.length, onclick: () => learnNew(type, jlpt, n) }, p.next.length ? `Learn ${Math.min(n, p.next.length)} new` : 'Complete ✓')),
        h('div.bar.blue', { style: { marginTop: '6px' } }, h('i', { style: { width: (p.total ? p.learned / p.total * 100 : 0) + '%' } })));
      grid.appendChild(h('div.card',
        h('div.row.between', h('div', h('span.pill.' + (jlpt >= 4 ? 'green' : jlpt === 3 ? 'blue' : 'red'), 'JLPT N' + jlpt), ' ',
          h('span.small.muted', { 'data-x': 1 }, { 5: 'Beginner', 4: 'Elementary', 3: 'Intermediate', 2: 'Upper-intermediate', 1: 'Advanced' }[jlpt])),
          unlocked ? null : h('span.tiny.muted', 'Recommended later')),
        deckRow('Words', wv, 'w', JT.state.settings.newWords || 10),
        deckRow('Kanji', kv, 'j', JT.state.settings.newKanji || 5)));
    }
    pg.appendChild(grid);

    pg.appendChild(h('h2', 'Practice by type'));
    pg.appendChild(h('div.row', ['k', 'w', 'j', 'g'].map(t => h('button.btn', { type: 'button', onclick: () => practiceWeak(t + ':') }, 'Weakest ' + TYPE_NAMES[t].toLowerCase()))));
    return pg;
  }

  JT.Review = { startReview, startDue, startAudioLoop, learnNew, practiceWeak, page, itemChip };
})();
