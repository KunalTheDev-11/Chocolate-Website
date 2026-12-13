export type DrawerMode = 'chapter' | 'bag' | 'chat' | 'menu' | 'search';

interface ChapterDetail {
  num: string;
  eyebrow: string;
  title: string;
  body: string;
  notes: Array<{ label: string; value: string }>;
}

const CHAPTERS: Record<number, ChapterDetail> = {
  1: {
    num: '01 / 05',
    eyebrow: 'THE SHELL',
    title: 'Break the Ordinary',
    body: 'Hand-cast in small batches from 42% single-origin milk couverture, tempered to a crisp snap and moulded thin enough to yield cleanly at the first bite.',
    notes: [
      { label: 'Couverture', value: '42% Ecuadorian Milk' },
      { label: 'Temper', value: '30.5 °C hand-tabled' },
      { label: 'Weight', value: '120 g (8 squares)' },
    ],
  },
  2: {
    num: '02 / 05',
    eyebrow: 'THE FILLING',
    title: 'Red at Heart',
    body: 'Ten whole Morello cherries macerated for six weeks in Black Forest kirschwasser, folded into a dark cherry reduction that stays glossy and fluid inside the shell.',
    notes: [
      { label: 'Fruit', value: '10 whole Morello cherries' },
      { label: 'Spirit', value: 'Schwarzwald Kirsch (42% ABV)' },
      { label: 'Maceration', value: '6 weeks in oak cellar' },
    ],
  },
  3: {
    num: '03 / 05',
    eyebrow: 'THE LAYER',
    title: 'Curls Within',
    body: 'Delicate hand-shaved curls of 70% dark chocolate rest directly above the cherries, buffering the syrup and adding a bitter cocoa crunch before the seal.',
    notes: [
      { label: 'Shavings', value: '70% Madagascan Dark' },
      { label: 'Texture', value: 'Ribbon-shaved, crisp' },
      { label: 'Balance', value: 'Roasted cacao & tart fruit' },
    ],
  },
  4: {
    num: '04 / 05',
    eyebrow: 'THE SEAL',
    title: 'Sealed in Chocolate',
    body: 'A warm lid of pure milk chocolate closes across all eight squares, locking in the volatile kirsch aromatics until the bar is broken open at the table.',
    notes: [
      { label: 'Seal', value: 'Hermetic couverture cap' },
      { label: 'Shelf life', value: '4 weeks chilled (14–16 °C)' },
      { label: 'Serving', value: 'Rest 15 min before snapping' },
    ],
  },
  5: {
    num: '05 / 05',
    eyebrow: 'THE POUR & SNAP',
    title: 'Cherry Inside',
    body: 'Serve on chilled slate and snap across the centre seam. The kirsch syrup releases immediately alongside whole cherries and scattered dark curls.',
    notes: [
      { label: 'Pairing', value: 'Espresso, aged tawny, or neat kirsch' },
      { label: 'Price', value: '£14 per 120 g bar' },
      { label: 'Dispatch', value: 'Next-day insulated packaging' },
    ],
  },
};

const CONCIERGE_QA: Array<{ q: string; a: string }> = [
  {
    q: 'Allergens & kirsch content',
    a: 'Contains milk and soy lecithin. Crafted in a kitchen that handles tree nuts. Each 120 g bar contains 2.4% ABV from genuine Black Forest kirsch.',
  },
  {
    q: 'How is it shipped?',
    a: 'Every bar travels in insulated wool-lined sleeves with chilled gel packs for next-day delivery across the UK and EU.',
  },
  {
    q: 'Gift wrapping & tasting notes',
    a: 'All orders include our cream linen box, wax-sealed tasting card, and optional handwritten gift note at no extra cost.',
  },
  {
    q: 'Visit the Morello House Cellar',
    a: 'Our tasting room is open Wednesday to Sunday, 11:00–19:00, with guided cherry maceration tastings on the hour.',
  },
];

export interface DrawerCallbacks {
  onJumpSection: (sec: 1 | 2 | 3 | 4 | 5) => void;
}

export class AtelierDrawer {
  private root: HTMLElement;
  private panel: HTMLElement;
  private bodyEl: HTMLElement;
  private titleEl: HTMLElement;
  private eyebrowEl: HTMLElement;
  private bagBadge: HTMLElement | null;
  private cb: DrawerCallbacks;

  private openState = false;
  private bagCount = 0;
  private chatLog: Array<{ role: 'user' | 'house'; text: string }> = [
    {
      role: 'house',
      text: 'Welcome to Morello House. Ask about our kirsch cherries, chilled dispatch, or cellar tastings.',
    },
  ];

