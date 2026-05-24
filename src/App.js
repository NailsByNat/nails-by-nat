import { useState, useEffect, useRef } from "react";

const C = {
  bg:       "#F5EFE6",
  surface:  "#EDE5D8",
  card:     "#FBF7F2",
  border:   "#E0D4C0",
  text:     "#2A1F14",
  muted:    "#9A8878",
  gold:     "#C9A84C",
  gold2:    "#E8C87A",
  champagne:"#F0E0C0",
  pink:     "#F0A0C0",
  irid1:    "#B8A8E8",
  irid2:    "#A8D8E8",
  irid3:    "#E8A8C8",
  irid4:    "#C8E8D8",
  silver:   "#D0D8E8",
};

// ── IRIDESCENT BUBBLE BACKGROUND ────────────────────────
function BubbleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // bubble colors — iridescent holographic palette
    const iridColors = [
      ["rgba(240,160,192,", "rgba(184,168,232,"],  // pink → lavender
      ["rgba(168,216,232,", "rgba(200,232,216,"],  // sky → mint
      ["rgba(232,168,200,", "rgba(240,200,120,"],  // rose → gold
      ["rgba(184,168,232,", "rgba(168,216,232,"],  // lavender → sky
      ["rgba(200,232,216,", "rgba(240,160,192,"],  // mint → pink
      ["rgba(240,200,120,", "rgba(184,168,232,"],  // gold → lavender
      ["rgba(208,216,232,", "rgba(232,168,200,"],  // silver → rose
      ["rgba(255,220,240,", "rgba(200,220,255,"],  // blush → periwinkle
    ];

    // create bubbles — mix of sizes
    const bubbles = Array.from({ length: 55 }, (_, i) => {
      const isFloating = Math.random() > 0.42;
      const size = i < 8
        ? 80 + Math.random() * 120   // big ones
        : i < 25
          ? 30 + Math.random() * 60  // medium
          : 8 + Math.random() * 28;  // tiny

      return {
        x:          Math.random() * window.innerWidth,
        y:          Math.random() * window.innerHeight,
        r:          size / 2,
        speed:      isFloating ? 0.15 + Math.random() * 0.35 : 0,
        drift:      (Math.random() - 0.5) * 0.3,
        opacity:    0.18 + Math.random() * 0.28,
        colorPair:  iridColors[Math.floor(Math.random() * iridColors.length)],
        phase:      Math.random() * Math.PI * 2,  // for shimmer
        shimmerSpd: 0.008 + Math.random() * 0.012,
        floating:   isFloating,
        wobble:     (Math.random() - 0.5) * 0.4,
        wobblePhase:Math.random() * Math.PI * 2,
      };
    });

    let frame = 0;
    let animId;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame++;

      bubbles.forEach(b => {
        // animate floating bubbles
        if (b.floating) {
          b.y -= b.speed;
          b.x += b.drift + Math.sin(frame * 0.01 + b.wobblePhase) * b.wobble;
          if (b.y + b.r < 0) {
            b.y = canvas.height + b.r;
            b.x = Math.random() * canvas.width;
          }
          if (b.x < -b.r) b.x = canvas.width + b.r;
          if (b.x > canvas.width + b.r) b.x = -b.r;
        }

        // shimmer phase
        b.phase += b.shimmerSpd;
        const shimmer = (Math.sin(b.phase) + 1) / 2; // 0 to 1

        const op = b.opacity;
        const [c1base, c2base] = b.colorPair;

        // outer glow
        const glow = ctx.createRadialGradient(b.x, b.y, b.r * 0.6, b.x, b.y, b.r * 1.4);
        glow.addColorStop(0, c1base + "0)");
        glow.addColorStop(1, c1base + (op * 0.15).toFixed(2) + ")");
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();

        // main bubble body — iridescent gradient that shifts
        const grad = ctx.createRadialGradient(
          b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.05,
          b.x, b.y, b.r
        );
        const blendOp = (op * (0.6 + shimmer * 0.4)).toFixed(2);
        const c2Op    = (op * (0.5 + (1-shimmer) * 0.4)).toFixed(2);
        grad.addColorStop(0,   "rgba(255,255,255," + (op * 0.55).toFixed(2) + ")");
        grad.addColorStop(0.25, c1base + blendOp + ")");
        grad.addColorStop(0.6,  c2base + c2Op + ")");
        grad.addColorStop(1,   "rgba(255,255,255," + (op * 0.08).toFixed(2) + ")");

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // bubble rim — thin iridescent stroke
        const rimGrad = ctx.createLinearGradient(b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r);
        rimGrad.addColorStop(0,   c1base + (op * 0.7).toFixed(2) + ")");
        rimGrad.addColorStop(0.5, "rgba(255,255,255," + (op * 0.9).toFixed(2) + ")");
        rimGrad.addColorStop(1,   c2base + (op * 0.6).toFixed(2) + ")");
        ctx.strokeStyle = rimGrad;
        ctx.lineWidth   = Math.max(0.8, b.r * 0.045);
        ctx.stroke();

        // main highlight — top left
        const hl = ctx.createRadialGradient(
          b.x - b.r * 0.38, b.y - b.r * 0.42, 0,
          b.x - b.r * 0.28, b.y - b.r * 0.32, b.r * 0.42
        );
        hl.addColorStop(0, "rgba(255,255,255,0.85)");
        hl.addColorStop(0.5, "rgba(255,255,255,0.3)");
        hl.addColorStop(1, "rgba(255,255,255,0)");
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = hl;
        ctx.fill();

        // small secondary highlight — bottom right
        if (b.r > 12) {
          const hl2 = ctx.createRadialGradient(
            b.x + b.r * 0.32, b.y + b.r * 0.35, 0,
            b.x + b.r * 0.32, b.y + b.r * 0.35, b.r * 0.22
          );
          hl2.addColorStop(0, "rgba(255,255,255,0.45)");
          hl2.addColorStop(1, "rgba(255,255,255,0)");
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = hl2;
          ctx.fill();
        }

        // tiny sparkle dot on large bubbles
        if (b.r > 30) {
          const sparkOp = 0.5 + shimmer * 0.5;
          ctx.beginPath();
          ctx.arc(b.x - b.r * 0.42, b.y - b.r * 0.46, b.r * 0.06, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${sparkOp.toFixed(2)})`;
          ctx.fill();
        }
      });

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0, left: 0,
        width: "100%", height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}

// ── IRIDESCENT SVG DEFS ──────────────────────────────────
function IridGradients() {
  return (
    <svg width="0" height="0" style={{ position:"absolute" }}>
      <defs>
        <linearGradient id="irid-main" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor={C.pink} /><stop offset="25%" stopColor={C.irid1} />
          <stop offset="50%"  stopColor={C.irid2} /><stop offset="75%" stopColor={C.irid3} />
          <stop offset="100%" stopColor={C.irid4} />
        </linearGradient>
        <linearGradient id="drip-irid" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor={C.pink}  stopOpacity="0.9" />
          <stop offset="30%"  stopColor={C.irid1} stopOpacity="0.88" />
          <stop offset="60%"  stopColor={C.irid2} stopOpacity="0.85" />
          <stop offset="100%" stopColor={C.irid3} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="drip-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={C.gold} stopOpacity="0.9" />
          <stop offset="100%" stopColor={C.gold2} stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="drip-rose" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={C.irid3} stopOpacity="0.9" />
          <stop offset="100%" stopColor={C.pink} stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="drip-mint" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={C.irid2} stopOpacity="0.88" />
          <stop offset="100%" stopColor={C.irid4} stopOpacity="0.82" />
        </linearGradient>
        <linearGradient id="drip-lav" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={C.irid1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={C.silver} stopOpacity="0.82" />
        </linearGradient>
        <linearGradient id="shine-white" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.7)" />
          <stop offset="40%" stopColor="rgba(255,255,255,0.2)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// ── NAIL DRIP ────────────────────────────────────────────
function NailDrip({ x, blobW=72, blobH=40, s1H=180, s1W=24, s2H=110, s2W=16, s2X=20, gradId="drip-irid", bulb1R=18, bulb2R=11 }) {
  const uid = `d${x}${gradId}${blobW}`.replace(/[^a-z0-9]/gi,"");
  const hw  = s1W / 2;
  return (
    <g transform={`translate(${x},0)`}>
      <defs>
        <filter id={`sh${uid}`}>
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="rgba(180,140,80,0.2)" />
        </filter>
      </defs>
      <ellipse cx={0} cy={0} rx={blobW/2} ry={blobH*0.68} fill={`url(#${gradId})`} filter={`url(#sh${uid})`} />
      <ellipse cx={0} cy={0} rx={blobW/2} ry={blobH*0.68} fill="none" stroke={C.gold} strokeWidth="1.2" strokeOpacity="0.55" />
      <ellipse cx={-blobW*0.14} cy={-blobH*0.2} rx={blobW*0.26} ry={blobH*0.2} fill="url(#shine-white)" />
      <circle cx={blobW*0.18} cy={-blobH*0.28} r={3} fill="#fff" opacity={0.9} />
      <circle cx={blobW*0.18} cy={-blobH*0.28} r={5} fill="#fff" opacity={0.22} />
      <path d={`M${-hw} ${blobH*0.38} Q${-hw-5} ${s1H*0.38} ${-hw*0.45} ${s1H*0.75} Q${0} ${s1H*0.9} ${hw*0.45} ${s1H*0.75} Q${hw+5} ${s1H*0.38} ${hw} ${blobH*0.38} Z`} fill={`url(#${gradId})`} filter={`url(#sh${uid})`} />
      <path d={`M${-hw} ${blobH*0.38} Q${-hw-5} ${s1H*0.38} ${-hw*0.45} ${s1H*0.75} Q${0} ${s1H*0.9} ${hw*0.45} ${s1H*0.75} Q${hw+5} ${s1H*0.38} ${hw} ${blobH*0.38} Z`} fill="url(#shine-white)" opacity={0.4} />
      <path d={`M${-hw} ${blobH*0.38} Q${-hw-5} ${s1H*0.38} ${-hw*0.45} ${s1H*0.75} Q${0} ${s1H*0.9} ${hw*0.45} ${s1H*0.75} Q${hw+5} ${s1H*0.38} ${hw} ${blobH*0.38} Z`} fill="none" stroke={C.gold} strokeWidth="0.8" strokeOpacity="0.4" />
      <circle cx={0} cy={s1H+bulb1R*0.82} r={bulb1R} fill={`url(#${gradId})`} filter={`url(#sh${uid})`} />
      <circle cx={0} cy={s1H+bulb1R*0.82} r={bulb1R} fill="none" stroke={C.gold} strokeWidth="0.8" strokeOpacity="0.45" />
      <ellipse cx={-bulb1R*0.26} cy={s1H+bulb1R*0.42} rx={bulb1R*0.32} ry={bulb1R*0.22} fill="rgba(255,255,255,0.58)" />
      <path d={`M${s2X-s2W/2} ${blobH*0.55} Q${s2X-s2W/2-3} ${s2H*0.48} ${s2X-s2W*0.28} ${s2H*0.84} Q${s2X} ${s2H*0.96} ${s2X+s2W*0.28} ${s2H*0.84} Q${s2X+s2W/2+3} ${s2H*0.48} ${s2X+s2W/2} ${blobH*0.55} Z`} fill={`url(#${gradId})`} opacity={0.85} />
      <circle cx={s2X} cy={s2H+bulb2R*0.82} r={bulb2R} fill={`url(#${gradId})`} opacity={0.9} />
      <ellipse cx={s2X-bulb2R*0.25} cy={s2H+bulb2R*0.42} rx={bulb2R*0.28} ry={bulb2R*0.2} fill="rgba(255,255,255,0.52)" />
    </g>
  );
}

// ── HERO DRIP BAR ─────────────────────────────────────────
function HeroDripBar() {
  const drips = [
    { x:45,   blobW:82,  blobH:44, s1H:200, s1W:28, s2H:125, s2W:18, s2X:24,  gradId:"drip-irid", bulb1R:21, bulb2R:13 },
    { x:128,  blobW:62,  blobH:33, s1H:135, s1W:20, s2H:88,  s2W:14, s2X:17,  gradId:"drip-rose", bulb1R:16, bulb2R:10 },
    { x:202,  blobW:92,  blobH:50, s1H:245, s1W:32, s2H:155, s2W:22, s2X:28,  gradId:"drip-lav",  bulb1R:24, bulb2R:15 },
    { x:308,  blobW:58,  blobH:31, s1H:115, s1W:18, s2H:75,  s2W:12, s2X:15,  gradId:"drip-gold", bulb1R:14, bulb2R:9  },
    { x:378,  blobW:86,  blobH:46, s1H:215, s1W:29, s2H:135, s2W:20, s2X:25,  gradId:"drip-irid", bulb1R:22, bulb2R:14 },
    { x:478,  blobW:70,  blobH:38, s1H:162, s1W:23, s2H:104, s2W:16, s2X:20,  gradId:"drip-mint", bulb1R:18, bulb2R:11 },
    { x:562,  blobW:96,  blobH:52, s1H:265, s1W:34, s2H:168, s2W:23, s2X:29,  gradId:"drip-rose", bulb1R:26, bulb2R:16 },
    { x:672,  blobW:60,  blobH:32, s1H:122, s1W:19, s2H:80,  s2W:13, s2X:16,  gradId:"drip-lav",  bulb1R:15, bulb2R:9  },
    { x:745,  blobW:88,  blobH:47, s1H:228, s1W:30, s2H:143, s2W:21, s2X:26,  gradId:"drip-gold", bulb1R:22, bulb2R:14 },
    { x:848,  blobW:66,  blobH:35, s1H:148, s1W:22, s2H:96,  s2W:15, s2X:19,  gradId:"drip-irid", bulb1R:17, bulb2R:11 },
    { x:928,  blobW:80,  blobH:43, s1H:192, s1W:26, s2H:120, s2W:18, s2X:22,  gradId:"drip-mint", bulb1R:20, bulb2R:13 },
    { x:1022, blobW:56,  blobH:30, s1H:108, s1W:17, s2H:70,  s2W:11, s2X:14,  gradId:"drip-rose", bulb1R:13, bulb2R:8  },
    { x:1088, blobW:90,  blobH:48, s1H:240, s1W:31, s2H:150, s2W:21, s2X:27,  gradId:"drip-lav",  bulb1R:23, bulb2R:15 },
    { x:1192, blobW:68,  blobH:37, s1H:158, s1W:22, s2H:100, s2W:15, s2X:19,  gradId:"drip-gold", bulb1R:17, bulb2R:11 },
    { x:1272, blobW:78,  blobH:42, s1H:185, s1W:26, s2H:116, s2W:17, s2X:22,  gradId:"drip-irid", bulb1R:19, bulb2R:12 },
    { x:1355, blobW:64,  blobH:34, s1H:132, s1W:20, s2H:86,  s2W:13, s2X:17,  gradId:"drip-mint", bulb1R:15, bulb2R:10 },
  ];
  return (
    <div style={{ position:"absolute", top:0, left:0, right:0, pointerEvents:"none", zIndex:3 }}>
      <IridGradients />
      <svg width="100%" height="360" viewBox="0 0 1400 360" preserveAspectRatio="xMidYMin slice">
        <defs>
          <linearGradient id="pool-irid" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor={C.pink} /><stop offset="18%" stopColor={C.irid1} />
            <stop offset="36%"  stopColor={C.irid2} /><stop offset="54%" stopColor={C.gold} />
            <stop offset="72%"  stopColor={C.irid3} /><stop offset="90%" stopColor={C.irid4} />
            <stop offset="100%" stopColor={C.pink} />
          </linearGradient>
          <linearGradient id="pool-shine" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1400} height={22} fill="url(#pool-irid)" />
        <rect x={0} y={0} width={1400} height={11} fill="url(#pool-shine)" />
        <rect x={0} y={20} width={1400} height={1.5} fill={C.gold} opacity={0.4} />
        {drips.map((d,i)=><NailDrip key={i} {...d} />)}
      </svg>
    </div>
  );
}

// ── MINI DRIPS ───────────────────────────────────────────
function MiniDrips({ count=8 }) {
  const grads = ["drip-irid","drip-rose","drip-gold","drip-lav","drip-mint","drip-rose","drip-irid","drip-gold"];
  const spacing = 1400 / count;
  return (
    <div style={{ position:"absolute", top:0, left:0, right:0, pointerEvents:"none", zIndex:2 }}>
      <svg width="100%" height="118" viewBox="0 0 1400 118" preserveAspectRatio="xMidYMin slice">
        <defs>
          <linearGradient id="mpool-irid" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={C.pink} /><stop offset="25%" stopColor={C.irid1} />
            <stop offset="50%" stopColor={C.gold} /><stop offset="75%" stopColor={C.irid2} />
            <stop offset="100%" stopColor={C.irid3} />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1400} height={14} fill="url(#mpool-irid)" />
        <rect x={0} y={0} width={1400} height={7} fill="rgba(255,255,255,0.45)" />
        <rect x={0} y={13} width={1400} height={1} fill={C.gold} opacity={0.35} />
        {Array.from({length:count},(_,i)=>(
          <NailDrip key={i} x={spacing*i+spacing*0.5} blobW={48+(i%3)*10} blobH={26+(i%3)*5}
            s1H={55+(i%4)*16} s1W={16+(i%2)*5} s2H={36+(i%3)*10} s2W={10+(i%2)*3} s2X={13+(i%2)*4}
            gradId={grads[i%grads.length]} bulb1R={10+(i%3)*3} bulb2R={6+(i%3)*2} />
        ))}
      </svg>
    </div>
  );
}

