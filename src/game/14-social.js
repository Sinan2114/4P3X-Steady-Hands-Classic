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

// A score card is a single, bounded still. Encode it once at preview time.
// Some mobile browsers defer the canvas export callback while a dialog is
// open. Keep both the download and the native file ready for the next tap.
function cardPng(canvas) {
  const payload = canvas.toDataURL('image/png').split(',')[1];
  if (!payload) throw Error('No PNG data');
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: 'image/png' });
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
  share.disabled = download.disabled = true;
  const downloadOnly = () => {
    share.remove();
    download.parentElement.classList.remove('pair');
    note.textContent = 'Save the PNG or press and hold the picture.';
  };
  let blob;
  try {
    blob = cardPng(card);
  } catch {
    note.textContent = 'Unable to create this PNG. Close the card and try again.';
    return;
  }

  // Avoid long data addresses. A real image also gives mobile users
  // a press-and-hold option when an embedded viewer suppresses downloads.
  const picture = new Image();
  picture.alt = label;
  picture.id = card.id;
  picture.src = URL.createObjectURL(blob);
  const cleanup = new MutationObserver(() => {
    if (modal.open && picture.isConnected) return;
    cleanup.disconnect();
    URL.revokeObjectURL(picture.src);
  });
  picture.style.webkitTouchCallout = 'default';
  picture.style.userSelect = 'auto';
  card.replaceWith(picture);
  cleanup.observe(modal, { childList: true, attributes: true, attributeFilter: ['open'] });
  download.disabled = false;
  download.onclick = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    note.textContent = 'Check Downloads. You can also press and hold the picture.';
  };
  if (!navigator.canShare || !navigator.share || !window.File) return downloadOnly();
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
}