  constructor(cb: DrawerCallbacks) {
    this.cb = cb;
    this.root = document.getElementById('drawer-root')!;
    this.panel = this.root.querySelector<HTMLElement>('.drawer-panel')!;
    this.bodyEl = this.root.querySelector<HTMLElement>('.drawer-body')!;
    this.titleEl = this.root.querySelector<HTMLElement>('.drawer-title')!;
    this.eyebrowEl = this.root.querySelector<HTMLElement>('.drawer-eyebrow')!;
    this.bagBadge = document.getElementById('bag-badge');

    const backdrop = this.root.querySelector<HTMLElement>('.drawer-backdrop')!;
    const closeBtn = this.root.querySelector<HTMLButtonElement>('.drawer-close')!;

    backdrop.addEventListener('click', () => this.close());
    closeBtn.addEventListener('click', () => this.close());

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.openState) {
        e.preventDefault();
        this.close();
      }
    });
  }

  isOpen(): boolean {
    return this.openState;
  }

  setTheme(dark: boolean): void {
    this.panel.classList.toggle('is-dark', dark);
  }

  private updateBadge(): void {
    if (!this.bagBadge) return;
    if (this.bagCount > 0) {
      this.bagBadge.textContent = String(this.bagCount);
      this.bagBadge.hidden = false;
    } else {
      this.bagBadge.hidden = true;
    }
  }

  openChapter(sec: number): void {
    const ch = CHAPTERS[sec] || CHAPTERS[1];
    this.eyebrowEl.textContent = `${ch.num} · ${ch.eyebrow}`;
    this.titleEl.textContent = ch.title;

    this.bodyEl.innerHTML = '';

    const p = document.createElement('p');
    p.className = 'drawer-copy';
    p.textContent = ch.body;
    this.bodyEl.appendChild(p);

    const list = document.createElement('dl');
    list.className = 'drawer-specs';
    for (const item of ch.notes) {
      const row = document.createElement('div');
      row.className = 'drawer-spec-row';
      const dt = document.createElement('dt');
      dt.textContent = item.label;
      const dd = document.createElement('dd');
      dd.textContent = item.value;
      row.append(dt, dd);
      list.appendChild(row);
    }
    this.bodyEl.appendChild(list);

    const actions = document.createElement('div');
    actions.className = 'drawer-actions';

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'drawer-cta';
    addBtn.textContent = 'ADD SIGNATURE BAR TO BAG — £14';
    addBtn.addEventListener('click', () => {
      this.bagCount += 1;
      this.updateBadge();
      this.openBag();
    });

    actions.appendChild(addBtn);
    this.bodyEl.appendChild(actions);

    this.show();
  }

  openBag(): void {
    this.eyebrowEl.textContent = 'CELLAR SELECTION';
    this.titleEl.textContent = 'Your Bag';
    this.renderBag();
    this.show();
  }

  private renderBag(): void {
    this.bodyEl.innerHTML = '';

    if (this.bagCount === 0) {
      const empty = document.createElement('p');
      empty.className = 'drawer-copy';
      empty.textContent =
        'Your bag is currently empty. Add our signature Kirsch Cherry Milk Chocolate Bar, hand-filled and sealed in small batches.';
      this.bodyEl.appendChild(empty);

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'drawer-cta';
      addBtn.textContent = 'ADD SIGNATURE BAR — £14';
      addBtn.addEventListener('click', () => {
        this.bagCount = 1;
        this.updateBadge();
        this.renderBag();
      });
      this.bodyEl.appendChild(addBtn);
      return;
    }

    const card = document.createElement('div');
    card.className = 'bag-item';

    const info = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'bag-item-title';
    name.textContent = 'Morello Cherry & Kirsch Bar';
    const meta = document.createElement('div');
    meta.className = 'bag-item-meta';
    meta.textContent = '120 g · 42% Milk & 70% Dark Curls · £14';
    info.append(name, meta);

    const qty = document.createElement('div');
    qty.className = 'bag-qty';
    const dec = document.createElement('button');
    dec.type = 'button';
    dec.setAttribute('aria-label', 'Decrease quantity');
    dec.textContent = '−';
    dec.addEventListener('click', () => {
      this.bagCount = Math.max(0, this.bagCount - 1);
      this.updateBadge();
      this.renderBag();
    });

    const count = document.createElement('span');
    count.textContent = String(this.bagCount);

    const inc = document.createElement('button');
    inc.type = 'button';
    inc.setAttribute('aria-label', 'Increase quantity');
    inc.textContent = '+';
    inc.addEventListener('click', () => {
      this.bagCount += 1;
      this.updateBadge();
      this.renderBag();
    });

    qty.append(dec, count, inc);
    card.append(info, qty);
    this.bodyEl.appendChild(card);

    const totalRow = document.createElement('div');
    totalRow.className = 'bag-total';
    const label = document.createElement('span');
    label.textContent = 'Subtotal (insulated dispatch included)';
    const price = document.createElement('strong');
    price.textContent = `£${this.bagCount * 14}`;
    totalRow.append(label, price);
    this.bodyEl.appendChild(totalRow);

    const note = document.createElement('p');
    note.className = 'drawer-note';
    note.textContent = 'Presented in our cream linen sleeve with chilled dispatch.';
    this.bodyEl.appendChild(note);
  }

  openChat(): void {
    this.eyebrowEl.textContent = 'ATELIER CONCIERGE';
    this.titleEl.textContent = 'Morello House';
    this.renderChat();
    this.show();
  }

  private renderChat(): void {
    this.bodyEl.innerHTML = '';

    const thread = document.createElement('div');
    thread.className = 'chat-thread';
    for (const msg of this.chatLog) {
      const b = document.createElement('div');
      b.className = `chat-msg ${msg.role}`;
      b.textContent = msg.text;
      thread.appendChild(b);
    }
    this.bodyEl.appendChild(thread);

    const prompts = document.createElement('div');
    prompts.className = 'chat-prompts';
    for (const qa of CONCIERGE_QA) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-prompt-btn';
      btn.textContent = qa.q;
      btn.addEventListener('click', () => {
        this.chatLog.push({ role: 'user', text: qa.q });
        this.chatLog.push({ role: 'house', text: qa.a });
        this.renderChat();
      });
      prompts.appendChild(btn);
    }
    this.bodyEl.appendChild(prompts);
  }

  openMenu(): void {
    this.eyebrowEl.textContent = 'MORELLO HOUSE';
    this.titleEl.textContent = 'Menu';
    this.bodyEl.innerHTML = '';

    const navList = document.createElement('div');
    navList.className = 'menu-list';
    const items: Array<[string, () => void]> = [
      ['Shop', () => this.openChapter(1)],
      ['Cellar', () => this.openChapter(2)],
      ['Inside', () => { this.close(); this.cb.onJumpSection(5); }],
      ['Story', () => { this.close(); this.cb.onJumpSection(2); }],
      ['Home', () => { this.close(); this.cb.onJumpSection(1); }],
      ['Gifts', () => this.openChapter(4)],
      ['Visit', () => this.openChat()],
    ];
    for (const [label, action] of items) {
      const a = document.createElement('a');
      a.href = './';
      a.className = 'menu-link';
      a.textContent = label;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        action();
      });
      navList.appendChild(a);
    }
    this.bodyEl.appendChild(navList);

    const sub = document.createElement('div');
    sub.className = 'menu-subhead';
    sub.textContent = 'STORY CHAPTERS';
    this.bodyEl.appendChild(sub);

    const chapters = document.createElement('div');
    chapters.className = 'menu-chapters';
    const labels: Array<[1 | 2 | 3 | 4 | 5, string]> = [
      [1, '01 · Break the Ordinary'],
      [2, '02 · Red at Heart'],
      [3, '03 · Curls Within'],
      [4, '04 · Sealed in Chocolate'],
      [5, '05 · Cherry Inside'],
    ];
    for (const [sec, text] of labels) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'menu-chapter-btn';
      btn.textContent = text;
      btn.addEventListener('click', () => {
        this.close();
        this.cb.onJumpSection(sec);
      });
      chapters.appendChild(btn);
    }
    this.bodyEl.appendChild(chapters);

    this.show();
  }

  openSearch(): void {
    this.eyebrowEl.textContent = 'EXPLORE THE STORY';
    this.titleEl.textContent = 'Chapters';
    this.bodyEl.innerHTML = '';

    const chapters = document.createElement('div');
    chapters.className = 'menu-chapters';
    const labels: Array<[1 | 2 | 3 | 4 | 5, string]> = [
      [1, '01 · Break the Ordinary — Hollow 42% Shell'],
      [2, '02 · Red at Heart — Kirsch Morello Cherries'],
      [3, '03 · Curls Within — 70% Dark Shavings'],
      [4, '04 · Sealed in Chocolate — Tempered Lid'],
      [5, '05 · Cherry Inside — Slate Snap & Tasting'],
    ];
    for (const [sec, text] of labels) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'menu-chapter-btn';
      btn.textContent = text;
      btn.addEventListener('click', () => {
        this.close();
        this.cb.onJumpSection(sec);
      });
      chapters.appendChild(btn);
    }
    this.bodyEl.appendChild(chapters);

    this.show();
  }

  private show(): void {
    this.openState = true;
    this.root.hidden = false;
    this.root.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      this.root.classList.add('is-open');
    });
  }

  close(): void {
    if (!this.openState) return;
    this.openState = false;
    this.root.classList.remove('is-open');
    this.root.setAttribute('aria-hidden', 'true');
    window.setTimeout(() => {
      if (!this.openState) {
        this.root.hidden = true;
      }
    }, 280);
  }
}