// ── DATA ─────────────────────────────────────────────────
const services = [
  { id:1, emoji:"💅", name:"Classic Mani",     price:"$22",  duration:"30 min", desc:"Shape, buff, cuticle care & your fave polish",       accent:C.pink  },
  { id:2, emoji:"✨", name:"Gel Mani",          price:"$38",  duration:"45 min", desc:"Long-lasting gel that stays chip-free for weeks",    accent:C.irid1 },
  { id:3, emoji:"🦶", name:"Classic Pedi",      price:"$32",  duration:"45 min", desc:"Soak, scrub, shape & polish for happy feet",         accent:C.irid2 },
  { id:4, emoji:"👑", name:"Luxury Pedi",       price:"$52",  duration:"60 min", desc:"Full mask, massage & the full royal treatment",      accent:C.gold  },
  { id:5, emoji:"🎨", name:"Nail Art",          price:"$18+", duration:"30 min", desc:"Custom designs, gems, chrome, florals & more",       accent:C.irid3 },
  { id:6, emoji:"💎", name:"Acrylic Full Set",  price:"$60",  duration:"75 min", desc:"Full extension set, any shape & length",             accent:C.irid1 },
  { id:7, emoji:"🌸", name:"Mani + Pedi Combo", price:"$55",  duration:"90 min", desc:"Hands & feet sorted in one dreamy session",          accent:C.irid4 },
  { id:8, emoji:"🔥", name:"Press-On Set",      price:"$15",  duration:"20 min", desc:"Instant glam — custom press-ons applied perfectly",  accent:C.gold  },
];

