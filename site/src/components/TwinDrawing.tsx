import { useEffect, useRef } from 'react';

const SKIN = '#f2c3a0', SHADE = '#dfa27f', HAIR = '#1b171c', SHIRT = '#241b33', DARK = '#150f20', LIGHT = '#3a2d52';

/** Flat drawing of Benjamin, shown while the 3D model loads and where WebGL is missing. */
export default function TwinDrawing({ talking }: { talking: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const pupils = useRef<SVGGElement>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const look = (e: PointerEvent) => {
      const box = svg.current!.getBoundingClientRect();
      const dx = e.clientX - (box.left + box.width / 2), dy = e.clientY - (box.top + box.height * 0.45);
      const far = Math.max(Math.hypot(dx, dy), 160);
      pupils.current!.style.transform = `translate(${(dx / far) * 5}px, ${(dy / far) * 3.5}px)`;
    };
    addEventListener('pointermove', look, { passive: true });
    return () => removeEventListener('pointermove', look);
  }, []);

  return (
    <svg ref={svg} className="twin" viewBox="20 -20 380 380" role="img" aria-label="Illustration of Benjamin, smiling and waving, with short black hair and a black polo shirt">
      {/* waving arm, behind the body */}
      <g className="wave">
        <path d="M330 330L358 232" stroke={SKIN} strokeWidth="32" strokeLinecap="round" />
        <path d="M343 204l-9-34M356 200l-1-40M369 203l8-36M379 212l15-27" stroke={SKIN} strokeWidth="13" strokeLinecap="round" />
        <path d="M343 222l-20-15" stroke={SKIN} strokeWidth="13" strokeLinecap="round" />
        <circle cx="360" cy="218" r="24" fill={SKIN} />
        <path d="M349 224q11 8 22 1" stroke={SHADE} strokeWidth="3" strokeLinecap="round" fill="none" />
      </g>
      {/* polo shirt */}
      <path d="M44 360C46 306 66 284 112 272L164 256H236L288 272C330 283 352 304 356 360z" fill={SHIRT} />
      <path d="M288 272C330 283 352 304 356 360H306C308 326 304 296 288 272z" fill={DARK} />
      <path d="M98 360C98 340 96 326 90 314" stroke={DARK} strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* neck */}
      <path d="M168 214H232V258C232 274 214 292 200 300C186 292 168 274 168 258z" fill={SKIN} />
      <path d="M168 226C182 246 218 246 232 226V244C216 262 184 262 168 244z" fill={SHADE} />
      {/* collar, placket and buttons */}
      <path d="M189 292H211V346H189z" fill={LIGHT} />
      <circle cx="200" cy="310" r="3.6" fill={DARK} /><circle cx="200" cy="330" r="3.6" fill={DARK} />
      <path d="M166 242C150 250 140 260 136 274L172 308L200 298C184 286 172 268 166 242z" fill={LIGHT} />
      <path d="M234 242C250 250 260 260 264 274L228 308L200 298C216 286 228 268 234 242z" fill={LIGHT} />
      <g className="head">
        {/* ears and face */}
        <ellipse cx="133" cy="160" rx="12" ry="19" fill={SHADE} /><ellipse cx="267" cy="160" rx="12" ry="19" fill={SHADE} />
        <path d="M136 118C136 84 162 68 200 68S264 84 264 118V166C264 208 234 238 200 238S136 208 136 166z" fill={SKIN} />
        <ellipse cx="158" cy="184" rx="15" ry="9" fill="#ee9f86" opacity=".55" /><ellipse cx="242" cy="184" rx="15" ry="9" fill="#ee9f86" opacity=".55" />
        {/* hair: short sides, textured top, fringe swept across */}
        <path d="M134 150C124 120 124 92 138 74C142 62 156 50 170 50L176 40L190 46L202 36L214 44L230 40L236 50C254 54 266 66 268 80C276 98 274 126 266 150C262 138 260 126 257 114C250 110 244 104 240 96C226 102 208 102 192 96L184 108L176 98L164 114L158 104C150 112 144 124 142 134C140 140 137 146 134 150z" fill={HAIR} />
        <path d="M172 62C186 54 204 52 222 58M158 78C166 70 176 66 186 66M226 68C238 70 248 78 252 88" stroke="#453d4a" strokeWidth="4" strokeLinecap="round" fill="none" />
        {/* brows */}
        <path d="M155 140C163 133 175 132 185 136M215 136C225 132 237 133 245 140" stroke={HAIR} strokeWidth="6.5" strokeLinecap="round" fill="none" />
        {/* eyes */}
        <g className="eyes">
          <ellipse cx="171" cy="157" rx="12" ry="8.5" fill="#fff" /><ellipse cx="229" cy="157" rx="12" ry="8.5" fill="#fff" />
          <g ref={pupils}>
            <circle cx="171" cy="157" r="6.5" fill="#2a1d18" /><circle cx="229" cy="157" r="6.5" fill="#2a1d18" />
            <circle cx="173.5" cy="154.5" r="2" fill="#fff" /><circle cx="231.5" cy="154.5" r="2" fill="#fff" />
          </g>
          <path d="M158 154C163 147 178 146 184 153M216 153C222 146 237 147 242 154" stroke={HAIR} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </g>
        {/* nose and smile */}
        <path d="M191 181C195 186 205 186 209 181" stroke={SHADE} strokeWidth="5" strokeLinecap="round" fill="none" />
        <g className="mouth" key={talking}>
          <path d="M174 199C188 203 212 203 226 199C223 217 212 224 200 224S177 217 174 199z" fill="#7d2b2b" />
          <path d="M178 200.500C190 204 210 204 222 200.500C221 206 219 209 217 211C206 214 194 214 183 211C181 209 179 206 178 200.500z" fill="#fff" />
        </g>
      </g>
    </svg>
  );
}
