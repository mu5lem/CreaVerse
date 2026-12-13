import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const CS_SCALE_SCHOOL: ScaleLabSpec[] = [
  // ── MIDDLE SCHOOL COMPUTER SCIENCE (19) ─────────────────────────────────────
  buildScaleSpec({
    id: "cs-ms-binary-lightbulbs-bits",
    title: "Binary Bits & On/Off Place-Value Bulbs",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Binary Basics",
    equation: "Value = Σ bit_i × 2^i  (1 = ON, 0 = OFF)",
    summary:
      "Turn binary switches ON and OFF to see how computers count any whole number using only 1s and 0s.",
    keyTakeaway:
      "Each light bulb moving left doubles in value (1, 2, 4, 8, 16, 32), letting 6 switches count all the way to 63.",
    scene: "logic_circuit",
    c1: ["Target Number", 0, 63, 1, "dec", 21],
    c2: ["Number of Bits", 3, 6, 1, "bits", 6],
    calc: (n, bits) => {
      const maxVal = Math.pow(2, bits) - 1;
      const clamped = Math.min(n, maxVal);
      const bin = clamped.toString(2).padStart(bits, "0");
      const ones = bin.split("").filter((c) => c === "1").length;
      return {
        m: [
          ["Binary Switches", bin, ""],
          ["Decimal", `${clamped}`, `max ${maxVal}`],
          ["Bulbs Lit (1s)", `${ones}`, "ON"],
          ["Bit Width", `${bits}`, "bits"],
        ],
        r1: clamped / Math.max(1, maxVal),
        r2: ones / bits,
        curve: (x) => Math.pow(2, Math.round(x * (bits - 1))),
        axes: ["Bit Index", "Weight 2^i"],
        state: `${clamped} = ${bin} (${ones} ON)`,
        title: "Doubling Place Values",
        body: "Computers use billions of tiny electric switches—1 means power ON and 0 means power OFF.",
        sum: `n=${clamped},bin=${bin}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-ascii-secret-message-codes",
    title: "How Computers Store Letters: ASCII Character Codes",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Data Representation",
    equation: 'Byte (0–255) → Character Symbol (e.g. 65 = "A")',
    summary:
      "Slide ASCII numeric codes from 65 to 122 to watch how text letters, digits, and symbols translate into bytes.",
    keyTakeaway:
      "Every letter you type is stored inside memory as a standard ASCII byte number—uppercase and lowercase differ by exactly 32.",
    scene: "logic_circuit",
    c1: ["ASCII Code", 65, 122, 1, "code", 67],
    c2: ["Shift Offset", 0, 25, 1, "", 0],
    calc: (code, shift) => {
      const eff = code >= 91 && code <= 96 ? 97 : code;
      const shifted = 65 + ((eff - 65 + shift) % 26);
      const ch = String.fromCharCode(eff);
      const chShifted = String.fromCharCode(shifted);
      return {
        m: [
          ["Character", `"${ch}"`, `ASCII ${eff}`],
          ["Binary Byte", eff.toString(2).padStart(8, "0"), ""],
          ["Caesar Shifted", `"${chShifted}"`, `+${shift}`],
          ["Category", eff < 91 ? "Uppercase" : "Lowercase", ""],
        ],
        r1: (eff - 65) / 57,
        r2: shift / 25,
        curve: (x) => 65 + x * 57,
        axes: ["Letter Index", "ASCII Value"],
        state: `'${ch}' = ${eff} = ${eff.toString(2).padStart(8, "0")}`,
        title: "Text Stored As Numbers",
        body: "Uppercase A is 65 and lowercase a is 97—adding 32 flips bit 5 to switch letter case.",
        sum: `code=${eff},char=${ch}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-rgb-pixel-color-mixer",
    title: "Digital Pixel RGB Color Mixing & Screen Resolution",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Digital Media",
    equation: "Pixel = (Red 0–255, Green 0–255, Blue 0–255) = 24 bits",
    summary:
      "Mix Red, Green, and Blue subpixel brightness levels to build millions of screen colors from 3 bytes per pixel.",
    keyTakeaway:
      "Equal full Red, Green, and Blue light creates pure White, while zero on all three creates Black.",
    scene: "logic_circuit",
    c1: ["Red Channel", 0, 255, 15, "", 210],
    c2: ["Green Channel", 0, 255, 15, "", 120],
    c3: ["Blue Channel", 0, 255, 15, "", 60],
    calc: (r, g, b) => {
      const hex =
        "#" +
        [r, g, b].map((v) => Math.round(v).toString(16).toUpperCase().padStart(2, "0")).join("");
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 2.55;
      return {
        m: [
          ["Hex Code", hex, "24-bit"],
          ["Brightness", `${lum.toFixed(0)}%`, "luminance"],
          ["RGB Tuple", `(${r}, ${g}, ${b})`, ""],
          ["Colors Possible", "16.7M", "2²⁴"],
        ],
        r1: r / 255,
        r2: g / 255,
        curve: (x) => (r * (1 - x) + g * x) / 2.55,
        axes: ["R → G Mix", "Intensity %"],
        state: `${hex} · Brightness ${lum.toFixed(0)}%`,
        title: "Additive Light Pixels",
        body: "Every photo on your phone is a giant grid of pixels, each storing 3 numbers for Red, Green, and Blue.",
        sum: `hex=${hex}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-image-resolution-file-size",
    title: "Image Pixels, Resolution & Uncompressed File Size",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Digital Media",
    equation: "File Bytes = Width × Height × (Color Bits / 8)",
    summary:
      "See how doubling photo width and height quadruples total pixel count and storage megabytes.",
    keyTakeaway:
      "Because images have two dimensions, doubling resolution (2× width and 2× height) needs 4× as much storage space.",
    scene: "memory_cpu",
    c1: ["Image Width (px)", 320, 3840, 160, "px", 1920],
    c2: ["Color Depth", 8, 24, 8, "bits/px", 24],
    calc: (w, bpp) => {
      const h = Math.round((w * 9) / 16);
      const mp = (w * h) / 1e6;
      const mb = (w * h * (bpp / 8)) / (1024 * 1024);
      return {
        m: [
          ["Resolution", `${w} × ${h}`, "16:9"],
          ["Megapixels", mp.toFixed(2), "MP"],
          ["Raw Size", mb.toFixed(2), "MB"],
          ["Bit Depth", `${bpp}`, "bits/px"],
        ],
        r1: Math.min(1, mp / 8.5),
        r2: bpp / 24,
        curve: (x) => {
          const wv = 320 + x * 3520;
          return (wv * ((wv * 9) / 16) * (bpp / 8)) / (1024 * 1024);
        },
        axes: ["Width (px)", "Size (MB)"],
        state: `${w}×${h} (${mp.toFixed(1)} MP) = ${mb.toFixed(2)} MB`,
        title: "Why Photos Need Compression",
        body: "A single raw 4K photo takes 24 MB—JPEG compression shrinks it ~10× by removing tiny color details eyes miss.",
        sum: `w=${w},mb=${mb.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-file-units-kb-mb-gb-tb",
    title: "Storage Units Explorer: Bytes, KB, MB, GB & TB",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Digital Literacy",
    equation: "1 KB = 1024 B · 1 MB = 1024 KB · 1 GB = 1024 MB",
    summary:
      "Convert songs, photos, and HD movies into bytes, megabytes, and gigabytes to plan drive capacity.",
    keyTakeaway:
      "Each jump up in storage prefix multiplies capacity roughly by 1,000×—meaning 1 Terabyte holds ~1,000 Gigabytes.",
    scene: "memory_cpu",
    c1: ["Drive Size", 1, 1024, 16, "GB", 128],
    c2: ["Avg Photo Size", 1, 15, 1, "MB", 4],
    calc: (gb, photoMb) => {
      const totalMb = gb * 1024;
      const photoCount = Math.floor(totalMb / photoMb);
      const moviesCount = Math.floor(gb / 4);
      return {
        m: [
          ["Drive Capacity", `${gb} GB`, `${(gb / 1024).toFixed(2)} TB`],
          ["Photos Fit", photoCount.toLocaleString(), `@ ${photoMb} MB`],
          ["HD Movies (~4GB)", `${moviesCount}`, "films"],
          ["Total Megabytes", totalMb.toLocaleString(), "MB"],
        ],
        r1: gb / 1024,
        r2: photoMb / 15,
        curve: (x) => Math.floor(((1 + x * 1023) * 1024) / photoMb),
        axes: ["Drive GB", "Photos Capacity"],
        state: `${gb} GB holds ${photoCount.toLocaleString()} photos`,
        title: "Comparing Digital File Sizes",
        body: "Plain text files take only a few kilobytes, whereas video streams burn gigabytes every hour.",
        sum: `gb=${gb},photos=${photoCount}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-download-time-bandwidth",
    title: "Internet Download Speed (Mbps) vs. File Size (MB)",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Networking Basics",
    equation: "Time (s) = (File MB × 8 bits/byte) / Speed Mbps",
    summary:
      "Learn why internet speed is measured in Megabits (Mbps) while file sizes use Megabytes (MB), requiring an 8× conversion.",
    keyTakeaway:
      "Because 1 Byte equals 8 Bits, a 100 Mbps internet connection downloads at most 12.5 Megabytes every second.",
    scene: "network_graph",
    c1: ["Internet Speed", 5, 500, 5, "Mbps", 50],
    c2: ["File Size", 50, 5000, 50, "MB", 500],
    calc: (mbps, fileMb) => {
      const mbPerSec = mbps / 8;
      const sec = fileMb / mbPerSec;
      return {
        m: [
          ["Download Time", sec >= 60 ? `${(sec / 60).toFixed(1)} min` : `${sec.toFixed(1)} s`, ""],
          ["Byte Speed", mbPerSec.toFixed(2), "MB/s"],
          ["Bit Rate", `${mbps}`, "Mbps"],
          ["File Size", `${fileMb}`, "MB"],
        ],
        r1: Math.min(1, mbps / 500),
        r2: Math.min(1, sec / 300),
        curve: (x) => fileMb / ((10 + x * 490) / 8),
        axes: ["Speed (Mbps)", "Time (s)"],
        state: `${fileMb} MB @ ${mbps} Mbps → ${sec.toFixed(1)}s`,
        title: "Megabits vs. Megabytes",
        body: 'Watch lowercase "b" (bits) vs uppercase "B" (bytes)—8 bits pack inside every single byte.',
        sum: `mbps=${mbps},sec=${sec.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-basic-and-or-not-gates",
    title: "Everyday Logic Gates: AND, OR & NOT Switches",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Digital Logic",
    equation: "AND: Both True · OR: Either True · NOT: Flips Input",
    summary:
      "Test two sensor switches A and B (like seatbelt + ignition) through basic AND/OR circuits to see when an alarm lights up.",
    keyTakeaway:
      "An AND gate outputs 1 only when BOTH switches are ON, whereas an OR gate outputs 1 if EITHER switch is ON.",
    scene: "logic_circuit",
    c1: ["Switch A (0 or 1)", 0, 1, 1, "", 1],
    c2: ["Switch B (0 or 1)", 0, 1, 1, "", 0],
    mode: ["AND Gate (A ∧ B)", "OR Gate (A ∨ B)"],
    calc: (a, b, _, m) => {
      const out = m === "a" ? (a && b ? 1 : 0) : a || b ? 1 : 0;
      const nandOut = out ? 0 : 1;
      return {
        m: [
          ["Inputs (A, B)", `(${a}, ${b})`, ""],
          ["Gate Output", out ? "1 (ON)" : "0 (OFF)", m === "a" ? "AND" : "OR"],
          ["NOT Output", nandOut ? "1 (ON)" : "0 (OFF)", "inverted"],
          ["Gate Type", m === "a" ? "Series Switch" : "Parallel Switch", ""],
        ],
        r1: out,
        r2: (a + b) / 2,
        curve: (x) => (m === "a" ? (x > 0.75 ? 1 : 0) : x > 0.25 ? 1 : 0),
        axes: ["Input State", "Output"],
        state: `(${a},${b}) ${m === "a" ? "AND" : "OR"} → ${out}`,
        title: "Building Blocks of Chips",
        body: "Every smartphone processor combines millions of simple AND, OR, and NOT gates to perform math and graphics.",
        sum: `a=${a},b=${b},out=${out}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-loop-counter-iterations",
    title: "Coding Loops: Repeat Counters & Step Savings",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Programming Basics",
    equation: "Total Work = Loop Count × Steps Inside Loop",
    summary:
      "Compare writing repetitive instructions line-by-line against using a concise repeat loop block.",
    keyTakeaway:
      "Loops shrink hundreds of repetitive lines into one clean block, making code faster to write and easier to fix.",
    scene: "algorithm_array",
    c1: ["Repeat Times N", 1, 100, 1, "times", 12],
    c2: ["Blocks Per Step", 1, 6, 1, "blocks", 3],
    calc: (n, k) => {
      const manualLines = n * k;
      const loopLines = k + 1;
      const savedPct = ((manualLines - loopLines) / Math.max(1, manualLines)) * 100;
      return {
        m: [
          ["Total Actions", `${manualLines}`, "executed"],
          ["Loop Code Size", `${loopLines}`, "blocks"],
          ["Manual Copy-Paste", `${manualLines}`, "blocks"],
          ["Code Saved", `${Math.max(0, savedPct).toFixed(0)}%`, "smaller"],
        ],
        r1: n / 100,
        r2: Math.max(0, savedPct / 100),
        curve: (x) => (1 + x * 99) * k,
        axes: ["Repeats N", "Actions Run"],
        state: `Run ${manualLines} actions with only ${loopLines} blocks`,
        title: "Power of Automation Loops",
        body: 'Instead of pasting "move forward" 50 times, a single loop runs cleanly 50 times without clutter.',
        sum: `n=${n},acts=${manualLines}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-if-else-conditionals-branching",
    title: "If / Else Decision Trees & Game Score Rules",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Programming Basics",
    equation: "IF condition TRUE → Branch A ELSE → Branch B",
    summary:
      "Follow how video games and smart thermostats choose different actions dynamically based on threshold comparisons.",
    keyTakeaway:
      "Conditional branches let programs adapt to player scores, sensor temperatures, or passwords automatically.",
    scene: "algorithm_array",
    c1: ["Player Score", 0, 100, 5, "pts", 65],
    c2: ["Pass Threshold", 20, 90, 5, "pts", 50],
    calc: (score, thresh) => {
      const pass = score >= thresh;
      const badge = score >= 90 ? "Gold Star" : pass ? "Level Cleared" : "Try Again";
      return {
        m: [
          ["Condition >= ?", pass ? "TRUE" : "FALSE", `${score} ≥ ${thresh}`],
          ["Branch Taken", pass ? "IF (Win)" : "ELSE (Retry)", ""],
          ["Reward Tier", badge, ""],
          ["Margin", `${score - thresh > 0 ? "+" : ""}${score - thresh}`, "pts"],
        ],
        r1: score / 100,
        r2: thresh / 100,
        curve: (x) => (x * 100 >= thresh ? 1 : 0),
        axes: ["Score (0–100)", "Pass Output"],
        state: `${score} ≥ ${thresh} → ${pass ? "TRUE (IF)" : "FALSE (ELSE)"}`,
        title: "Branching Decision Logic",
        body: "Chaining If / Else-If checks lets a program grade scores cleanly into Bronze, Silver, and Gold tiers.",
        sum: `s=${score},pass=${pass}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-variables-score-tracker",
    title: "Variables in Memory: Name, Value & Type Boxes",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Programming Basics",
    equation: "score = score + bonus  (Assign New Value Into Box)",
    summary: "Watch how a named memory variable updates over game turns without losing its label.",
    keyTakeaway:
      'In programming, "=" stores a new value inside a labeled box—it does not check equality like in algebra.',
    scene: "memory_cpu",
    c1: ["Starting Score", 0, 50, 5, "pts", 10],
    c2: ["Coins Collected", 0, 20, 1, "coins", 7],
    calc: (start, coins) => {
      const updated = start + coins * 10;
      return {
        m: [
          ["Before Update", `${start}`, "int"],
          ["Coins (+10 ea)", `+${coins * 10}`, "bonus"],
          ["After Update", `${updated}`, "stored"],
          ["Variable Name", "playerScore", "labeled box"],
        ],
        r1: Math.min(1, updated / 250),
        r2: coins / 20,
        curve: (x) => start + x * coins * 10,
        axes: ["Coins", "playerScore"],
        state: `playerScore = ${start} → ${updated}`,
        title: "State Mutation Over Time",
        body: "Computers track health bars, timers, and high scores by updating named variable boxes thousands of times per second.",
        sum: `upd=${updated}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-coordinate-turtle-sprite-grid",
    title: "2D Screen Coordinates (X, Y) & Sprite Movement",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Game Coding",
    equation: "New Pos = (x₀ + step·cos θ, y₀ + step·sin θ)",
    summary:
      "Move a game character across an X–Y stage grid using step lengths and heading angles.",
    keyTakeaway:
      "2D games place characters precisely by tracking horizontal X and vertical Y coordinates on a grid.",
    scene: "geometry_measure",
    c1: ["Move Distance", 10, 150, 10, "px", 80],
    c2: ["Heading Angle", 0, 360, 15, "deg", 45],
    calc: (dist, deg) => {
      const rad = (deg * Math.PI) / 180;
      const dx = dist * Math.cos(rad);
      const dy = dist * Math.sin(rad);
      return {
        m: [
          ["New X", dx.toFixed(1), "px"],
          ["New Y", dy.toFixed(1), "px"],
          ["Step Length", `${dist}`, "px"],
          ["Heading", `${deg}°`, ""],
        ],
        r1: dist / 150,
        r2: deg / 360,
        ang: deg,
        curve: (x) => Math.sin(x * Math.PI * 2) * dist,
        axes: ["Angle", "Y Offset"],
        state: `Sprite → (${dx.toFixed(0)}, ${dy.toFixed(0)})`,
        title: "Grid Geometry in Games",
        body: "Moving diagonally changes both X and Y at once—just like a right triangle’s legs.",
        sum: `x=${dx.toFixed(0)},y=${dy.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-guess-number-binary-vs-linear",
    title: "Guess-the-Number Game: Smart Halving vs. One-by-One",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Algorithms Intro",
    equation: "One-by-One: up to N guesses · Halving: at most ⌈log₂ N⌉",
    summary:
      "Discover why guessing the middle number cuts a search range in half every turn to beat guessing 1, 2, 3, 4...",
    keyTakeaway:
      "Even in a list of 1,000 sorted numbers, binary halving finds the secret target in at most 10 guesses!",
    scene: "algorithm_array",
    c1: ["Max Number N", 16, 1024, 16, "items", 128],
    c2: ["Strategy Guess", 1, 10, 1, "rounds", 4],
    mode: ["Smart Halving (Binary)", "Linear One-by-One"],
    calc: (N, _, __, m) => {
      const binMax = Math.ceil(Math.log2(N));
      const linAvg = Math.round(N / 2);
      const speedup = linAvg / binMax;
      return {
        m: [
          ["Smart Max Tries", `${binMax}`, "guesses"],
          ["One-by-One Avg", `${linAvg}`, "guesses"],
          ["Speed Boost", `${speedup.toFixed(1)}×`, "faster"],
          ["Range Size", `1 .. ${N}`, ""],
        ],
        r1: m === "a" ? binMax / 10 : Math.min(1, linAvg / 512),
        r2: N / 1024,
        curve: (x) => (m === "a" ? Math.ceil(Math.log2(16 + x * 1008)) : (16 + x * 1008) / 2),
        axes: ["Range N", "Guesses"],
        state: `N=${N}: Halving ≤ ${binMax} vs Linear ~${linAvg}`,
        title: "Divide and Conquer Power",
        body: "Dictionaries, contact lists, and library catalogs stay instant because sorted data lets computers jump straight to the midpoint.",
        sum: `N=${N},bin=${binMax}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-caesar-shift-cipher-wheel",
    title: "Secret Codes: Caesar Cipher Wheel Shift",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Cybersecurity Intro",
    equation: "Encrypted Index = (Letter + Key) mod 26",
    summary:
      "Spin an ancient Caesar shift key from 1 to 25 to scramble letters and see why tiny key spaces are easy to crack.",
    keyTakeaway:
      "Because there are only 25 possible letter shifts, an attacker can try every single key in seconds—showing why modern encryption uses huge keys.",
    scene: "logic_circuit",
    c1: ["Secret Key Shift", 1, 25, 1, "steps", 3],
    c2: ["Letter Pos (A=0)", 0, 25, 1, "", 7],
    calc: (key, pos) => {
      const plain = String.fromCharCode(65 + pos);
      const encPos = (pos + key) % 26;
      const cipher = String.fromCharCode(65 + encPos);
      return {
        m: [
          ["Plain Letter", plain, `pos ${pos}`],
          ["Secret Shift", `+${key}`, "key"],
          ["Encrypted", cipher, `pos ${encPos}`],
          ["Total Keys", "25", "easy to crack"],
        ],
        r1: key / 25,
        r2: encPos / 25,
        curve: (x) => (Math.round(x * 25) + key) % 26,
        axes: ["Input A–Z", "Output Index"],
        state: `"${plain}" + ${key} → "${cipher}"`,
        title: "Substitution & Wrap-Around Modulo",
        body: "When shifting past Z, wrap cleanly back around to A using modular arithmetic.",
        sum: `k=${key},c=${cipher}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-password-entropy-crack-time",
    title: "Password Strength: Length vs. Character Variety",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Cybersecurity Intro",
    equation: "Combinations = (Alphabet Size)^(Password Length)",
    summary:
      "See how adding just 4 extra characters multiplies password guesses millions of times more than using a tricky short word.",
    keyTakeaway:
      "Length beats cleverness: a 12-character mixed passphrase resists brute-force guessing vastly longer than a 6-character symbol password.",
    scene: "algorithm_array",
    c1: ["Password Length", 4, 16, 1, "chars", 8],
    c2: ["Character Set", 26, 94, 10, "choices", 62],
    calc: (len, charset) => {
      const logComb = len * Math.log10(charset);
      const bits = len * Math.log2(charset);
      const secCrack = Math.pow(10, logComb - 10);
      const label =
        secCrack < 1
          ? "Instant Crack!"
          : secCrack < 3600
            ? `${secCrack.toFixed(0)} sec`
            : secCrack < 86400 * 365
              ? `${(secCrack / 86400).toFixed(0)} days`
              : `${(secCrack / 3.15e7).toExponential(1)} yr`;
      return {
        m: [
          ["Guesses Needed", `10^${logComb.toFixed(1)}`, ""],
          ["Strength Bits", bits.toFixed(0), "bits"],
          ["Crack Est. (10B/s)", label, ""],
          ["Rating", bits > 60 ? "Strong" : bits > 40 ? "Moderate" : "Weak", ""],
        ],
        r1: Math.min(1, bits / 100),
        r2: len / 16,
        curve: (x) => (4 + x * 12) * Math.log2(charset),
        axes: ["Length", "Security Bits"],
        state: `${len} chars → ${bits.toFixed(0)} bits (${label})`,
        title: "Exponential Growth of Key Space",
        body: "Every extra character multiplies total combinations by the full alphabet size (up to 94× per letter!).",
        sum: `len=${len},bits=${bits.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-run-length-compression-rle",
    title: "Run-Length Image Compression (RLE) Savings",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Compression Intro",
    equation: "AAAAABBBCC → 5A3B2C  (Shrinks Repeated Pixels)",
    summary:
      "Compress simple pixel-art drawings by counting consecutive identical colors instead of repeating every single pixel.",
    keyTakeaway:
      "Cartoons and icons with big solid color blocks shrink dramatically with RLE, while noisy photographs expand unless smarter compression is used.",
    scene: "memory_cpu",
    c1: ["Avg Run Length", 1, 20, 1, "pixels", 8],
    c2: ["Image Width", 32, 256, 16, "px", 128],
    calc: (runLen, width) => {
      const rawBytes = width;
      const rleBytes = Math.ceil(width / runLen) * 2;
      const ratio = rawBytes / rleBytes;
      const savedPct = ((rawBytes - rleBytes) / rawBytes) * 100;
      return {
        m: [
          ["Raw Pixels", `${rawBytes}`, "bytes"],
          ["RLE Packed", `${rleBytes}`, "bytes"],
          ["Space Saved", `${savedPct.toFixed(1)}%`, savedPct < 0 ? "(Expands!)" : "smaller"],
          ["Ratio", `${ratio.toFixed(2)}×`, ""],
        ],
        r1: Math.max(0.05, savedPct / 100),
        r2: runLen / 20,
        curve: (x) => (1 - 2 / (1 + x * 19)) * 100,
        axes: ["Run Length", "Saved %"],
        state: `Run=${runLen} → ${savedPct > 0 ? savedPct.toFixed(0) + "% smaller" : "Expands!"}`,
        title: "Lossless Pattern Packing",
        body: "Notice that when run length equals 1 (every pixel differs), RLE actually doubles file size!",
        sum: `run=${runLen},sav=${savedPct.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-robot-grid-path-steps",
    title: "Robot Grid Navigation & Manhattan Distance",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Robotics & Logic",
    equation: "Grid Steps = |Δx| + |Δy|  (No Diagonal Moves)",
    summary:
      "Calculate the shortest city-block grid path and battery cost for a floor robot navigating around obstacle rows.",
    keyTakeaway:
      "Robots restricted to North/South/East/West grid steps follow Manhattan distance |Δx| + |Δy| instead of straight-line diagonal distance.",
    scene: "geometry_measure",
    c1: ["Target East (Δx)", 0, 20, 1, "cells", 9],
    c2: ["Target North (Δy)", 0, 20, 1, "cells", 6],
    calc: (dx, dy) => {
      const manhattan = dx + dy;
      const straight = Math.hypot(dx, dy);
      return {
        m: [
          ["Grid Steps", `${manhattan}`, "blocks"],
          ["Straight Line", straight.toFixed(2), "blocks"],
          ["Extra Detour", `+${(manhattan - straight).toFixed(2)}`, "blocks"],
          ["Turns Needed", dx > 0 && dy > 0 ? "1+ Turn" : "0 Turns", ""],
        ],
        r1: manhattan / 40,
        r2: straight / 28.3,
        curve: (x) => dx * x + dy * x,
        axes: ["Progress", "Cumulative Steps"],
        state: `Grid=${manhattan} steps vs Straight=${straight.toFixed(1)}`,
        title: "City-Block vs. Euclidean Pathing",
        body: "Delivery drones fly straight Euclidean lines, while street cars and grid bots obey Manhattan block distance.",
        sum: `man=${manhattan}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-sensor-threshold-thermostat",
    title: "Smart Sensors: Thermostat Hysteresis & Anti-Flicker",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Physical Computing",
    equation: "ON if T < Target − Δ  ·  OFF if T > Target + Δ",
    summary:
      "See why smart thermostats and micro:bit controllers use a deadband gap Δ so heaters do not chatter rapidly on and off.",
    keyTakeaway:
      "Adding a small buffer zone (hysteresis) keeps hardware switches smooth and stops rapid flickering around the setpoint.",
    scene: "thermo_fluid",
    c1: ["Room Temp", 15, 30, 0.5, "°C", 20.5],
    c2: ["Target Temp", 18, 26, 0.5, "°C", 22],
    c3: ["Buffer ±Δ", 0.2, 2.5, 0.2, "°C", 1.0],
    calc: (room, target, buf) => {
      const state =
        room < target - buf ? "HEATER ON" : room > target + buf ? "HEATER OFF" : "HOLD (Deadband)";
      return {
        m: [
          ["Controller State", state, ""],
          ["Switch-On Point", `${(target - buf).toFixed(1)}°C`, ""],
          ["Switch-Off Point", `${(target + buf).toFixed(1)}°C`, ""],
          ["Error ΔT", `${(room - target).toFixed(1)}°C`, ""],
        ],
        r1: (room - 15) / 15,
        r2: buf / 2.5,
        curve: (x) => (15 + x * 15 < target - buf ? 1 : 15 + x * 15 > target + buf ? 0 : 0.5),
        axes: ["Room T", "Heater Signal"],
        state: `${room}°C → ${state}`,
        title: "Feedback Control Without Chatter",
        body: "Refrigerators, air conditioners, and automatic streetlamps all use hysteresis deadbands to protect relays.",
        sum: `T=${room},st=${state}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-internet-packet-hopping",
    title: "How Internet Packets Split & Hop Across Routers",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Networking Basics",
    equation: "Packets = ⌈File Bytes / Packet Size⌉ · Total Latency = Hops × Delay",
    summary:
      "Watch a large message break into numbered packets hopping across intermediate routers to reassemble cleanly at the destination.",
    keyTakeaway:
      "Splitting files into small packets lets millions of users share the same cables fairly—if one packet gets lost, only that piece resends.",
    scene: "network_graph",
    c1: ["Message Size", 10, 500, 10, "KB", 120],
    c2: ["Router Hops", 2, 20, 1, "routers", 8],
    calc: (kb, hops) => {
      const packets = Math.ceil((kb * 1024) / 1500);
      const rttMs = hops * 4.5;
      return {
        m: [
          ["1.5KB Packets", `${packets}`, "chunks"],
          ["Round-Trip Delay", rttMs.toFixed(1), "ms"],
          ["Router Hops", `${hops}`, "steps"],
          ["Size", `${kb} KB`, ""],
        ],
        r1: Math.min(1, packets / 350),
        r2: hops / 20,
        curve: (x) => (1 + x * 19) * 4.5,
        axes: ["Router Hops", "Latency (ms)"],
        state: `${packets} packets across ${hops} routers (${rttMs.toFixed(0)} ms)`,
        title: "Packet-Switched Resilience",
        body: "Even if packets arrive out of order across different network paths, sequence numbers reassemble the original file cleanly.",
        sum: `pkts=${packets},hops=${hops}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ms-parity-bit-error-check",
    title: "Even Parity Bit Error Detector (1-Bit Flip Catcher)",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Data Reliability",
    equation: "Parity Bit p = (Σ data bits) mod 2  (Makes Total 1s Even)",
    summary:
      "Add one extra parity check bit to a 7-bit message so the receiver catches single-bit static glitches automatically.",
    keyTakeaway:
      "Counting whether the total number of 1s is still even detects any single flipped bit instantly—used in barcodes, QR codes, and RAM.",
    scene: "logic_circuit",
    c1: ["7-Bit Message", 0, 127, 1, "dec", 85],
    c2: ["Inject Bit Flip?", 0, 1, 1, "flip", 0],
    calc: (val, flip) => {
      const bin7 = val.toString(2).padStart(7, "0");
      const ones = bin7.split("").filter((c) => c === "1").length;
      const parity = ones % 2;
      const rxOnes = ones + parity + flip;
      const ok = rxOnes % 2 === 0;
      return {
        m: [
          ["7-Bit Data", bin7, ""],
          ["Added Parity Bit", `${parity}`, "even rule"],
          ["Total Received 1s", `${rxOnes}`, ok ? "Even (OK)" : "Odd (Error!)"],
          ["Check Status", ok ? "Valid Packet" : "Corruption Caught!", ""],
        ],
        r1: ones / 7,
        r2: ok ? 0.9 : 0.2,
        curve: (x) => (x > 0.5 ? (ok ? 1 : 0) : parity),
        axes: ["Verify Stage", "Signal"],
        state: `${bin7}+[${parity}] → ${ok ? "Clean" : "1-Bit Error Caught!"}`,
        title: "Simple Self-Checking Codes",
        body: "Checksums extend this exact idea to catch multi-bit glitches on bank cards, ISBN book numbers, and Wi-Fi frames.",
        sum: `val=${val},ok=${ok}`,
      };
    },
  }),

  // ── MATRIC / HIGH SCHOOL COMPUTER SCIENCE (12) ──────────────────────────────
  buildScaleSpec({
    id: "cs-hs-twos-complement-signed-integers",
    title: "Two’s Complement Signed Binary Negative Numbers",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Computer Arithmetic",
    equation: "−x = (~x) + 1  ·  Range (8-bit): −128 .. +127",
    summary:
      "Flip all bits and add 1 to represent negative integers in 8-bit hardware so addition and subtraction use the exact same adder circuit.",
    keyTakeaway:
      'Two’s complement eliminates "negative zero" and makes adding positive and negative numbers work seamlessly in one binary adder.',
    scene: "logic_circuit",
    c1: ["Signed Value", -128, 127, 1, "int8", -42],
    c2: ["Add Offset", -30, 30, 5, "", 10],
    calc: (val, off) => {
      const u8 = ((val % 256) + 256) % 256;
      const bin = u8.toString(2).padStart(8, "0");
      const sum = val + off;
      const overflow = sum > 127 || sum < -128;
      return {
        m: [
          ["8-Bit Pattern", bin, "two's comp"],
          ["Sign Bit (MSB)", bin[0], val < 0 ? "Negative" : "Non-Neg"],
          ["Sum Result", `${sum}`, overflow ? "Overflow!" : "Valid int8"],
          ["Hex Byte", "0x" + u8.toString(16).toUpperCase().padStart(2, "0"), ""],
        ],
        r1: (val + 128) / 255,
        r2: overflow ? 0.95 : 0.35,
        curve: (x) => -128 + x * 255,
        axes: ["Unsigned Step", "Signed int8"],
        state: `${val} → ${bin}${overflow ? " (OVERFLOW)" : ""}`,
        title: "Hardware Negative Representation",
        body: "Whenever an 8-bit sum crosses +127, signed overflow wraps abruptly around into negative numbers.",
        sum: `val=${val},bin=${bin}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hs-de-morgan-boolean-laws",
    title: "Boolean Algebra & De Morgan’s Gate Equivalence",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Boolean Logic",
    equation: "¬(A ∧ B) ≡ (¬A) ∨ (¬B)  ·  ¬(A ∨ B) ≡ (¬A) ∧ (¬B)",
    summary:
      "Verify De Morgan’s laws by comparing NAND/NOR circuits against inverted-input OR/AND equivalents across all truth combinations.",
    keyTakeaway:
      "De Morgan’s laws allow engineers to convert any digital expression purely into universal NAND gates for cheaper silicon chips.",
    scene: "logic_circuit",
    c1: ["Input A", 0, 1, 1, "", 1],
    c2: ["Input B", 0, 1, 1, "", 0],
    mode: ["¬(A∧B) = ¬A ∨ ¬B", "¬(A∨B) = ¬A ∧ ¬B"],
    calc: (a, b, _, m) => {
      const lhs = m === "a" ? (a && b ? 0 : 1) : a || b ? 0 : 1;
      const rhs = m === "a" ? (!a || !b ? 1 : 0) : !a && !b ? 1 : 0;
      return {
        m: [
          ["Left Side", `${lhs}`, m === "a" ? "NAND" : "NOR"],
          ["Right Side", `${rhs}`, m === "a" ? "¬A∨¬B" : "¬A∧¬B"],
          ["Equivalent?", lhs === rhs ? "Always Equal ✓" : "Mismatch", ""],
          ["Inputs", `A=${a}, B=${b}`, ""],
        ],
        r1: lhs,
        r2: (a + b) / 2,
        curve: (x) => ((x < 0.75 && m === "a") || (x < 0.25 && m === "b") ? 1 : 0),
        axes: ["Truth Row (00..11)", "Output"],
        state: `LHS=${lhs} ≡ RHS=${rhs}`,
        title: "Break the Line, Change the Sign",
        body: "Software developers use De Morgan’s law daily to simplify complex inverted if-conditions cleanly.",
        sum: `a=${a},b=${b},out=${lhs}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hs-fetch-decode-execute-clock",
    title: "Fetch–Decode–Execute CPU Clock Cycle & IPC Throughput",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Computer Architecture",
    equation: "Throughput (MIPS) = Clock GHz × 1000 × IPC",
    summary:
      "Explore how CPU clock frequency, Instructions Per Cycle (IPC), and memory wait stalls set real instruction execution speed.",
    keyTakeaway:
      "Clock speed alone doesn’t dictate performance—memory cache misses force fast CPUs to sit idle for hundreds of wasted clock ticks.",
    scene: "memory_cpu",
    c1: ["Clock Speed", 1.0, 5.5, 0.25, "GHz", 3.6],
    c2: ["IPC Efficiency", 0.4, 3.0, 0.2, "inst/cycle", 1.4],
    calc: (ghz, ipc) => {
      const mips = ghz * 1000 * ipc;
      const cycleNs = 1 / ghz;
      return {
        m: [
          ["Throughput", `${(mips / 1000).toFixed(2)} B`, "inst/sec"],
          ["Clock Period", cycleNs.toFixed(3), "ns/tick"],
          ["IPC Rate", ipc.toFixed(1), "inst/clk"],
          ["Clock Freq", ghz.toFixed(2), "GHz"],
        ],
        r1: Math.min(1, mips / 15000),
        r2: ghz / 5.5,
        curve: (x) => (1 + x * 4.5) * ipc,
        axes: ["Clock (GHz)", "BIPS"],
        state: `${ghz.toFixed(2)} GHz × ${ipc.toFixed(1)} IPC = ${(mips / 1000).toFixed(2)} B/s`,
        title: "Von Neumann Instruction Cycle",
        body: "During every 0.3-nanosecond tick, the Control Unit increments the Program Counter, decodes opcodes, and triggers the ALU.",
        sum: `ghz=${ghz},bips=${(mips / 1000).toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hs-bubble-vs-insertion-sort-ops",
    title: "Bubble Sort vs. Insertion Sort: Quadratic Comparisons",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Algorithms",
    equation: "Worst-Case Comparisons ≈ N (N − 1) / 2",
    summary:
      "Compare total element comparisons when sorting N items using quadratic loops—seeing why already-sorted lists favor Insertion Sort.",
    keyTakeaway:
      "Insertion Sort skips inner comparisons on almost-sorted arrays (O(N)), whereas naive Bubble Sort wastes quadratic steps unless early-exit flags are added.",
    scene: "algorithm_array",
    c1: ["Array Size N", 10, 200, 10, "items", 50],
    c2: ["Presortedness %", 0, 100, 10, "%", 40],
    calc: (N, sortedPct) => {
      const worst = (N * (N - 1)) / 2;
      const insOps = Math.round(worst * (1 - (sortedPct / 100) * 0.92));
      return {
        m: [
          ["Worst-Case N(N−1)/2", worst.toLocaleString(), "ops"],
          ["Insertion Ops", insOps.toLocaleString(), "ops"],
          ["Merge Sort (~N logN)", Math.round(N * Math.log2(N)).toLocaleString(), "ops"],
          ["Sorted %", `${sortedPct}%`, ""],
        ],
        r1: Math.min(1, insOps / 20000),
        r2: N / 200,
        curve: (x) => {
          const nv = 10 + x * 190;
          return (nv * (nv - 1)) / 2;
        },
        axes: ["Array N", "Quadratic Ops"],
        state: `N=${N}: Ins=${insOps.toLocaleString()} vs O(N logN)=${Math.round(N * Math.log2(N))}`,
        title: "Why Algorithm Choice Beats Hardware",
        body: "At N = 200, Merge Sort does ~1,500 comparisons while quadratic worst-case needs ~20,000.",
        sum: `N=${N},ins=${insOps}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hs-linear-vs-binary-search-steps",
    title: "Linear Search vs. Binary Search Step Scaling",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Algorithms",
    equation: "Linear: O(N)  vs.  Binary Search: O(log₂ N)",
    summary:
      "Contrast scanning unsorted items sequentially against halving sorted lists across database sizes up to 1,000,000 records.",
    keyTakeaway:
      "Searching 1,000,000 sorted rows takes at most 20 binary comparisons—50,000× faster than average linear scanning.",
    scene: "algorithm_array",
    c1: ["Dataset log₁₀(N)", 2, 6, 0.25, "log N", 4],
    c2: ["Sort Overhead?", 0, 1, 1, "mode", 1],
    calc: (logN, sorted) => {
      const N = Math.pow(10, logN);
      const linAvg = N / 2;
      const binMax = Math.ceil(Math.log2(N));
      const active = sorted ? binMax : linAvg;
      return {
        m: [
          ["Dataset N", N.toExponential(0), "rows"],
          ["Binary Search", `${binMax}`, "max steps"],
          ["Linear Avg", linAvg.toLocaleString(), "steps"],
          ["Speedup", `${Math.round(linAvg / binMax).toLocaleString()}×`, ""],
        ],
        r1: Math.min(1, binMax / 25),
        r2: (logN - 2) / 4,
        curve: (x) => Math.ceil(Math.log2(Math.pow(10, 2 + x * 4))),
        axes: ["log₁₀ N", "Binary Steps"],
        state: `N=${N.toExponential(0)} → Binary ${binMax} vs Linear ${linAvg.toLocaleString()}`,
        title: "Logarithmic Speed at Massive Scale",
        body: "Pre-sorting or indexing a database column unlocks logarithmic binary lookup.",
        sum: `logN=${logN},act=${active}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hs-audio-sampling-nyquist-bitrate",
    title: "Digital Audio Sampling Rate, Bit Depth & Nyquist Theorem",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Multimedia Representation",
    equation: "Bitrate = Sample Rate × Bit Depth × Channels  ·  f_s ≥ 2 f_max",
    summary:
      "Capture analog sound waves digitally and see why CD audio samples at 44.1 kHz (over twice human 20 kHz hearing limit).",
    keyTakeaway:
      "Sampling below twice the highest sound frequency causes aliasing distortion; higher bit depth lowers background quantization hiss.",
    scene: "wave_optics",
    c1: ["Sample Rate f_s", 8, 96, 4, "kHz", 44],
    c2: ["Bit Depth", 8, 24, 4, "bits", 16],
    calc: (fsKhz, bits) => {
      const nyquistKhz = fsKhz / 2;
      const kbpsStereo = fsKhz * bits * 2;
      const snrDb = 6.02 * bits + 1.76;
      return {
        m: [
          ["Max Freq (Nyquist)", nyquistKhz.toFixed(1), "kHz"],
          ["Stereo Bitrate", kbpsStereo.toFixed(0), "kbps"],
          ["Dynamic Range", snrDb.toFixed(1), "dB SNR"],
          ["1 Min WAV", `${((kbpsStereo * 60) / 8000).toFixed(2)}`, "MB"],
        ],
        r1: Math.min(1, nyquistKhz / 25),
        r2: bits / 24,
        curve: (x) => Math.sin(x * Math.PI * 6) * (1 - 0.12 / Math.max(0.5, bits / 8)),
        axes: ["Time", "Sampled Wave"],
        state: `${fsKhz} kHz / ${bits}-bit = ${kbpsStereo} kbps`,
        title: "Time & Amplitude Quantization",
        body: "16-bit CD audio achieves ~98 dB dynamic range across 65,536 discrete volume levels.",
        sum: `fs=${fsKhz},kbps=${kbpsStereo}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hs-ipv4-address-classes-hosts",
    title: "IPv4 Address Octets, Host Counts & IPv6 Exhaustion",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Networking",
    equation: "Usable Hosts = 2^(32 − Prefix) − 2",
    summary:
      "Calculate local network capacity from subnet masks (/24, /16, /8) and see why 4.3 billion IPv4 addresses ran out.",
    keyTakeaway:
      "Reserving Network and Broadcast addresses leaves 254 usable devices on a standard /24 home or classroom Wi-Fi subnet.",
    scene: "network_graph",
    c1: ["CIDR Prefix /n", 16, 30, 1, "", 24],
    c2: ["Devices Needed", 10, 500, 10, "hosts", 120],
    calc: (pfx, needed) => {
      const hostBits = 32 - pfx;
      const usable = Math.max(0, Math.pow(2, hostBits) - 2);
      const fits = usable >= needed;
      return {
        m: [
          ["Usable Hosts", usable.toLocaleString(), `2^${hostBits}−2`],
          ["Host Bits", `${hostBits}`, "bits"],
          ["Fits Need?", fits ? "Sufficient ✓" : "Subnet Too Small!", ""],
          ["Mask Class", `/${pfx}`, ""],
        ],
        r1: Math.min(1, Math.log2(Math.max(2, usable)) / 16),
        r2: fits ? 0.85 : 0.25,
        curve: (x) => Math.pow(2, 32 - (16 + x * 14)) - 2,
        axes: ["Prefix /16../30", "Hosts"],
        state: `/${pfx} → ${usable.toLocaleString()} usable hosts`,
        title: "32-Bit Internet Addressing Limits",
        body: "IPv6 expands addresses from 32 bits to 128 bits (~3.4×10³⁸), giving every grain of sand billions of addresses.",
        sum: `pfx=${pfx},usable=${usable}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hs-sql-select-where-filter-cost",
    title: "Relational Database Tables: SELECT, WHERE & Index Scan Cost",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Databases",
    equation: "Full Table Scan: O(N)  vs.  B-Tree Index Lookup: O(log N)",
    summary:
      "Compare scanning every student record row-by-row against jumping straight to matching rows with a primary-key index.",
    keyTakeaway:
      "Adding a database index turns slow full-table scans into near-instant logarithmic lookups on million-row tables.",
    scene: "memory_cpu",
    c1: ["Table Rows N (k)", 1, 500, 10, "k rows", 100],
    c2: ["Selectivity %", 1, 50, 2, "% match", 5],
    calc: (nK, selPct) => {
      const rows = nK * 1000;
      const matched = Math.round(rows * (selPct / 100));
      const idxReads = Math.ceil(Math.log2(rows)) + matched;
      return {
        m: [
          ["Full Scan Cost", rows.toLocaleString(), "row reads"],
          ["Indexed Reads", idxReads.toLocaleString(), "with index"],
          ["Matched Rows", matched.toLocaleString(), `${selPct}%`],
          ["Speedup", `${Math.max(1, rows / idxReads).toFixed(1)}×`, ""],
        ],
        r1: Math.min(1, idxReads / rows),
        r2: selPct / 50,
        curve: (x) => (1 + x * 499) * 1000,
        axes: ["Rows (k)", "Full Scan Cost"],
        state: `Indexed ${idxReads.toLocaleString()} vs Full ${rows.toLocaleString()}`,
        title: "Primary Keys & Query Speed",
        body: "When a query matches over ~30% of a table, databases wisely switch back to sequential scan instead of bouncing across index pointers.",
        sum: `nK=${nK},idx=${idxReads}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hs-html-css-dom-render-budget",
    title: "Web Browser DOM Tree Depth & 60 FPS Frame Budget",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Web Engineering",
    equation: "Frame Budget = 1000 ms / 60 Hz = 16.67 ms per frame",
    summary:
      "Budget HTML DOM node count and layout reflow complexity to keep web animations fluid at 60 frames per second.",
    keyTakeaway:
      "Excessive nested DOM nodes inflate browser style and layout recalculation time past the 16.6 ms 60-FPS deadline, causing scroll stutter.",
    scene: "memory_cpu",
    c1: ["DOM Nodes", 100, 6000, 100, "nodes", 1200],
    c2: ["Reflow Triggers", 1, 15, 1, "/frame", 2],
    calc: (nodes, reflows) => {
      const frameMs = 1.5 + (nodes / 1000) * 2.2 * reflows;
      const fps = Math.min(60, 1000 / frameMs);
      return {
        m: [
          ["Est. Frame Time", frameMs.toFixed(1), "ms"],
          ["Target Budget", "16.67", "ms (60fps)"],
          ["Achieved FPS", fps.toFixed(0), "fps"],
          ["Smoothness", frameMs <= 16.67 ? "Silky 60 FPS" : "Frame Drops!", ""],
        ],
        r1: Math.min(1, frameMs / 35),
        r2: fps / 60,
        curve: (x) => 1.5 + ((100 + x * 5900) / 1000) * 2.2 * reflows,
        axes: ["DOM Nodes", "Frame Time (ms)"],
        state: `${frameMs.toFixed(1)} ms/frame (~${fps.toFixed(0)} FPS)`,
        title: "Avoiding Layout Thrashing",
        body: "Animating CSS transform and opacity runs purely on the GPU compositor without triggering expensive layout reflows.",
        sum: `nodes=${nodes},fps=${fps.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hs-symmetric-vs-asymmetric-crypto",
    title: "Symmetric AES vs. Asymmetric RSA Encryption Speed",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Cybersecurity",
    equation: "HTTPS Hybrid: RSA/ECDHE swaps 256-bit Key → AES streams data",
    summary:
      "See why HTTPS websites never encrypt gigabytes with public-key math directly, instead using hybrid key exchange + fast symmetric AES.",
    keyTakeaway:
      "Asymmetric RSA solves the key-distribution problem across untrusted networks, while AES delivers ~1,000× faster bulk encryption.",
    scene: "network_graph",
    c1: ["Payload Size", 1, 500, 10, "MB", 100],
    c2: ["AES Hardware?", 0, 1, 1, "AES-NI", 1],
    calc: (mb, hw) => {
      const aesSpeedMbps = hw ? 3000 : 250;
      const aesMs = ((mb * 8) / aesSpeedMbps) * 1000;
      const rsaMs = mb * 420;
      return {
        m: [
          ["AES Time", aesMs.toFixed(1), "ms"],
          ["Pure RSA Time", `${(rsaMs / 1000).toFixed(1)} s`, "if bulk"],
          ["Speed Ratio", `${Math.round(rsaMs / aesMs).toLocaleString()}×`, "AES faster"],
          ["Payload", `${mb} MB`, ""],
        ],
        r1: Math.min(1, aesMs / 1000),
        r2: hw ? 0.9 : 0.4,
        curve: (x) => (((1 + x * 499) * 8) / aesSpeedMbps) * 1000,
        axes: ["Payload MB", "AES ms"],
        state: `${mb} MB: AES ${aesMs.toFixed(0)}ms vs RSA ${(rsaMs / 1000).toFixed(0)}s`,
        title: "Best of Both Cryptosystems",
        body: "Hardware AES-NI CPU instructions encrypt gigabytes per second effortlessly during TLS streaming.",
        sum: `mb=${mb},aes=${aesMs.toFixed(0)}ms`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hs-phishing-2fa-risk-probability",
    title: "Two-Factor Authentication (2FA) Breach Risk Reduction",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Cybersecurity",
    equation: "P(Breach) = P(Phish Password) × P(Bypass 2FA)",
    summary:
      "Model account takeover risk across password reuse, SMS codes, and cryptographic passkeys/FIDO2 tokens.",
    keyTakeaway:
      "Reusing passwords across breaches makes password-only logins fragile, whereas cryptographic passkeys block phishing domains mathematically.",
    scene: "stats_prob",
    c1: ["Password Reuse Risk", 5, 80, 5, "%", 35],
    c2: ["2FA Factor Strength", 1, 3, 1, "tier", 3],
    calc: (reusePct, tier) => {
      const pPass = reusePct / 100;
      const bypass = tier === 1 ? 1.0 : tier === 2 ? 0.12 : 0.005;
      const pBreach = pPass * bypass * 100;
      const label =
        tier === 1 ? "Password Only" : tier === 2 ? "SMS / TOTP Code" : "Hardware Passkey";
      return {
        m: [
          ["Account Breach %", pBreach < 0.1 ? pBreach.toFixed(3) : pBreach.toFixed(1), "%"],
          ["Protection Tier", label, ""],
          ["Risk Reduction", `${((1 - bypass) * 100).toFixed(1)}%`, ""],
          ["Reuse Risk", `${reusePct}%`, ""],
        ],
        r1: Math.min(1, pBreach / 50),
        r2: tier / 3,
        curve: (x) => x * 100 * bypass,
        axes: ["Pass Risk %", "Breach %"],
        state: `${label} → Breach Prob ${pBreach.toFixed(2)}%`,
        title: "Defense-in-Depth Authentication",
        body: "Origin-bound WebAuthn passkeys refuse to sign challenges from lookalike phishing URLs automatically.",
        sum: `tier=${tier},risk=${pBreach.toFixed(2)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hs-git-commit-branch-merge-dag",
    title: "Version Control DAG: Commits, Branches & 3-Way Merge",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Software Engineering",
    equation: "Commit Hash = SHA(Tree + Parent Commit + Author)",
    summary:
      "Trace how feature branches diverge from a common ancestor commit and reconcile cleanly via 3-way merge snapshots.",
    keyTakeaway:
      "Git finds the nearest common ancestor commit automatically so teammates can edit separate files in parallel without overwriting work.",
    scene: "network_graph",
    c1: ["Main Commits", 1, 20, 1, "commits", 6],
    c2: ["Feature Commits", 1, 15, 1, "commits", 4],
    calc: (mainC, featC) => {
      const totalNodes = mainC + featC + 1;
      const conflictRisk = Math.min(95, mainC * featC * 0.8);
      return {
        m: [
          ["Total DAG Commits", `${totalNodes}`, "incl. merge"],
          ["Branch Span", `${featC}`, "isolated"],
          ["Merge Conflict Risk", `${conflictRisk.toFixed(0)}%`, "est"],
          ["Merge Type", mainC <= 1 ? "Fast-Forward" : "3-Way Merge", ""],
        ],
        r1: totalNodes / 36,
        r2: conflictRisk / 100,
        curve: (x) => Math.min(95, mainC * (1 + x * 14) * 0.8),
        axes: ["Feature Size", "Conflict %"],
        state: `${totalNodes} commits (${mainC <= 1 ? "Fast-Forward" : "3-Way Merge"})`,
        title: "Cryptographic Snapshot History",
        body: "Frequent small pulls keep branch divergence short and minimize manual merge conflict resolution.",
        sum: `tot=${totalNodes}`,
      };
    },
  }),

  // ── FSc / ICS · A-LEVEL / AP COMPUTER SCIENCE (9) ──────────────────────────
  buildScaleSpec({
    id: "cs-ap-recursion-call-stack-depth",
    title: "Recursion Call-Stack Depth vs. Tail-Call Iteration",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Programming Paradigms",
    equation: "Naive Fib(n): O(2ⁿ) calls, O(n) stack · DP/Loop: O(n) time, O(1) space",
    summary:
      "Measure call-stack frames and redundant tree branching when computing Fibonacci recursively without memoization.",
    keyTakeaway:
      "Naive double recursion explodes exponentially in time and risks stack overflow, whereas memoization or iteration solves in linear time.",
    scene: "algorithm_array",
    c1: ["Input n", 2, 24, 1, "", 10],
    c2: ["Frame Size", 16, 128, 16, "bytes", 48],
    mode: ["Naive Tree Recursion", "Memoized DP"],
    calc: (n, frameB, _, m) => {
      const naiveCalls = Math.round(Math.pow(1.618, n + 1) * 1.1);
      const memoCalls = Math.max(1, 2 * n - 1);
      const activeCalls = m === "a" ? naiveCalls : memoCalls;
      const stackKb = (n * frameB) / 1024;
      return {
        m: [
          ["Function Calls", activeCalls.toLocaleString(), m === "a" ? "O(1.618ⁿ)" : "O(n)"],
          ["Stack Depth", `${n}`, "frames"],
          ["Stack Memory", stackKb.toFixed(2), "KB"],
          [
            "Overlap Saved",
            m === "b" ? `${(naiveCalls - memoCalls).toLocaleString()} calls` : "0",
            "",
          ],
        ],
        r1: Math.min(1, Math.log10(activeCalls) / 6),
        r2: n / 24,
        curve: (x) => (m === "a" ? Math.pow(1.618, 2 + x * 20) : 2 * (2 + x * 20)),
        axes: ["Input n", "Calls"],
        state: `n=${n} → ${activeCalls.toLocaleString()} calls`,
        title: "Call Stack Frames & Memoization",
        body: "Caching subproblem answers eliminates identical repeated branches across recursive call trees.",
        sum: `n=${n},calls=${activeCalls}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ap-oop-inheritance-polymorphism-vtable",
    title: "OOP Class Hierarchy, Virtual Dispatch & V-Table Memory",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Object-Oriented Design",
    equation: "Object Size = vptr (8B) + Inherited Fields + Subclass Fields",
    summary:
      "Inspect memory layout and dynamic polymorphism dispatch overhead across object-oriented inheritance hierarchies.",
    keyTakeaway:
      "A single vtable pointer per object enables runtime polymorphism so shared interface code handles new subclasses without edits.",
    scene: "memory_cpu",
    c1: ["Object Count", 100, 50000, 500, "objs", 5000],
    c2: ["Fields Per Obj", 2, 16, 1, "fields", 6],
    calc: (count, fields) => {
      const bytesPerObj = 8 + fields * 8;
      const totalKb = (count * bytesPerObj) / 1024;
      const vptrPct = (8 / bytesPerObj) * 100;
      return {
        m: [
          ["Object Size", `${bytesPerObj}`, "bytes"],
          [
            "Total Heap",
            totalKb > 1024 ? `${(totalKb / 1024).toFixed(2)} MB` : `${totalKb.toFixed(1)} KB`,
            "",
          ],
          ["vptr Overhead", `${vptrPct.toFixed(1)}%`, "8B/obj"],
          ["Dispatch", "1 Pointer Hop", "O(1)"],
        ],
        r1: Math.min(1, totalKb / 4000),
        r2: fields / 16,
        curve: (x) => ((100 + x * 49900) * bytesPerObj) / 1024,
        axes: ["Objects", "Heap (KB)"],
        state: `${bytesPerObj} B/obj · Total ${totalKb.toFixed(0)} KB`,
        title: "Dynamic Binding Under the Hood",
        body: "For tiny high-frequency objects like 3D particles, data-oriented arrays skip vtable pointers to maximize CPU cache density.",
        sum: `bytes=${bytesPerObj},kb=${totalKb.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ap-relational-normalization-redundancy",
    title: "Database Normalization (1NF → 3NF) & Duplication Elimination",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Database Systems",
    equation: "Flat Storage ∝ Orders × Repeated Customer Bytes vs. Normalized Join",
    summary:
      "Quantify storage savings and update-anomaly elimination when splitting flat tables into Third Normal Form (3NF) foreign-key tables.",
    keyTakeaway:
      "Normalization stores shared entity facts once—so updating an address edits one row instead of corrupting thousands of order records.",
    scene: "memory_cpu",
    c1: ["Orders Per User", 1, 40, 1, "orders", 12],
    c2: ["Users (k)", 1, 50, 1, "k users", 10],
    calc: (ordPerUser, usersK) => {
      const totalOrders = ordPerUser * usersK * 1000;
      const flatMb = (totalOrders * 280) / (1024 * 1024);
      const normMb = (usersK * 1000 * 240 + totalOrders * 44) / (1024 * 1024);
      const savedPct = ((flatMb - normMb) / flatMb) * 100;
      return {
        m: [
          ["Flat Table Size", flatMb.toFixed(1), "MB"],
          ["3NF Normalized", normMb.toFixed(1), "MB"],
          ["Storage Saved", `${savedPct.toFixed(1)}%`, ""],
          ["Anomalies Fixed", "Insert/Update/Del", "3NF"],
        ],
        r1: Math.max(0.05, savedPct / 100),
        r2: ordPerUser / 40,
        curve: (x) => {
          const o = 1 + x * 39;
          const fl = o * 280;
          const nm = 240 + o * 44;
          return ((fl - nm) / fl) * 100;
        },
        axes: ["Orders/User", "3NF Saved %"],
        state: `3NF saves ${savedPct.toFixed(1)}% (${normMb.toFixed(1)} vs ${flatMb.toFixed(1)} MB)`,
        title: "Eliminating Redundant Anomalies",
        body: "Every non-key attribute in 3NF depends strictly on the key, the whole key, and nothing but the key.",
        sum: `ord=${ordPerUser},sav=${savedPct.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ap-binary-heap-priority-queue",
    title: "Binary Min-Heap Priority Queue & O(log n) Percolation",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Data Structures",
    equation: "Parent(i) = ⌊(i−1)/2⌋ · Left = 2i+1 · Height = ⌊log₂ N⌋",
    summary:
      "Compare unsorted array priority extraction against compact array-backed binary min-heaps powering ER triage and task schedulers.",
    keyTakeaway:
      "Storing a complete binary tree inside a flat array eliminates pointer overhead while maintaining O(log N) inserts and pop-min.",
    scene: "algorithm_array",
    c1: ["Queue Size N", 16, 4096, 64, "items", 512],
    c2: ["Batch Pops k", 1, 50, 1, "pops", 10],
    calc: (N, k) => {
      const h = Math.ceil(Math.log2(N));
      const heapCost = k * h * 2;
      const listCost = k * N;
      return {
        m: [
          ["Tree Height", `${h}`, "levels"],
          ["Heap Cost (k pops)", `${heapCost}`, "swaps"],
          ["Unsorted List Cost", listCost.toLocaleString(), "scans"],
          ["Speedup", `${(listCost / heapCost).toFixed(1)}×`, ""],
        ],
        r1: h / 12,
        r2: Math.min(1, k / 50),
        curve: (x) => Math.ceil(Math.log2(16 + x * 4080)),
        axes: ["Queue Size N", "Height log₂N"],
        state: `N=${N} → Height ${h} (${(listCost / heapCost).toFixed(1)}× faster)`,
        title: "Implicit Array Tree Indexing",
        body: "Even for 4,096 queued tasks, heapify restores priority order in at most 12 parent–child swaps.",
        sum: `N=${N},h=${h}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ap-graph-adjacency-matrix-vs-list",
    title: "Graph Memory: Adjacency Matrix O(V²) vs. List O(V + E)",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Graph Data Structures",
    equation: "Matrix: V² bytes · Adjacency List: 4V + 8E bytes",
    summary:
      "Decide when sparse social/road networks require adjacency lists instead of dense V×V matrices.",
    keyTakeaway:
      "For a 10,000-node road network with ~3 edges per intersection, an adjacency matrix wastes 100 MB while an adjacency list needs under 300 KB.",
    scene: "network_graph",
    c1: ["Vertices V", 100, 10000, 200, "nodes", 2000],
    c2: ["Avg Degree d", 2, 100, 2, "edges/node", 6],
    calc: (V, deg) => {
      const E = (V * deg) / 2;
      const matMb = (V * V) / (1024 * 1024);
      const listKb = (4 * V + 16 * E) / 1024;
      return {
        m: [
          ["Adj. Matrix", matMb.toFixed(2), "MB"],
          [
            "Adj. List",
            listKb > 1024 ? `${(listKb / 1024).toFixed(2)} MB` : `${listKb.toFixed(1)} KB`,
            "",
          ],
          ["Edge Count E", E.toLocaleString(), "edges"],
          ["Winner", listKb / 1024 < matMb ? "Adj. List (Sparse)" : "Matrix (Dense)", ""],
        ],
        r1: Math.min(1, matMb / 96),
        r2: deg / 100,
        curve: (x) => Math.pow(100 + x * 9900, 2) / (1024 * 1024),
        axes: ["Vertices V", "Matrix MB"],
        state: `V=${V}: Matrix ${matMb.toFixed(1)} MB vs List ${listKb.toFixed(0)} KB`,
        title: "Sparse vs. Dense Graph Trade-Off",
        body: "Matrices offer O(1) edge checks u→v, whereas sparse real-world graphs almost always use adjacency lists.",
        sum: `V=${V},list=${listKb.toFixed(0)}KB`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ap-finite-state-recognizer-dfa",
    title: "Deterministic Finite Automaton (DFA) String Validator",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Theory of Computation",
    equation: "δ: States × Alphabet → States  (O(n) Single-Pass Time, O(1) RAM)",
    summary:
      "Step an input string character-by-character through a Deterministic Finite Automaton to validate patterns in guaranteed linear time.",
    keyTakeaway:
      "DFAs never backtrack—they process gigabytes of network text or compiler tokens in strict O(n) single-pass speed using constant memory.",
    scene: "logic_circuit",
    c1: ["Input Length n", 5, 200, 5, "chars", 40],
    c2: ["DFA State Count |Q|", 2, 32, 2, "states", 6],
    calc: (n, states) => {
      const tableSize = states * 128;
      return {
        m: [
          ["Total Steps", `${n}`, "exact O(n)"],
          ["Extra Memory", "1 Integer", "current state"],
          ["Transition Table", `${(tableSize / 1024).toFixed(1)}`, "KB"],
          ["Backtracking?", "Zero (0×)", "deterministic"],
        ],
        r1: n / 200,
        r2: states / 32,
        curve: (x) => 5 + x * 195,
        axes: ["String Len n", "Exact Steps"],
        state: `${n} chars → ${n} transitions · O(1) RAM`,
        title: "Linear-Time Lexical Scanners",
        body: "Lexical analyzers inside GCC, Python, and browsers compile token rules into DFA lookup tables.",
        sum: `n=${n},q=${states}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ap-tcp-three-way-handshake-latency",
    title: "TCP 3-Way Handshake (SYN / SYN-ACK / ACK) & Slow-Start RTT",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Computer Networks",
    equation: "First Byte Latency ≈ 1.5 RTT (TCP) or 2.5 RTT (+TLS 1.2)",
    summary:
      "Trace round-trip latency penalties during TCP connection setup and TLS encryption negotiation before any webpage data downloads.",
    keyTakeaway:
      "Long-distance fiber links pay a full round-trip penalty per handshake step—explaining why HTTP/3 QUIC merges TCP+TLS into 1 RTT.",
    scene: "network_graph",
    c1: ["Network RTT", 5, 250, 5, "ms", 60],
    c2: ["TLS Version", 0, 2, 1, "mode", 1],
    calc: (rtt, modeIdx) => {
      const mult = modeIdx === 0 ? 1.0 : modeIdx === 1 ? 2.0 : 3.0;
      const label =
        modeIdx === 0
          ? "QUIC / TLS 1.3 (1 RTT)"
          : modeIdx === 1
            ? "TCP + TLS 1.3 (2 RTT)"
            : "TCP + TLS 1.2 (3 RTT)";
      const firstByte = rtt * mult;
      return {
        m: [
          ["Handshake Time", firstByte.toFixed(0), "ms"],
          ["Protocol Stack", label, ""],
          ["Base RTT", `${rtt}`, "ms"],
          ["Speed Gain vs 1.2", `${(3 / mult).toFixed(1)}×`, ""],
        ],
        r1: Math.min(1, firstByte / 500),
        r2: (3 - mult) / 2,
        curve: (x) => (5 + x * 245) * mult,
        axes: ["RTT (ms)", "Setup Delay (ms)"],
        state: `${label} → ${firstByte.toFixed(0)} ms before payload`,
        title: "Latency Dominates Short Transfers",
        body: "Keep-alive connection pooling reuses open TLS sessions so subsequent API calls skip the multi-RTT handshake.",
        sum: `rtt=${rtt},ms=${firstByte}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ap-floating-point-rounding-drift",
    title: "Floating-Point Rounding Drift: Why 0.1 + 0.2 ≠ 0.3",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Computer Arithmetic",
    equation: "0.1₁₀ = 0.0001100110011...₂  (Infinite Repeating Binary Fraction)",
    summary:
      "Observe why finite binary mantissas accumulate tiny rounding errors over thousands of financial or physics steps.",
    keyTakeaway:
      "Repeating binary fractions like 1/10 truncate slightly—always store money in integer cents or compare floats within an epsilon tolerance.",
    scene: "logic_circuit",
    c1: ["Sum Count N (0.1)", 10, 10000, 100, "adds", 1000],
    c2: ["Bit Precision", 16, 53, 1, "bits", 23],
    calc: (N, prec) => {
      const eps = Math.pow(2, -prec);
      const drift = N * eps * 0.4;
      const ulp = drift * 1e6;
      return {
        m: [
          ["Ideal Exact Sum", (N * 0.1).toFixed(1), ""],
          ["Est. Drift |err|", drift.toExponential(2), ""],
          [
            "Precision Bits",
            `${prec}`,
            prec === 23 ? "float32" : prec === 53 ? "float64" : "custom",
          ],
          ["PPM Error", ulp < 1000 ? ulp.toFixed(2) : ulp.toExponential(1), "×10⁻⁶"],
        ],
        r1: Math.min(1, Math.log10(1 + N) / 4),
        r2: prec / 53,
        curve: (x) => (10 + x * 9990) * eps * 0.4,
        axes: ["Additions N", "Accumulated Drift"],
        state: `N=${N} (${prec}b) · Drift ~${drift.toExponential(1)}`,
        title: "Binary vs. Decimal Representation",
        body: "Using 64-bit double precision (53 mantissa bits) shrinks single-step error to ~10⁻¹⁶, yet banking apps still use exact integer/decimal types.",
        sum: `N=${N},prec=${prec}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ap-neural-net-linear-classifier-boundary",
    title: "Artificial Neuron Perceptron: Weights, Bias & Activation",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "AI Foundations",
    equation: "y = σ(w₁ x₁ + w₂ x₂ + b)",
    summary:
      "Tune synaptic weights w and bias b on an artificial neuron to see how a weighted sum classifies inputs through a threshold.",
    keyTakeaway:
      "Every giant AI neural network is built by layering millions of these simple weighted-sum + nonlinear activation neurons.",
    scene: "algorithm_array",
    c1: ["Weight w₁", -3.0, 3.0, 0.25, "", 1.5],
    c2: ["Bias b", -3.0, 3.0, 0.25, "", -0.5],
    c3: ["Input x₁", -2.0, 2.0, 0.2, "", 1.0],
    calc: (w1, b, x1) => {
      const z = w1 * x1 + b;
      const sig = 1 / (1 + Math.exp(-z));
      const pred = sig >= 0.5 ? "Class 1 (Fire)" : "Class 0 (Off)";
      return {
        m: [
          ["Weighted Sum z", z.toFixed(2), "w·x + b"],
          ["Sigmoid Output", sig.toFixed(3), "0..1"],
          ["Decision", pred, ""],
          ["Threshold x*", w1 !== 0 ? (-b / w1).toFixed(2) : "None", ""],
        ],
        r1: sig,
        r2: (w1 + 3) / 6,
        curve: (x) => 1 / (1 + Math.exp(-(w1 * (-2 + x * 4) + b))),
        axes: ["Input x₁", "Activation σ(z)"],
        state: `z=${z.toFixed(2)} → σ=${sig.toFixed(2)} (${sig >= 0.5 ? "Fire" : "Off"})`,
        title: "Building Block of Deep Learning",
        body: "Increasing weight magnitude |w| makes the sigmoid decision boundary steeper and more confident.",
        sum: `z=${z.toFixed(2)},sig=${sig.toFixed(2)}`,
      };
    },
  }),
];