const gallery = [
  { emoji:"🌸", label:"Cherry Blossom", sub:"Soft pink floral",  accent:C.pink  },
  { emoji:"💎", label:"Chrome Tips",    sub:"Mirror finish",      accent:C.irid2 },
  { emoji:"🤍", label:"Nude & Gold",    sub:"Minimal luxe",       accent:C.gold  },
  { emoji:"💗", label:"Glazed Donut",   sub:"Hailey B. inspired", accent:C.irid3 },
  { emoji:"🖤", label:"Black Chrome",   sub:"Dark & glossy",      accent:C.irid1 },
  { emoji:"💅", label:"Pink Ombré",     sub:"Hot to blush fade",  accent:C.pink  },
  { emoji:"⭐", label:"Gold Foil Art",  sub:"Statement nails",    accent:C.gold  },
  { emoji:"🦋", label:"Butterfly",      sub:"Pastel & delicate",  accent:C.irid4 },
  { emoji:"🌙", label:"Chrome French",  sub:"Elevated classic",   accent:C.silver},
];

const reviews = [
  { name:"Destiny M.", text:"Nat did my nails for my birthday and I have never felt more like a THAT girl. Absolutely stunning.", accent:C.pink  },
  { name:"Jordan T.",  text:"Booked online in literally 2 minutes. Showed up, vibed, and left with the most beautiful set.",     accent:C.irid1 },
  { name:"Aaliyah R.", text:"First time getting my nails done professionally and she made me feel so comfortable. Already rebooked.", accent:C.gold },
  { name:"Carmen S.",  text:"The nail art she did had people stopping me everywhere I went. Pure talent.",                        accent:C.irid3 },
];

const times = ["9:00 AM","9:30 AM","10:00 AM","10:30 AM","11:00 AM","12:00 PM","1:00 PM","2:00 PM","2:30 PM","3:00 PM","4:00 PM","4:30 PM"];
const techs = ["Any Available","Nat","Brianna","Kezia","Lola"];

