import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

// The finished sculpture: each ring's tilt and size (same rings as the hero).
const RINGS = [
  { rx: 76, ry: 0, rz: 0, size: 100, band: 12, spread: [-62, -38, -160] },
  { rx: 76, ry: 60, rz: 0, size: 88, band: 10, spread: [58, -30, 80] },
  { rx: 76, ry: 120, rz: 0, size: 76, band: 9, spread: [-48, 44, 120] },
  { rx: 14, ry: 0, rz: 58, size: 60, band: 8, spread: [54, 40, -90] },
];

const CHAPTERS = [
  {
    step: '01',
    title: 'Design',
    text: 'I start in Figma: user flows, screens and accessibility checks, the way I designed InternTrack and SDG Impact Hub.',
  },
  {
    step: '02',
    title: 'Build',
    text: 'Then I build it end to end. React and Next.js on the front, Django or Supabase with PostgreSQL behind it.',
  },
  {
    step: '03',
    title: 'Ship',
    text: 'Tested with Vitest and Playwright, deployed on Vercel and live for real people, like NEXUS and SDG Impact Hub.',
  },
];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// 0 → 1 between a and b, eased
const ramp = (p, a, b) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * A pinned "scrollytelling" section: while it is on screen the page holds
 * still and scrolling drives the story. The rings start apart (Design),
 * click together into the sculpture (Build), then turn and light up (Ship).
 */
export function ScrollStory() {
  const sectionRef = useRef(null);
  const ringRefs = useRef([]);
  const groupRef = useRef(null);
  const [chapter, setChapter] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const draw = (p) => {
      const a = ramp(p, 0.18, 0.55); // how assembled the rings are
      const turn = ramp(p, 0.5, 1); // the final turn
      RINGS.forEach((r, i) => {
        const el = ringRefs.current[i];
        if (!el) return;
        const [x, y, z] = r.spread;
        const k = 1 - a;
        el.style.transform =
          `translate3d(${(x * k).toFixed(2)}%, ${(y * k).toFixed(2)}%, ${(z * k).toFixed(1)}px) ` +
          `rotateZ(${(r.rz * a).toFixed(2)}deg) rotateY(${(r.ry * a).toFixed(2)}deg) rotateX(${(r.rx * a + 8 * k).toFixed(2)}deg)`;
      });
      if (groupRef.current) {
        const scale = 0.78 + 0.22 * a + 0.08 * turn;
        groupRef.current.style.transform = `rotateX(${(-14 * a).toFixed(2)}deg) rotateY(${(200 * turn + 10 * p).toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
      section.style.setProperty('--core', ramp(p, 0.4, 0.62).toFixed(3));
      section.style.setProperty('--glow', ramp(p, 0.6, 0.95).toFixed(3));
      section.style.setProperty('--p', p.toFixed(4));
      setChapter(p < 0.36 ? 0 : p < 0.68 ? 1 : 2);
    };

    if (reduced) {
      draw(0.6);
      return undefined;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      draw(travel > 0 ? clamp(-rect.top / travel) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <section className={`story ${reduced ? 'story--static' : ''}`} ref={sectionRef} aria-labelledby="story-title">
      <div className="story__sticky">
        <div className="container story__inner">
          <div className="story__copy">
            <p className="mono-label story__kicker">From idea to shipped</p>
            <h2 className="story__title" id="story-title">
              How a project <em>comes together</em>
            </h2>
            <ol className="story__chapters">
              {CHAPTERS.map((c, i) => (
                <li key={c.step} className={`story__chapter ${chapter === i ? 'is-active' : ''} ${chapter > i ? 'is-done' : ''}`}>
                  <span className="story__step">{c.step}</span>
                  <span className="story__name">{c.title}</span>
                  <span className="story__text">{c.text}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="story__visual" aria-hidden="true">
            <div className="story__glow" />
            <div className="story__stage">
              <div className="story__group" ref={groupRef}>
                {RINGS.map((r, i) => (
                  <span
                    key={i}
                    ref={(el) => (ringRefs.current[i] = el)}
                    className="sculpture__ring story__ring"
                    style={{ '--size': `${r.size}%`, '--band': `${r.band}%`, '--i': i }}
                  />
                ))}
                <span className="sculpture__core story__core" />
              </div>
            </div>
            <div className="story__progress">
              <span />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
