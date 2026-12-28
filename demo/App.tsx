import { useEffect, useRef, useState } from 'react';
import {
  Brand,
  Button,
  Callout,
  Card,
  Dialog,
  EmptyState,
  IconButton,
  MetricStrip,
  Progress,
  SKINS,
  SegmentedControl,
  StatusPill,
  TextField,
  Toggle,
  getSkinDefinition,
  setAppearance,
} from '../src/react';
import type { AppearanceTheme, SkinId } from '../src/react';
import tokenMapSource from '../tokens.json?raw';
import { ArrowRightIcon, BookIcon, CheckIcon, LayersIcon, MoonIcon, SparkIcon, SunIcon } from './icons';

type Theme = AppearanceTheme;
type StudyMode = 'study' | 'review' | 'spell';

interface ChoiceOption {
  id: string;
  text: string;
}

const choices: ChoiceOption[] = [
  { id: 'A', text: 'to walk without a fixed purpose' },
  { id: 'B', text: 'to speak in a quiet voice' },
  { id: 'C', text: 'to build something carefully' },
  { id: 'D', text: 'to look after a child' },
];

const correctChoice = 'A';

const SKIN_OPTIONS: ReadonlyArray<{ value: SkinId; label: string }> = [
  { value: 'focus', label: 'Focus' },
  { value: 'notion', label: 'Notion' },
  { value: 'grain', label: 'Grain' },
  { value: 'xdf', label: 'XDF' },
];

const SKIN_CARD_META: Record<
  SkinId,
  { eyebrow: string; paletteName: string; swatches: string[] }
> = {
  focus: {
    eyebrow: 'Default skin',
    paletteName: 'Original palette',
    swatches: ['#111827', '#1f2937', '#6366f1', '#818cf8', '#34d399', '#fb7185'],
  },
  notion: {
    eyebrow: 'Second skin · extracted palette',
    paletteName: 'Notion palette',
    swatches: ['#ffffff', '#f6f5f4', '#0075de', '#e6f3fe', '#eadbfa', '#f64932', '#ffb110', '#03c1ba'],
  },
  grain: {
    eyebrow: 'Third skin · extracted palette',
    paletteName: 'Grain palette',
    swatches: ['#fafafa', '#ffffff', '#007a47', '#00b96c', '#ddfbef', '#c9e2f5', '#313232', '#e6e6e6'],
  },
  xdf: {
    eyebrow: 'Fourth skin · brand color pattern',
    paletteName: 'XDF palette',
    swatches: ['#ffffff', '#00695f', '#005256', '#007572', '#35b597', '#ec6c00', '#f39800', '#ffd21e'],
  },
};

function sectionTitle(eyebrow: string, title: string, lead: string) {
  return (
    <div className="fs-section-head">
      <p className="fs-eyebrow">{eyebrow}</p>
      <h2 className="fs-section-head__title">{title}</h2>
      <p className="fs-section-head__lead">{lead}</p>
    </div>
  );
}

function classNames(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ');
}