export default function NailsByNat() {
  const [page, setPage]           = useState("home");
  const [step, setStep]           = useState(1);
  const [selSvc, setSelSvc]       = useState(null);
  const [selDate, setSelDate]     = useState("");
  const [selTime, setSelTime]     = useState("");
  const [selTech, setSelTech]     = useState(techs[0]);
  const [name, setName]           = useState("");
  const [phone, setPhone]         = useState("");
  const [email, setEmail]         = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [menuOpen, setMenuOpen]   = useState(false);

  const today = new Date();
  const dates = Array.from({length:14},(_,i)=>{ const d=new Date(today); d.setDate(today.getDate()+i+1); return d; });
  const fmtDate = d => d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});
  const resetBooking = () => { setStep(1);setSelSvc(null);setSelDate("");setSelTime("");setSelTech(techs[0]);setName("");setPhone("");setEmail("");setConfirmed(false); };
  const nav = p => { setPage(p); if(p!=="book") resetBooking(); };

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif", background:C.bg, minHeight:"100vh", color:C.text, overflowX:"hidden", position:"relative" }}>
      <BubbleBackground />
      <IridGradients />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700;1,900&family=DM+Sans:wght@300;400;500;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        .pf { font-family:'Playfair Display', serif; }
        .dm { font-family:'DM Sans', sans-serif; }

        .irid-text { background:linear-gradient(90deg,${C.pink},${C.irid1},${C.irid2},${C.gold},${C.irid3},${C.pink}); background-size:300%; -webkit-background-clip:text; -webkit-text-fill-color:transparent; animation:irid 5s linear infinite; }
        @keyframes irid { from{background-position:0%} to{background-position:300%} }

        .nl { cursor:pointer; font-family:'DM Sans',sans-serif; font-size:11px; font-weight:700; letter-spacing:2.5px; text-transform:uppercase; color:${C.muted}; padding:8px 16px; border-radius:50px; transition:all .2s; }
        .nl:hover { color:${C.text}; background:rgba(255,255,255,.6); }
        .nl.act { color:${C.text}; background:rgba(255,255,255,.9); box-shadow:0 2px 12px rgba(0,0,0,.08); }

        .btn-main { border:none; padding:15px 42px; font-family:'DM Sans',sans-serif; font-size:12px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; cursor:pointer; transition:all .22s; border-radius:50px; background:linear-gradient(135deg,${C.pink},${C.irid1},${C.irid2}); color:#fff; box-shadow:0 6px 24px rgba(180,140,200,.35); }
        .btn-main:hover { transform:translateY(-2px); box-shadow:0 10px 32px rgba(180,140,200,.45); filter:brightness(1.05); }
        .btn-main:disabled { opacity:.3; cursor:not-allowed; transform:none; box-shadow:none; filter:none; }

        .btn-gold { border:1.5px solid ${C.gold}; padding:13px 38px; font-family:'DM Sans',sans-serif; font-size:12px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; cursor:pointer; transition:all .22s; background:rgba(255,255,255,.5); color:${C.gold}; border-radius:50px; backdrop-filter:blur(8px); }
        .btn-gold:hover { background:${C.gold}; color:#fff; transform:translateY(-2px); }
        .btn-gold:disabled { opacity:.3; cursor:not-allowed; transform:none; }

        .btn-sm { border:1.5px solid currentColor; padding:9px 22px; font-family:'DM Sans',sans-serif; font-size:11px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; cursor:pointer; transition:all .2s; background:transparent; border-radius:50px; }
        .btn-sm:hover { opacity:.75; transform:scale(1.03); }

        .svc-card { background:rgba(251,247,242,.82); border:1.5px solid ${C.border}; border-radius:20px; padding:26px; cursor:pointer; transition:all .22s; position:relative; overflow:hidden; backdrop-filter:blur(12px); }
        .svc-card:hover { transform:translateY(-4px); box-shadow:0 14px 44px rgba(180,140,200,.18); border-color:var(--acc); background:rgba(255,255,255,.92); }
        .svc-card.sel { border-color:var(--acc); box-shadow:0 8px 32px rgba(180,140,200,.18); background:rgba(255,255,255,.92); }
        .svc-card.sel .chk { opacity:1; transform:scale(1); }
        .chk { opacity:0; transform:scale(.5); position:absolute; top:14px; right:14px; width:24px; height:24px; border-radius:50%; display:flex; align-items:center; justify-content:center; color:#fff; font-size:12px; font-weight:900; transition:all .2s; background:var(--acc); }

        .dc { padding:11px 12px; border:1.5px solid ${C.border}; border-radius:12px; background:rgba(255,255,255,.7); cursor:pointer; font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; transition:all .18s; text-align:center; min-width:62px; color:${C.muted}; backdrop-filter:blur(8px); }
        .dc:hover { border-color:${C.gold}; color:${C.text}; background:rgba(255,255,255,.9); }
        .dc.s { background:linear-gradient(135deg,${C.pink},${C.irid1}); border-color:transparent; color:#fff; }

        .tc { padding:9px 16px; border:1.5px solid ${C.border}; border-radius:50px; background:rgba(255,255,255,.7); cursor:pointer; font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; transition:all .18s; color:${C.muted}; backdrop-filter:blur(8px); }
        .tc:hover { border-color:${C.irid1}; color:${C.text}; }
        .tc.s { background:linear-gradient(135deg,${C.irid1},${C.irid2}); border-color:transparent; color:#fff; }

        .tec { padding:10px 18px; border:1.5px solid ${C.border}; border-radius:12px; background:rgba(255,255,255,.7); cursor:pointer; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; transition:all .18s; color:${C.muted}; backdrop-filter:blur(8px); }
        .tec:hover { border-color:${C.gold}; color:${C.text}; }
        .tec.s { background:linear-gradient(135deg,${C.gold},${C.gold2}); border-color:transparent; color:#fff; }

        .fld { width:100%; border:1.5px solid ${C.border}; border-radius:12px; padding:13px 16px; font-family:'DM Sans',sans-serif; font-size:14px; color:${C.text}; outline:none; transition:border-color .2s; background:rgba(255,255,255,.85); backdrop-filter:blur(8px); }
        .fld:focus { border-color:${C.gold}; }
        .fld::placeholder { color:#C8B8A0; }

        .tag { display:inline-flex; align-items:center; gap:8px; border-radius:50px; padding:6px 16px; font-family:'DM Sans',sans-serif; font-size:10px; font-weight:700; letter-spacing:2.5px; text-transform:uppercase; }

        .glass { background:rgba(251,247,242,.75); backdrop-filter:blur(16px); border:1px solid rgba(255,255,255,.6); }

        .fu  { animation:fu .55s cubic-bezier(.22,1,.36,1) both; }
        @keyframes fu { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .pop { animation:pp .4s cubic-bezier(.22,1,.36,1) both; }
        @keyframes pp { from{opacity:0;transform:scale(.92)} to{opacity:1;transform:scale(1)} }

        @keyframes tick { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        .ticker { display:flex; animation:tick 24s linear infinite; white-space:nowrap; }

        .prog { height:3px; background:${C.border}; border-radius:3px; overflow:hidden; }
        .prog-fill { height:100%; border-radius:3px; transition:width .4s ease; background:linear-gradient(90deg,${C.pink},${C.irid1},${C.irid2}); }

        .gal { background:rgba(251,247,242,.75); border:1.5px solid rgba(255,255,255,.7); border-radius:20px; aspect-ratio:1; display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer; transition:all .22s; position:relative; overflow:hidden; backdrop-filter:blur(12px); }
        .gal:hover { transform:scale(1.04) rotate(-1deg); box-shadow:0 16px 48px rgba(180,140,200,.2); border-color:var(--acc); background:rgba(255,255,255,.9); }

        @media (max-width: 768px) {
          .nav-links { display:none !important; }
          .btn-main { padding:12px 20px !important; font-size:11px !important; }
          .btn-gold { padding:11px 20px !important; font-size:11px !important; }
          .stats-grid { grid-template-columns:repeat(2,1fr) !important; }
          .svc-grid { grid-template-columns:1fr !important; }
          .gal-grid { grid-template-columns:repeat(2,1fr) !important; }
          .rev-grid { grid-template-columns:1fr !important; }
          .book-grid { grid-template-columns:1fr !important; }
          .hamburger { display:flex !important; }
        }

        /* HAMBURGER BUTTON */
        .hamburger { display:none; flex-direction:column; justify-content:center; gap:5px; cursor:pointer; padding:8px; border:none; background:transparent; z-index:300; }
        .hamburger span { display:block; width:22px; height:2px; background:${C.text}; border-radius:2px; transition:all .3s ease; }
        .hamburger.open span:nth-child(1) { transform:rotate(45deg) translate(5px,5px); }
        .hamburger.open span:nth-child(2) { opacity:0; }
        .hamburger.open span:nth-child(3) { transform:rotate(-45deg) translate(5px,-5px); }

        /* MOBILE DROPDOWN MENU */
        .mobile-menu { display:none; position:fixed; top:66px; left:0; right:0; background:rgba(245,239,230,.98); backdrop-filter:blur(24px); border-bottom:1px solid rgba(224,212,192,.6); flex-direction:column; padding:16px 20px 24px; gap:4px; z-index:199; }
        .mobile-menu.open { display:flex; }
        .mobile-menu .ml { font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:${C.muted}; padding:14px 16px; border-radius:12px; cursor:pointer; transition:all .2s; border:none; background:transparent; text-align:left; width:100%; }
        .mobile-menu .ml:hover, .mobile-menu .ml.act { color:${C.text}; background:rgba(255,255,255,.8); }
        .mobile-menu .ml.book { background:linear-gradient(135deg,${C.pink},${C.irid1},${C.irid2}); color:#fff; margin-top:8px; border-radius:50px; text-align:center; }
      `}</style>

      {/* ── NAV ── */}
      <nav style={{ position:"sticky", top:0, zIndex:200, background:"rgba(245,239,230,.88)", backdropFilter:"blur(24px)", borderBottom:`1px solid rgba(224,212,192,.6)`, padding:"0 16px", display:"flex", alignItems:"center", justifyContent:"space-between", height:66 }}>
        <div onClick={()=>{ nav("home"); setMenuOpen(false); }} style={{ cursor:"pointer" }}>
          <div className="pf irid-text" style={{ fontSize:22, fontStyle:"italic", lineHeight:1, fontWeight:900 }}>Nails by Nat</div>
          <div className="dm" style={{ fontSize:9, letterSpacing:3, color:C.gold, fontWeight:700, textTransform:"uppercase", marginTop:2 }}>Beauty Studio</div>
        </div>
        {/* Desktop nav */}
        <div className="nav-links" style={{ display:"flex", gap:4, alignItems:"center" }}>
          {[["home","Home"],["services","Services"],["gallery","Gallery"]].map(([p,l])=>(
            <span key={p} className={`nl ${page===p?"act":""}`} onClick={()=>nav(p)}>{l}</span>
          ))}
          <button className="btn-main" style={{ marginLeft:14, padding:"10px 24px", fontSize:11 }} onClick={()=>nav("book")}>Book Now 💅</button>
        </div>
        {/* Hamburger button — mobile only */}
        <button className={`hamburger ${menuOpen?"open":""}`} onClick={()=>setMenuOpen(!menuOpen)} aria-label="Menu">
          <span /><span /><span />
        </button>
      </nav>

      {/* Mobile dropdown menu */}
      <div className={`mobile-menu ${menuOpen?"open":""}`}>
        {[["home","Home 🏠"],["services","Services 💅"],["gallery","Gallery 🌸"],["book","Book Now 💅"]].map(([p,l])=>(
          <button key={p} className={`ml ${p==="book"?"book":""} ${page===p?"act":""}`} onClick={()=>{ nav(p); setMenuOpen(false); }}>{l}</button>
        ))}
      </div>

      {/* content wrapper sits above canvas */}
      <div style={{ position:"relative", zIndex:1 }}>

        {/* ══ HOME ══ */}
        {page==="home" && (
          <div>
            {/* HERO */}
            <div style={{ position:"relative", minHeight:700, display:"flex", alignItems:"center", overflow:"hidden" }}>
              
              <div style={{ position:"relative", zIndex:4, padding:"clamp(100px,15vw,120px) clamp(16px,5vw,72px) 60px", maxWidth:720 }}>
                <div className="tag fu" style={{ background:"rgba(201,168,76,.18)", color:C.gold, border:`1.5px solid ${C.gold}55`, marginBottom:28, animationDelay:".05s", backdropFilter:"blur(8px)" }}>
                  <span style={{ width:6, height:6, borderRadius:"50%", background:C.gold, display:"inline-block" }} />
                  Now Accepting New Clients
                </div>
                <h1 className="pf fu" style={{ fontSize:"clamp(52px,6.5vw,92px)", lineHeight:1, fontWeight:900, marginBottom:22, animationDelay:".1s" }}>
                  Where Every Set<br /><em className="irid-text">Tells Your Story</em>
                </h1>
                <p className="dm fu" style={{ fontSize:16, color:C.muted, maxWidth:460, lineHeight:1.9, fontWeight:400, marginBottom:44, animationDelay:".18s" }}>
                  Sleek. Chic. Unapologetically you. Nat and her crew craft nail art that stops traffic — for <em>everyone</em>, every style, every vibe.
                </p>
                <div className="fu" style={{ display:"flex", gap:14, flexWrap:"wrap", animationDelay:".26s" }}>
                  <button className="btn-main" onClick={()=>nav("book")}>Book My Appointment 💅</button>
                  <button className="btn-gold" onClick={()=>nav("services")}>See Services</button>
                </div>
              </div>
              <div style={{ position:"absolute", right:"clamp(8px,4vw,64px)", top:"55%", transform:"translateY(-50%)", zIndex:4, display:"flex", flexDirection:"column", gap:8, opacity:.65 }}>
                {[C.pink,C.irid1,C.irid2,C.gold,C.irid3,C.irid4].map((c,i)=>(
                  <div key={i} style={{ width:8, height:8, borderRadius:"50%", background:c, boxShadow:`0 0 6px ${c}` }} />
                ))}
              </div>
            </div>

            {/* TICKER */}
            <div style={{ overflow:"hidden", borderTop:`1.5px solid rgba(224,212,192,.5)`, borderBottom:`1.5px solid rgba(224,212,192,.5)`, background:"rgba(255,255,255,.6)", backdropFilter:"blur(12px)", padding:"12px 0" }}>
              <div className="ticker">
                {Array(2).fill(["CLASSIC MANI 💅","GEL NAILS ✨","NAIL ART 🎨","ACRYLICS 💎","PEDICURE 🦶","PRESS-ONS 💗","CHROME FINISH 🪞","LUXURY PEDI 👑","CUSTOM DESIGNS 🌸","GLAZED DONUT 🍩"]).flat().map((t,i)=>(
                  <span key={i} className="dm" style={{ fontSize:11, fontWeight:700, letterSpacing:3, marginRight:48, color:C.muted, textTransform:"uppercase" }}>{t}</span>
                ))}
              </div>
            </div>

            {/* STATS */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))", borderBottom:`1px solid rgba(224,212,192,.5)`, background:"rgba(255,255,255,.55)", backdropFilter:"blur(16px)" }}>
              {[
                { num:"500+", label:"Happy Clients",   color:C.pink  },
                { num:"4.9★", label:"Average Rating",  color:C.gold  },
                { num:"8",    label:"Services",        color:C.irid1 },
                { num:"5yr",  label:"Experience",      color:C.irid2 },
              ].map((s,i)=>(
                <div key={i} style={{ padding:"34px 20px", textAlign:"center", borderRight:i<3?`1px solid rgba(224,212,192,.5)`:"none" }}>
                  <div className="pf" style={{ fontSize:44, color:s.color, lineHeight:1, fontWeight:900 }}>{s.num}</div>
                  <div className="dm" style={{ fontSize:10, color:C.muted, fontWeight:700, letterSpacing:2, marginTop:8, textTransform:"uppercase" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* SERVICES PREVIEW */}
            <div style={{ position:"relative", padding:"0 clamp(16px,5vw,64px) 80px", overflow:"hidden" }}>
              
              <div style={{ position:"relative", zIndex:3, maxWidth:1100, margin:"0 auto", paddingTop:0 }}>
                <div style={{ marginBottom:48, display:"flex", alignItems:"flex-end", justifyContent:"space-between", flexWrap:"wrap", gap:16 }}>
                  <div>
                    <div className="tag" style={{ background:"rgba(201,168,76,.18)", color:C.gold, border:`1.5px solid ${C.gold}44`, marginBottom:14 }}>Our Menu</div>
                    <h2 className="pf" style={{ fontSize:"clamp(32px,5vw,52px)", fontWeight:900, lineHeight:.95 }}>Pick Your Vibe 💅</h2>
                  </div>
                  <button className="btn-gold" onClick={()=>nav("services")}>See All →</button>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:16 }}>
                  {services.slice(0,4).map((s,i)=>(
                    <div key={s.id} className="svc-card fu" style={{ "--acc":s.accent, animationDelay:`${i*.07}s` }}>
                      <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:`linear-gradient(90deg,${s.accent},${C.gold},${C.pink})`, borderRadius:"20px 20px 0 0" }} />
                      <div style={{ fontSize:32, marginBottom:14, marginTop:6 }}>{s.emoji}</div>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                        <div className="pf" style={{ fontSize:20, fontWeight:700 }}>{s.name}</div>
                        <div className="dm" style={{ fontWeight:700, fontSize:15, color:s.accent }}>{s.price}</div>
                      </div>
                      <div className="dm" style={{ fontSize:13, color:C.muted, lineHeight:1.75, marginBottom:14 }}>{s.desc}</div>
                      <div className="dm" style={{ fontSize:10, color:"#C8B8A0", fontWeight:700, letterSpacing:2, textTransform:"uppercase" }}>⏱ {s.duration}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop:36 }}>
                  <button className="btn-gold" onClick={()=>nav("services")}>See All 8 Services →</button>
                </div>
              </div>
            </div>

            {/* GALLERY TEASER */}
            <div style={{ position:"relative", background:"rgba(237,229,216,.65)", backdropFilter:"blur(12px)", padding:"0 clamp(16px,5vw,64px) 80px", overflow:"hidden" }}>
              
              <div style={{ position:"relative", zIndex:3, maxWidth:1100, margin:"0 auto", paddingTop:0 }}>
                <div style={{ marginBottom:44, display:"flex", alignItems:"flex-end", justifyContent:"space-between", flexWrap:"wrap", gap:16 }}>
                  <div>
                    <div className="tag" style={{ background:"rgba(168,216,232,.25)", color:"#5090A8", border:`1.5px solid ${C.irid2}55`, marginBottom:14 }}>Recent Sets</div>
                    <h2 className="pf" style={{ fontSize:52, fontWeight:900, lineHeight:.95 }}>Nat's Work 🌸</h2>
                  </div>
                  <button className="btn-gold" onClick={()=>nav("gallery")}>Full Gallery →</button>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))", gap:12 }}>
                  {gallery.slice(0,6).map((g,i)=>(
                    <div key={i} className="gal fu" style={{ "--acc":g.accent, animationDelay:`${i*.06}s` }}>
                      <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:`linear-gradient(90deg,${g.accent},${C.gold},${C.pink})` }} />
                      <div style={{ position:"absolute", inset:0, background:`radial-gradient(circle at 40% 35%,${g.accent}18,transparent 65%)` }} />
                      <div style={{ fontSize:48, marginBottom:10, position:"relative" }}>{g.emoji}</div>
                      <div className="pf" style={{ fontSize:15, fontWeight:700, color:g.accent, position:"relative" }}>{g.label}</div>
                      <div className="dm" style={{ fontSize:11, color:C.muted, marginTop:3, position:"relative" }}>{g.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* REVIEWS */}
            <div style={{ position:"relative", padding:"0 clamp(16px,5vw,64px) 80px", overflow:"hidden" }}>
              
              <div style={{ position:"relative", zIndex:3, maxWidth:1100, margin:"0 auto", paddingTop:0 }}>
                <div style={{ textAlign:"center", marginBottom:48 }}>
                  <div className="tag" style={{ background:"rgba(201,168,76,.18)", color:C.gold, border:`1.5px solid ${C.gold}44`, display:"inline-flex", marginBottom:14 }}>Reviews</div>
                  <h2 className="pf" style={{ fontSize:"clamp(28px,5vw,52px)", fontWeight:900 }}>The Girls Have Spoken 💬</h2>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:18 }}>
                  {reviews.map((r,i)=>(
                    <div key={i} className="glass" style={{ borderRadius:20, padding:"26px", position:"relative", overflow:"hidden" }}>
                      <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:`linear-gradient(90deg,${r.accent},${C.gold},${C.pink})`, borderRadius:"20px 20px 0 0" }} />
                      <div className="dm" style={{ fontSize:14, color:r.accent, marginBottom:12, letterSpacing:2 }}>★★★★★</div>
                      <p className="dm" style={{ fontSize:14, color:C.muted, lineHeight:1.85, marginBottom:16, fontStyle:"italic", fontWeight:300 }}>"{r.text}"</p>
                      <div className="pf" style={{ fontSize:15, fontWeight:700, color:C.text }}>— {r.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CTA */}
            <div style={{ position:"relative", margin:"0 clamp(8px,3vw,48px) 48px", borderRadius:28, overflow:"hidden", background:"rgba(42,31,20,.92)", backdropFilter:"blur(20px)" }}>
              
              <div style={{ position:"relative", zIndex:3, padding:"clamp(40px,8vw,70px) clamp(16px,5vw,60px)", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:24 }}>
                <div>
                  <h2 className="pf" style={{ fontSize:58, fontWeight:900, lineHeight:.95, color:"#FAF6EE", marginBottom:14 }}>
                    Ready to <em className="irid-text">slay</em>?
                  </h2>
                  <p className="dm" style={{ color:"rgba(255,255,255,.45)", fontSize:15, fontWeight:300 }}>Nat fills up fast — grab your spot now.</p>
                </div>
                <button className="btn-main" style={{ fontSize:14, padding:"18px 48px" }} onClick={()=>nav("book")}>Reserve My Spot 💅</button>
              </div>
            </div>

            {/* FOOTER */}
            <div style={{ borderTop:`1px solid rgba(224,212,192,.5)`, padding:"28px clamp(16px,4vw,64px)", display:"flex", flexWrap:"wrap", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:16, background:"rgba(255,255,255,.4)", backdropFilter:"blur(12px)" }}>
              <div className="pf irid-text" style={{ fontSize:18, fontStyle:"italic", fontWeight:700 }}>Nails by Nat</div>
              <div className="dm" style={{ fontSize:12, color:C.muted }}>456 Glam Ave · Tue–Sat 9am–6pm · (555) NAT-NAIL</div>
              <div style={{ display:"flex", gap:7 }}>
                {[C.pink,C.irid1,C.irid2,C.gold,C.irid3,C.irid4].map((c,i)=>(
                  <div key={i} style={{ width:10, height:10, borderRadius:"60% 40% 55% 45%", background:c, boxShadow:`0 0 4px ${c}88` }} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══ SERVICES ══ */}
        {page==="services" && (
          <div style={{ position:"relative", overflow:"hidden" }}>
            
            <div className="fu" style={{ position:"relative", zIndex:3, maxWidth:1100, margin:"0 auto", padding:"60px clamp(16px,4vw,48px) 60px" }}>
              <div style={{ marginBottom:52 }}>
                <div className="tag" style={{ background:"rgba(201,168,76,.18)", color:C.gold, border:`1.5px solid ${C.gold}44`, marginBottom:14 }}>The Menu</div>
                <h1 className="pf" style={{ fontSize:"clamp(36px,6vw,66px)", fontWeight:900 }}>All Our Services 💅</h1>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(290px,1fr))", gap:18 }}>
                {services.map((s,i)=>(
                  <div key={s.id} className="svc-card fu" style={{ "--acc":s.accent, animationDelay:`${i*.06}s` }}>
                    <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:`linear-gradient(90deg,${s.accent},${C.gold},${C.pink})`, borderRadius:"20px 20px 0 0" }} />
                    <div style={{ fontSize:36, marginBottom:14, marginTop:6 }}>{s.emoji}</div>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                      <div className="pf" style={{ fontSize:22, fontWeight:700 }}>{s.name}</div>
                      <div className="dm" style={{ fontWeight:700, fontSize:16, color:s.accent }}>{s.price}</div>
                    </div>
                    <div className="dm" style={{ fontSize:13, color:C.muted, lineHeight:1.8, marginBottom:20 }}>{s.desc}</div>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <div className="dm" style={{ fontSize:10, color:"#C8B8A0", fontWeight:700, letterSpacing:2 }}>⏱ {s.duration}</div>
                      <button className="btn-sm" style={{ color:s.accent, borderColor:s.accent }} onClick={()=>{ setSelSvc(s); nav("book"); }}>Book This →</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══ GALLERY ══ */}
        {page==="gallery" && (
          <div style={{ position:"relative", overflow:"hidden" }}>
            
            <div className="fu" style={{ position:"relative", zIndex:3, maxWidth:1000, margin:"0 auto", padding:"60px clamp(16px,4vw,48px) 60px" }}>
              <div style={{ marginBottom:48 }}>
                <div className="tag" style={{ background:"rgba(240,160,192,.22)", color:"#B06080", border:`1.5px solid ${C.pink}55`, marginBottom:14 }}>Inspo</div>
                <h1 className="pf" style={{ fontSize:"clamp(36px,6vw,66px)", fontWeight:900 }}>Nat's Work 🌸</h1>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))", gap:12 }}>
                {gallery.map((g,i)=>(
                  <div key={i} className="gal fu" style={{ "--acc":g.accent, animationDelay:`${i*.06}s` }}>
                    <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:`linear-gradient(90deg,${g.accent},${C.gold},${C.pink})` }} />
                    <div style={{ position:"absolute", inset:0, background:`radial-gradient(circle at 40% 35%,${g.accent}18,transparent 65%)` }} />
                    <div style={{ fontSize:52, marginBottom:10, position:"relative" }}>{g.emoji}</div>
                    <div className="pf" style={{ fontSize:16, fontWeight:700, color:g.accent, position:"relative" }}>{g.label}</div>
                    <div className="dm" style={{ fontSize:11, color:C.muted, marginTop:4, position:"relative" }}>{g.sub}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop:52, display:"flex", gap:20, alignItems:"center", flexWrap:"wrap" }}>
                <p className="dm" style={{ color:C.muted, fontSize:15 }}>See something you love? Let's make it happen! 💅</p>
                <button className="btn-main" onClick={()=>nav("book")}>Book Now</button>
              </div>
            </div>
          </div>
        )}

        {/* ══ BOOK ══ */}
        {page==="book" && (
          <div style={{ position:"relative", overflow:"hidden" }}>
            
            <div className="fu" style={{ position:"relative", zIndex:3, maxWidth:640, margin:"0 auto", padding:"60px clamp(16px,4vw,32px) 60px" }}>
              <div style={{ marginBottom:40 }}>
                <div className="tag" style={{ background:"rgba(201,168,76,.18)", color:C.gold, border:`1.5px solid ${C.gold}44`, marginBottom:14 }}>Reservations</div>
                <h1 className="pf" style={{ fontSize:"clamp(32px,5vw,52px)", fontWeight:900, lineHeight:.95 }}>Book with Nat 💅</h1>
              </div>

              {!confirmed && (
                <div style={{ marginBottom:32 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                    {["1. Service","2. Date & Time","3. Your Info"].map((s,i)=>(
                      <div key={i} className="dm" style={{ fontSize:10, fontWeight:700, letterSpacing:2, textTransform:"uppercase", color:step>i+1?C.irid2:step===i+1?C.gold:C.border }}>
                        {step>i+1?"✓ ":""}{s}
                      </div>
                    ))}
                  </div>
                  <div className="prog"><div className="prog-fill" style={{ width:`${(step/3)*100}%` }} /></div>
                </div>
              )}

              {confirmed ? (
                <div className="pop glass" style={{ borderRadius:24, padding:"52px 40px", textAlign:"center", position:"relative", overflow:"hidden" }}>
                  <div style={{ position:"absolute", top:0, left:0, right:0, height:4, background:`linear-gradient(90deg,${C.pink},${C.irid1},${C.irid2},${C.gold},${C.irid3})` }} />
                  <div style={{ fontSize:52, marginBottom:16 }}>🎉</div>
                  <h2 className="pf" style={{ fontSize:"clamp(28px,5vw,42px)", fontWeight:900, marginBottom:10 }}>You're booked, {name.split(" ")[0]}!</h2>
                  <div style={{ width:44, height:3, background:`linear-gradient(90deg,${C.pink},${C.irid1},${C.gold})`, borderRadius:3, margin:"0 auto 22px" }} />
                  <p className="dm" style={{ color:C.muted, fontSize:15, marginBottom:6 }}>{selSvc?.emoji} {selSvc?.name} · {selSvc?.price}</p>
                  <p className="dm" style={{ color:C.muted, fontSize:15, marginBottom:6 }}>with {selTech}</p>
                  <p className="pf irid-text" style={{ fontSize:19, fontWeight:700, marginBottom:30 }}>
                    {selDate && fmtDate(new Date(selDate+"T12:00:00"))} · {selTime}
                  </p>
                  <div style={{ background:"rgba(237,229,216,.6)", borderRadius:12, padding:"13px 18px", marginBottom:28, border:`1px solid ${C.border}` }}>
                    <p className="dm" style={{ fontSize:12, color:C.muted }}>A confirmation text will be sent to {phone} 📱</p>
                  </div>
                  <button className="btn-main" onClick={()=>{ resetBooking(); nav("home"); }}>Back to Home 🏠</button>
                </div>

              ) : step===1 ? (
                <div className="fu">
                  <div className="dm" style={{ fontWeight:700, fontSize:11, letterSpacing:2, textTransform:"uppercase", color:C.muted, marginBottom:18 }}>Choose a Service</div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                    {services.map(s=>(
                      <div key={s.id} className={`svc-card ${selSvc?.id===s.id?"sel":""}`} onClick={()=>setSelSvc(s)} style={{ "--acc":s.accent, padding:"18px" }}>
                        <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:`linear-gradient(90deg,${s.accent},${C.gold})`, borderRadius:"20px 20px 0 0" }} />
                        <div className="chk">✓</div>
                        <div style={{ fontSize:24, marginBottom:10, marginTop:6 }}>{s.emoji}</div>
                        <div className="pf" style={{ fontSize:17, fontWeight:700, marginBottom:5 }}>{s.name}</div>
                        <div className="dm" style={{ fontSize:11, color:C.muted, lineHeight:1.6, marginBottom:10 }}>{s.desc}</div>
                        <div style={{ display:"flex", justifyContent:"space-between" }}>
                          <span className="dm" style={{ fontSize:10, color:"#C8B8A0", fontWeight:700 }}>{s.duration}</span>
                          <span className="dm" style={{ fontWeight:700, color:s.accent, fontSize:13 }}>{s.price}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop:24, display:"flex", justifyContent:"flex-end" }}>
                    <button className="btn-main" disabled={!selSvc} onClick={()=>setStep(2)}>Next →</button>
                  </div>
                </div>

              ) : step===2 ? (
                <div className="fu">
                  <div className="dm" style={{ fontWeight:700, fontSize:11, letterSpacing:2, textTransform:"uppercase", color:C.muted, marginBottom:14 }}>Pick a Date</div>
                  <div style={{ display:"flex", gap:8, overflowX:"auto", paddingBottom:10, marginBottom:28 }}>
                    {dates.map((d,i)=>{ const val=d.toISOString().split("T")[0]; return (
                      <div key={i} className={`dc ${selDate===val?"s":""}`} onClick={()=>setSelDate(val)}>
                        <div style={{ fontSize:9, marginBottom:2, opacity:.7 }}>{d.toLocaleDateString("en-US",{weekday:"short"})}</div>
                        <div style={{ fontSize:16, fontWeight:700 }}>{d.getDate()}</div>
                        <div style={{ fontSize:9, opacity:.7 }}>{d.toLocaleDateString("en-US",{month:"short"})}</div>
                      </div>
                    );})}
                  </div>
                  <div className="dm" style={{ fontWeight:700, fontSize:11, letterSpacing:2, textTransform:"uppercase", color:C.muted, marginBottom:14 }}>Pick a Time</div>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:28 }}>
                    {times.map(t=><div key={t} className={`tc ${selTime===t?"s":""}`} onClick={()=>setSelTime(t)}>{t}</div>)}
                  </div>
                  <div className="dm" style={{ fontWeight:700, fontSize:11, letterSpacing:2, textTransform:"uppercase", color:C.muted, marginBottom:14 }}>Choose Your Tech</div>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:32 }}>
                    {techs.map(t=><div key={t} className={`tec ${selTech===t?"s":""}`} onClick={()=>setSelTech(t)}>{t}</div>)}
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between" }}>
                    <button className="btn-gold" onClick={()=>setStep(1)}>← Back</button>
                    <button className="btn-main" disabled={!selDate||!selTime} onClick={()=>setStep(3)}>Next →</button>
                  </div>
                </div>

              ) : (
                <div className="fu">
                  <div className="dm" style={{ fontWeight:700, fontSize:11, letterSpacing:2, textTransform:"uppercase", color:C.muted, marginBottom:18 }}>Your Details</div>
                  <div className="glass" style={{ borderRadius:16, padding:"20px 22px", marginBottom:22, position:"relative", overflow:"hidden" }}>
                    <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:`linear-gradient(90deg,${C.pink},${C.irid1},${C.irid2},${C.gold})` }} />
                    <div className="dm" style={{ fontWeight:700, fontSize:10, letterSpacing:2, textTransform:"uppercase", color:C.gold, marginBottom:14 }}>Booking Summary</div>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                      {[["Service",`${selSvc?.emoji} ${selSvc?.name}`],["Price",selSvc?.price],["Date",selDate&&fmtDate(new Date(selDate+"T12:00:00"))],["Time",selTime],["Tech",selTech],["Duration",selSvc?.duration]].map(([l,v])=>(
                        <div key={l}>
                          <div className="dm" style={{ fontSize:9, color:C.muted, fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:3 }}>{l}</div>
                          <div className="dm" style={{ fontWeight:700, fontSize:13 }}>{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:13, marginBottom:28 }}>
                    {[["Full Name","Your name","text",name,setName],["Phone Number","(555) 000-0000","tel",phone,setPhone],["Email (optional)","you@email.com","email",email,setEmail]].map(([l,ph,t,v,s])=>(
                      <div key={l}>
                        <label className="dm" style={{ display:"block", fontWeight:700, fontSize:10, letterSpacing:2, textTransform:"uppercase", color:C.muted, marginBottom:7 }}>{l}</label>
                        <input className="fld" type={t} placeholder={ph} value={v} onChange={e=>s(e.target.value)} />
                      </div>
                    ))}
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between" }}>
                    <button className="btn-gold" onClick={()=>setStep(2)}>← Back</button>
                    <button className="btn-main" disabled={!name||!phone} onClick={()=>setConfirmed(true)}>Confirm Booking 💅</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}