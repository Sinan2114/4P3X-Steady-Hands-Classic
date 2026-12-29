// 4P3X AI™ · © 2026 Kyzel Kreates™
// Browser sharing is opt-in. The fallback is always a readable URL or a PNG.
function inviteMarkup() {
  return `<section class="invitation">
    <h3>Invite a friend</h3>
    <canvas id="inviteQR" role="img" aria-label="Scan to open this challenge"></canvas>
    <input type="text" id="inviteLink" aria-label="Challenge link" readonly>
    <div class="pair">${btn('copyLink', 'Copy link')}${btn('sendLink', 'Share link', 'teal')}</div>
    <small role="status" id="inviteNote">This link shares the challenge without your score.</small>
  </section>`;
}

function bindInvitation(url) {
  drawInvite($('inviteQR'), url);
  const input = $('inviteLink');
  input.value = url;
  input.onclick = () => input.select();
  const note = $('inviteNote');
  const copy = modal.querySelector('[data-a=copyLink]');
  const share = modal.querySelector('[data-a=sendLink]');
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      note.textContent = 'Link copied.';
    } catch {
      input.focus();
      input.select();
      note.textContent = 'Select and copy the link above.';
    }
  };
  if (!navigator.share) {
    share.remove();
    copy.parentElement.classList.remove('pair');
  } else {
    share.onclick = async () => {
      try {
        await navigator.share({
          title: 'Steady Hands™ Classic',
          text: 'Ten lifts. Zero buzzes?',
          url,
        });
      } catch (error) {
        if (error.name !== 'AbortError')
          note.textContent = 'Use Copy link to share this challenge.';
      }
    };
  }
}

function scoreButton(board) {
  return board && (board.owners.some(Boolean) || board.faults)
    ? btn('scorecard', 'Share my score', 'teal')
    : '';
}

function showCard() {
  const board = playing ? tableSave : data.boards[roundKey()];
  if (!board) return;
  const level = data.masters.level;
  const code = challenge?.code || 'play=' + data.id + '.' + level;
  const url = communityActive() || packId !== 'classic' ? null : playSite + '#' + code;
  const heading = communityActive()
    ? 'Community'
    : challenge
      ? challenge.date
        ? 'Daily'
        : 'Friend challenge'
      : 'Classic';
  const points = Math.max(...board.points);
  const lifts = board.owners.filter(Boolean).length;
  const summary = board.points
    .slice(0, data.players)
    .map((v, i) => 'P' + (i + 1) + ' · ' + v)
    .join(' / ');
  const label = `${summary} points · ${lifts}/10 lifts · ${board.faults} buzzes`;
  sheet(
    'Share my score',
    `
    <div id="cardView">
      <canvas id="ticketArt" role="img" aria-label="${esc(label)}"></canvas>
      <div class="pair">${btn('saveCard', 'Save PNG', 'teal')}${btn('sendCard', 'Share card', 'gold')}</div>
      <small role="status" id="shareNote">
        ${url ? 'Open the saved picture full size to scan.' : 'Preview only. Choose when to share.'}
      </small>
    </div>`
  );
  const card = $('ticketArt');
  drawScoreCard(card, {
    world: world() + 1,
    id: data.id,
    name: cast[data.id].name,
    level: masterNames[level],
    points,
    scores: board.points.slice(),
    players: data.players,
    faults: board.faults,
    heading,
    date: challenge?.date || '',
    lifts,
    url,
  });

  const note = $('shareNote');
  const share = modal.querySelector('[data-a=sendCard]');
  const download = modal.querySelector('[data-a=saveCard]');
  const fileName = 'SteadyHands-W' + (world() + 1) + '-' + points + '.png';
  share.disabled = true;
  download.onclick = () => {
    const link = document.createElement('a');
    link.href = card.toDataURL('image/png');
    link.download = fileName;
    link.click();
    note.textContent = 'Check your downloads for the PNG.';
  };
  const downloadOnly = () => {
    share.remove();
    download.parentElement.classList.remove('pair');
    note.textContent = 'Save the picture to share it from your photos.';
  };
  if (!navigator.canShare || !navigator.share || !window.File) return downloadOnly();
  // Prepare before the tap. Waiting for a large canvas export during a tap
  // can lose transient user activation on mobile browsers.
  card.toBlob((blob) => {
    if (!card.isConnected) return;
    if (!blob) return downloadOnly();
    try {
      const file = new File([blob], fileName, { type: 'image/png' });
      const payload = { files: [file] };
      if (!navigator.canShare(payload)) return downloadOnly();
      share.disabled = false;
      share.onclick = async () => {
        try {
          await navigator.share(payload);
        } catch (error) {
          if (error.name !== 'AbortError') downloadOnly();
        }
      };
    } catch {
      downloadOnly();
    }
  });
}
