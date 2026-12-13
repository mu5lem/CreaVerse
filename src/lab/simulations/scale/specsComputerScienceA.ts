import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const CS_SCALE_A: ScaleLabSpec[] = [
  // ── DIGITAL LOGIC & NUMBER SYSTEMS (15) ──────────────────────────────────────
  buildScaleSpec({
    id: "cs-binary-hex-radix-converter",
    title: "Binary, Octal & Hexadecimal Radix Converter",
    discipline: "Computer Science",
    level: "Middle School",
    subfield: "Number Systems",
    equation: "N = Σ d_i · b^i",
    summary:
      "Inspect how unsigned integers map across binary bits, octal triplets, and hexadecimal nibbles.",
    keyTakeaway:
      "Grouping 4 binary bits forms one hexadecimal digit cleanly without division remainders.",
    scene: "logic_circuit",
    c1: ["Decimal Value", 0, 255, 1, "dec", 173],
    c2: ["Bit Mask", 0, 255, 1, "mask", 15],
    calc: (n, mask) => {
      const bin = n.toString(2).padStart(8, "0");
      const hex = "0x" + n.toString(16).toUpperCase().padStart(2, "0");
      const masked = n & mask;
      return {
        m: [
          ["Binary (8-bit)", bin, ""],
          ["Hexadecimal", hex, ""],
          ["Octal", "0o" + n.toString(8).padStart(3, "0"), ""],
          ["Bitwise AND", `${masked}`, ""],
        ],
        r1: n / 255,
        r2: mask / 255,
        curve: (x) => (Math.round(x * 255) & mask) / 255,
        axes: ["Input", "Masked"],
        state: `${n} = ${bin} = ${hex}`,
        title: "Positional Bit Weights",
        body: "Each bit position doubles in weight from 2^0 up to 2^7, while AND masks isolate low nibbles.",
        sum: `dec=${n},hex=${hex}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ieee754-float-precision",
    title: "IEEE 754 Floating-Point Precision & ULP Error",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Computer Arithmetic",
    equation: "x = (-1)^s · (1 + f) · 2^(e - 127)",
    summary:
      "Examine how mantissa bit width and exponent scale control floating-point rounding spacing (ULP).",
    keyTakeaway:
      "As floating-point magnitude doubles, spacing between adjacent representable numbers also doubles.",
    scene: "logic_circuit",
    c1: ["Exponent Shift", -6, 16, 1, "exp", 4],
    c2: ["Mantissa Bits", 4, 23, 1, "bits", 23],
    calc: (e, mBits) => {
      const mag = Math.pow(2, e);
      const ulp = Math.pow(2, e - mBits);
      const eps = Math.pow(2, -mBits);
      return {
        m: [
          ["Base Magnitude", mag >= 1 ? mag.toFixed(1) : mag.toExponential(2), ""],
          ["ULP Step", ulp.toExponential(2), ""],
          ["Machine ε", eps.toExponential(2), ""],
          ["Format Bits", `${1 + 8 + mBits}`, "bits"],
        ],
        r1: (e + 6) / 22,
        r2: mBits / 23,
        curve: (x) => Math.pow(2, x * 4 - 4),
        axes: ["Exponent", "ULP"],
        state: `ULP = 2^(${e - mBits})`,
        title: "Exponent vs. Precision Trade-Off",
        body: "IEEE 754 float32 allocates 23 explicit mantissa bits (~7 decimal digits of relative precision).",
        sum: `exp=${e},m=${mBits}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-karnaugh-map-minimization",
    title: "Karnaugh Map Boolean Gate Minimization",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Digital Logic",
    equation: "F = A·B + A·B' = A",
    summary:
      "Combine adjacent minterms into power-of-two K-map groups to eliminate redundant literals and gates.",
    keyTakeaway:
      "Every doubling of a prime implicant group drops one variable from the minimized product term.",
    scene: "logic_circuit",
    c1: ["Active Minterms", 1, 16, 1, "cells", 6],
    c2: ["Group Size (2^k)", 1, 8, 1, "grp", 4],
    calc: (cells, grp) => {
      const pow = Math.pow(2, Math.floor(Math.log2(grp)));
      const droppedVars = Math.round(Math.log2(pow));
      const gatesSaved = Math.max(0, cells - Math.ceil(cells / pow));
      return {
        m: [
          ["Prime Group", `${pow} cells`, ""],
          ["Vars Eliminated", `${droppedVars}`, "vars"],
          ["Gates Saved", `${gatesSaved}`, "gates"],
          ["Literal Cost", `${Math.max(1, 4 - droppedVars)}`, "inputs"],
        ],
        r1: cells / 16,
        r2: pow / 8,
        curve: (x) => Math.max(0.1, 1 - x * 0.75),
        axes: ["Group Size", "Gate Cost"],
        state: `${pow}-cell group drops ${droppedVars} vars`,
        title: "Gray-Ordered Adjacency",
        body: "Adjacent K-map cells differ by 1 bit, letting pairs/quads cancel complementary variables cleanly.",
        sum: `grp=${pow},saved=${gatesSaved}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-half-full-adder-ripple",
    title: "Ripple-Carry vs. Carry-Lookahead Adder Delay",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Digital Architecture",
    equation: "T_ripple = O(n)  ·  T_CLA = O(log n)",
    summary:
      "Compare linear carry propagation delay against parallel generate/propagate lookahead logic across bit widths.",
    keyTakeaway:
      "Carry-lookahead computes carries in logarithmic gate depth, vital for 64-bit high-GHz ALUs.",
    scene: "logic_circuit",
    c1: ["Operand Width", 4, 64, 4, "bits", 32],
    c2: ["Gate Delay", 10, 80, 5, "ps", 25],
    mode: ["Ripple-Carry", "Carry-Lookahead"],
    calc: (bits, gd, _, m) => {
      const ripple = bits * 2 * gd;
      const cla = Math.ceil(Math.log2(bits)) * 3 * gd;
      const active = m === "a" ? ripple : cla;
      return {
        m: [
          ["Active Delay", `${active}`, "ps"],
          ["Ripple Delay", `${ripple}`, "ps"],
          ["Lookahead Delay", `${cla}`, "ps"],
          ["Speedup", `${(ripple / cla).toFixed(1)}×`, ""],
        ],
        r1: bits / 64,
        r2: Math.min(1, active / 4000),
        curve: (x) => {
          const b = 4 + x * 60;
          return m === "a" ? b / 64 : Math.log2(b) / 6;
        },
        axes: ["Bit Width", "Delay"],
        state: `${bits}-bit: ${active} ps`,
        title: m === "a" ? "Linear Carry Chain Bottleneck" : "Parallel Prefix Lookahead",
        body: "Ripple adders wait for every lower carry bit; lookahead computes P_i and G_i signals in parallel.",
        sum: `bits=${bits},delay=${active}ps`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-multiplexer-demux-routing",
    title: "Multiplexer (MUX) Selector & Bus Routing",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Combinational Logic",
    equation: "N_inputs = 2^s  (s select lines)",
    summary:
      "Route one of multiple digital input lines onto a shared output bus using binary select bits.",
    keyTakeaway:
      "An n-bit select bus addresses up to 2^n channels, forming the backbone of CPU register selectors.",
    scene: "logic_circuit",
    c1: ["Select Lines (s)", 1, 6, 1, "bits", 3],
    c2: ["Active Channel", 0, 15, 1, "ch", 5],
    calc: (s, ch) => {
      const channels = Math.pow(2, s);
      const sel = ch % channels;
      return {
        m: [
          ["MUX Size", `${channels}:1`, ""],
          ["Select Code", sel.toString(2).padStart(s, "0"), "bin"],
          ["Active Channel", `D_${sel}`, ""],
          ["2-Input Gates", `${channels * 2 - 1}`, "gates"],
        ],
        r1: s / 6,
        r2: (sel + 1) / channels,
        curve: (x) => Math.pow(2, x * 6) / 64,
        axes: ["Select Bits", "Inputs"],
        state: `${channels}:1 MUX -> D_${sel}`,
        title: "Exponential Channel Addressing",
        body: "Each added select line doubles the number of selectable data paths without extra output pins.",
        sum: `${channels}:1,ch=${sel}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-sr-d-jk-flipflop-latches",
    title: "Clocked D & JK Flip-Flops & Setup Timing",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Sequential Logic",
    equation: "T_min ≥ t_comb + t_setup + t_clk-q",
    summary:
      "Balance combinational logic depth and flip-flop setup margin to determine maximum safe clock frequency.",
    keyTakeaway:
      "Violating setup or hold windows traps flip-flops in metastability; shortening critical paths boosts GHz.",
    scene: "logic_circuit",
    c1: ["Logic Depth Delay", 40, 400, 10, "ps", 160],
    c2: ["Setup + Clk-Q", 20, 150, 5, "ps", 60],
    calc: (tComb, tSeq) => {
      const tMin = tComb + tSeq;
      const fMax = 1000 / tMin; // GHz
      return {
        m: [
          ["Min Clock Period", `${tMin}`, "ps"],
          ["Max Frequency", fMax.toFixed(2), "GHz"],
          ["Slack at 2.5 GHz", `${400 - tMin}`, "ps"],
          ["Timing Status", tMin <= 400 ? "Safe" : "Violation", ""],
        ],
        r1: Math.min(1, fMax / 8),
        r2: tComb / 400,
        curve: (x) => Math.min(1, 200 / (60 + x * 400)),
        axes: ["Logic Delay", "F_max"],
        state: `F_max = ${fMax.toFixed(2)} GHz`,
        title: "Critical Path Timing Closure",
        body: "Maximum clock speed is bounded strictly by the longest combinational path between registers.",
        sum: `fmax=${fMax.toFixed(2)}GHz`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-finite-state-machine-mealy",
    title: "Finite State Machine (Moore vs. Mealy)",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Automata & Logic",
    equation: "Q_bits = ⌈log₂(S)⌉",
    summary:
      "Compare state count, flip-flop encoding bits, and output latency between Moore and Mealy state machines.",
    keyTakeaway:
      "Mealy outputs respond immediately to inputs within the same cycle, while Moore outputs depend solely on state.",
    scene: "logic_circuit",
    c1: ["States (S)", 2, 32, 1, "states", 6],
    c2: ["Input Alphabet", 2, 8, 1, "syms", 2],
    mode: ["Moore Machine", "Mealy Machine"],
    calc: (s, alpha, _, m) => {
      const bits = Math.ceil(Math.log2(s));
      const transitions = s * alpha;
      const statesNeeded = m === "a" ? s : Math.max(2, Math.ceil(s * 0.7));
      return {
        m: [
          ["State Registers", `${Math.ceil(Math.log2(statesNeeded))}`, "FFs"],
          ["Transitions", `${statesNeeded * alpha}`, "edges"],
          ["Output Sync", m === "a" ? "State-Only" : "Input+State", ""],
          ["Unused Codes", `${Math.pow(2, bits) - s}`, ""],
        ],
        r1: statesNeeded / 32,
        r2: alpha / 8,
        curve: (x) => Math.ceil(Math.log2(2 + x * 30)) / 5,
        axes: ["States", "Flip-Flops"],
        state: `${m === "a" ? "Moore" : "Mealy"}: ${statesNeeded} states`,
        title: "State Encoding & Latency",
        body: `Total transitions scale as S × |Σ| = ${transitions}; Mealy often eliminates extra output-wait states.`,
        sum: `S=${statesNeeded},FF=${Math.ceil(Math.log2(statesNeeded))}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hamming-ecc-parity",
    title: "Hamming Error-Correcting Code (ECC)",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Information Theory",
    equation: "2^r ≥ k + r + 1",
    summary:
      "Compute parity bit overhead and single-bit error correction efficiency across data block sizes.",
    keyTakeaway:
      "ECC parity overhead drops rapidly for wider words—64-bit server DIMMs need only 8 SECDED parity bits.",
    scene: "logic_circuit",
    c1: ["Data Bits (k)", 4, 128, 4, "bits", 8],
    c2: ["Bit Error Rate", 1, 20, 1, "‰", 3],
    calc: (k, ber) => {
      let r = 1;
      while (Math.pow(2, r) < k + r + 1) r++;
      const total = k + r;
      const overhead = (r / total) * 100;
      return {
        m: [
          ["Parity Bits (r)", `${r}`, "bits"],
          ["Codeword (n)", `${total}`, "bits"],
          ["Overhead", `${overhead.toFixed(1)}%`, ""],
          ["Bit Flips / 1k", `${ber}`, "bits"],
        ],
        r1: k / 128,
        r2: overhead / 50,
        curve: (x) => {
          const d = 4 + x * 124;
          let pr = 2;
          while (Math.pow(2, pr) < d + pr + 1) pr++;
          return pr / (d + pr);
        },
        axes: ["Data Width", "Overhead"],
        state: `Hamming(${total},${k})`,
        title: "Logarithmic Syndrome Decoding",
        body: "An r-bit XOR syndrome directly indexes the corrupted bit position inside a codeword of length 2^r - 1.",
        sum: `H(${total},${k})`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-crc-polynomial-checksum",
    title: "CRC Polynomial Frame Integrity Check",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Error Detection",
    equation: "R(x) = [M(x) · x^k] mod G(x)",
    summary:
      "Test how generator polynomial degree k reduces undetected burst error probability in network frames.",
    keyTakeaway:
      "A CRC of degree k detects 100% of burst errors up to length k bits with hardware shift registers.",
    scene: "logic_circuit",
    c1: ["CRC Width (k)", 4, 32, 4, "bits", 16],
    c2: ["Frame Bytes", 64, 1500, 64, "B", 512],
    calc: (k, bytes) => {
      const overhead = (k / 8 / bytes) * 100;
      const missProb = Math.pow(2, -k);
      return {
        m: [
          ["CRC Polynomial", `CRC-${k}`, ""],
          ["Burst Guarantee", `≤ ${k}`, "bits"],
          ["Frame Overhead", `${overhead.toFixed(2)}%`, ""],
          ["Random Collision", missProb.toExponential(1), ""],
        ],
        r1: k / 32,
        r2: bytes / 1500,
        curve: (x) => Math.pow(2, -(4 + x * 12)),
        axes: ["CRC Bits", "Miss Risk"],
        state: `CRC-${k} (${overhead.toFixed(2)}% ovh)`,
        title: "GF(2) Polynomial Division",
        body: "CRC-32 gives Ethernet frames a 1-in-4.29 billion chance of missing random corruption.",
        sum: `CRC-${k},B=${bytes}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-gray-code-rotary-encoder",
    title: "Reflected Gray Code & Glitch Prevention",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Digital Encoding",
    equation: "G = B ⊕ (B >> 1)",
    summary:
      "Convert binary counters into reflected Gray codes where every consecutive step changes strictly one bit.",
    keyTakeaway:
      "Single-bit transitions prevent multi-bit race glitches in asynchronous clock-domain crossings and rotary encoders.",
    scene: "logic_circuit",
    c1: ["Counter Step", 0, 15, 1, "", 7],
    c2: ["Bit Width", 3, 8, 1, "bits", 4],
    calc: (n, bits) => {
      const maxV = Math.pow(2, bits) - 1;
      const cur = n % (maxV + 1);
      const nxt = (cur + 1) % (maxV + 1);
      const gCur = cur ^ (cur >> 1);
      const gNxt = nxt ^ (nxt >> 1);
      const pop = (v: number) => v.toString(2).split("1").length - 1;
      const binFlip = pop(cur ^ nxt);
      const grayFlip = pop(gCur ^ gNxt);
      return {
        m: [
          ["Binary Value", cur.toString(2).padStart(bits, "0"), ""],
          ["Gray Code", gCur.toString(2).padStart(bits, "0"), ""],
          ["Bin Transitions", `${binFlip}`, "bits"],
          ["Gray Transitions", `${grayFlip}`, "bit"],
        ],
        r1: cur / maxV,
        r2: binFlip / bits,
        curve: (x) => {
          const v = Math.floor(x * 15);
          const fl = pop(v ^ ((v + 1) & 15));
          return fl / 4;
        },
        axes: ["Step", "Bin Flips"],
        state: `Gray ${gCur.toString(2).padStart(bits, "0")} (1 flip)`,
        title: "Unit-Distance Code Safety",
        body: `Transitioning ${cur} -> ${nxt} flips ${binFlip} binary bits simultaneously, but only ${grayFlip} Gray bit.`,
        sum: `B=${cur},G=${gCur}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-shift-register-lfsr",
    title: "LFSR Pseudorandom Sequence Generator",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Hardware Sequences",
    equation: "Period_max = 2^n − 1",
    summary:
      "Measure maximal-length sequence periods and bit balance for XOR-tapped Linear Feedback Shift Registers.",
    keyTakeaway:
      "A primitive polynomial LFSR cycles through every non-zero state before repeating, ideal for BIST & scramblers.",
    scene: "logic_circuit",
    c1: ["Register Bits (n)", 3, 16, 1, "bits", 8],
    c2: ["Clock MHz", 10, 500, 10, "MHz", 100],
    calc: (n, mhz) => {
      const period = Math.pow(2, n) - 1;
      const repeatUs = period / mhz;
      return {
        m: [
          ["Cycle Length", `${period.toLocaleString()}`, "states"],
          ["Repeat Time", repeatUs.toFixed(2), "µs"],
          ["Ones Ratio", `${((Math.pow(2, n - 1) / period) * 100).toFixed(1)}%`, ""],
          ["Tap Count", `${n >= 8 ? 4 : 2}`, "XORs"],
        ],
        r1: n / 16,
        r2: mhz / 500,
        curve: (x) => Math.pow(2, x * 10) / 1024,
        axes: ["Width n", "Period"],
        state: `Period = ${period} cycles`,
        title: "Maximal Polynomial Taps",
        body: "With just 2–4 XOR taps, an n-bit shift register produces deterministic white-noise test vectors.",
        sum: `n=${n},T=${period}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-pwm-dac-quantization",
    title: "Sampling Rate, Nyquist & Quantization SNR",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Embedded Systems",
    equation: "SNR_dB ≈ 6.02 N + 1.76",
    summary:
      "Explore Nyquist aliasing thresholds and bit-depth signal-to-quantization-noise ratio for digital audio/sensors.",
    keyTakeaway:
      "Each added ADC bit adds ~6 dB of dynamic range, while sampling below 2× signal frequency creates aliasing.",
    scene: "wave_optics",
    c1: ["ADC Resolution", 4, 24, 2, "bits", 12],
    c2: ["Sample Rate", 2, 96, 2, "kHz", 44],
    calc: (bits, fs) => {
      const snr = 6.02 * bits + 1.76;
      const levels = Math.pow(2, bits);
      const nyquist = fs / 2;
      return {
        m: [
          ["Quantization SNR", snr.toFixed(1), "dB"],
          [
            "Discrete Levels",
            levels >= 1e6 ? levels.toExponential(1) : levels.toLocaleString(),
            "",
          ],
          ["Nyquist Limit", `${nyquist.toFixed(1)}`, "kHz"],
          ["Bitrate (Mono)", `${(fs * bits).toFixed(0)}`, "kbps"],
        ],
        r1: bits / 24,
        r2: fs / 96,
        curve: (x) => (6.02 * (4 + x * 20) + 1.76) / 150,
        axes: ["Bit Depth", "SNR (dB)"],
        state: `${bits}-bit · Nyquist ${nyquist} kHz`,
        title: "Nyquist–Shannon & Quantization",
        body: "16-bit audio at 44.1 kHz captures frequencies up to 22.05 kHz with ~98 dB clean dynamic range.",
        sum: `${bits}b,${fs}kHz,SNR=${snr.toFixed(0)}dB`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-utf8-unicode-encoding",
    title: "UTF-8 Variable-Width Character Encoding",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Text & Encoding",
    equation: "1B (U+007F) · 2B (U+07FF) · 3B (U+FFFF) · 4B",
    summary:
      "See how Unicode code points pack into 1 to 4 UTF-8 bytes while preserving backward compatibility with ASCII.",
    keyTakeaway:
      "UTF-8 uses leading prefix bits so parsers can resynchronize from any byte boundary without scanning from start.",
    scene: "memory_cpu",
    c1: ["Code Point Hex", 65, 128512, 512, "U+", 128512],
    c2: ["String Length", 10, 1000, 10, "chars", 200],
    calc: (cp, len) => {
      const bytesPerChar = cp <= 0x7f ? 1 : cp <= 0x7ff ? 2 : cp <= 0xffff ? 3 : 4;
      const utf8Bytes = len * bytesPerChar;
      const utf16Bytes = len * (cp > 0xffff ? 4 : 2);
      return {
        m: [
          ["Code Point", `U+${cp.toString(16).toUpperCase()}`, ""],
          ["UTF-8 Width", `${bytesPerChar}`, "bytes"],
          ["UTF-8 Total", `${utf8Bytes}`, "B"],
          ["UTF-16 Total", `${utf16Bytes}`, "B"],
        ],
        r1: bytesPerChar / 4,
        r2: Math.min(1, utf8Bytes / 4000),
        curve: (x) => (x < 0.25 ? 0.25 : x < 0.5 ? 0.5 : x < 0.75 ? 0.75 : 1),
        axes: ["Code Range", "Byte Width"],
        state: `U+${cp.toString(16).toUpperCase()} -> ${bytesPerChar}B`,
        title: "Prefix-Free Synchronization",
        body: "ASCII fits in 1 byte (0xxxxxxx), international scripts use 2–3 bytes, and emojis encode in 4 bytes.",
        sum: `width=${bytesPerChar}B,total=${utf8Bytes}B`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-huffman-prefix-compression",
    title: "Huffman Entropy & Prefix-Free Compression",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Information Theory",
    equation: "H = −Σ p_i log₂(p_i)",
    summary:
      "Adjust symbol skew to see Shannon entropy drop and Huffman variable-length codes compress data tighter.",
    keyTakeaway:
      "Skewed symbol distributions carry lower entropy, letting frequent characters shrink to 1-bit codes.",
    scene: "algorithm_array",
    c1: ["Dominant Prob (%)", 25, 90, 5, "%", 70],
    c2: ["Alphabet Size", 4, 16, 2, "syms", 6],
    calc: (domPct, alpha) => {
      const p1 = domPct / 100;
      const restP = (1 - p1) / (alpha - 1);
      const entropy = -(
        p1 * Math.log2(p1) +
        (alpha - 1) * restP * Math.log2(Math.max(1e-6, restP))
      );
      const fixedBits = Math.ceil(Math.log2(alpha));
      const saving = ((fixedBits - entropy) / fixedBits) * 100;
      return {
        m: [
          ["Shannon Entropy", entropy.toFixed(2), "b/sym"],
          ["Fixed-Width", `${fixedBits}`, "b/sym"],
          ["Space Saving", `${Math.max(0, saving).toFixed(1)}%`, ""],
          ["Compression", `${(fixedBits / Math.max(0.4, entropy)).toFixed(2)}×`, ""],
        ],
        r1: Math.min(1, entropy / 4),
        r2: p1,
        curve: (x) => {
          const p = 0.2 + x * 0.75;
          return -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
        },
        axes: ["Skew p", "Entropy"],
        state: `H = ${entropy.toFixed(2)} bits/sym`,
        title: "Optimal Prefix Coding",
        body: "Assigning short bitstrings to frequent symbols approaches the theoretical Shannon entropy bound.",
        sum: `H=${entropy.toFixed(2)},save=${saving.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-lz77-sliding-window",
    title: "LZ77 Sliding Window Dictionary Compression",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Compression Systems",
    equation: "Token = (distance, length, next_char)",
    summary: "Trade search buffer window size against compression ratio and hash-lookup overhead.",
    keyTakeaway:
      "Larger sliding windows catch longer-distance repeats (like DEFLATE 32 KB) at higher RAM and CPU cost.",
    scene: "memory_cpu",
    c1: ["Window Size", 1, 64, 1, "KB", 32],
    c2: ["Data Repetition", 10, 90, 5, "%", 55],
    calc: (winKb, rep) => {
      const effectiveMatch = (rep / 100) * (0.65 + 0.35 * (Math.log2(winKb + 1) / 6));
      const ratio = 1 / Math.max(0.18, 1 - effectiveMatch * 0.85);
      return {
        m: [
          ["Compression Ratio", `${ratio.toFixed(2)}:1`, ""],
          ["Output Size", `${(100 / ratio).toFixed(1)}%`, "orig"],
          ["Window Buffer", `${winKb}`, "KB"],
          ["Offset Bits", `${Math.ceil(Math.log2(winKb * 1024))}`, "bits"],
        ],
        r1: Math.min(1, ratio / 5),
        r2: winKb / 64,
        curve: (x) => Math.min(1, 0.3 + (0.65 * Math.log2(1 + x * 63)) / 6),
        axes: ["Window KB", "Match Gain"],
        state: `Ratio ${ratio.toFixed(2)}:1 (${winKb} KB)`,
        title: "Back-Reference Tokenization",
        body: "Repeated substrings collapse into compact (offset, length) pointers inside the rolling search window.",
        sum: `win=${winKb}KB,ratio=${ratio.toFixed(2)}`,
      };
    },
  }),

  // ── ALGORITHMS & DATA STRUCTURES (30) ────────────────────────────────────────
  buildScaleSpec({
    id: "cs-big-o-asymptotic-growth",
    title: "Big-O Asymptotic Time Complexity Lab",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Algorithm Analysis",
    equation: "O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2^n)",
    summary:
      "Compare real operation counts across input size n for logarithmic, linearithmic, and quadratic algorithms.",
    keyTakeaway:
      "At n = 10,000 items, O(n log n) takes ~133k operations while O(n²) explodes to 100 million steps.",
    scene: "algorithm_array",
    c1: ["Input Size (n)", 10, 5000, 50, "items", 1000],
    c2: ["CPU Ops/ms", 1000, 100000, 1000, "ops/ms", 10000],
    calc: (n, opsMs) => {
      const nlogn = Math.round(n * Math.log2(Math.max(2, n)));
      const n2 = n * n;
      const tNlogN = nlogn / opsMs;
      const tN2 = n2 / opsMs;
      return {
        m: [
          ["O(log n) Ops", `${Math.ceil(Math.log2(n))}`, "ops"],
          ["O(n log n) Ops", nlogn.toLocaleString(), "ops"],
          ["O(n²) Time", `${tN2.toFixed(1)}`, "ms"],
          ["O(n log n) Time", `${tNlogN.toFixed(2)}`, "ms"],
        ],
        r1: Math.min(1, n / 5000),
        r2: Math.min(1, Math.log10(n2) / 8),
        curve: (x) => Math.pow(x, 2),
        axes: ["Input n", "O(n²) Growth"],
        state: `n=${n}: ${nlogn.toLocaleString()} vs ${n2.toLocaleString()}`,
        title: "Quadratic Wall vs. Linearithmic",
        body: "Hardware speedups shrink constants, but only better asymptotic complexity survives large-scale inputs.",
        sum: `n=${n},n2_ms=${tN2.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-binary-search-bounds",
    title: "Binary Search Halving & Probe Bounds",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Searching",
    equation: "Max Steps = ⌊log₂(n)⌋ + 1",
    summary:
      "Watch sorted search space halve at each comparison versus sequential linear scanning.",
    keyTakeaway: "Doubling a sorted dataset adds only ONE extra binary search comparison.",
    scene: "algorithm_array",
    c1: ["Array Size (n)", 16, 1000000, 1024, "items", 65536],
    c2: ["Target Percentile", 1, 99, 1, "%", 62],
    calc: (n, pct) => {
      const maxSteps = Math.floor(Math.log2(n)) + 1;
      const linSteps = Math.round((n * pct) / 100);
      return {
        m: [
          ["Worst Binary Steps", `${maxSteps}`, "cmps"],
          ["Linear Steps", linSteps.toLocaleString(), "cmps"],
          ["Speedup", `${Math.round(linSteps / maxSteps).toLocaleString()}×`, ""],
          ["Space Extra", "O(1)", ""],
        ],
        r1: pct / 100,
        r2: maxSteps / 21,
        curve: (x) => Math.log2(16 + x * 65520) / 16,
        axes: ["Size n", "log₂(n)"],
        state: `${n.toLocaleString()} items -> ≤ ${maxSteps} steps`,
        title: "Logarithmic Search Space Halving",
        body: "Even 1,000,000 sorted records require at most 20 comparisons to pinpoint any target.",
        sum: `n=${n},steps=${maxSteps}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-quicksort-pivot-partition",
    title: "Quicksort Pivot Balance & Partition Depth",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Sorting Algorithms",
    equation: "T(n) = T(k) + T(n - k - 1) + Θ(n)",
    summary:
      "Vary pivot split skew from balanced 50/50 medians to adversarial edge pivots to watch recursion depth spike.",
    keyTakeaway:
      "Median-of-three or randomized pivots prevent unbalanced splits that degrade Quicksort toward O(n²).",
    scene: "algorithm_array",
    c1: ["Array Size (n)", 64, 4096, 64, "items", 1024],
    c2: ["Split Ratio (%)", 5, 50, 5, "%", 50],
    calc: (n, split) => {
      const p = split / 100;
      const depth = Math.min(n, Math.round(Math.log(n) / Math.log(1 / (1 - p))));
      const work = Math.round(n * depth * 0.85);
      return {
        m: [
          ["Recursion Depth", `${depth}`, "frames"],
          ["Est. Comparisons", work.toLocaleString(), "cmps"],
          ["Pivot Balance", split >= 35 ? "Balanced" : "Skewed", ""],
          ["In-Place", "Yes (O(log n) stk)", ""],
        ],
        r1: split / 50,
        r2: Math.min(1, depth / 150),
        curve: (x) => 1 / (1 + x * 6),
        axes: ["Balance", "Stack Depth"],
        state: `Split ${split}/${100 - split} -> depth ${depth}`,
        title: "In-Place Divide & Conquer",
        body: "A 50/50 split gives depth ~10 for 1024 items; a 5/95 split blows stack depth past 130.",
        sum: `n=${n},depth=${depth}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-mergesort-divide-conquer",
    title: "Mergesort Recursion Tree & Auxiliary RAM",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Sorting Algorithms",
    equation: "T(n) = 2T(n/2) + Θ(n)  ⇒  Θ(n log n)",
    summary:
      "Inspect guaranteed O(n log n) comparisons, stable order preservation, and auxiliary O(n) merge memory.",
    keyTakeaway:
      "Mergesort never suffers O(n²) worst-case behavior and preserves relative order of equal keys.",
    scene: "algorithm_array",
    c1: ["Elements (n)", 32, 8192, 64, "items", 1024],
    c2: ["Record Bytes", 8, 256, 8, "B", 32],
    calc: (n, recB) => {
      const levels = Math.ceil(Math.log2(n));
      const cmps = Math.round(n * levels - n + 1);
      const auxKb = (n * recB) / 1024;
      return {
        m: [
          ["Merge Levels", `${levels}`, "tiers"],
          ["Worst Comparisons", cmps.toLocaleString(), "cmps"],
          ["Aux Buffer RAM", auxKb.toFixed(1), "KB"],
          ["Stable Sort", "Guaranteed", ""],
        ],
        r1: levels / 13,
        r2: Math.min(1, auxKb / 256),
        curve: (x) => (x * Math.log2(2 + x * 64)) / 6,
        axes: ["Size n", "n log n"],
        state: `${levels} merge tiers · ${auxKb.toFixed(1)} KB buffer`,
        title: "Guaranteed Worst-Case Bound",
        body: "Every merge pass does linear work across log₂(n) levels, ideal for external disk and linked lists.",
        sum: `n=${n},aux=${auxKb.toFixed(1)}KB`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-heapsort-priority-queue",
    title: "Binary Min-Heap & Heapify Priority Queue",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Data Structures",
    equation: "Build: O(n)  ·  Push/Pop: O(log n)",
    summary:
      "Explore Floyd linear-time heap construction versus repeated insert-and-sift operations in an array heap.",
    keyTakeaway:
      "Bottom-up heapify runs in O(n) because most nodes sit near the leaves and sift down only 0–1 levels.",
    scene: "algorithm_array",
    c1: ["Heap Size (n)", 15, 2047, 16, "nodes", 255],
    c2: ["Top-K Queries", 1, 50, 1, "ops", 10],
    calc: (n, k) => {
      const height = Math.floor(Math.log2(n));
      const floydOps = Math.round(2 * n);
      const popOps = k * height;
      return {
        m: [
          ["Tree Height", `${height}`, "levels"],
          ["Floyd Build Ops", floydOps.toLocaleString(), "swaps"],
          ["K-Extract Ops", `${popOps}`, "swaps"],
          ["Memory Layout", "Implicit Array", ""],
        ],
        r1: height / 11,
        r2: Math.min(1, k / 50),
        curve: (x) => (1 + Math.floor(Math.log2(8 + x * 2040))) / 11,
        axes: ["Heap Size", "Height"],
        state: `Height ${height} · Top-${k} = ${popOps} ops`,
        title: "Implicit Tree Arithmetic",
        body: "Children of index i live at 2i+1 and 2i+2 with zero pointer memory overhead.",
        sum: `n=${n},h=${height}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-radix-counting-linear-sort",
    title: "Counting Sort & Radix Sort Linear Scaling",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Sorting Algorithms",
    equation: "T(n, d) = O(d · (n + b))",
    summary: "Sort integers digit-by-digit in O(d(n+b)) without pairwise element comparisons.",
    keyTakeaway:
      "Breaking 32-bit integers into 8-bit base-256 digits sorts huge arrays in just 4 linear passes.",
    scene: "algorithm_array",
    c1: ["Items (n)", 100, 10000, 100, "items", 2000],
    c2: ["Radix Base (b)", 2, 256, 2, "base", 16],
    calc: (n, b) => {
      const passes = Math.ceil(32 / Math.max(1, Math.log2(b)));
      const work = passes * (n + b);
      const cmpWork = Math.round(n * Math.log2(n));
      return {
        m: [
          ["Radix Passes (d)", `${passes}`, "passes"],
          ["Radix Work", work.toLocaleString(), "ops"],
          ["O(n log n) Work", cmpWork.toLocaleString(), "ops"],
          ["Bucket RAM", `${b}`, "slots"],
        ],
        r1: Math.min(1, passes / 32),
        r2: Math.min(1, cmpWork / Math.max(1, work) / 3),
        curve: (x) => Math.ceil(32 / (1 + x * 7)) / 32,
        axes: ["Bits/Pass", "Passes"],
        state: `Base ${b} -> ${passes} linear passes`,
        title: "Beating the Ω(n log n) Lower Bound",
        body: "Non-comparison sorting exploits bounded key representation to achieve linear throughput.",
        sum: `b=${b},passes=${passes}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hash-table-load-probing",
    title: "Hash Table Load Factor & Collision Probing",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Hash Structures",
    equation: "E[probes] ≈ 1 / (1 − α)  (Open Addressing)",
    summary:
      "Watch expected lookup probes explode steeply as open-addressing load factor α approaches 100%.",
    keyTakeaway:
      "Keeping load factor below 0.75 (and resizing by 2×) preserves O(1) amortized lookups.",
    scene: "memory_cpu",
    c1: ["Load Factor α (%)", 10, 95, 5, "%", 70],
    c2: ["Table Capacity", 64, 4096, 64, "slots", 512],
    mode: ["Separate Chaining", "Linear Probing"],
    calc: (alphaPct, cap, _, m) => {
      const a = alphaPct / 100;
      const probes = m === "a" ? 1 + a / 2 : 0.5 * (1 + 1 / Math.pow(1 - a, 2));
      const items = Math.round(cap * a);
      return {
        m: [
          ["Expected Probes", probes.toFixed(2), "steps"],
          ["Stored Keys", `${items}`, "keys"],
          ["Load α", a.toFixed(2), ""],
          ["Rehash Advice", a > 0.75 ? "Resize 2×!" : "Healthy", ""],
        ],
        r1: a,
        r2: Math.min(1, probes / 15),
        curve: (x) => Math.min(1, 0.08 + 0.08 / Math.pow(1 - Math.min(0.94, x * 0.94), 2)),
        axes: ["Load α", "Probe Cost"],
        state: `α=${a.toFixed(2)} -> ${probes.toFixed(2)} probes`,
        title: "Primary Clustering vs. Chaining",
        body: "Above 80% occupancy, linear probing forms long contiguous clusters that degrade lookup latency.",
        sum: `a=${a.toFixed(2)},probes=${probes.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-bloom-filter-false-positive",
    title: "Bloom Filter Bit Array & False Positives",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Probabilistic Structures",
    equation: "p ≈ (1 − e^(−k n / m))^k",
    summary:
      "Tune bit-array memory per item (m/n) and hash count k to minimize false positive membership rates.",
    keyTakeaway:
      "With 10 bits per element and 7 hashes, a Bloom filter achieves ~1% false positive rate with zero false negatives.",
    scene: "memory_cpu",
    c1: ["Bits / Element (m/n)", 2, 24, 1, "bits", 10],
    c2: ["Hash Functions (k)", 1, 14, 1, "hashes", 7],
    calc: (ratio, k) => {
      const p = Math.pow(1 - Math.exp(-k / ratio), k) * 100;
      const kOpt = Math.max(1, Math.round(ratio * Math.LN2));
      return {
        m: [
          ["False Positive", `${p.toFixed(2)}%`, ""],
          ["Optimal k", `${kOpt}`, "hashes"],
          ["False Negative", "0.00%", "never"],
          ["RAM for 1M keys", `${((ratio * 1e6) / 8 / 1024 / 1024).toFixed(2)}`, "MB"],
        ],
        r1: Math.min(1, ratio / 24),
        r2: Math.min(1, p / 40),
        curve: (x) => Math.pow(1 - Math.exp(-(1 + x * 12) / ratio), 1 + x * 12),
        axes: ["Hash Count k", "FP Rate"],
        state: `p_FP = ${p.toFixed(2)}% (k_opt=${kOpt})`,
        title: "Space-Optimal Set Membership",
        body: "Bloom filters shrink massive blocklists/cache indexes into tiny RAM bitsets before hitting disk.",
        sum: `m/n=${ratio},p=${p.toFixed(2)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-avl-tree-rotation-balance",
    title: "AVL Tree Height & Self-Balancing Rotations",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Balanced Trees",
    equation: "h_AVL < 1.44 log₂(n + 2) − 0.328",
    summary:
      "Maintain strict |h_L - h_R| ≤ 1 balance factors using single and double LL/LR/RL/RR tree rotations.",
    keyTakeaway:
      "Strict AVL height bounds guarantee faster worst-case lookup paths than looser balancing schemes.",
    scene: "algorithm_array",
    c1: ["Inserted Nodes (n)", 7, 1023, 8, "nodes", 127],
    c2: ["Input Order Skew", 0, 100, 10, "%", 80],
    calc: (n, skew) => {
      const avlH = Math.ceil(1.44 * Math.log2(n + 2) - 0.328);
      const unbalH = Math.round(Math.log2(n) + (skew / 100) * (n * 0.25));
      const rotations = Math.round((skew / 100) * n * 0.48);
      return {
        m: [
          ["AVL Max Height", `${avlH}`, "levels"],
          ["Unbalanced Height", `${unbalH}`, "levels"],
          ["Tree Rotations", `${rotations}`, "ops"],
          ["Balance Factor", "|BF| ≤ 1", ""],
        ],
        r1: avlH / 16,
        r2: skew / 100,
        curve: (x) => Math.log2(8 + x * 1015) / 10,
        axes: ["Nodes n", "AVL Height"],
        state: `AVL H=${avlH} vs Skewed H=${unbalH}`,
        title: "O(1) Local Rotation Rebalancing",
        body: "Even sorted adversarial insertions stay logarithmic in height via O(1) pointer rotations.",
        sum: `n=${n},avlH=${avlH}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-red-black-tree-height",
    title: "Red-Black Tree Black-Height Invariants",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Balanced Trees",
    equation: "h ≤ 2 log₂(n + 1)",
    summary:
      "Trade slightly looser 2× black-height bounds for fewer structural rotations on heavy write workloads.",
    keyTakeaway:
      "Red-Black trees cap rebalance rotations to ≤ 2 per insertion, making them standard in OS kernels and C++ std::map.",
    scene: "algorithm_array",
    c1: ["Nodes (n)", 15, 4095, 32, "nodes", 511],
    c2: ["Write Ratio (%)", 10, 90, 5, "%", 65],
    calc: (n, wr) => {
      const maxH = Math.floor(2 * Math.log2(n + 1));
      const bh = Math.max(1, Math.floor(Math.log2(n + 1) * 0.85));
      return {
        m: [
          ["Worst Height", `${maxH}`, "levels"],
          ["Black Height", `${bh}`, "black"],
          ["Insert Rotations", "≤ 2", "max"],
          ["Write Bias", wr > 50 ? "Red-Black Wins" : "AVL Slightly Faster", ""],
        ],
        r1: maxH / 24,
        r2: wr / 100,
        curve: (x) => Math.min(1, (2 * Math.log2(16 + x * 4080)) / 24),
        axes: ["Nodes n", "Max Depth"],
        state: `Max Height ≤ ${maxH} (bh=${bh})`,
        title: "Color-Guided Amortization",
        body: "Recoloring parent/uncle nodes handles most inserts without rotating pointers at all.",
        sum: `n=${n},maxH=${maxH}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-b-tree-disk-fanout",
    title: "B+ Tree Disk Fanout & Page Seek Depth",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Storage Indexing",
    equation: "Depth = ⌈log_B(N)⌉",
    summary:
      "Pack hundreds of index keys into each 4 KB–16 KB disk block so billion-row tables resolve in 3–4 I/Os.",
    keyTakeaway:
      "High branching factor flattens index trees dramatically—B = 200 indexes 8 million rows in just 3 page reads.",
    scene: "memory_cpu",
    c1: ["Fanout Order (B)", 4, 256, 4, "keys/pg", 128],
    c2: ["Rows (Millions)", 1, 100, 1, "M rows", 10],
    calc: (b, mRows) => {
      const n = mRows * 1e6;
      const depth = Math.ceil(Math.log(n) / Math.log(b));
      const leafScans = Math.ceil(Math.log2(b));
      return {
        m: [
          ["Tree Depth (I/Os)", `${depth}`, "pages"],
          ["Keys / Page", `${b}`, "keys"],
          ["In-Page Binary", `${leafScans}`, "cmps"],
          ["Sequential Scan", "Leaf Linked", ""],
        ],
        r1: Math.min(1, b / 256),
        r2: Math.min(1, depth / 10),
        curve: (x) => Math.ceil(Math.log(n) / Math.log(4 + x * 252)) / 12,
        axes: ["Fanout B", "Disk Reads"],
        state: `${mRows}M rows in ${depth} page I/Os`,
        title: "Disk-Aligned Node Sizing",
        body: "Matching B-tree node size to OS SSD/NVMe pages turns millions of records into 3–4 hops.",
        sum: `B=${b},depth=${depth}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-trie-prefix-autocomplete",
    title: "Prefix Trie Autocomplete vs. Memory Footprint",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "String Indexing",
    equation: "Lookup = O(L)  (Independent of Dictionary N)",
    summary:
      "Evaluate O(L) query speed for word-length L versus shared-prefix node compression across dictionaries.",
    keyTakeaway:
      "Trie lookup time depends only on query string length L—not whether the dictionary holds 1,000 or 10 million words.",
    scene: "algorithm_array",
    c1: ["Prefix Length (L)", 1, 20, 1, "chars", 6],
    c2: ["Shared Prefix (%)", 10, 85, 5, "%", 55],
    calc: (L, shared) => {
      const compressedSavings = shared * 0.72;
      return {
        m: [
          ["Lookup Steps", `${L}`, "hops"],
          ["Alphabet Branch", "26", "ptrs"],
          ["Memory Saved", `${compressedSavings.toFixed(0)}%`, "shared"],
          ["Complexity", "O(L)", ""],
        ],
        r1: L / 20,
        r2: shared / 100,
        curve: (x) => x,
        axes: ["Query Length L", "Lookup Ops"],
        state: `O(${L}) hops · ${compressedSavings.toFixed(0)}% prefix sharing`,
        title: "Radix Prefix Sharing",
        body: "Merging common prefixes slashes pointer memory while keeping character-by-character O(L) autocomplete.",
        sum: `L=${L},save=${compressedSavings.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-stack-queue-ringbuffer",
    title: "Circular Ring Buffer & Producer Backpressure",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Linear Structures",
    equation: "next = (idx + 1) mod Capacity",
    summary:
      "Avoid O(n) array shifts by wrapping head and tail pointers modulo buffer capacity in real-time streams.",
    keyTakeaway:
      "Power-of-two ring buffers replace expensive division modulo with fast bitwise AND `(idx + 1) & (Cap - 1)`.",
    scene: "memory_cpu",
    c1: ["Write Rate", 10, 120, 5, "msg/s", 70],
    c2: ["Consume Rate", 10, 120, 5, "msg/s", 60],
    calc: (wr, cr) => {
      const cap = 64;
      const net = wr - cr;
      const fill = Math.max(0, Math.min(cap, Math.round(cap * 0.35 + net * 0.6)));
      const drop = net > 0 ? net : 0;
      return {
        m: [
          ["Buffer Occupancy", `${fill}/${cap}`, "slots"],
          ["Fill %", `${Math.round((fill / cap) * 100)}%`, ""],
          ["Overflow Rate", `${drop}`, "msg/s"],
          ["Enqueue/Dequeue", "O(1)", ""],
        ],
        r1: fill / cap,
        r2: wr / 120,
        curve: (x) => Math.min(1, Math.max(0.05, 0.35 + ((wr - cr) / 100) * x)),
        axes: ["Time", "Buffer Fill"],
        state: `${fill}/${cap} slots (${drop > 0 ? "BACKPRESSURE" : "FLOWING"})`,
        title: "Zero-Allocation Queueing",
        body: "When producer outpaces consumer, fixed ring buffers trigger backpressure instead of unbounded OOM growth.",
        sum: `fill=${fill}/${cap}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-linked-list-cache-locality",
    title: "Contiguous Array vs. Linked List Cache Locality",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Performance Engineering",
    equation: "T_scan = N · (p_miss · T_RAM + (1 - p_miss) · T_L1)",
    summary:
      "Measure how hardware cache-line prefetching makes contiguous arrays 5×–20× faster to scan than pointer-chased lists.",
    keyTakeaway:
      "Big-O ignores memory hierarchy: sequential arrays exploit 64-byte cache lines while scattered nodes stall on RAM.",
    scene: "memory_cpu",
    c1: ["Elements (K)", 10, 500, 10, "×1k", 100],
    c2: ["RAM Miss Penalty", 20, 120, 5, "ns", 70],
    mode: ["Contiguous Array", "Pointer Linked List"],
    calc: (k, ramNs, _, m) => {
      const n = k * 1000;
      const arrNs = (n / 16) * (ramNs * 0.12) + n * 0.4; // prefetcher hits ~88%
      const listNs = n * (ramNs * 0.85);
      const activeMs = (m === "a" ? arrNs : listNs) / 1e6;
      return {
        m: [
          ["Scan Time", activeMs.toFixed(2), "ms"],
          ["Array Speedup", `${(listNs / arrNs).toFixed(1)}×`, ""],
          ["Cache Hit Est.", m === "a" ? "~94%" : "~15%", ""],
          ["Pointer Overhead", m === "a" ? "0 B" : "8 B/node", ""],
        ],
        r1: m === "a" ? 0.94 : 0.15,
        r2: Math.min(1, activeMs / 35),
        curve: (x) => (m === "a" ? x * 0.15 : x),
        axes: ["Nodes", "Scan Latency"],
        state: `${m === "a" ? "Array" : "LinkedList"}: ${activeMs.toFixed(2)} ms`,
        title: "Spatial Locality Dominates Scans",
        body: "Hardware prefetchers stream contiguous arrays effortlessly, whereas dependent pointers serialize DRAM stalls.",
        sum: `ms=${activeMs.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-bfs-vs-dfs-traversal",
    title: "Breadth-First (BFS) vs. Depth-First (DFS) Search",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Graph Algorithms",
    equation: "O(V + E)  ·  BFS Frontier ≈ b^d",
    summary:
      "Contrast BFS queue memory explosion against DFS stack depth across branching factor b and search depth d.",
    keyTakeaway:
      "BFS guarantees shortest unweighted hop paths using a FIFO queue, while DFS uses minimal O(b·d) stack memory.",
    scene: "network_graph",
    c1: ["Branching Factor (b)", 2, 6, 1, "br", 3],
    c2: ["Target Depth (d)", 2, 9, 1, "hops", 5],
    mode: ["BFS (Queue)", "DFS (Stack)"],
    calc: (b, d, _, m) => {
      const bfsMem = Math.pow(b, d);
      const dfsMem = b * d;
      const activeMem = m === "a" ? bfsMem : dfsMem;
      return {
        m: [
          ["Active Frontier", activeMem.toLocaleString(), "nodes"],
          ["Shortest Hops", m === "a" ? "Guaranteed" : "Not Guaranteed", ""],
          ["BFS Peak Nodes", bfsMem.toLocaleString(), ""],
          ["DFS Peak Nodes", `${dfsMem}`, ""],
        ],
        r1: Math.min(1, d / 9),
        r2: Math.min(1, Math.log10(activeMem + 1) / 6),
        curve: (x) => (m === "a" ? Math.pow(b, x * d) / Math.max(1, bfsMem) : x),
        axes: ["Depth d", "Queue Size"],
        state: `${m === "a" ? "BFS" : "DFS"} peak = ${activeMem.toLocaleString()} nodes`,
        title: "Frontier Memory vs. Optimality",
        body: "Iterative deepening merges DFS memory efficiency with BFS shortest-path optimality.",
        sum: `b=${b},d=${d},mem=${activeMem}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-dijkstra-shortest-path",
    title: "Dijkstra's Weighted Shortest-Path Relaxation",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Graph Algorithms",
    equation: "O((V + E) log V)  (Binary Heap)",
    summary:
      "Relax non-negative weighted graph edges greedily with a min-priority queue to lock in shortest distances.",
    keyTakeaway:
      "Greedy extraction works strictly because non-negative edge weights ensure settled distances can never shrink later.",
    scene: "network_graph",
    c1: ["Vertices (V)", 10, 500, 10, "nodes", 80],
    c2: ["Edge Density", 2, 10, 1, "deg", 4],
    calc: (v, deg) => {
      const edges = Math.round((v * deg) / 2);
      const heapOps = Math.round((v + edges) * Math.log2(v));
      return {
        m: [
          ["Vertices / Edges", `${v} / ${edges}`, ""],
          ["Heap Operations", heapOps.toLocaleString(), "ops"],
          ["Negative Weights", "Forbidden", ""],
          ["Avg Path Hops", `${Math.max(1, Math.round(Math.log(v) / Math.log(deg)))}`, "hops"],
        ],
        r1: Math.min(1, v / 500),
        r2: deg / 10,
        curve: (x) => ((10 + x * 490) * Math.log2(10 + x * 490)) / (500 * 9),
        axes: ["Vertices V", "Heap Ops"],
        state: `V=${v}, E=${edges} -> ${heapOps} ops`,
        title: "Greedy Frontier Settlement",
        body: "Sparse graphs run dramatically faster with min-heaps than O(V²) adjacency-matrix scans.",
        sum: `V=${v},E=${edges}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-a-star-heuristic-search",
    title: "A* Pathfinding & Heuristic Admissibility",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "AI & Graphs",
    equation: "f(n) = g(n) + w · h(n)",
    summary:
      "Tune heuristic weight w to see A* transition from blind Dijkstra (w=0) to optimal A* (w=1) to greedy search.",
    keyTakeaway:
      "When heuristic h(n) never overestimates remaining cost (w ≤ 1), A* guarantees the shortest path while pruning exploration.",
    scene: "network_graph",
    c1: ["Heuristic Weight w", 0, 2.5, 0.1, "w", 1.0],
    c2: ["Grid Obstacles (%)", 5, 45, 5, "%", 20],
    calc: (w, obs) => {
      const visitedPct = Math.max(8, Math.round((100 - obs * 0.4) * Math.exp(-w * 0.9)));
      const subopt = w <= 1 ? 0 : Math.round((w - 1) * 18 + obs * 0.2);
      return {
        m: [
          ["Nodes Explored", `${visitedPct}%`, "grid"],
          ["Optimal Path", w <= 1 ? "Guaranteed" : `+${subopt}% longer`, ""],
          ["Mode", w === 0 ? "Dijkstra" : w <= 1 ? "Admissible A*" : "Weighted Greedy", ""],
          ["Heuristic Weight", w.toFixed(1), "w"],
        ],
        r1: 1 - visitedPct / 100,
        r2: Math.min(1, w / 2.5),
        curve: (x) => Math.exp(-x * 2.2),
        axes: ["Weight w", "Explored Area"],
        state: `w=${w.toFixed(1)} -> ${visitedPct}% nodes visited`,
        title: "Informed Goal-Directed Pruning",
        body: "Setting w=1 cuts visited grid nodes dramatically without sacrificing mathematical path optimality.",
        sum: `w=${w.toFixed(1)},vis=${visitedPct}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-bellman-ford-negative-cycle",
    title: "Bellman-Ford Relaxation & Negative Cycle Check",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Graph Algorithms",
    equation: "T = O(V · E)  (V−1 passes + 1 check)",
    summary:
      "Relax every edge across V−1 iterations to propagate negative edge weights and flag arbitrage/negative cycles.",
    keyTakeaway:
      "If any edge still relaxes on the V-th iteration, a reachable negative-weight cycle exists.",
    scene: "network_graph",
    c1: ["Vertices (V)", 4, 40, 2, "nodes", 12],
    c2: ["Min Edge Weight", -10, 10, 1, "wt", -2],
    calc: (v, minW) => {
      const e = v * 2;
      const relaxOps = (v - 1) * e;
      const negCycle = minW <= -6;
      return {
        m: [
          ["Relaxation Passes", `${v - 1}`, "passes"],
          ["Total Edge Checks", `${relaxOps}`, "ops"],
          ["Negative Weights", minW < 0 ? "Present" : "None", ""],
          ["Cycle Detected", negCycle ? "YES (Pass V)" : "No", ""],
        ],
        r1: v / 40,
        r2: Math.abs(minW) / 10,
        curve: (x) => Math.pow(x, 2),
        axes: ["Vertices V", "O(V·E) Ops"],
        state: `${v - 1} passes (${negCycle ? "NEGATIVE CYCLE" : "CONVERGED"})`,
        title: "Distributed Shortest Paths",
        body: "Unlike Dijkstra, Bellman-Ford tolerates negative weights and decentralizes naturally into distance-vector routing.",
        sum: `V=${v},cycle=${negCycle}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-kruskal-prim-mst",
    title: "Minimum Spanning Tree (Kruskal vs. Prim)",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Network Design",
    equation: "MST Edges = V − 1  ·  O(E log V)",
    summary:
      "Connect all network nodes with minimum total cable cost without creating redundant cycles.",
    keyTakeaway:
      "Kruskal shines on sparse graphs by sorting edges; Prim excels on dense graphs with a Fibonacci/binary heap.",
    scene: "network_graph",
    c1: ["Network Nodes (V)", 6, 100, 2, "nodes", 24],
    c2: ["Edge Density (%)", 15, 95, 5, "%", 40],
    mode: ["Kruskal (Edge Sort)", "Prim (Vertex Heap)"],
    calc: (v, dens, _, m) => {
      const maxE = (v * (v - 1)) / 2;
      const e = Math.max(v - 1, Math.round((maxE * dens) / 100));
      const kruskal = Math.round(e * Math.log2(e));
      const prim = Math.round((v + e) * Math.log2(v));
      return {
        m: [
          ["MST Edges Kept", `${v - 1}`, "edges"],
          ["Total Graph Edges", `${e}`, "edges"],
          ["Kruskal Ops", kruskal.toLocaleString(), "ops"],
          ["Winner", kruskal < prim ? "Kruskal" : "Prim", ""],
        ],
        r1: v / 100,
        r2: dens / 100,
        curve: (x) => (m === "a" ? (x * Math.log2(2 + x * 4000)) / 12 : x),
        axes: ["Edges E", "Sort/Heap Ops"],
        state: `${v} nodes linked by ${v - 1} MST cables`,
        title: "Cycle-Free Backbone Synthesis",
        body: "Every spanning tree over V vertices always retains strictly V−1 edges regardless of graph density.",
        sum: `V=${v},E=${e}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-union-find-disjoint-set",
    title: "Union-Find Disjoint Sets & Path Compression",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Data Structures",
    equation: "Amortized O(α(n)) ≈ O(1)  (Inverse Ackermann)",
    summary:
      "Compare naive parent pointers against Union-by-Rank with Path Compression on dynamic connectivity queries.",
    keyTakeaway:
      "With path compression and union-by-rank, α(n) ≤ 4 for every conceivable universe-scale dataset.",
    scene: "network_graph",
    c1: ["Elements (n)", 16, 4096, 32, "items", 512],
    c2: ["Unions Applied", 4, 2000, 16, "ops", 320],
    mode: ["Path Compression", "Naive Union"],
    calc: (n, ops, _, m) => {
      const depth =
        m === "a"
          ? Math.min(4, Math.max(1, Math.round(Math.log2(Math.log2(n)))))
          : Math.min(n, Math.round(Math.sqrt(ops) * 1.6));
      return {
        m: [
          ["Max Tree Depth", `${depth}`, "hops"],
          ["Amortized α(n)", m === "a" ? "≤ 4" : `O(${depth})`, ""],
          ["Components Left", `${Math.max(1, n - ops)}`, "sets"],
          ["Ops Executed", `${ops}`, ""],
        ],
        r1: Math.min(1, ops / n),
        r2: Math.min(1, depth / 25),
        curve: (x) => (m === "a" ? 0.15 : Math.sqrt(x)),
        axes: ["Queries", "Tree Depth"],
        state: `Avg Find Depth = ${depth} hop(s)`,
        title: "Flattening Parent Trees",
        body: "Path compression rewires every visited node straight to the root during each Find.",
        sum: `depth=${depth}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-topological-sort-dag",
    title: "Topological Sort & Critical Path DAG Scheduling",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Graph Scheduling",
    equation: "O(V + E)  (Kahn In-Degree Queue)",
    summary:
      "Order interdependent build/compile tasks so every prerequisite completes before dependent jobs start.",
    keyTakeaway:
      "A valid topological ordering exists if and only if the dependency graph is a Directed Acyclic Graph (DAG).",
    scene: "network_graph",
    c1: ["Build Tasks (V)", 4, 64, 2, "tasks", 16],
    c2: ["Parallel Workers", 1, 16, 1, "cores", 4],
    calc: (v, cores) => {
      const critPath = Math.max(2, Math.round(Math.sqrt(v) * 1.4));
      const parTime = Math.max(critPath, Math.ceil(v / cores) + Math.floor(critPath * 0.4));
      return {
        m: [
          ["Critical Path", `${critPath}`, "stages"],
          ["Parallel Make Time", `${parTime}`, "ticks"],
          ["Speedup", `${(v / parTime).toFixed(2)}×`, ""],
          ["Cycle Check", "Acyclic DAG", ""],
        ],
        r1: v / 64,
        r2: Math.min(1, v / parTime / 8),
        curve: (x) => Math.max(critPath / v, 1 / (1 + x * 15)),
        axes: ["Workers", "Build Time"],
        state: `${v} tasks on ${cores} cores -> ${parTime} ticks`,
        title: "Zero In-Degree Frontier",
        body: "Even infinite CPU cores cannot finish faster than the longest dependency chain (the critical path).",
        sum: `tasks=${v},time=${parTime}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-max-flow-ford-fulkerson",
    title: "Max-Flow Min-Cut Network Capacity",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Network Optimization",
    equation: "Max Flow(s → t) = Min Cut(S, T)",
    summary:
      "Push augmenting flow along residual paths until bottleneck cut edges saturate between source and sink.",
    keyTakeaway:
      "Maximum throughput across any network is strictly capped by the narrowest capacity cut separating source and sink.",
    scene: "network_graph",
    c1: ["Bottleneck Link", 5, 100, 5, "Gbps", 35],
    c2: ["Parallel Path Cap", 5, 100, 5, "Gbps", 25],
    calc: (b1, b2) => {
      const maxFlow = b1 + b2;
      const util = Math.min(100, Math.round((maxFlow / 200) * 100));
      return {
        m: [
          ["Max Network Flow", `${maxFlow}`, "Gbps"],
          ["Min-Cut Bottleneck", `${maxFlow}`, "Gbps"],
          ["Cut Saturation", "100%", "full"],
          ["Aggregate Capacity", `${util}%`, ""],
        ],
        r1: b1 / 100,
        r2: b2 / 100,
        curve: (x) => Math.min(1, x * (maxFlow / 200) + 0.1),
        axes: ["Augment Step", "Flow"],
        state: `Max Flow = Min Cut = ${maxFlow} Gbps`,
        title: "Residual Augmenting Paths",
        body: "Edmonds-Karp chooses shortest augmenting hops in O(V·E²) to saturate the min-cut cleanly.",
        sum: `maxFlow=${maxFlow}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-knapsack-dynamic-programming",
    title: "0/1 Knapsack Dynamic Programming vs. Greedy",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Dynamic Programming",
    equation: "dp[i][w] = max(dp[i−1][w], v_i + dp[i−1][w − w_i])",
    summary:
      "Fill a pseudo-polynomial O(n·W) DP table to find exact discrete packing optima where greedy ratios fail.",
    keyTakeaway:
      "Memoizing overlapping capacity subproblems eliminates exponential 2^n subset brute-forcing.",
    scene: "algorithm_array",
    c1: ["Knapsack Capacity W", 5, 100, 5, "kg", 50],
    c2: ["Candidate Items (n)", 4, 40, 2, "items", 16],
    calc: (w, n) => {
      const cells = w * n;
      const brute = Math.pow(2, Math.min(30, n));
      const estVal = Math.round(w * 2.4 + n * 1.8);
      return {
        m: [
          ["DP Table Cells", cells.toLocaleString(), "cells"],
          ["Brute Subsets", brute >= 1e6 ? brute.toExponential(1) : brute.toLocaleString(), ""],
          ["Optimal Value", `$${estVal}`, ""],
          ["Table Space", "O(W) rolled", ""],
        ],
        r1: w / 100,
        r2: n / 40,
        curve: (x) => Math.min(1, (x * w * n) / 4000),
        axes: ["Capacity W", "DP States"],
        state: `${n}×${w} = ${cells} DP cells`,
        title: "Optimal Substructure & Overlapping Subproblems",
        body: "Using a 1D rolling array from W down to w_i compresses DP memory from O(n·W) down to O(W).",
        sum: `cells=${cells},val=${estVal}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-edit-distance-levenshtein",
    title: "Levenshtein Edit Distance DP Alignment",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "String Algorithms",
    equation: "dp[i][j] = min(del, ins, sub)",
    summary:
      "Compute minimum character insertions, deletions, and substitutions between two strings or DNA sequences.",
    keyTakeaway:
      "Edit distance powers spellcheckers, fuzzy code search, git diffs, and genomic sequence alignment.",
    scene: "algorithm_array",
    c1: ["Source Length (m)", 4, 40, 1, "chars", 12],
    c2: ["Target Length (n)", 4, 40, 1, "chars", 15],
    calc: (m, n) => {
      const cells = m * n;
      const maxEdits = Math.max(m, n);
      const estEdits = Math.abs(m - n) + Math.round(Math.min(m, n) * 0.28);
      return {
        m: [
          ["Est. Edit Distance", `${estEdits}`, "edits"],
          ["Worst-Case Edits", `${maxEdits}`, "edits"],
          ["DP Matrix Size", `${cells}`, "cells"],
          ["Similarity", `${Math.round((1 - estEdits / maxEdits) * 100)}%`, ""],
        ],
        r1: estEdits / 40,
        r2: cells / 1600,
        curve: (x) => Math.min(1, (x * m * n) / 1600),
        axes: ["Prefix", "DP Work"],
        state: `${m}×${n} matrix -> ~${estEdits} edits`,
        title: "Grid Path Alignment",
        body: "Each diagonal step matches/replaces a character while horizontal and vertical moves insert or delete.",
        sum: `m=${m},n=${n},ed=${estEdits}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-kmp-string-pattern-matching",
    title: "KMP Prefix Automaton vs. Naive Matching",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "String Matching",
    equation: "T_KMP = O(n + m)  vs.  T_naive = O(n · m)",
    summary:
      "Eliminate redundant backtracking on repetitive text matches using the Knuth–Morris–Pratt LPS failure table.",
    keyTakeaway:
      "KMP never moves the text pointer backward—worst-case string matching drops from O(n·m) to strictly linear O(n+m).",
    scene: "algorithm_array",
    c1: ["Text Length (n)", 100, 10000, 100, "chars", 2500],
    c2: ["Pattern Length (m)", 4, 100, 2, "chars", 25],
    calc: (n, m) => {
      const kmp = n + m;
      const naiveWorst = n * m;
      return {
        m: [
          ["KMP Worst Ops", kmp.toLocaleString(), "cmps"],
          ["Naive Worst Ops", naiveWorst.toLocaleString(), "cmps"],
          ["LPS Table RAM", `${m}`, "ints"],
          ["Speedup Factor", `${(naiveWorst / kmp).toFixed(1)}×`, ""],
        ],
        r1: Math.min(1, n / 10000),
        r2: m / 100,
        curve: (x) => (x * n + m) / (n + m),
        axes: ["Text n", "Linear Scan"],
        state: `O(${n}+${m}) vs ${naiveWorst.toLocaleString()}`,
        title: "Longest Proper Prefix-Suffix (LPS)",
        body: "Precomputing self-overlaps inside the pattern skips guaranteed-redundant character checks.",
        sum: `kmp=${kmp},naive=${naiveWorst}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-rabin-karp-rolling-hash",
    title: "Rabin-Karp Rolling Hash Window",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "String & Plagiarism Detection",
    equation: "H_next = (d·(H − c_out·d^(m−1)) + c_in) mod q",
    summary:
      "Slide a constant-time rolling hash window across text to detect multi-pattern substring matches in linear average time.",
    keyTakeaway:
      "Updating the window hash in O(1) turns multi-pattern code/document fingerprinting into a fast linear pass.",
    scene: "algorithm_array",
    c1: ["Patterns Searched (k)", 1, 50, 1, "pats", 12],
    c2: ["Modulus Prime Bits", 8, 61, 1, "bits", 31],
    calc: (k, bits) => {
      const collisionProb = Math.pow(2, -bits);
      return {
        m: [
          ["Multi-Pattern Gain", `${k}×`, "in 1 pass"],
          ["Hash Width", `${bits}`, "bits"],
          ["Spurious Hit Prob", collisionProb.toExponential(1), ""],
          ["Window Update", "O(1)", "per char"],
        ],
        r1: k / 50,
        r2: bits / 61,
        curve: (x) => Math.pow(2, -(8 + x * 24)),
        axes: ["Modulus Bits", "Collision Risk"],
        state: `${k} patterns · ${bits}-bit rolling hash`,
        title: "Constant-Time Polynomial Hash",
        body: "Subtracting the outgoing character and shifting base-d updates the fingerprint in a single arithmetic step.",
        sum: `k=${k},bits=${bits}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-backtracking-nqueens-pruning",
    title: "Backtracking N-Queens & Constraint Pruning",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Combinatorial Search",
    equation: "Search Space Pruning: N^N → Valid Subtrees",
    summary:
      "See how early row/diagonal conflict pruning shrinks astronomical brute-force board states during N-Queens search.",
    keyTakeaway:
      "Detecting constraint violations immediately at depth k prunes entire exponential subtrees before visiting leaves.",
    scene: "algorithm_array",
    c1: ["Board Size (N)", 4, 14, 1, "×N", 8],
    c2: ["Bitmask Pruning", 0, 1, 1, "on/off", 1],
    calc: (n, bitmask) => {
      const naive = Math.pow(n, Math.min(8, n));
      const pruned = Math.round(Math.pow(2.4, n) * (bitmask ? 0.55 : 1));
      return {
        m: [
          ["Board Cells", `${n}×${n}`, ""],
          ["Pruned Visits", pruned.toLocaleString(), "nodes"],
          ["Naive N^N", naive >= 1e6 ? naive.toExponential(1) : naive.toLocaleString(), ""],
          ["Bitwise Opt", bitmask ? "O(1) Diag Check" : "Array Scan", ""],
        ],
        r1: n / 14,
        r2: Math.min(1, Math.log10(pruned + 1) / 6),
        curve: (x) => Math.pow(x, 2.5),
        axes: ["Board N", "Search Nodes"],
        state: `${n}-Queens: ${pruned.toLocaleString()} pruned nodes`,
        title: "Fail-Fast Constraint Propagation",
        body: "Three integer bitmasks track attacked columns and both diagonals in single CPU cycles.",
        sum: `N=${n},nodes=${pruned}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-segment-tree-range-query",
    title: "Segment Tree Range Queries & Lazy Updates",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Range Structures",
    equation: "Query & Update = O(log n)  ·  Space ≤ 4n",
    summary:
      "Answer dynamic range sum/min queries and interval updates in logarithmic time rather than O(n) scans.",
    keyTakeaway:
      "Lazy propagation defers subtree updates until queried, keeping range modifications strictly O(log n).",
    scene: "algorithm_array",
    c1: ["Array Length (n)", 16, 4096, 32, "elems", 512],
    c2: ["Queries Batch", 10, 500, 10, "q", 100],
    calc: (n, q) => {
      const segOps = q * Math.ceil(Math.log2(n)) * 2;
      const bruteOps = q * Math.round(n * 0.5);
      return {
        m: [
          ["Segment Tree Ops", segOps.toLocaleString(), "ops"],
          ["Brute Loop Ops", bruteOps.toLocaleString(), "ops"],
          ["Tree Array Size", `${4 * n}`, "nodes"],
          ["Query Time", `~${Math.ceil(Math.log2(n))}`, "hops"],
        ],
        r1: Math.min(1, n / 4096),
        r2: Math.min(1, segOps / Math.max(1, bruteOps)),
        curve: (x) => Math.log2(16 + x * 4080) / 12,
        axes: ["Array Size", "Query Depth"],
        state: `${segOps.toLocaleString()} vs ${bruteOps.toLocaleString()} brute ops`,
        title: "Recursive Interval Decomposition",
        body: "Any contiguous interval [L, R] breaks into at most 2·log₂(n) pre-aggregated tree nodes.",
        sum: `n=${n},seg=${segOps}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-skip-list-probabilistic",
    title: "Probabilistic Skip List Express Lanes",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Concurrent Structures",
    equation: "E[Height] = log_(1/p)(n)",
    summary:
      "Coin-flip promotion creates multi-level linked-list express lanes delivering O(log n) search without rigid tree rotations.",
    keyTakeaway:
      "Skip lists allow lock-free concurrent insertions easily, powering Redis sorted sets and LevelDB memtables.",
    scene: "algorithm_array",
    c1: ["Nodes (n)", 32, 4096, 32, "nodes", 512],
    c2: ["Promotion p (%)", 15, 50, 5, "%", 25],
    calc: (n, pPct) => {
      const p = pPct / 100;
      const levels = Math.ceil(Math.log(n) / Math.log(1 / p));
      const avgPtrs = (1 / (1 - p)).toFixed(2);
      const searchSteps = Math.round(((1 / p) * Math.log(n)) / Math.log(1 / p));
      return {
        m: [
          ["Express Levels", `${levels}`, "tiers"],
          ["Avg Pointers/Node", avgPtrs, "ptrs"],
          ["Expected Steps", `${searchSteps}`, "hops"],
          ["Lock-Free Friendly", "Yes (CAS)", ""],
        ],
        r1: levels / 16,
        r2: p,
        curve: (x) => Math.min(1, 1 / (0.15 + x * 0.35) / 7),
        axes: ["Prob p", "Hops"],
        state: `${levels} tiers · ${avgPtrs} ptrs/node`,
        title: "Randomized Balancing",
        body: "Promotion p = 0.25 uses only 1.33 pointers per node on average while keeping search logarithmic.",
        sum: `p=${p},tiers=${levels}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-lru-lfu-cache-eviction",
    title: "LRU vs. LFU Cache Eviction Hit Rate",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Memory & Caching",
    equation: "Hit Rate = Hits / Total Requests",
    summary:
      "Simulate Zipfian hot-key traffic and scan bursts against Least Recently Used vs. Least Frequently Used policies.",
    keyTakeaway:
      "Combining a Hash Map with a Doubly Linked List achieves O(1) LRU get() and put() operations.",
    scene: "memory_cpu",
    c1: ["Cache Capacity (%)", 5, 60, 5, "% keys", 20],
    c2: ["Traffic Skew (Zipf)", 10, 95, 5, "%", 75],
    mode: ["LRU (Recency)", "LFU (Frequency)"],
    calc: (cap, skew, _, m) => {
      const base = Math.min(98, Math.round(cap * 0.7 + skew * 0.55));
      const hitRate = m === "a" ? Math.max(15, base - 4) : Math.min(99, base + 2);
      return {
        m: [
          ["Cache Hit Rate", `${hitRate}%`, ""],
          ["Miss Rate", `${100 - hitRate}%`, ""],
          ["Data Structure", m === "a" ? "Map + DLL" : "Map + Freq Lists", ""],
          ["Eviction Time", "O(1)", ""],
        ],
        r1: hitRate / 100,
        r2: cap / 60,
        curve: (x) => Math.min(1, 0.2 + 0.75 * Math.pow(x, 0.55)),
        axes: ["Cache Size", "Hit Rate"],
        state: `${m === "a" ? "LRU" : "LFU"} Hit Rate = ${hitRate}%`,
        title: "Scan Resistance vs. Recency",
        body: "LFU protects hot items from one-off table scans, whereas LRU adapts quicker to shifting working sets.",
        sum: `cap=${cap}%,hit=${hitRate}%`,
      };
    },
  }),

  // ── COMPUTER ARCHITECTURE & SYSTEMS (15) ─────────────────────────────────────
  buildScaleSpec({
    id: "cs-cpu-5stage-pipeline-hazards",
    title: "5-Stage RISC CPU Pipeline & Stall Hazards",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Computer Architecture",
    equation: "CPI = 1 + Stall_Cycles_per_Inst",
    summary:
      "Observe Fetch-Decode-Execute-Memory-Writeback instruction overlap and see how data/branch stalls erode IPC.",
    keyTakeaway:
      "Data forwarding (bypassing) eliminates most RAW register hazards before they stall the pipeline.",
    scene: "memory_cpu",
    c1: ["Hazard Rate (%)", 0, 50, 5, "%", 15],
    c2: ["Clock Speed", 1.0, 5.0, 0.2, "GHz", 3.4],
    mode: ["Forwarding ON", "No Forwarding"],
    calc: (haz, ghz, _, m) => {
      const penalty = m === "a" ? 1.1 : 2.3;
      const cpi = 1 + (haz / 100) * penalty;
      const ipc = 1 / cpi;
      const bips = ghz * ipc;
      return {
        m: [
          ["Effective IPC", ipc.toFixed(2), "inst/cyc"],
          ["Effective CPI", cpi.toFixed(2), "cyc/inst"],
          ["Throughput", bips.toFixed(2), "GIPS"],
          ["Bypassing", m === "a" ? "Active" : "Disabled", ""],
        ],
        r1: ipc,
        r2: ghz / 5.0,
        curve: (x) => 1 / (1 + x * penalty * 0.5),
        axes: ["Hazard %", "IPC"],
        state: `IPC ${ipc.toFixed(2)} · ${bips.toFixed(2)} GIPS`,
        title: "Instruction-Level Parallelism",
        body: "A 5-stage pipeline executes 5 instructions simultaneously—unless hazards bubble empty stall cycles.",
        sum: `IPC=${ipc.toFixed(2)},GIPS=${bips.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-branch-predictor-accuracy",
    title: "2-Bit Branch Predictor & Pipeline Flush Cost",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Microarchitecture",
    equation: "Branch Penalty = p_miss × Pipeline_Depth",
    summary:
      "See why deep 14–20 stage modern CPU pipelines rely on 95%+ branch prediction accuracy.",
    keyTakeaway:
      "A single 1% drop in misprediction rate on a deep pipeline saves millions of wasted speculative cycles per second.",
    scene: "memory_cpu",
    c1: ["Predictor Accuracy", 60, 99, 1, "%", 95],
    c2: ["Pipeline Depth", 5, 22, 1, "stages", 14],
    calc: (acc, depth) => {
      const missRate = (100 - acc) / 100;
      const branchFreq = 0.18;
      const stallCpi = branchFreq * missRate * (depth * 0.8);
      const ipc = 1 / (1 + stallCpi);
      return {
        m: [
          ["Effective IPC", ipc.toFixed(2), ""],
          ["Flush Penalty", `${Math.round(depth * 0.8)}`, "cycles"],
          ["Miss Overhead", `+${stallCpi.toFixed(2)}`, "CPI"],
          ["Accuracy", `${acc}%`, ""],
        ],
        r1: acc / 100,
        r2: depth / 22,
        curve: (x) => 1 / (1 + branchFreq * (1 - (0.6 + x * 0.39)) * depth * 0.8),
        axes: ["Accuracy", "IPC"],
        state: `${acc}% pred -> IPC ${ipc.toFixed(2)}`,
        title: "Speculative Execution Cost",
        body: "Every branch misprediction flushes all partially decoded instructions behind it.",
        sum: `acc=${acc}%,IPC=${ipc.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-cache-associativity-misses",
    title: "CPU Cache Associativity & Conflict Misses",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Memory Hierarchy",
    equation: "AMAT = Hit_Time + Miss_Rate × Miss_Penalty",
    summary:
      "Reduce conflict misses using Set-Associative caches and evaluate Average Memory Access Time (AMAT).",
    keyTakeaway:
      "Moving from Direct-Mapped (1-way) to 4-way set associative eliminates most thrashing conflict misses.",
    scene: "memory_cpu",
    c1: ["Associativity (Ways)", 1, 16, 1, "-way", 4],
    c2: ["Miss Penalty", 40, 200, 10, "cyc", 110],
    calc: (ways, pen) => {
      const missRate = (0.015 + 0.055 / Math.pow(ways, 0.72)) * 100;
      const amat = 2 + (missRate / 100) * pen;
      return {
        m: [
          ["L1 Miss Rate", `${missRate.toFixed(2)}%`, ""],
          ["AMAT Latency", amat.toFixed(1), "cycles"],
          ["Set Mapping", ways === 1 ? "Direct-Mapped" : `${ways}-Way Set`, ""],
          ["Tag Comparators", `${ways}`, "par"],
        ],
        r1: 1 - missRate / 8,
        r2: Math.min(1, amat / 20),
        curve: (x) => 0.015 + 0.055 / Math.pow(1 + x * 15, 0.72),
        axes: ["Associativity", "Miss Rate"],
        state: `${ways}-way: Miss ${missRate.toFixed(2)}% · AMAT ${amat.toFixed(1)}c`,
        title: "Conflict vs. Tag Lookup Trade-Off",
        body: "Even a small 4-way cache behaves almost as well as a power-hungry fully associative cache.",
        sum: `ways=${ways},AMAT=${amat.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-virtual-memory-tlb-paging",
    title: "Virtual Memory Paging & TLB Hit Speedup",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Operating Systems",
    equation: "EAT = h(T_TLB + T_mem) + (1 − h)(T_TLB + k·T_mem)",
    summary:
      "Inspect how Translation Lookaside Buffer (TLB) hit rates prevent costly multi-level page-table walks.",
    keyTakeaway:
      "Without a 99%+ TLB hit rate, 4-level x86-64 virtual address translation would multiply every RAM read 5×.",
    scene: "memory_cpu",
    c1: ["TLB Hit Rate (%)", 80, 99.9, 0.5, "%", 98.5],
    c2: ["Page Table Levels", 2, 5, 1, "levels", 4],
    calc: (hitPct, lvls) => {
      const h = hitPct / 100;
      const tMem = 60; // ns
      const tTlb = 1;
      const eat = h * (tTlb + tMem) + (1 - h) * (tTlb + (lvls + 1) * tMem);
      return {
        m: [
          ["Effective Access", eat.toFixed(1), "ns"],
          ["Walk Penalty", `${lvls * tMem}`, "ns"],
          ["TLB Misses", `${(100 - hitPct).toFixed(1)}%`, ""],
          ["Huge Pages Gain", "512× span", ""],
        ],
        r1: h,
        r2: Math.min(1, eat / 140),
        curve: (x) => {
          const hi = 0.8 + x * 0.199;
          return (hi * 61 + (1 - hi) * (1 + (lvls + 1) * 60)) / 180;
        },
        axes: ["TLB Hit %", "EAT (ns)"],
        state: `EAT = ${eat.toFixed(1)} ns (${lvls}-lvl walk)`,
        title: "Virtual Address Translation Cache",
        body: "2 MB huge pages let a single TLB entry cover 512× more memory, cutting TLB misses dramatically.",
        sum: `tlb=${hitPct}%,EAT=${eat.toFixed(1)}ns`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-amdahl-parallel-speedup",
    title: "Amdahl's Law & Multi-Core Scaling Ceiling",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Parallel Computing",
    equation: "S(N) = 1 / [(1 − P) + P / N]",
    summary:
      "Discover why even a 10% sequential bottleneck caps speedup below 10× regardless of adding hundreds of CPU cores.",
    keyTakeaway:
      "Eliminating serial locks and sequential prep dominates scaling speedups far beyond raw core counts.",
    scene: "memory_cpu",
    c1: ["Parallel Fraction P", 50, 99, 1, "%", 90],
    c2: ["CPU Cores (N)", 1, 128, 1, "cores", 16],
    calc: (pPct, n) => {
      const p = pPct / 100;
      const speedup = 1 / (1 - p + p / n);
      const maxTheoretical = 1 / (1 - p);
      const eff = (speedup / n) * 100;
      return {
        m: [
          ["Speedup S(N)", `${speedup.toFixed(2)}×`, ""],
          ["Max Ceiling (∞)", `${maxTheoretical.toFixed(1)}×`, ""],
          ["Core Efficiency", `${eff.toFixed(1)}%`, ""],
          ["Serial Fraction", `${100 - pPct}%`, ""],
        ],
        r1: Math.min(1, speedup / 32),
        r2: eff / 100,
        curve: (x) => {
          const c = 1 + x * 127;
          return 1 / (1 - p + p / c) / maxTheoretical;
        },
        axes: ["Cores N", "Speedup"],
        state: `${n} cores -> ${speedup.toFixed(2)}× (cap ${maxTheoretical.toFixed(1)}×)`,
        title: "Serial Bottleneck Ceiling",
        body: "When 10% of code is serial, 16 cores reach 6.4× and infinite cores still cannot beat 10×.",
        sum: `P=${pPct}%,S=${speedup.toFixed(2)}x`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-roofline-compute-bandwidth",
    title: "Hardware Roofline: Arithmetic Intensity & Bandwidth",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "HPC Performance",
    equation: "Perf = min(Peak_FLOPS, BW_mem × Intensity)",
    summary:
      "Identify whether a kernel is memory-bandwidth bound or compute-bound based on FLOPs per byte loaded.",
    keyTakeaway:
      "Loop tiling and cache blocking boost arithmetic intensity past the ridge point so kernels hit peak FLOPs.",
    scene: "memory_cpu",
    c1: ["Intensity (FLOP/B)", 0.5, 32, 0.5, "F/B", 6],
    c2: ["Memory BW", 50, 1000, 25, "GB/s", 400],
    calc: (intensity, bw) => {
      const peakTflops = 10; // 10,000 GFLOP/s
      const memRoof = (bw * intensity) / 1000; // TFLOP/s
      const achieved = Math.min(peakTflops, memRoof);
      const ridge = (peakTflops * 1000) / bw;
      return {
        m: [
          ["Achieved Perf", achieved.toFixed(2), "TFLOP/s"],
          ["Regime", memRoof < peakTflops ? "Memory-Bound" : "Compute-Bound", ""],
          ["Ridge Intensity", ridge.toFixed(1), "FLOP/B"],
          ["Peak Ceiling", `${peakTflops}`, "TFLOP/s"],
        ],
        r1: achieved / peakTflops,
        r2: Math.min(1, intensity / 32),
        curve: (x) => Math.min(1, (bw * (x * 32)) / 1000 / peakTflops),
        axes: ["Intensity", "TFLOP/s"],
        state: `${achieved.toFixed(2)} TFLOP/s (${memRoof < peakTflops ? "BW-BOUND" : "COMPUTE-BOUND"})`,
        title: "Compute vs. Bandwidth Ridge",
        body: "Until arithmetic intensity crosses the ridge point, faster ALUs sit idle waiting on DRAM.",
        sum: `AI=${intensity},perf=${achieved.toFixed(2)}TF`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-process-scheduling-rr-sjf",
    title: "OS CPU Scheduler: Round-Robin vs. SJF Latency",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Operating Systems",
    equation: "Turnaround = Completion − Arrival",
    summary:
      "Balance interactive responsiveness against context-switch overhead and starvation across scheduling policies.",
    keyTakeaway:
      "Tiny Round-Robin quantums improve UI responsiveness at the cost of frequent context switches.",
    scene: "memory_cpu",
    c1: ["Time Quantum (q)", 2, 50, 2, "ms", 10],
    c2: ["Switch Overhead", 0.2, 4.0, 0.2, "ms", 1.0],
    mode: ["Round-Robin", "Shortest Job First"],
    calc: (q, sw, _, m) => {
      const avgBurst = 22;
      const switchesPerJob = m === "a" ? Math.ceil(avgBurst / q) : 1;
      const cpuUtil = (q / (q + sw)) * 100;
      const avgResp = m === "a" ? q * 1.4 : avgBurst * 0.8;
      return {
        m: [
          ["Avg Response", avgResp.toFixed(1), "ms"],
          ["CPU Efficiency", m === "a" ? `${cpuUtil.toFixed(1)}%` : "99.1%", ""],
          ["Switches / Job", `${switchesPerJob}`, "ctx"],
          ["Starvation Risk", m === "a" ? "None (Fair)" : "Long Jobs Risk", ""],
        ],
        r1: cpuUtil / 100,
        r2: Math.min(1, avgResp / 60),
        curve: (x) => (2 + x * 48) / (2 + x * 48 + sw),
        axes: ["Quantum q", "CPU Util"],
        state: `${m === "a" ? "RR" : "SJF"}: Resp ${avgResp.toFixed(1)} ms`,
        title: "Quantum Granularity Trade-Off",
        body: "Setting quantum roughly equal to 80% of typical CPU bursts balances fairness and throughput.",
        sum: `q=${q}ms,eff=${cpuUtil.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-producer-consumer-semaphore",
    title: "Producer–Consumer Semaphore Concurrency",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Concurrency",
    equation: "empty + full = N  ·  mutex ∈ {0, 1}",
    summary:
      "Synchronize concurrent producer and consumer threads across a bounded buffer without race conditions.",
    keyTakeaway:
      "Acquiring the mutex inside empty/full waits avoids holding locks while sleeping—preventing classic deadlocks.",
    scene: "memory_cpu",
    c1: ["Producers", 1, 8, 1, "threads", 3],
    c2: ["Consumers", 1, 8, 1, "threads", 2],
    calc: (prod, cons) => {
      const cap = 16;
      const throughput = Math.min(prod, cons) * 120;
      const fullCount = Math.min(cap, Math.max(0, Math.round(cap * (prod / (prod + cons)))));
      const emptyCount = cap - fullCount;
      return {
        m: [
          ["Sem (full)", `${fullCount}`, "slots"],
          ["Sem (empty)", `${emptyCount}`, "slots"],
          ["Throughput", `${throughput}`, "ops/s"],
          ["Lock State", prod > cons * 2 ? "Producers Blocked" : "Balanced", ""],
        ],
        r1: fullCount / cap,
        r2: Math.min(1, throughput / 960),
        curve: (x) => Math.min(1, (Math.min(1 + x * 7, cons) * 120) / 960),
        axes: ["Producers", "Throughput"],
        state: `full=${fullCount}, empty=${emptyCount} (${throughput} ops/s)`,
        title: "Counting Semaphore Invariant",
        body: "Semaphore counts always sum to buffer capacity, coordinating sleep/wake cleanly.",
        sum: `P=${prod},C=${cons}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-deadlock-bankers-detection",
    title: "Deadlock Avoidance & Banker's Safety Check",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Operating Systems",
    equation: "Need_i = Max_i − Alloc_i ≤ Available",
    summary:
      "Test resource allocation requests against available pool reserves to detect safe sequences vs. circular deadlocks.",
    keyTakeaway:
      "All four Coffman conditions must hold for deadlock; breaking circular wait via lock ordering prevents it outright.",
    scene: "network_graph",
    c1: ["Free Units", 0, 12, 1, "units", 3],
    c2: ["Max Thread Need", 1, 10, 1, "units", 5],
    calc: (avail, need) => {
      const safe = avail >= need || avail >= 4;
      return {
        m: [
          ["Safety State", safe ? "SAFE SEQUENCE" : "UNSAFE / DEADLOCK", ""],
          ["Available Pool", `${avail}`, "units"],
          ["Min Process Need", `${need}`, "units"],
          ["Coffman Conditions", safe ? "Broken" : "All 4 Active", ""],
        ],
        r1: avail / 12,
        r2: need / 10,
        curve: (x) => (x * 12 >= need ? 0.9 : 0.2),
        axes: ["Available", "Safety"],
        state: safe ? `SAFE (Avail ${avail} ≥ Need)` : `DEADLOCK RISK`,
        title: "Worst-Case Finish Simulation",
        body: "Banker's algorithm grants requests only if at least one execution order lets every thread finish.",
        sum: `avail=${avail},safe=${safe}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-disk-raid-striping-parity",
    title: "RAID 0 / 1 / 5 / 6 Storage Parity & Capacity",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Storage Systems",
    equation: "Usable_RAID5 = (N − 1) · Disk  ·  RAID6 = (N − 2) · Disk",
    summary:
      "Compare usable storage capacity, read striping speedup, and simultaneous drive-failure survival across RAID arrays.",
    keyTakeaway:
      "RAID 5 tolerates 1 failed disk via distributed XOR parity, while RAID 6 protects large arrays against dual-drive failure.",
    scene: "memory_cpu",
    c1: ["Array Drives (N)", 4, 16, 1, "disks", 6],
    c2: ["Drive Size", 1, 16, 1, "TB", 4],
    mode: ["RAID 5 (Single Parity)", "RAID 6 (Dual Parity)"],
    calc: (n, tb, _, m) => {
      const parityDisks = m === "a" ? 1 : 2;
      const usable = (n - parityDisks) * tb;
      const eff = ((n - parityDisks) / n) * 100;
      return {
        m: [
          ["Usable Capacity", `${usable}`, "TB"],
          ["Space Efficiency", `${eff.toFixed(1)}%`, ""],
          ["Fault Tolerance", `${parityDisks} drive(s)`, "safe"],
          ["Read Striping", `${n - parityDisks}×`, "speed"],
        ],
        r1: eff / 100,
        r2: n / 16,
        curve: (x) => (4 + x * 12 - parityDisks) / (4 + x * 12),
        axes: ["Drives N", "Efficiency"],
        state: `${m === "a" ? "RAID-5" : "RAID-6"}: ${usable} TB (${eff.toFixed(0)}%)`,
        title: "Parity Fault Tolerance",
        body: "As drive counts grow, RAID 5/6 parity overhead shrinks while rebuild risk favors dual parity.",
        sum: `N=${n},usable=${usable}TB`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-garbage-collection-mark-sweep",
    title: "Garbage Collection: Mark-Sweep vs. Generational",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Runtime Systems",
    equation: "T_mark ∝ Live_Objects  ·  T_sweep ∝ Heap_Size",
    summary:
      "Explore why generational collectors exploit the weak generational hypothesis to slash stop-the-world pauses.",
    keyTakeaway:
      "Most objects die young: collecting only the small Eden nursery recovers ~90% of garbage in tiny sub-ms pauses.",
    scene: "memory_cpu",
    c1: ["Live Heap Share (%)", 10, 85, 5, "%", 30],
    c2: ["Alloc Rate", 50, 800, 50, "MB/s", 300],
    mode: ["Generational Copy", "Full Mark-Sweep"],
    calc: (livePct, rate, _, m) => {
      const pauseMs = m === "a" ? Math.round(1.5 + livePct * 0.08) : Math.round(18 + livePct * 0.9);
      const gcFreq = (rate / 512).toFixed(1);
      return {
        m: [
          ["Stop-World Pause", `${pauseMs}`, "ms"],
          ["Nursery Survival", m === "a" ? "~10%" : "Full Scan", ""],
          ["Minor/Full Freq", `${gcFreq}`, "/sec"],
          ["Throughput Loss", `${Math.min(25, Math.round(pauseMs * 0.18))}%`, ""],
        ],
        r1: livePct / 100,
        r2: Math.min(1, pauseMs / 90),
        curve: (x) => (m === "a" ? 0.15 + x * 0.2 : 0.3 + x * 0.7),
        axes: ["Live Objects", "Pause Time"],
        state: `${m === "a" ? "Generational" : "Full GC"} pause ≈ ${pauseMs} ms`,
        title: "Weak Generational Hypothesis",
        body: "Scavenging only surviving young objects makes minor GC cost proportional to live survivors, not dead garbage.",
        sum: `pause=${pauseMs}ms`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-memory-allocator-fragmentation",
    title: "Heap Allocator: Buddy System vs. First-Fit",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Systems Memory",
    equation: "Internal Frag = Allocated_2^k − Requested",
    summary:
      "Compare fast power-of-two buddy coalescing (internal slack) against variable-size free lists (external gaps).",
    keyTakeaway:
      "Buddy allocators coalesce adjacent free blocks in O(1) bit operations while rounding allocations up to powers of 2.",
    scene: "memory_cpu",
    c1: ["Request Size (KB)", 10, 480, 10, "KB", 135],
    c2: ["Churn Cycles", 10, 200, 10, "ops", 80],
    calc: (req, churn) => {
      const pow2 = Math.pow(2, Math.ceil(Math.log2(req)));
      const intFrag = ((pow2 - req) / pow2) * 100;
      const extFrag = Math.min(42, Math.round(churn * 0.14));
      return {
        m: [
          ["Buddy Block", `${pow2}`, "KB"],
          ["Internal Waste", `${intFrag.toFixed(1)}%`, ""],
          ["First-Fit Ext Frag", `${extFrag}%`, "gaps"],
          ["Coalesce Speed", "O(log M)", ""],
        ],
        r1: req / pow2,
        r2: intFrag / 50,
        curve: (x) => {
          const r = 16 + x * 464;
          const p = Math.pow(2, Math.ceil(Math.log2(r)));
          return (p - r) / p;
        },
        axes: ["Request Size", "Buddy Waste"],
        state: `${req} KB -> ${pow2} KB (${intFrag.toFixed(1)}% slack)`,
        title: "Internal vs. External Fragmentation",
        body: "Slab allocators eliminate internal buddy slack by pre-slicing fixed pools for common kernel objects.",
        sum: `req=${req},pow2=${pow2}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-simd-vector-lane-throughput",
    title: "SIMD Vector Lanes (SSE / AVX-256 / AVX-512)",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Parallel Hardware",
    equation: "Lanes = Register_Width / Element_Bits",
    summary:
      "Execute a single arithmetic instruction across 4, 8, or 16 packed floats simultaneously using vector registers.",
    keyTakeaway:
      "Data-parallel loops with aligned unit-stride memory gain huge throughput boosts from SIMD vectorization.",
    scene: "memory_cpu",
    c1: ["SIMD Width", 64, 512, 64, "bits", 256],
    c2: ["Data Type Bits", 8, 64, 8, "bits", 32],
    calc: (regW, elemB) => {
      const typeBits = elemB <= 8 ? 8 : elemB <= 16 ? 16 : elemB <= 32 ? 32 : 64;
      const lanes = Math.max(1, Math.floor(regW / typeBits));
      return {
        m: [
          ["Vector Lanes", `${lanes}`, "elems/inst"],
          ["Element Width", `${typeBits}-bit`, ""],
          ["Theoretical Speedup", `${lanes}×`, "scalar"],
          ["Register Name", regW >= 512 ? "ZMM" : regW >= 256 ? "YMM" : "XMM", ""],
        ],
        r1: regW / 512,
        r2: Math.min(1, lanes / 32),
        curve: (x) => Math.min(1, (64 + x * 448) / typeBits / 32),
        axes: ["Reg Width", "Lanes"],
        state: `${regW}-bit / ${typeBits}-bit = ${lanes} lanes`,
        title: "Single Instruction, Multiple Data",
        body: "Packing 8 float32 numbers into one 256-bit YMM register multiplies matrix throughput by up to 8×.",
        sum: `lanes=${lanes}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-context-switch-syscall-cost",
    title: "User/Kernel Context Switch & I/O Batching",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "OS Internals",
    equation: "Throughput = Batch_Bytes / (T_syscall + Batch/BW)",
    summary:
      "See why small unbuffered syscalls spend 90%+ of CPU in kernel transitions whereas buffered I/O saturates bus bandwidth.",
    keyTakeaway:
      "Batching writes (or using io_uring) amortizes fixed microsecond syscall/TLB flush overhead across thousands of bytes.",
    scene: "memory_cpu",
    c1: ["Buffer Size", 16, 65536, 256, "B", 4096],
    c2: ["Syscall Cost", 0.5, 5.0, 0.5, "µs", 1.5],
    calc: (buf, sysUs) => {
      const mbTarget = 100;
      const calls = Math.ceil((mbTarget * 1024 * 1024) / buf);
      const sysTimeMs = (calls * sysUs) / 1000;
      const effMbPerS = mbTarget / (sysTimeMs / 1000 + 0.05);
      return {
        m: [
          ["Syscalls / 100MB", calls.toLocaleString(), "calls"],
          ["Kernel Overhead", `${sysTimeMs.toFixed(1)}`, "ms"],
          ["Effective Rate", `${effMbPerS.toFixed(0)}`, "MB/s"],
          ["Status", buf >= 4096 ? "Well-Buffered" : "Syscall-Bound", ""],
        ],
        r1: Math.min(1, Math.log2(buf) / 16),
        r2: Math.min(1, effMbPerS / 2000),
        curve: (x) => Math.min(1, Math.pow(x, 0.5)),
        axes: ["Buffer Size", "Throughput"],
        state: `${buf} B buf -> ${calls.toLocaleString()} syscalls`,
        title: "Amortizing Mode-Switch Cost",
        body: "Reading 1 byte per read() syscall triggers 100M kernel switches; 4 KB buffering cuts that 4096×.",
        sum: `buf=${buf}B,rate=${effMbPerS.toFixed(0)}MB/s`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-gpu-warp-occupancy-threads",
    title: "GPU Warp Occupancy & Memory Latency Hiding",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "GPU Architecture",
    equation: "Occupancy = Active_Warps / Max_SM_Warps",
    summary:
      "Balance per-thread register usage against active warps per SM to hide high-latency global VRAM stalls.",
    keyTakeaway:
      "Keeping enough resident warps lets the GPU switch instantly to another ready warp whenever one stalls on VRAM.",
    scene: "memory_cpu",
    c1: ["Regs / Thread", 16, 128, 8, "regs", 32],
    c2: ["Block Threads", 64, 1024, 64, "threads", 256],
    calc: (regs, blk) => {
      const maxRegFile = 65536;
      const maxThreadsByReg = Math.floor(maxRegFile / regs);
      const activeThreads = Math.min(2048, Math.floor(maxThreadsByReg / blk) * blk);
      const occ = Math.round((activeThreads / 2048) * 100);
      return {
        m: [
          ["SM Occupancy", `${occ}%`, ""],
          ["Active Warps", `${Math.floor(activeThreads / 32)} / 64`, "warps"],
          ["Active Threads", `${activeThreads}`, "threads"],
          ["Latency Hiding", occ >= 50 ? "Strong" : "Register-Spilled", ""],
        ],
        r1: occ / 100,
        r2: regs / 128,
        curve: (x) => Math.min(1, 65536 / ((16 + x * 112) * 2048)),
        axes: ["Regs/Thread", "Occupancy"],
        state: `${regs} regs/thr -> ${occ}% SM occupancy`,
        title: "Massive SIMT Latency Hiding",
        body: "Excess registers per thread drop active warp counts sharply, exposing DRAM fetch latency.",
        sum: `occ=${occ}%,warps=${Math.floor(activeThreads / 32)}`,
      };
    },
  }),
];