export function App({
  initialTheme = 'dark',
  initialSkin = 'focus',
}: {
  initialTheme?: Theme;
  initialSkin?: SkinId;
}) {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [skin, setSkin] = useState<SkinId>(initialSkin);
  const [mode, setMode] = useState<StudyMode>('study');
  const [name, setName] = useState('');
  const [autoPlay, setAutoPlay] = useState(true);
  const [sound, setSound] = useState(true);
  const [choice, setChoice] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const copyTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setAppearance(skin, theme);
  }, [skin, theme]);

  useEffect(
    () => () => {
      if (copyTimer.current !== undefined) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  function chooseSkin(next: SkinId) {
    if (next === skin) return;
    setSkin(next);
    setTheme(getSkinDefinition(next).defaultTheme);
  }

  async function copyTokenMap() {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(tokenMapSource);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = tokenMapSource;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.top = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        copied = typeof document.execCommand === 'function' && document.execCommand('copy');
        textarea.remove();
      } catch {
        copied = false;
      }
    }
    setCopyStatus(
      copied
        ? 'Token map copied to clipboard.'
        : 'Could not copy automatically — open tokens.json instead.',
    );
    if (copyTimer.current !== undefined) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyStatus(''), 4000);
  }

  const isCorrect = submitted && choice === correctChoice;
  const activeSkin = getSkinDefinition(skin);
  const isNotionSkin = skin === 'notion';
  const isGrainSkin = skin === 'grain';
  const isXdfSkin = skin === 'xdf';
  const paletteSwatches: Array<[string, string]> = isXdfSkin
    ? [
        ['XDF Green', '#00695f'],
        ['Deep teal', '#005256'],
        ['Fresh teal', '#007572'],
        ['Bright green', '#35b597'],
        ['Orange', '#ec6c00'],
        ['Amber', '#f6ab00'],
      ]
    : isGrainSkin
      ? [
        ['Milk white', 'var(--fs-bg)'],
        ['White', 'var(--fs-panel)'],
        ['Action green', 'var(--fs-accent)'],
        ['Bright green', 'var(--fs-accent-2)'],
        ['Mint', 'var(--fs-accent-deep)'],
        ['Ice edge', 'var(--fs-info-line)'],
      ]
    : isNotionSkin
      ? [
        ['Paper', 'var(--fs-bg)'],
        ['Feature panel', 'var(--fs-panel)'],
        ['Action blue', 'var(--fs-accent)'],
        ['Teal', 'var(--fs-success)'],
        ['Portrait red', 'var(--fs-danger)'],
        ['Hairline', 'var(--fs-line)'],
      ]
        : [
          ['Background', 'var(--fs-bg)'],
          ['Panel', 'var(--fs-panel)'],
          ['Indigo', 'var(--fs-accent)'],
          ['Mint', 'var(--fs-success)'],
          ['Rose', 'var(--fs-danger)'],
          ['Line', 'var(--fs-line-strong)'],
        ];
  const heroLead = isXdfSkin
    ? theme === 'dark'
      ? 'XDF Night — a dark companion built from the XDF palette, with deep pine and teal grounds, bright XDF green and warm orange-yellow accents.'
      : 'An XDF brand color skin — standard XDF Green, six fresh green-to-teal shades and six warm orange-to-yellow accent colors.'
    : isGrainSkin
      ? theme === 'dark'
        ? 'The dark companion built from the Grain palette — charcoal ink, mint glow, action green and cool ice accents.'
        : 'A mint-lit color skin drawn from the Grain reference — milk-white fields, graphite type, action green and cool ice accents.'
      : isNotionSkin
        ? theme === 'dark'
          ? 'The dark companion built from the Notion palette — ink and ultramarine grounds, action blue and pastel accents.'
          : 'A paper-bright color skin drawn from the Notion reference — white and warm-gray fields, ink type, action blue and pastel accents.'
        : 'A dark-first design system for calm learning products — deep indigo surfaces, clear warm feedback and just enough glow to make the next step feel close.';

  return (
    <div className="fs-app">
      <header className="fs-topbar">
        <Brand className="fs-topbar__brand" />
        <nav className="fs-toolbar" aria-label="Showcase sections">
          <a className="fs-toolbar__link" href="#skins">
            Skins
          </a>
          <a className="fs-toolbar__link" href="#foundations">
            Foundations
          </a>
          <a className="fs-toolbar__link" href="#components">
            Components
          </a>
          <a className="fs-toolbar__link" href="#patterns">
            Patterns
          </a>
          <a className="fs-toolbar__link" href="#usage">
            Usage
          </a>
        </nav>
        <div className="fs-topbar__actions">
          <SegmentedControl
            label="Skin"
            hideLabel
            className="demo-skin-control"
            options={SKIN_OPTIONS}
            value={skin}
            onChange={chooseSkin}
          />
          <IconButton
            label={`Switch to ${activeSkin.themes[theme === 'dark' ? 'light' : 'dark']} theme`}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </IconButton>
          <Button onClick={() => setDialogOpen(true)}>Preview dialog</Button>
        </div>
      </header>

      <main className="fs-container demo-main">
        <section className="fs-hero" aria-labelledby="demo-title">
          <span className="fs-hero__pill">
            <span className="fs-hero__dot" aria-hidden="true" />
            Focus Study UI · v0.4 · {activeSkin.label}
          </span>
          <h1 id="demo-title" className="fs-hero__title">
            Make focus feel inviting.
          </h1>
          <p className="fs-hero__lead">{heroLead}</p>
          <div className="fs-hero__actions">
            <a className="fs-btn fs-btn--primary fs-btn--lg" href="#patterns">
              <span className="fs-btn__content">
                Explore patterns
                <ArrowRightIcon />
              </span>
            </a>
            <a className="fs-btn fs-btn--ghost fs-btn--lg" href="#foundations">
              <span className="fs-btn__content">See the tokens</span>
            </a>
          </div>
          <p className="demo-hero-note">
            Four skins · semantic tokens · CSS primitives · React components · portable DSH skill
          </p>
        </section>

        <section aria-label="Design system at a glance">
          <MetricStrip
            ariaLabel="Focus Study UI at a glance"
            items={[
              { label: 'Design tokens', value: '100+' },
              { label: 'Primitives', value: '14' },
              { label: 'Skins', value: '4' },
              { label: 'Color modes', value: '8' },
            ]}
          />
        </section>

        <section id="skins" className="fs-section" aria-label="Skins">
          {sectionTitle(
            'Skins',
            'Four skins, one study desk.',
            'A skin swaps the color pattern — paper, ink, mint, XDF green and warm orange-yellow — while spacing, type and motion stay consistent. Switch here or from the top bar.',
          )}
          <div className="fs-grid fs-grid--2 demo-grid demo-skin-grid">
            {SKINS.map((item) => {
              const active = skin === item.id;
              const meta = SKIN_CARD_META[item.id];
              return (
                <Card
                  key={item.id}
                  className={classNames('demo-skin-card', active && 'demo-skin-card--active')}
                >
                  <div className="fs-card__head">
                    <div>
                      <p className="fs-eyebrow">{meta.eyebrow}</p>
                      <h3 className="fs-card__title">{item.label}</h3>
                    </div>
                    <StatusPill tone={active ? 'success' : 'neutral'}>
                      {active ? 'Active' : meta.paletteName}
                    </StatusPill>
                  </div>
                  <p className="fs-card__lead">{item.description}</p>
                  <div className="demo-skin-swatches" aria-hidden="true">
                    {meta.swatches.map((color) => (
                      <span
                        key={color}
                        className="demo-skin-swatch"
                        style={{ background: color }}
                      />
                    ))}
                  </div>
                  <div className="fs-row demo-skin-meta">
                    <span className="fs-pill fs-pill--neutral">{item.themes.light}</span>
                    <span className="fs-pill fs-pill--neutral">{item.themes.dark}</span>
                    <Button variant="ghost" onClick={() => chooseSkin(item.id)} disabled={active}>
                      {active ? 'Current skin' : `Use ${item.label}`}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        <section id="foundations" className="fs-section" aria-labelledby="foundations-title">
          {sectionTitle(
            'Foundations',
            'Tokens that carry the mood.',
            'Every surface, border and glow resolves through a small set of semantic variables. Change the tokens, and the whole room changes with them.',
          )}
          <div className="fs-grid fs-grid--2 demo-grid">
            <Card>
              <div className="fs-card__head">
                <h2 id="foundations-title" className="fs-card__title">
                  Palette
                </h2>
                <StatusPill tone="info">{activeSkin.themes[theme]}</StatusPill>
              </div>
              <div className="demo-palette" aria-label="Palette swatches">
                {paletteSwatches.map(([label, color]) => (
                  <div className="demo-swatch" key={label}>
                    <span className="demo-swatch__chip" style={{ background: color }} aria-hidden="true" />
                    <span className="demo-swatch__label">{label}</span>
                  </div>
                ))}
              </div>
              <p className="demo-note">
                {isXdfSkin
                  ? 'XDF Green is the standard brand color pattern. Toggle the theme to see XDF Night, the dark companion built from the XDF green/teal and orange/yellow spectrum.'
                  : isGrainSkin
                    ? 'Grain Mint is the signature light mode. Toggle the theme to see Grain Night, the dark companion built from graphite ink, mint light and cool ice accents.'
                    : isNotionSkin
                      ? 'Notion Paper is the signature light mode. Toggle the theme to see Notion Ink, the dark companion built from the reference’s ink, ultramarine and pastel accents.'
                      : 'The light theme is the same structure with a warm near-white stage, violet text accents and softer violet-tinted shadows.'}
              </p>
            </Card>
            <Card>
              <div className="fs-card__head">
                <h2 className="fs-card__title">Type and rhythm</h2>
                <StatusPill tone="success">Clear</StatusPill>
              </div>
              <p className="fs-eyebrow">Display</p>
              <p className="fs-display demo-type-display">Study, gently.</p>
              <p className="fs-lead demo-type-lead">
                A calm, confident voice for page titles — paired with compact labels and readable
                supporting copy.
              </p>
              <div className="fs-row demo-type-meta">
                <span className="fs-pill fs-pill--neutral">Eyebrow / 11</span>
                <span className="fs-pill fs-pill--neutral">Body / 14.5</span>
                <span className="fs-pill fs-pill--neutral">Mono / 14</span>
              </div>
            </Card>
          </div>
        </section>

        <section id="components" className="fs-section" aria-labelledby="components-title">
          {sectionTitle(
            'Components',
            'Primitives with a point of view.',
            'Buttons, fields, switches and progress bars share the same radius, focus treatment and surface language — so a new screen feels native immediately.',
          )}
          <div className="fs-grid fs-grid--2 demo-grid">
            <Card>
              <div className="fs-card__head">
                <h2 id="components-title" className="fs-card__title">
                  Controls
                </h2>
                <StatusPill tone="info">Interactive</StatusPill>
              </div>
              <div className="fs-stack demo-controls">
                <div className="fs-row demo-button-row">
                  <Button>Primary</Button>
                  <Button variant="muted">Muted</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                  <Button loading>Working</Button>
                </div>

                <SegmentedControl
                  label="Session mode"
                  options={[
                    { value: 'study', label: 'Study' },
                    { value: 'review', label: 'Review' },
                    { value: 'spell', label: 'Spell' },
                  ]}
                  value={mode}
                  onChange={setMode}
                />

                <TextField
                  label="Learner name"
                  placeholder="What should the desk call you?"
                  hint="A small, friendly piece of context for the study card."
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />

                <div className="fs-stack demo-toggles">
                  <Toggle
                    label="Auto-play pronunciation"
                    hint="Speak the prompt once when a new question appears."
                    checked={autoPlay}
                    onCheckedChange={setAutoPlay}
                  />
                  <Toggle
                    label="Sound effects"
                    hint="Feedback and game sounds only. Word audio is a separate control."
                    checked={sound}
                    onCheckedChange={setSound}
                  />
                </div>

                <Progress label="Today's focus" value={7} max={10} />
              </div>
            </Card>

            <Card className="demo-auth-card">
              <div className="fs-stack">
                <div className="fs-row demo-auth-top">
                  <Brand />
                  <StatusPill tone="success">
                    <CheckIcon />
                    Synced
                  </StatusPill>
                </div>
                <div>
                  <p className="fs-eyebrow">Welcome back</p>
                  <h2 className="demo-auth-title">Pick up where you left off.</h2>
                  <p className="fs-lead demo-auth-lead">
                    A quiet account screen with just enough context to feel personal.
                  </p>
                </div>
                <TextField label="Username" placeholder="Your username" />
                <TextField label="Password" type="password" placeholder="Your password" />
                <Button block size="lg">
                  Continue studying
                  <ArrowRightIcon />
                </Button>
                <div className="fs-row demo-auth-foot">
                  <span>New here?</span>
                  <a className="demo-link" href="#components">
                    Create an account
                  </a>
                </div>
              </div>
            </Card>
          </div>
        </section>

        <section id="patterns" className="fs-section" aria-labelledby="patterns-title">
          {sectionTitle(
            'Patterns',
            'A study desk, not a dashboard.',
            'The signature composition: one clear question, generous answer rows, calm state feedback and a sense that progress is moving quietly in the background.',
          )}
          <div className="fs-grid fs-grid--2 demo-grid">
            <Card>
              <div className="fs-card__head">
                <div>
                  <p className="fs-eyebrow">Question 3 of 10</p>
                  <h2 id="patterns-title" className="fs-card__title">
                    What does “wander” mean?
                  </h2>
                </div>
                <StatusPill tone="info">{activeSkin.themes[theme]}</StatusPill>
              </div>
              <div className="fs-stack">
                {choices.map((item) => {
                  const state =
                    item.id === choice
                      ? submitted
                        ? item.id === correctChoice
                          ? 'correct'
                          : 'wrong'
                        : 'selected'
                      : submitted && item.id === correctChoice
                        ? 'correct'
                        : null;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={classNames('fs-choice', state && `fs-choice--${state}`)}
                      onClick={() => {
                        if (!submitted) setChoice(item.id);
                      }}
                      disabled={submitted}
                      aria-pressed={choice === item.id}
                    >
                      <span className="fs-choice__letter">{item.id}</span>
                      <span className="fs-choice__text">{item.text}</span>
                    </button>
                  );
                })}
                <div className="fs-row demo-pattern-actions">
                  <Button onClick={() => setSubmitted(true)} disabled={!choice || submitted}>
                    Check answer
                  </Button>
                  {submitted ? (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setChoice(null);
                        setSubmitted(false);
                      }}
                    >
                      Try again
                    </Button>
                  ) : null}
                </div>
                {submitted ? (
                  <Callout
                    tone={isCorrect ? 'success' : 'danger'}
                    heading={isCorrect ? 'Correct — calm and clear.' : 'Not quite yet.'}
                    role="status"
                  >
                    {isCorrect
                      ? 'The walk without a fixed purpose is the right one. The feedback stays clear and close, without competing with the next step.'
                      : 'The correct answer is A. The interface keeps the correction close without making a scene.'}
                  </Callout>
                ) : null}
                <Callout tone="info" heading="Review round">
                  Missed words come back after the first pass. The official score stays anchored to
                  the first attempt, while the review is acknowledged separately.
                </Callout>
              </div>
            </Card>

            <div className="fs-stack">
              <Card>
                <div className="fs-card__head">
                  <h2 className="fs-card__title">Quiet progress</h2>
                  <StatusPill tone="success">
                    <CheckIcon />
                    On track
                  </StatusPill>
                </div>
                <div className="fs-stack">
                  <Progress label="Weekly rhythm" value={5} max={7} />
                  <Progress label="Accuracy" value={86} max={100} tone="success" />
                  <div className="fs-row">
                    <StatusPill tone="success">Learned 86%</StatusPill>
                    <StatusPill tone="info">Review 12</StatusPill>
                    <StatusPill tone="neutral">New 34</StatusPill>
                  </div>
                  <Callout tone="neutral" heading="A softer kind of streak">
                    Keep the cues small: a tint, a line of copy, a mark that gives the eye
                    somewhere to rest.
                  </Callout>
                </div>
              </Card>
              <Card soft>
                <EmptyState
                  title="Nothing due right now"
                  icon={<BookIcon />}
                >
                  The review queue is clear. A quiet empty state is part of the design, not an
                  afterthought.
                </EmptyState>
              </Card>
            </div>
          </div>
        </section>

        <section id="usage" className="fs-section" aria-labelledby="usage-title">
          {sectionTitle(
            'Usage',
            'Use it anywhere.',
            'The package ships semantic CSS for plain HTML and a typed React surface for app screens. The same tokens drive both.',
          )}
          <div className="fs-grid fs-grid--2 demo-grid">
            <Card>
              <div className="fs-card__head">
                <h2 id="usage-title" className="fs-card__title">
                  In a new project
                </h2>
                <StatusPill tone="info">CSS + React</StatusPill>
              </div>
              <p className="demo-note">
                Import the stylesheet once, then use the components. For plain HTML, use the class
                names directly.
              </p>
              <pre className="demo-code">
                <code>{`import 'focus-study-ui/styles.css';
import { Button, Card, setAppearance } from 'focus-study-ui';

setAppearance('notion', 'light');

<Card>
  <Button>Start a session</Button>
</Card>`}</code>
              </pre>
              <pre className="demo-code demo-code--small">
                <code>{`<button class="fs-btn fs-btn--primary">
  Start a session
</button>`}</code>
              </pre>
              <div className="fs-row">
                <Button variant="ghost" onClick={copyTokenMap}>
                  Copy token map
                </Button>
                <span className="demo-link-group">
                  <a
                    className="demo-link"
                    href="https://github.com/zhouxinyu777/Focus-Study-UI/blob/main/spec.md"
                    target="_blank"
                    rel="noreferrer"
                  >
                    spec.md
                  </a>
                  {' · '}
                  <a
                    className="demo-link"
                    href="https://github.com/zhouxinyu777/Focus-Study-UI/blob/main/tokens.json"
                    target="_blank"
                    rel="noreferrer"
                  >
                    tokens.json
                  </a>
                  {' · '}
                  <a
                    className="demo-link"
                    href="https://github.com/zhouxinyu777/Focus-Study-UI/tree/main/skill/focus-study-ui"
                    target="_blank"
                    rel="noreferrer"
                  >
                    skill/
                  </a>
                </span>
              </div>
              {copyStatus ? (
                <p className="demo-copy-status" role="status">
                  {copyStatus}
                </p>
              ) : null}
            </Card>
            <Card className="demo-principles">
              <div className="fs-card__head">
                <h2 className="fs-card__title">Three principles</h2>
                <StatusPill tone="success">The brief</StatusPill>
              </div>
              <div className="fs-stack">
                <div className="demo-principle">
                  <span className="demo-principle__icon">
                    <LayersIcon />
                  </span>
                  <div>
                    <h3>Calm depth</h3>
                    <p>Layered surfaces, one accent, borders that whisper.</p>
                  </div>
                </div>
                <div className="demo-principle">
                  <span className="demo-principle__icon">
                    <SparkIcon />
                  </span>
                  <div>
                    <h3>Clear focus</h3>
                    <p>One thing to answer next. Everything else steps back.</p>
                  </div>
                </div>
                <div className="demo-principle">
                  <span className="demo-principle__icon">
                    <CheckIcon />
                  </span>
                  <div>
                    <h3>Quiet feedback</h3>
                    <p>Warm success, honest correction, motion only where it helps.</p>
                  </div>
                </div>
              </div>
              <div className="fs-row demo-principles__foot">
                <StatusPill tone="neutral">Four skins</StatusPill>
                <StatusPill tone="neutral">Dark / light</StatusPill>
                <StatusPill tone="neutral">Reduced motion</StatusPill>
              </div>
            </Card>
          </div>
        </section>
      </main>

      <footer className="demo-footer">
        <div className="fs-container demo-footer__inner">
          <Brand />
          <p className="demo-footer__note">
            Focus Study UI · CSS tokens, framework-agnostic primitives and React components for
            focused learning products.
          </p>
          <a className="demo-link" href="#demo-title">
            Back to top
          </a>
        </div>
      </footer>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Make room for focus."
        lead="A first look at the Focus Study UI dialog: glassy backdrop, confident title and a clear next action."
        actions={
          <>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
              Not now
            </Button>
            <Button onClick={() => setDialogOpen(false)}>
              Start a session
            </Button>
          </>
        }
      >
        <div className="fs-row">
          <StatusPill tone="info">Preview</StatusPill>
          <StatusPill tone="success">Ready</StatusPill>
        </div>
        <p className="demo-note">
          Dialogs use the native dialog element, preserve the same token system and stay usable at
          phone widths.
        </p>
      </Dialog>
    </div>
  );
}
