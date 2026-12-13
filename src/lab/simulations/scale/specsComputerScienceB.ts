import { buildScaleSpec } from "./scaleHelpers";
import { ScaleLabSpec } from "./typesScale";

export const CS_SCALE_B: ScaleLabSpec[] = [
  // ── NETWORKING & DISTRIBUTED SYSTEMS (20) ────────────────────────────────────
  buildScaleSpec({
    id: "cs-osi-tcpip-packet-encap",
    title: "TCP/IP Packet Encapsulation & Header Overhead",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Computer Networks",
    equation: "Goodput = Payload / (Payload + L2 + IP + TCP)",
    summary:
      "Measure protocol header efficiency across tiny telemetry packets versus full 1500-byte Ethernet MTU frames.",
    keyTakeaway:
      "Sending 40-byte TCP+IP headers with a 10-byte payload wastes 80%+ of wire bandwidth.",
    scene: "network_graph",
    c1: ["App Payload (B)", 8, 1460, 16, "bytes", 512],
    c2: ["Header Bytes", 20, 80, 4, "bytes", 54],
    calc: (pay, hdr) => {
      const total = pay + hdr;
      const eff = (pay / total) * 100;
      return {
        m: [
          ["Wire Efficiency", `${eff.toFixed(1)}%`, "goodput"],
          ["Total Frame", `${total}`, "bytes"],
          ["Header Overhead", `${(100 - eff).toFixed(1)}%`, ""],
          ["MTU Fit", total <= 1514 ? "Single Frame" : "Fragmented", ""],
        ],
        r1: eff / 100,
        r2: pay / 1460,
        curve: (x) => (8 + x * 1452) / (8 + x * 1452 + hdr),
        axes: ["Payload Size", "Efficiency"],
        state: `${pay}B payload -> ${eff.toFixed(1)}% goodput`,
        title: "Encapsulation Cost Per Hop",
        body: "Batching small writes with Nagle/gRPC streaming keeps packet headers small relative to payload.",
        sum: `pay=${pay}B,eff=${eff.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-tcp-congestion-aimd-cwnd",
    title: "TCP Congestion Control (Slow Start & AIMD)",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Transport Protocols",
    equation: "Throughput ≈ (1.22 · MSS) / (RTT · √p_loss)",
    summary:
      "Observe TCP Slow Start exponential ramp, packet-loss backoff, and Mathis throughput limits over high-RTT links.",
    keyTakeaway:
      "Even 1% packet loss on a high-latency WAN collapses single-stream TCP throughput dramatically.",
    scene: "network_graph",
    c1: ["Round-Trip RTT", 5, 250, 5, "ms", 40],
    c2: ["Packet Loss (%)", 0.05, 3.0, 0.05, "%", 0.2],
    calc: (rtt, lossPct) => {
      const mssBits = 1460 * 8;
      const p = lossPct / 100;
      const mbps = (1.22 * mssBits) / ((rtt / 1000) * Math.sqrt(p) * 1e6);
      const cwnd = Math.round((mbps * 1e6 * (rtt / 1000)) / mssBits);
      return {
        m: [
          ["TCP Throughput", mbps.toFixed(1), "Mbps"],
          ["Est. Window", `${cwnd}`, "pkts"],
          ["RTT Latency", `${rtt}`, "ms"],
          ["Loss Rate", `${lossPct.toFixed(2)}%`, ""],
        ],
        r1: Math.min(1, mbps / 250),
        r2: Math.min(1, lossPct / 3),
        curve: (x) => Math.min(1, 0.08 / Math.sqrt(0.0005 + x * 0.03)),
        axes: ["Packet Loss", "Mbps"],
        state: `${mbps.toFixed(1)} Mbps @ ${rtt} ms RTT`,
        title: "Additive Increase, Multiplicative Decrease",
        body: "CUBIC and BBR replace strict loss-based AIMD to sustain multi-Gbps speeds over long links.",
        sum: `rtt=${rtt}ms,mbps=${mbps.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-sliding-window-arq-throughput",
    title: "Sliding Window & Bandwidth–Delay Product",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Link Protocols",
    equation: "BDP = Bandwidth × RTT  ·  Util = min(1, W / BDP)",
    summary:
      "Size the sender window in flights to saturate a high-bandwidth satellite or transoceanic fiber pipe.",
    keyTakeaway:
      "Whenever window size is smaller than the Bandwidth-Delay Product, the sender sits idle waiting on ACKs.",
    scene: "network_graph",
    c1: ["Link Bandwidth", 10, 1000, 10, "Mbps", 100],
    c2: ["Window Size", 16, 1024, 16, "KB", 128],
    calc: (mbps, winKb) => {
      const rtt = 0.08; // 80ms
      const bdpKb = (mbps * 1000 * rtt) / 8;
      const util = Math.min(100, (winKb / bdpKb) * 100);
      return {
        m: [
          ["Pipe BDP", bdpKb.toFixed(0), "KB"],
          ["Pipe Utilization", `${util.toFixed(1)}%`, ""],
          ["Effective Rate", `${((mbps * util) / 100).toFixed(1)}`, "Mbps"],
          ["Window Scale", winKb >= bdpKb ? "Pipe Full" : "Window-Limited", ""],
        ],
        r1: util / 100,
        r2: winKb / 1024,
        curve: (x) => Math.min(1, (16 + x * 1008) / bdpKb),
        axes: ["Window KB", "Link Util"],
        state: `BDP ${bdpKb.toFixed(0)} KB -> ${util.toFixed(0)}% pipe fill`,
        title: "Keeping the Pipe Full",
        body: "TCP window scaling (RFC 7323) expands max receive windows past 64 KB up to 1 GB for fat pipes.",
        sum: `bdp=${bdpKb.toFixed(0)}KB,util=${util.toFixed(0)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-subnetting-cidr-prefix-mask",
    title: "IPv4 CIDR Subnetting & Usable Host Capacity",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "IP Addressing",
    equation: "Usable Hosts = 2^(32 − prefix) − 2",
    summary:
      "Slide CIDR prefix /8 through /30 to calculate subnet mask bits, network address blocks, and usable host counts.",
    keyTakeaway:
      "Every +1 increment in CIDR prefix halves subnet host capacity while doubling total subnetworks.",
    scene: "logic_circuit",
    c1: ["CIDR Prefix (/)", 16, 30, 1, "bits", 24],
    c2: ["Required Devices", 4, 1000, 4, "hosts", 50],
    calc: (pfx, req) => {
      const hostBits = 32 - pfx;
      const totalAddrs = Math.pow(2, hostBits);
      const usable = Math.max(0, totalAddrs - 2);
      const fit = usable >= req;
      return {
        m: [
          ["CIDR Block", `/${pfx}`, ""],
          ["Usable Hosts", usable.toLocaleString(), "hosts"],
          ["Total Addresses", totalAddrs.toLocaleString(), ""],
          [
            "Capacity Fit",
            fit ? `Fits (${Math.round((req / usable) * 100)}% used)` : "Too Small!",
            "",
          ],
        ],
        r1: (30 - pfx) / 14,
        r2: Math.min(1, req / Math.max(1, usable)),
        curve: (x) => Math.pow(2, (1 - x) * 14) / 16384,
        axes: ["Prefix /16..30", "Host Count"],
        state: `/${pfx} -> ${usable.toLocaleString()} usable hosts`,
        title: "Classless Inter-Domain Routing",
        body: "Reserving network-ID and broadcast addresses leaves 2^h − 2 assignable hosts per subnet.",
        sum: `/${pfx},hosts=${usable}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-dns-recursive-ttl-caching",
    title: "DNS Recursive Resolution & TTL Cache Hit Ratio",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Internet Infrastructure",
    equation: "Avg Lookup = h·T_cache + (1−h)·(T_root + T_TLD + T_auth)",
    summary:
      "Balance DNS Time-To-Live (TTL) caching duration against record-update agility and lookup latency.",
    keyTakeaway:
      "Long TTLs cut global DNS traffic and latency to ~1 ms, while short TTLs speed up emergency IP failovers.",
    scene: "network_graph",
    c1: ["Record TTL", 10, 3600, 30, "sec", 300],
    c2: ["Query Rate", 1, 100, 1, "req/s", 25],
    calc: (ttl, qps) => {
      const missesPerHr = 3600 / ttl;
      const totalReqsPerHr = qps * 3600;
      const hitRate = Math.max(0, (1 - missesPerHr / totalReqsPerHr) * 100);
      const avgMs = (hitRate / 100) * 1.5 + (1 - hitRate / 100) * 95;
      return {
        m: [
          ["Cache Hit Rate", `${hitRate.toFixed(2)}%`, ""],
          ["Avg Latency", avgMs.toFixed(1), "ms"],
          ["Upstream Walks/hr", missesPerHr.toFixed(1), "walks"],
          ["Failover Lag", `${ttl}s`, "max"],
        ],
        r1: hitRate / 100,
        r2: ttl / 3600,
        curve: (x) => Math.max(0, 1 - 3600 / (10 + x * 3590) / totalReqsPerHr),
        axes: ["TTL (s)", "Hit Rate"],
        state: `TTL ${ttl}s -> ${hitRate.toFixed(1)}% hit (${avgMs.toFixed(1)} ms)`,
        title: "Hierarchical Name Caching",
        body: "Even a modest 60–300 s TTL absorbs >99% of repeated root/TLD queries at high traffic.",
        sum: `ttl=${ttl}s,lat=${avgMs.toFixed(1)}ms`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-http-quic-tls-handshake",
    title: "HTTP/2 (TCP+TLS) vs. HTTP/3 (QUIC 0-RTT) Latency",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Web Protocols",
    equation: "T_connect = Handshake_RTTs × RTT + Payload_Time",
    summary:
      "Compare TCP + TLS 1.3 multi-RTT setup overhead against QUIC merged transport/crypto handshake and 0-RTT.",
    keyTakeaway:
      "QUIC merges transport + TLS 1.3 into 1 RTT (or 0 RTT resumed) and eliminates cross-stream head-of-line blocking.",
    scene: "network_graph",
    c1: ["Network RTT", 10, 250, 5, "ms", 60],
    c2: ["Packet Loss (%)", 0, 5, 0.25, "%", 1.0],
    mode: ["HTTP/3 (QUIC)", "HTTP/2 (TCP+TLS)"],
    calc: (rtt, loss, _, m) => {
      const handshakeRtts = m === "a" ? 1 : 2;
      const holPenalty = m === "a" ? loss * 8 : loss * 32;
      const firstByte = handshakeRtts * rtt + rtt + holPenalty;
      return {
        m: [
          ["Time to 1st Byte", `${firstByte.toFixed(0)}`, "ms"],
          ["Handshake RTTs", `${handshakeRtts}`, "RTT"],
          ["HoL Blocking", m === "a" ? "Stream-Isolated" : "Connection-Wide", ""],
          ["0-RTT Resumption", m === "a" ? "Supported" : "1-RTT Min", ""],
        ],
        r1: Math.min(1, firstByte / 800),
        r2: loss / 5,
        curve: (x) => ((handshakeRtts + 1) * (10 + x * 240)) / 800,
        axes: ["RTT (ms)", "TTFB"],
        state: `${m === "a" ? "QUIC" : "TCP+TLS"} TTFB ≈ ${firstByte.toFixed(0)} ms`,
        title: "Independent UDP Stream Multiplexing",
        body: "Under packet loss, one lost TCP packet stalls every multiplexed HTTP/2 stream, while QUIC stalls only one stream.",
        sum: `ttfb=${firstByte.toFixed(0)}ms`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-csma-cd-backoff-collision",
    title: "CSMA/CD Exponential Backoff & Channel Contention",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "MAC Protocols",
    equation: "Wait ∈ [0, 2^c − 1] × Slot_Time",
    summary:
      "Simulate shared-medium collision rates and binary exponential backoff slots as active transmitting stations rise.",
    keyTakeaway:
      "Doubling the random contention window after every collision stabilizes shared channels under bursty load.",
    scene: "network_graph",
    c1: ["Active Stations (k)", 2, 32, 1, "hosts", 8],
    c2: ["Collision Round (c)", 1, 10, 1, "retries", 3],
    calc: (k, c) => {
      const pSuccess = Math.pow(1 - 1 / k, k - 1);
      const maxSlots = Math.pow(2, Math.min(10, c)) - 1;
      const util = Math.round(pSuccess * 100);
      return {
        m: [
          ["Single-Slot Success", `${util}%`, ""],
          ["Max Backoff Window", `${maxSlots}`, "slots"],
          ["Avg Wait Slots", `${(maxSlots / 2).toFixed(1)}`, "slots"],
          ["Contention", k > 15 ? "High Collision" : "Nominal", ""],
        ],
        r1: pSuccess,
        r2: c / 10,
        curve: (x) => Math.pow(1 - 1 / (2 + x * 30), 1 + x * 30),
        axes: ["Stations k", "Success Prob"],
        state: `k=${k} -> ${util}% clear · window 0..${maxSlots}`,
        title: "Randomized Contention Resolution",
        body: "Slotted ALOHA/CSMA approaches ~36.8% peak contention efficiency as k grows without carrier sensing.",
        sum: `k=${k},win=${maxSlots}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-token-bucket-rate-limiter",
    title: "API Rate Limiting: Token Bucket Burst Control",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Traffic Shaping",
    equation: "Tokens(t) = min(Burst_Cap, Tokens + r·Δt)",
    summary:
      "Control sustained API request rate r and burst bucket capacity B to absorb short spikes while throttling abuse.",
    keyTakeaway:
      "Token buckets allow healthy short traffic bursts up to bucket capacity B before enforcing steady refill rate r.",
    scene: "memory_cpu",
    c1: ["Refill Rate (r)", 10, 200, 5, "req/s", 60],
    c2: ["Incoming Load", 10, 300, 10, "req/s", 90],
    calc: (r, load) => {
      const accepted = Math.min(r, load);
      const rejected = Math.max(0, load - r);
      const dropPct = Math.round((rejected / load) * 100);
      return {
        m: [
          ["Allowed Rate", `${accepted}`, "req/s"],
          ["HTTP 429 Throttled", `${rejected}`, "req/s"],
          ["Rejection %", `${dropPct}%`, ""],
          ["Memory State", "O(1) per key", ""],
        ],
        r1: accepted / load,
        r2: rejected / 200,
        curve: (x) => Math.min(1, r / (10 + x * 290)),
        axes: ["Load", "Allow Ratio"],
        state: `Allow ${accepted} · Drop ${rejected} req/s (${dropPct}%)`,
        title: "Burst-Friendly Shaping",
        body: "Only 2 numbers (tokens & last_timestamp) per API key are needed inside Redis for distributed rate limiting.",
        sum: `allow=${accepted},drop=${rejected}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-consistent-hashing-ring",
    title: "Consistent Hashing Ring & Virtual Node Balance",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Distributed Storage",
    equation: "Key_Move_Fraction ≈ 1 / N_nodes",
    summary:
      "Add virtual nodes (vnodes) per physical server to see key skew drop and node-scaling remapping stay near 1/N.",
    keyTakeaway:
      "Unlike modulo hash(k)%N, consistent hashing moves only ~1/N keys when adding or removing a cache server.",
    scene: "network_graph",
    c1: ["Physical Nodes (N)", 3, 32, 1, "nodes", 8],
    c2: ["Virtual Nodes / Server", 1, 200, 5, "vnodes", 64],
    calc: (n, vnodes) => {
      const skewPct = Math.max(1.5, Math.round(78 / Math.sqrt(vnodes)));
      const movedOnAdd = (100 / (n + 1)).toFixed(1);
      return {
        m: [
          ["Keys Moved on Add", `${movedOnAdd}%`, "vs 90%+ mod"],
          ["Load Skew (±)", `±${skewPct}%`, ""],
          ["Ring Entries", `${n * vnodes}`, "pts"],
          ["Lookup Cost", `O(log ${n * vnodes})`, ""],
        ],
        r1: 1 - skewPct / 80,
        r2: n / 32,
        curve: (x) => Math.min(1, 0.78 / Math.sqrt(1 + x * 199)),
        axes: ["Vnodes", "Load Skew"],
        state: `${vnodes} vnodes -> ±${skewPct}% skew · ${movedOnAdd}% move`,
        title: "Ring Partition Stability",
        body: "100–200 virtual tokens per physical host smooth hotspots down under 6% variance.",
        sum: `N=${n},v=${vnodes},skew=${skewPct}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-load-balancer-least-conn",
    title: "Load Balancing: Round-Robin vs. Least-Connections",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Cloud Infrastructure",
    equation: "L_avg = Σ Active_i / N",
    summary:
      "Contrast blind Round-Robin against Least-Connections routing when heterogeneous backend requests vary in duration.",
    keyTakeaway:
      "Power-of-Two-Choices (random pick 2, take fewer connections) achieves near-optimal balance with minimal coordination.",
    scene: "network_graph",
    c1: ["Backend Servers (N)", 2, 16, 1, "nodes", 6],
    c2: ["Slow Query Mix (%)", 5, 60, 5, "%", 25],
    mode: ["Least-Connections", "Round-Robin"],
    calc: (n, slow, _, m) => {
      const p99Ms = m === "a" ? Math.round(45 + slow * 1.4) : Math.round(85 + slow * 4.2);
      const skew = m === "a" ? Math.round(slow * 0.25) : Math.round(slow * 1.1);
      return {
        m: [
          ["Tail p99 Latency", `${p99Ms}`, "ms"],
          ["Queue Imbalance", `${skew}%`, ""],
          ["Cluster Servers", `${n}`, "hosts"],
          ["Policy", m === "a" ? "Load-Aware" : "Blind Cycle", ""],
        ],
        r1: 1 - Math.min(0.95, p99Ms / 350),
        r2: slow / 60,
        curve: (x) => (m === "a" ? 0.15 + x * 0.25 : 0.25 + x * 0.75),
        axes: ["Slow Request %", "p99"],
        state: `${m === "a" ? "Least-Conn" : "RR"} p99 = ${p99Ms} ms`,
        title: "Avoiding Tail-Latency Pileups",
        body: "Round-robin keeps routing fast queries behind stalled slow queries; least-connections steers around busy nodes.",
        sum: `p99=${p99Ms}ms`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-cap-theorem-quorum-rw",
    title: "Distributed Quorum Consensus (N, W, R)",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Distributed Databases",
    equation: "Strong Consistency ⇔ W + R > N",
    summary:
      "Adjust replication factor N, write quorum W, and read quorum R to test strict overlap consistency vs. availability.",
    keyTakeaway:
      "Whenever W + R > N, every read quorum is guaranteed to intersect at least one replica holding the newest write.",
    scene: "network_graph",
    c1: ["Write Quorum (W)", 1, 7, 1, "nodes", 3],
    c2: ["Read Quorum (R)", 1, 7, 1, "nodes", 3],
    c3: ["Total Replicas (N)", 3, 9, 2, "nodes", 5],
    calc: (w, r, n) => {
      const cw = Math.min(n, w);
      const cr = Math.min(n, r);
      const overlap = cw + cr - n;
      const strong = overlap > 0;
      const faultTol = n - Math.max(cw, cr);
      return {
        m: [
          ["Consistency", strong ? "STRONG (Overlap)" : "EVENTUAL (Stale Risk)", ""],
          ["W + R vs N", `${cw}+${cr} vs ${n}`, ""],
          ["Overlap Replicas", `${Math.max(0, overlap)}`, "shared"],
          ["Fault Tolerance", `${faultTol}`, "down OK"],
        ],
        r1: Math.min(1, (cw + cr) / (2 * n)),
        r2: strong ? 0.9 : 0.3,
        curve: (x) => (cw + Math.round(x * n) > n ? 0.9 : 0.25),
        axes: ["Read R", "Consistency"],
        state: `W=${cw}, R=${cr}, N=${n} -> ${strong ? "STRONG" : "EVENTUAL"}`,
        title: "Quorum Intersection Rule",
        body: "N=5, W=3, R=3 tolerates 2 dead replicas while still guaranteeing zero stale reads.",
        sum: `W=${cw},R=${cr},N=${n}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-raft-leader-election-heartbeat",
    title: "Raft Consensus Leader Election & Heartbeats",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Consensus Protocols",
    equation: "T_broadcast ≪ T_election_timeout ≪ MTBF",
    summary:
      "Tune heartbeat interval and randomized election timeout spread to prevent split-vote livelocks.",
    keyTakeaway:
      "Randomized election timeouts ensure one follower times out cleanly and wins a majority before rivals split votes.",
    scene: "network_graph",
    c1: ["Cluster Nodes", 3, 9, 2, "nodes", 5],
    c2: ["Election Timeout", 80, 600, 20, "ms", 250],
    calc: (nodes, timeout) => {
      const maj = Math.floor(nodes / 2) + 1;
      const hbMs = Math.round(timeout / 5);
      const failTol = nodes - maj;
      return {
        m: [
          ["Majority Quorum", `${maj} / ${nodes}`, "votes"],
          ["Tolerated Failures", `${failTol}`, "nodes"],
          ["Heartbeat Pace", `${hbMs}`, "ms"],
          ["Split-Vote Risk", timeout < 120 ? "Elevated" : "Low", ""],
        ],
        r1: maj / nodes,
        r2: timeout / 600,
        curve: (x) => Math.max(0.05, Math.exp(-x * 3)),
        axes: ["Timeout Spread", "Split Risk"],
        state: `Quorum ${maj}/${nodes} · Heartbeat ${hbMs} ms`,
        title: "Term-Based Replicated Logs",
        body: "Odd-sized clusters (3, 5, 7) maximize failure tolerance per node cost.",
        sum: `N=${nodes},maj=${maj}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-lamport-vector-clocks",
    title: "Lamport Logical Clocks vs. Vector Clocks",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Distributed Time",
    equation: "a → b ⇒ C(a) < C(b)  (Vector detects concurrency)",
    summary:
      "Compare scalar Lamport timestamps against N-entry Vector Clocks for detecting concurrent causality conflicts.",
    keyTakeaway:
      "Lamport clocks order causal events in O(1) space, whereas Vector Clocks detect true concurrent conflicts in O(N) metadata.",
    scene: "network_graph",
    c1: ["Cluster Processes (N)", 2, 16, 1, "procs", 4],
    c2: ["Message Hops", 1, 20, 1, "msgs", 7],
    mode: ["Vector Clock", "Lamport Scalar"],
    calc: (n, hops, _, m) => {
      const metaBytes = m === "a" ? n * 4 : 8;
      return {
        m: [
          ["Timestamp Size", `${metaBytes}`, "B/msg"],
          ["Detects Concurrency", m === "a" ? "Yes (Exact)" : "No (Partial)", ""],
          ["Causal Order (a→b)", "Preserved", ""],
          ["Logical Ticks", `${hops + 1}`, "max"],
        ],
        r1: hops / 20,
        r2: n / 16,
        curve: (x) => (m === "a" ? (2 + x * 14) / 16 : 0.1),
        axes: ["Nodes N", "Header Size"],
        state: `${m === "a" ? "Vector" : "Lamport"}: ${metaBytes} B/msg`,
        title: "Happens-Before Causality",
        body: "Physical wall clocks drift; logical counters track message causality reliably across data centers.",
        sum: `N=${n},meta=${metaBytes}B`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-two-phase-commit-coord",
    title: "Two-Phase Commit (2PC) & Blocking Lock Window",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Distributed Transactions",
    equation: "T_2PC = 2 · RTT + Log_fsync + Lock_Hold",
    summary:
      "Measure atomic transaction latency and coordinator-failure lock contention across distributed shards.",
    keyTakeaway:
      "2PC guarantees atomicity across shards, but coordinator crashes mid-commit leave participants holding locks.",
    scene: "network_graph",
    c1: ["Shards Involved", 2, 12, 1, "shards", 4],
    c2: ["Cross-AZ RTT", 2, 80, 2, "ms", 18],
    calc: (shards, rtt) => {
      const commitMs = 2 * rtt + 6 + shards * 0.8;
      const txPerSec = Math.round(1000 / commitMs);
      return {
        m: [
          ["2PC Commit Latency", commitMs.toFixed(1), "ms"],
          ["Serial Key TPS", `${txPerSec}`, "tx/s"],
          ["Coord Messages", `${4 * shards}`, "msgs"],
          ["Blocking Risk", "If Coord Crashes", ""],
        ],
        r1: Math.min(1, commitMs / 200),
        r2: shards / 12,
        curve: (x) => Math.min(1, (2 * (2 + x * 78) + 8) / 200),
        axes: ["RTT (ms)", "Tx Latency"],
        state: `${shards} shards -> ${commitMs.toFixed(1)} ms (${txPerSec} TPS)`,
        title: "Prepare & Commit Phases",
        body: "Spanning transactions across regions quickly degrades hot-key throughput due to round-trip lock holds.",
        sum: `shards=${shards},lat=${commitMs.toFixed(1)}ms`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-mapreduce-shuffle-skew",
    title: "MapReduce Shuffle & Straggler Partition Skew",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Big Data Processing",
    equation: "T_job = T_map + T_shuffle + max_i(T_reduce,i)",
    summary:
      "See how one hot reduce key (data skew) forces an entire distributed batch cluster to wait on a single straggler.",
    keyTakeaway:
      "Salting hot keys and adding map-side combiners eliminate reduce bottlenecks and slash network shuffle.",
    scene: "algorithm_array",
    c1: ["Reducers (R)", 4, 64, 4, "nodes", 16],
    c2: ["Key Skew (%)", 5, 80, 5, "%", 45],
    calc: (r, skew) => {
      const idealTime = 100 / r;
      const stragglerTime = Math.max(idealTime, skew);
      const speedLoss = stragglerTime / idealTime;
      return {
        m: [
          ["Job Time Ratio", `${speedLoss.toFixed(1)}×`, "vs ideal"],
          ["Hot Partition Share", `${skew}%`, "data"],
          [
            "Idle Cluster Time",
            `${Math.max(0, Math.round((1 - idealTime / stragglerTime) * 100))}%`,
            "wasted",
          ],
          ["Mitigation", skew > 25 ? "Key Salting" : "Balanced", ""],
        ],
        r1: skew / 80,
        r2: r / 64,
        curve: (x) => Math.max(idealTime / 100, x * 0.85),
        axes: ["Skew %", "Job Runtime"],
        state: `${skew}% hot key -> ${speedLoss.toFixed(1)}× slower job`,
        title: "Tail Straggler Bottleneck",
        body: "A batch job completes only when its slowest reducer finishes processing.",
        sum: `R=${r},skew=${skew}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-gossip-protocol-convergence",
    title: "Epidemic Gossip Cluster Convergence Rounds",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Decentralized Systems",
    equation: "Rounds ≈ log_k(N)",
    summary:
      "Propagate cluster membership and heartbeat updates exponentially with zero central coordinator.",
    keyTakeaway:
      "Even in a 10,000-node cluster, fanout k=3 spreads an update to 99.9% of servers in roughly 9–12 gossip rounds.",
    scene: "network_graph",
    c1: ["Cluster Size (N)", 16, 4096, 32, "nodes", 1024],
    c2: ["Gossip Fanout (k)", 1, 6, 1, "peers", 3],
    calc: (n, k) => {
      const rounds = Math.ceil(Math.log(n) / Math.log(1 + k)) + 1;
      return {
        m: [
          ["Convergence Rounds", `${rounds}`, "rounds"],
          ["Msgs / Node / Round", `${k}`, "msgs"],
          ["Central SPOF", "None (P2P)", ""],
          ["Scale Complexity", "O(log N)", ""],
        ],
        r1: rounds / 16,
        r2: k / 6,
        curve: (x) => Math.min(1, Math.pow(1 + k, x * rounds) / n),
        axes: ["Round", "Infected %"],
        state: `${n} nodes converge in ${rounds} rounds`,
        title: "Epidemic Dissemination",
        body: "Gossip underpins Cassandra, Consul, and SWIM cluster health checks cleanly without central masters.",
        sum: `N=${n},rounds=${rounds}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-circuit-breaker-resilience",
    title: "Microservice Circuit Breaker & Retry Storms",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Reliability Engineering",
    equation: "Effective Load = Requests × (1 + Retries)",
    summary:
      "Prevent cascading retry meltdowns by tripping an open circuit breaker fast when downstream error rates surge.",
    keyTakeaway:
      "Blind retries amplify load during outages; circuit breakers + exponential backoff with jitter let services recover.",
    scene: "network_graph",
    c1: ["Downstream Fail %", 0, 90, 5, "%", 45],
    c2: ["Max Retries", 0, 5, 1, "tries", 3],
    mode: ["Circuit Breaker ON", "No Circuit Breaker"],
    calc: (fail, retries, _, m) => {
      const tripped = m === "a" && fail >= 35;
      const loadMult = tripped ? 0.05 : 1 + (fail / 100) * retries;
      return {
        m: [
          ["Breaker State", tripped ? "OPEN (Fail Fast)" : "CLOSED (Flowing)", ""],
          ["Backend Load", `${(loadMult * 100).toFixed(0)}%`, "nominal"],
          ["Thread Pool Safe", tripped || fail < 25 ? "Protected" : "Exhausting!", ""],
          ["Failure Rate", `${fail}%`, ""],
        ],
        r1: fail / 100,
        r2: Math.min(1, loadMult / 5),
        curve: (x) => (m === "a" && x > 0.35 ? 0.05 : (1 + x * retries) / 6),
        axes: ["Fail %", "Load Amp"],
        state: tripped ? "BREAKER OPEN (5% probe)" : `Load ×${loadMult.toFixed(2)}`,
        title: "Failing Fast Saves Upstreams",
        body: "Once failure crosses the threshold, returning fast errors stops upstream thread-pool starvation.",
        sum: `fail=${fail}%,mult=${loadMult.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-cdn-edge-cache-latency",
    title: "CDN Edge Cache Offload & Latency Reduction",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "Edge Networking",
    equation: "Avg Latency = h·T_edge + (1 − h)·T_origin",
    summary:
      "Measure how global Edge PoP cache hit ratios slash both user latency and origin server bandwidth costs.",
    keyTakeaway:
      "Moving static assets and cacheable APIs from a 180 ms origin to a 14 ms edge PoP speeds global loads dramatically.",
    scene: "network_graph",
    c1: ["Edge Hit Ratio (%)", 10, 99, 1, "%", 92],
    c2: ["Origin Latency", 40, 350, 10, "ms", 180],
    calc: (hit, originMs) => {
      const edgeMs = 14;
      const avg = (hit / 100) * edgeMs + (1 - hit / 100) * originMs;
      const originSave = hit;
      return {
        m: [
          ["Avg User Latency", avg.toFixed(1), "ms"],
          ["Origin Offload", `${originSave}%`, "saved"],
          ["Edge PoP RTT", `${edgeMs}`, "ms"],
          ["Speedup", `${(originMs / avg).toFixed(1)}×`, ""],
        ],
        r1: hit / 100,
        r2: Math.min(1, avg / 350),
        curve: (x) => (x * edgeMs + (1 - x) * originMs) / originMs,
        axes: ["Cache Hit %", "Latency"],
        state: `${hit}% edge hit -> ${avg.toFixed(1)} ms avg`,
        title: "Geographic Edge Termination",
        body: "Terminating TLS at nearby edge PoPs removes multiple cross-continent round trips.",
        sum: `hit=${hit}%,avg=${avg.toFixed(1)}ms`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-webrtc-jitter-buffer",
    title: "Real-Time Media Jitter Buffer & Loss Concealment",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Streaming Media",
    equation: "Play_Delay = Network_RTT/2 + Jitter_Buffer",
    summary:
      "Balance adaptive jitter-buffer depth against choppy late-packet drops and conversational audio lag.",
    keyTakeaway:
      "Too small a jitter buffer drops slightly delayed packets; too large feels laggy on live voice/video calls.",
    scene: "wave_optics",
    c1: ["Network Jitter", 5, 120, 5, "ms", 35],
    c2: ["Buffer Size", 10, 160, 5, "ms", 50],
    calc: (jit, buf) => {
      const lateDrop = Math.max(0, Math.round(Math.exp(-buf / Math.max(5, jit)) * 45));
      const totalLag = 35 + buf;
      return {
        m: [
          ["Late Packet Drops", `${lateDrop}%`, ""],
          ["One-Way Lag", `${totalLag}`, "ms"],
          [
            "Call Quality",
            lateDrop < 3 && totalLag < 150 ? "Crisp" : lateDrop >= 3 ? "Choppy" : "Laggy",
            "",
          ],
          ["Jitter Ratio", (buf / jit).toFixed(2), "×"],
        ],
        r1: 1 - lateDrop / 50,
        r2: buf / 160,
        curve: (x) => Math.exp(-(10 + x * 150) / Math.max(5, jit)),
        axes: ["Buffer ms", "Late Drops"],
        state: `Buf ${buf}ms · ${lateDrop}% drops · ${totalLag}ms lag`,
        title: "Adaptive Playout Smoothing",
        body: "Holding ~1.5×–2× jitter depth smooths network variance while keeping latency below the 150 ms human threshold.",
        sum: `jit=${jit},buf=${buf},drop=${lateDrop}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-bgp-as-path-routing",
    title: "BGP Inter-Domain AS-Path & Longest Prefix Match",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Internet Routing",
    equation: "Preference: LocalPref → Shortest AS-Path → MED",
    summary:
      "Simulate Autonomous System (AS) path selection and route convergence across global Internet peering links.",
    keyTakeaway:
      "BGP optimizes business policy and AS-hop count rather than raw physical latency—and longest prefix wins forwarding.",
    scene: "network_graph",
    c1: ["Primary AS Hops", 1, 10, 1, "ASes", 3],
    c2: ["Local Preference", 50, 200, 10, "pref", 100],
    calc: (hops, pref) => {
      const altHops = 2;
      const chosen =
        pref > 100
          ? "Primary (LocalPref)"
          : hops <= altHops
            ? "Primary (Short AS)"
            : "Backup (Shorter AS)";
      return {
        m: [
          ["Selected Route", chosen, ""],
          ["Primary AS Hops", `${hops}`, "hops"],
          ["LocalPref Weight", `${pref}`, ""],
          ["Prefix Rule", "Longest Mask Wins", ""],
        ],
        r1: pref / 200,
        r2: hops / 10,
        curve: (x) => Math.max(0.1, 1 - x * 0.8),
        axes: ["AS Hops", "Path Rank"],
        state: `${chosen} (${hops} AS hops)`,
        title: "Policy-Driven Internet Backbone",
        body: "Explicit LocalPref overrides shorter AS-paths so operators steer traffic over preferred transit links.",
        sum: `hops=${hops},pref=${pref}`,
      };
    },
  }),

  // ── DATABASES, SECURITY & CRYPTOGRAPHY (20) ──────────────────────────────────
  buildScaleSpec({
    id: "cs-acid-mvcc-snapshot-isolation",
    title: "MVCC Snapshot Isolation vs. Write Contention",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Database Internals",
    equation: "Readers ≠ Writers (Versioned Tuple Visibility)",
    summary:
      "See how Multi-Version Concurrency Control lets readers inspect consistent snapshots without blocking concurrent writers.",
    keyTakeaway:
      "MVCC eliminates read-write locks cleanly, trading old tuple version retention (vacuuming) for high concurrency.",
    scene: "memory_cpu",
    c1: ["Read Traffic (%)", 20, 95, 5, "%", 80],
    c2: ["Hot Row Contention", 1, 30, 1, "tx", 6],
    mode: ["MVCC Snapshot", "2PL Strict Locks"],
    calc: (readPct, cont, _, m) => {
      const tps =
        m === "a"
          ? Math.round(4200 * (readPct / 100) + 900 / Math.sqrt(cont))
          : Math.round(1400 / Math.sqrt(cont));
      const blocked = m === "a" ? Math.round(cont * 1.2) : Math.round(cont * 6.5);
      return {
        m: [
          ["Throughput", tps.toLocaleString(), "TPS"],
          ["Blocked Threads", `${blocked}`, "wait"],
          ["Read/Write Lock", m === "a" ? "Lock-Free Reads" : "Shared/Excl Locks", ""],
          ["Vacuum Needed", m === "a" ? "Yes (Dead Tuples)" : "No", ""],
        ],
        r1: Math.min(1, tps / 5000),
        r2: cont / 30,
        curve: (x) => (m === "a" ? 0.3 + x * 0.7 : 0.25),
        axes: ["Read %", "TPS"],
        state: `${m === "a" ? "MVCC" : "2PL"}: ${tps.toLocaleString()} TPS`,
        title: "Non-Blocking Snapshot Readers",
        body: "PostgreSQL and InnoDB stamp row versions with transaction IDs so analytical reads never stall OLTP.",
        sum: `tps=${tps}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-lsm-tree-write-amplification",
    title: "LSM-Tree Compaction & Write Amplification",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Storage Engines",
    equation: "WA ≈ T · L  (T = Level Ratio, L = Levels)",
    summary:
      "Tune level size multiplier T to balance fast sequential SSTable appends against background compaction write amplification.",
    keyTakeaway:
      "LSM-Trees turn random writes into sequential log + Memtable flushes, trading read Bloom checks for high write speed.",
    scene: "memory_cpu",
    c1: ["Size Ratio (T)", 4, 16, 2, "×", 10],
    c2: ["SSTable Levels (L)", 2, 7, 1, "levels", 4],
    calc: (t, L) => {
      const wa = t * L * 0.85;
      const spaceAmp = 1 + 1 / (t - 1);
      return {
        m: [
          ["Write Amplification", `${wa.toFixed(1)}×`, ""],
          ["Space Amp", `${spaceAmp.toFixed(2)}×`, ""],
          ["Point Read Checks", `≤ ${L}`, "Bloom/SST"],
          ["Sequential I/O", "100% Append", ""],
        ],
        r1: Math.min(1, wa / 80),
        r2: spaceAmp / 1.5,
        curve: (x) => Math.min(1, ((4 + x * 12) * L) / 100),
        axes: ["Level Ratio T", "Write Amp"],
        state: `WA ≈ ${wa.toFixed(1)}× · Space ${spaceAmp.toFixed(2)}×`,
        title: "Leveled Compaction Trade-Off",
        body: "Tiered compaction lowers write amplification while leveled compaction tightens read latency and space.",
        sum: `WA=${wa.toFixed(1)}x`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-query-optimizer-join-cost",
    title: "SQL Query Optimizer: Hash Join vs. Nested Loop",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Query Engines",
    equation: "Hash Join: O(M + N)  ·  Nested Loop: O(M · N)",
    summary:
      "Inspect the crossover point where an in-memory Hash Join vastly outperforms unindexed Nested-Loop row scanning.",
    keyTakeaway:
      "Relational optimizers pick join physical plans dynamically from table cardinality histograms and index selectivity.",
    scene: "algorithm_array",
    c1: ["Left Table Rows (M)", 100, 10000, 200, "rows", 2000],
    c2: ["Right Table (N)", 100, 10000, 200, "rows", 3000],
    calc: (m, n) => {
      const hashCost = m + n;
      const nestedCost = Math.round((m * n) / 50);
      return {
        m: [
          ["Hash Join Cost", hashCost.toLocaleString(), "ops"],
          ["Nested Loop Cost", nestedCost.toLocaleString(), "ops"],
          ["Chosen Plan", hashCost < nestedCost ? "Hash Join" : "Nested Loop", ""],
          ["Speedup", `${(nestedCost / hashCost).toFixed(1)}×`, ""],
        ],
        r1: Math.min(1, hashCost / 20000),
        r2: Math.min(1, nestedCost / 500000),
        curve: (x) => Math.pow(x, 2),
        axes: ["Table Size", "NL Cost"],
        state: `Hash ${hashCost.toLocaleString()} vs NL ${nestedCost.toLocaleString()}`,
        title: "Cost-Based Plan Selection",
        body: "Building a hash table on the smaller relation streams large equijoins in linear O(M+N) passes.",
        sum: `hash=${hashCost},nl=${nestedCost}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-wal-checkpoint-recovery",
    title: "Write-Ahead Log (WAL) & Crash Recovery Time",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Database Durability",
    equation: "Recovery_Time = Uncheckpointed_WAL / Replay_Rate",
    summary:
      "Trade periodic checkpoint I/O frequency against crash-recovery WAL replay duration for ACID durability.",
    keyTakeaway:
      "Logging changes sequentially before mutating random B-tree pages secures durability without random-write stalls.",
    scene: "memory_cpu",
    c1: ["Checkpoint Gap", 64, 2048, 64, "MB", 512],
    c2: ["Replay Speed", 50, 500, 25, "MB/s", 200],
    calc: (walMb, replay) => {
      const rtoSec = walMb / replay;
      return {
        m: [
          ["Recovery Time (RTO)", rtoSec.toFixed(1), "sec"],
          ["WAL Buffer Ceiling", `${walMb}`, "MB"],
          ["Durability Mode", "fsync Sequential", ""],
          ["Dirty Page Pressure", walMb > 1024 ? "High Flush" : "Smooth", ""],
        ],
        r1: walMb / 2048,
        r2: replay / 500,
        curve: (x) => (64 + x * 1984) / replay / 40,
        axes: ["WAL Size", "Recovery s"],
        state: `${walMb} MB WAL -> ${rtoSec.toFixed(1)} s crash replay`,
        title: "Sequential Log Before Random Pages",
        body: "Frequent checkpoints cap worst-case restart time at the cost of extra background disk flushes.",
        sum: `wal=${walMb}MB,rto=${rtoSec.toFixed(1)}s`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-sharding-range-vs-hash",
    title: "Database Sharding: Range vs. Hash Distribution",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Horizontal Scaling",
    equation: "Shard_Load_Balance = Min_Shard / Max_Shard",
    summary:
      "Compare monotonic timestamp range-sharding hotspots against uniform hash-key partitioning across cluster nodes.",
    keyTakeaway:
      "Sequential IDs overwhelm the newest range shard; hash sharding spreads writes evenly while sacrificing range scans.",
    scene: "network_graph",
    c1: ["Database Shards", 2, 16, 1, "shards", 8],
    c2: ["Time/ID Skew (%)", 0, 90, 5, "%", 65],
    mode: ["Hash Sharding", "Range Sharding"],
    calc: (shards, skew, _, m) => {
      const hotPct =
        m === "a"
          ? Math.round(100 / shards + skew * 0.05)
          : Math.min(95, Math.round(100 / shards + skew * 0.75));
      return {
        m: [
          ["Hottest Shard Load", `${hotPct}%`, "writes"],
          ["Range Scan Speed", m === "a" ? "Scatter-Gather" : "Single Shard", ""],
          ["Shard Count", `${shards}`, "nodes"],
          ["Balance Score", `${Math.max(10, 100 - hotPct)}%`, ""],
        ],
        r1: 1 - hotPct / 100,
        r2: shards / 16,
        curve: (x) => (m === "a" ? 1 / shards + x * 0.04 : 1 / shards + x * 0.75),
        axes: ["Write Skew", "Hotspot %"],
        state: `${m === "a" ? "Hash" : "Range"} max shard = ${hotPct}%`,
        title: "Partitioning Key Selection",
        body: "Composite shard keys (tenant_id, created_at) combine even write spread with efficient per-tenant range queries.",
        sum: `hot=${hotPct}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-diffie-hellman-key-exchange",
    title: "Diffie–Hellman Modular Public Key Exchange",
    discipline: "Computer Science",
    level: "FSc / ICS · A-Level / AP",
    subfield: "Applied Cryptography",
    equation: "S = (g^b)^a mod p = (g^a)^b mod p",
    summary:
      "Watch Alice and Bob derive an identical shared secret over a public channel using modular exponentiation.",
    keyTakeaway:
      "Computing g^a mod p is instant, while inverting it (the discrete logarithm problem) is infeasible for large primes.",
    scene: "logic_circuit",
    c1: ["Alice Secret (a)", 2, 20, 1, "", 6],
    c2: ["Bob Secret (b)", 2, 20, 1, "", 15],
    calc: (a, b) => {
      const p = 23;
      const g = 5;
      const modPow = (base: number, exp: number, mod: number) => {
        let res = 1;
        for (let i = 0; i < exp; i++) res = (res * base) % mod;
        return res;
      };
      const A = modPow(g, a, p);
      const B = modPow(g, b, p);
      const sharedA = modPow(B, a, p);
      return {
        m: [
          ["Alice Public A", `${A}`, `(5^${a}%23)`],
          ["Bob Public B", `${B}`, `(5^${b}%23)`],
          ["Shared Secret S", `${sharedA}`, "identical"],
          ["Modulus / Base", `p=${p}, g=${g}`, ""],
        ],
        r1: A / p,
        r2: sharedA / p,
        curve: (x) => modPow(g, Math.round(1 + x * 21), p) / p,
        axes: ["Exponent", "Public Mod p"],
        state: `A=${A}, B=${B} -> Shared Secret = ${sharedA}`,
        title: "One-Way Modular Trapdoor",
        body: "Even an eavesdropper seeing p, g, A, and B cannot recover secret S without solving discrete logs.",
        sum: `A=${A},B=${B},S=${sharedA}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-rsa-modular-exponentiation",
    title: "RSA Asymmetric Encryption & Euler Totient",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Public-Key Crypto",
    equation: "n = p · q  ·  φ(n) = (p−1)(q−1)  ·  e·d ≡ 1 (mod φ)",
    summary:
      "Compute modulus n, totient φ(n), and private decryption exponent d from prime pairs and observe RSA bit security.",
    keyTakeaway:
      "RSA security rests on integer factorization hardness: multiplying p·q is trivial, factoring 2048-bit n is intractable.",
    scene: "logic_circuit",
    c1: ["Prime Index p", 1, 6, 1, "", 3],
    c2: ["Prime Index q", 1, 6, 1, "", 5],
    calc: (pi, qi) => {
      const primes = [5, 7, 11, 13, 17, 19, 23];
      const p = primes[pi % primes.length];
      const q = primes[(qi === pi ? qi + 1 : qi) % primes.length];
      const n = p * q;
      const phi = (p - 1) * (q - 1);
      let e = 3;
      const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
      while (gcd(e, phi) !== 1) e += 2;
      let d = 1;
      while ((e * d) % phi !== 1 && d < phi) d++;
      return {
        m: [
          ["Modulus n = p·q", `${n}`, `(${p}×${q})`],
          ["Totient φ(n)", `${phi}`, ""],
          ["Public e", `${e}`, ""],
          ["Private Key d", `${d}`, `e·d≡1`],
        ],
        r1: n / 437,
        r2: d / phi,
        curve: (x) => ((1 + Math.round(x * 10)) % phi) / phi,
        axes: ["Msg m", "m mod φ"],
        state: `n=${n}, e=${e}, d=${d} (φ=${phi})`,
        title: "Modular Multiplicative Inverse",
        body: "Only knowing prime factors p and q reveals φ(n), allowing efficient calculation of private exponent d.",
        sum: `n=${n},e=${e},d=${d}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-elliptic-curve-scalar-mult",
    title: "Elliptic Curve Cryptography (ECC) Key Strength",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Modern Cryptography",
    equation: "y² ≡ x³ + ax + b (mod p)  ·  Q = k · G",
    summary:
      "Compare key bit sizes between ECC and RSA at equivalent 128-bit and 256-bit security margins.",
    keyTakeaway:
      "A compact 256-bit ECC key matches the security strength of a massive 3072-bit RSA key with far faster handshakes.",
    scene: "cartesian_plot",
    c1: ["ECC Key Bits", 160, 521, 16, "bits", 256],
    c2: ["Scalar Steps (k)", 4, 64, 4, "adds", 24],
    calc: (eccBits, k) => {
      const rsaEquiv = Math.round(eccBits * 12);
      const secBits = Math.round(eccBits / 2);
      return {
        m: [
          ["Symmetric Equiv", `${secBits}-bit`, "security"],
          ["RSA Equiv Size", `${rsaEquiv}-bit`, "key"],
          ["Key Ratio", `${(rsaEquiv / eccBits).toFixed(0)}× smaller`, ""],
          ["Double-and-Add", `${Math.ceil(Math.log2(k) * 1.5)}`, "ops"],
        ],
        r1: eccBits / 521,
        r2: secBits / 260,
        curve: (x) => Math.pow(x, 1.5),
        axes: ["ECC Bits", "RSA Equiv"],
        state: `ECC-${eccBits} ≈ RSA-${rsaEquiv} (${secBits}-bit sec)`,
        title: "Compact Elliptic Group Arithmetic",
        body: "Shorter keys save TLS handshake bandwidth and mobile battery while preserving post-2030 security margins.",
        sum: `ecc=${eccBits},rsa=${rsaEquiv}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-aes-avalanche-diffusion",
    title: "AES Block Cipher Avalanche & Bit Diffusion",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Symmetric Encryption",
    equation: "Target Avalanche Flip = 50% Output Bits",
    summary:
      "Flip 1 single plaintext or key bit and watch SubBytes/ShiftRows/MixColumns rounds diffuse changes to 50% of bits.",
    keyTakeaway:
      "By round 4 of AES-128, a single 1-bit input change flips roughly half of all 128 ciphertext bits unpredictably.",
    scene: "logic_circuit",
    c1: ["AES Rounds", 1, 14, 1, "rounds", 10],
    c2: ["Input Bit Flips", 1, 8, 1, "bits", 1],
    calc: (rounds, flips) => {
      const diffPct = Math.min(50.5, 50 * (1 - Math.exp(-rounds * 0.85)));
      const keyBits = rounds <= 10 ? 128 : rounds <= 12 ? 192 : 256;
      return {
        m: [
          ["Ciphertext Flip %", `${diffPct.toFixed(1)}%`, "of 128 bits"],
          ["AES Variant", `AES-${keyBits}`, ""],
          ["Input Delta", `${flips}`, "bit(s)"],
          ["Diffusion Status", rounds >= 4 ? "Full Avalanche" : "Partial", ""],
        ],
        r1: diffPct / 50,
        r2: rounds / 14,
        curve: (x) => 1 - Math.exp(-(1 + x * 13) * 0.85),
        axes: ["Round", "Avalanche"],
        state: `Round ${rounds}: ${diffPct.toFixed(1)}% bits flipped`,
        title: "Confusion & Diffusion",
        body: "S-box non-linearity plus MixColumns byte mixing erases any statistical link between key and ciphertext.",
        sum: `rnd=${rounds},flip=${diffPct.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-sha256-collision-birthday",
    title: "Hash Birthday Paradox & Collision Probability",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Cryptographic Hashing",
    equation: "p_collision ≈ 1 − exp(−k² / 2^(n+1))",
    summary:
      "Explore why n-bit hashes encounter collisions around 2^(n/2) items rather than 2^n due to the Birthday Paradox.",
    keyTakeaway:
      "128-bit hashes collide after only 2^64 inputs (feasible for clusters), which is why SHA-256 uses 256 bits (2^128 bound).",
    scene: "stats_prob",
    c1: ["Digest Width (n)", 16, 64, 4, "bits", 32],
    c2: ["Sample Exponent (log₂k)", 4, 34, 1, "pow2", 16],
    calc: (n, logK) => {
      const exponent = 2 * logK - (n + 1);
      const prob = Math.min(100, (1 - Math.exp(-Math.pow(2, Math.min(6, exponent)))) * 100);
      return {
        m: [
          ["Collision Prob", `${prob.toFixed(2)}%`, ""],
          ["50% Threshold", `2^${n / 2}`, "items"],
          ["Samples Tested", `2^${logK}`, "items"],
          ["Digest Bits", `${n}`, "bits"],
        ],
        r1: prob / 100,
        r2: n / 64,
        curve: (x) => 1 - Math.exp(-Math.pow(2, 2 * (4 + x * 30) - (n + 1))),
        axes: ["log₂(Samples)", "Collision Prob"],
        state: `${n}-bit @ 2^${logK} -> ${prob.toFixed(2)}% collision`,
        title: "Square-Root Security Bound",
        body: "Collision resistance requires twice the bit length of preimage resistance (256 bits for 128-bit security).",
        sum: `n=${n},p=${prob.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-merkle-tree-audit-proof",
    title: "Merkle Tree Tamper Verification & Proof Depth",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Integrity Structures",
    equation: "Proof Hashes = ⌈log₂(N_leaves)⌉",
    summary:
      "Verify a single chunk inside gigabyte files or ledgers using only log₂(N) sibling hashes up to the Merkle root.",
    keyTakeaway:
      "Downloading 20 sibling hashes (640 bytes) cryptographically proves membership among 1,048,576 blocks.",
    scene: "algorithm_array",
    c1: ["Data Blocks (N)", 16, 1048576, 4096, "blocks", 65536],
    c2: ["Hash Bytes", 16, 64, 16, "B", 32],
    calc: (n, hB) => {
      const depth = Math.ceil(Math.log2(n));
      const proofBytes = depth * hB;
      return {
        m: [
          ["Audit Proof Hashes", `${depth}`, "hashes"],
          ["Proof Payload", `${proofBytes}`, "bytes"],
          ["Total Tree Leaves", n.toLocaleString(), ""],
          ["Complexity", "O(log N)", ""],
        ],
        r1: depth / 20,
        r2: proofBytes / 1280,
        curve: (x) => Math.ceil(Math.log2(16 + x * 1048560)) / 20,
        axes: ["Blocks N", "Proof Hashes"],
        state: `${n.toLocaleString()} blocks -> ${depth} hashes (${proofBytes} B)`,
        title: "Logarithmic Tamper Proofs",
        body: "Merkle trees let light clients audit massive datasets without downloading full snapshots.",
        sum: `depth=${depth},B=${proofBytes}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-hmac-authenticated-mac",
    title: "HMAC Message Authentication & Constant-Time Compare",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "API Security",
    equation: "HMAC(K, m) = H((K ⊕ opad) || H((K ⊕ ipad) || m))",
    summary:
      "Prevent length-extension and timing side-channel leaks when verifying webhook and API signatures.",
    keyTakeaway:
      "Standard `===` string checks leak signature bytes via nanosecond early-exit timing; constant-time XOR compares stop it.",
    scene: "logic_circuit",
    c1: ["Tag Length (bits)", 32, 256, 32, "bits", 256],
    c2: ["Timing Samples", 100, 10000, 100, "probes", 1000],
    mode: ["Constant-Time Verify", "Early-Exit Compare"],
    calc: (bits, probes, _, m) => {
      const forge = Math.pow(2, -Math.min(64, bits));
      const leakRisk = m === "a" ? "Zero Timing Signal" : `Vulnerable (${probes} probes)`;
      return {
        m: [
          ["Tag Forgery Prob", forge.toExponential(1), ""],
          ["Timing Side-Channel", leakRisk, ""],
          ["Length-Extension", "Immune (Nested)", ""],
          ["Compare Cost", `${bits / 8}`, "bytes"],
        ],
        r1: bits / 256,
        r2: m === "a" ? 0.1 : probes / 10000,
        curve: (x) => (m === "a" ? 0.05 : Math.min(1, x * 0.9)),
        axes: ["Probes", "Timing Leak"],
        state: `${m === "a" ? "Constant-Time SAFE" : "Early-Exit LEAK"}`,
        title: "Eliminating Timing Oracles",
        body: "Accumulating `(a[i] ^ b[i])` across every byte prevents attackers from guessing HMAC tags byte-by-byte.",
        sum: `mode=${m},bits=${bits}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-tls-certificate-chain-ocsp",
    title: "PKI X.509 Certificate Chain & OCSP Stapling",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Transport Security",
    equation: "Root CA → Intermediate CA → Leaf Cert",
    summary:
      "Trace asymmetric signature verification along trust chains and see why OCSP stapling cuts client stalls.",
    keyTakeaway:
      "Stapling the CA revocation proof inside the TLS handshake avoids extra round-trip privacy leaks.",
    scene: "network_graph",
    c1: ["Chain Depth", 2, 5, 1, "certs", 3],
    c2: ["OCSP Staple", 0, 1, 1, "on/off", 1],
    calc: (depth, staple) => {
      const extraRtt = staple ? 0 : 45;
      const verifyMs = depth * 1.2 + extraRtt;
      return {
        m: [
          ["Trust Verification", verifyMs.toFixed(1), "ms"],
          ["Signature Checks", `${depth}`, "sigs"],
          ["OCSP Network Stall", `${extraRtt}`, "ms"],
          ["Privacy Leak", staple ? "None (Stapled)" : "CA Sees Site Visit", ""],
        ],
        r1: staple ? 0.95 : 0.35,
        r2: depth / 5,
        curve: (x) => (1 + x * 4) * 0.15 + (staple ? 0 : 0.4),
        axes: ["Chain Depth", "Verify ms"],
        state: `${depth}-cert chain · ${staple ? "OCSP Stapled" : "+45ms OCSP fetch"}`,
        title: "Hierarchical Web of Trust",
        body: "Pinned Root CAs live inside OS trust stores, verifying leaf server keys transitively.",
        sum: `depth=${depth},ms=${verifyMs.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-password-kdf-bcrypt-cost",
    title: "Password KDF Work Factor (Argon2 / Bcrypt)",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Authentication",
    equation: "Iterations = 2^cost  ·  Crack_Time = Keyspace / (Hashes/sec)",
    summary:
      "Dial logarithmic KDF cost and salt uniqueness to defeat offline GPU cracking rigs while keeping login snappy.",
    keyTakeaway:
      "Salts kill precomputed rainbow tables, while high-memory KDFs like Argon2id bottleneck massively parallel GPUs.",
    scene: "memory_cpu",
    c1: ["Cost Factor (2^c)", 6, 16, 1, "cost", 11],
    c2: ["Server Concurrency", 1, 64, 1, "logins/s", 10],
    calc: (cost, logins) => {
      const hashMs = Math.pow(2, cost - 6) * 2.5;
      const cpuLoad = Math.min(100, Math.round((logins * hashMs) / 10));
      const gpuSpeedupDrop = Math.pow(2, cost);
      return {
        m: [
          ["Login Hash Time", hashMs.toFixed(0), "ms"],
          ["Auth CPU Load", `${cpuLoad}%`, "1 core"],
          ["Brute Slowdown", `${gpuSpeedupDrop.toLocaleString()}×`, ""],
          ["Per-User Salt", "128-bit Unique", ""],
        ],
        r1: Math.min(1, hashMs / 1000),
        r2: cpuLoad / 100,
        curve: (x) => Math.pow(2, x * 10) / 1024,
        axes: ["Cost Factor", "Crack Effort"],
        state: `Cost 2^${cost} -> ${hashMs.toFixed(0)} ms/login`,
        title: "Deliberately Slow Key Stretching",
        body: "Target 150–300 ms per login so legitimate users never notice while brute-force attacks cost billions of GPU hours.",
        sum: `cost=${cost},ms=${hashMs.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-zero-knowledge-schnorr-round",
    title: "Zero-Knowledge Proof Soundness Rounds",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Cryptography",
    equation: "Cheating Prob = (1/2)^k  (per binary challenge round)",
    summary:
      "Verify knowledge of a secret without revealing the secret itself by stacking independent challenge rounds.",
    keyTakeaway:
      "Repeating k interactive (or Fiat-Shamir non-interactive) challenges drives cheating probability below 2^-80.",
    scene: "logic_circuit",
    c1: ["Challenge Rounds (k)", 1, 40, 1, "rounds", 12],
    c2: ["Proof Bytes/Round", 32, 128, 16, "B", 64],
    calc: (k, bpr) => {
      const cheatProb = Math.pow(2, -k) * 100;
      return {
        m: [
          [
            "Cheating Prob",
            cheatProb > 0.01 ? `${cheatProb.toFixed(2)}%` : Math.pow(2, -k).toExponential(1),
            "",
          ],
          ["Proof Size", `${k * bpr}`, "bytes"],
          ["Secret Leaked", "0 bits", "zero-knowledge"],
          ["Rounds (k)", `${k}`, ""],
        ],
        r1: Math.min(1, k / 40),
        r2: Math.max(0.02, 1 - k / 40),
        curve: (x) => Math.pow(2, -(1 + x * 20)),
        axes: ["Rounds k", "Cheat Risk"],
        state: `${k} rounds -> P(cheat) = 2^-${k}`,
        title: "Completeness, Soundness, Zero-Knowledge",
        body: "A verifier becomes exponentially certain of truth while learning nothing extractable about the witness.",
        sum: `k=${k},bytes=${k * bpr}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-sql-parameterization-defense",
    title: "Parameterized AST Queries vs. SQL Injection",
    discipline: "Computer Science",
    level: "Matric / High School",
    subfield: "App Security",
    equation: "AST(Prepared_SQL) ⊥ User_Data_Bindings",
    summary:
      "Compare string-concatenated SQL parsing against prepared parameterized statements where user input stays pure literal data.",
    keyTakeaway:
      "Parameterization locks the SQL parse tree before input binds—making injection structurally impossible.",
    scene: "logic_circuit",
    c1: ["Query Parameters", 1, 10, 1, "cols", 3],
    c2: ["Plan Cache Reuse", 0, 1, 1, "on/off", 1],
    mode: ["Parameterized (Safe)", "String Concat (Unsafe)"],
    calc: (cols, cache, _, m) => {
      const safe = m === "a";
      const parseSaved = safe && cache ? "65% Parse CPU Saved" : "Re-parsed Every Call";
      return {
        m: [
          ["Injection Risk", safe ? "IMMUNE (Data Only)" : "CRITICAL (AST Alterable)", ""],
          ["AST Lock", safe ? "Pre-Compiled" : "Runtime Mixed", ""],
          ["Plan Caching", parseSaved, ""],
          ["Bound Inputs", `${cols}`, "params"],
        ],
        r1: safe ? 0.95 : 0.15,
        r2: cols / 10,
        curve: (x) => (safe ? 0.95 : 0.2 - x * 0.1),
        axes: ["Input Complexity", "Safety"],
        state: safe ? "AST LOCKED · Data Isolated" : "UNSAFE · AST Exposed",
        title: "Code vs. Data Separation",
        body: "Prepared statements not only stop SQL injection outright, they also let databases reuse compiled execution plans.",
        sum: `safe=${safe}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-jwt-hmac-expiry-session",
    title: "Stateless JWT Auth vs. Stateful Session Store",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Web Architecture",
    equation: "Auth_Latency = Verify_Sig  vs.  DB_Lookup_RTT",
    summary:
      "Evaluate JWT payload bloat, instant revocation lag, and zero-DB verification speed against Redis session tokens.",
    keyTakeaway:
      "Short-lived JWT access tokens + revocable refresh tokens combine stateless scale with secure logout.",
    scene: "network_graph",
    c1: ["Access TTL (min)", 1, 120, 1, "min", 15],
    c2: ["Header Claims (B)", 120, 1200, 40, "B", 280],
    mode: ["Stateless JWT", "Redis Session ID"],
    calc: (ttl, sizeB, _, m) => {
      const authMs = m === "a" ? 0.2 : 2.8;
      const revWindow = m === "a" ? `${ttl} min` : "Instant (0s)";
      const wireB = m === "a" ? sizeB : 48;
      return {
        m: [
          ["Verify Latency", `${authMs}`, "ms"],
          ["Revocation Lag", revWindow, ""],
          ["Cookie/Header Size", `${wireB}`, "bytes"],
          ["Central Store", m === "a" ? "None" : "Redis Required", ""],
        ],
        r1: m === "a" ? 0.92 : 0.55,
        r2: Math.min(1, wireB / 1200),
        curve: (x) => (m === "a" ? x : 0.08),
        axes: ["Claims", "Header Bytes"],
        state: `${m === "a" ? "JWT" : "Session"}: ${authMs} ms · Revoke ${revWindow}`,
        title: "Statelessness vs. Revocability",
        body: "Oversized JWTs inflate every HTTP request header; keeping claims slim and TTLs short balances both worlds.",
        sum: `mode=${m},ttl=${ttl}m`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-differential-privacy-laplace",
    title: "Differential Privacy & Laplace ε-Noise Budget",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Data Privacy",
    equation: "Scale b = Δf / ε  (Laplace Noise)",
    summary:
      "Adjust privacy budget ε and query sensitivity to see the exact trade-off between aggregate accuracy and individual anonymity.",
    keyTakeaway:
      "Smaller ε injects heavier Laplace noise so no observer can infer whether any single person appears in the dataset.",
    scene: "stats_prob",
    c1: ["Privacy Budget (ε)", 0.1, 5.0, 0.1, "ε", 1.0],
    c2: ["Query Population N", 50, 5000, 50, "users", 1000],
    calc: (eps, n) => {
      const noiseScale = 1 / eps;
      const relErrPct = Math.min(99, (noiseScale / n) * 100);
      return {
        m: [
          ["Noise Scale (b)", noiseScale.toFixed(2), "users"],
          ["Relative Error", `±${relErrPct.toFixed(2)}%`, ""],
          ["Privacy Tier", eps <= 0.5 ? "Very Strong" : eps <= 1.5 ? "Balanced" : "Weak", ""],
          ["Epsilon (ε)", eps.toFixed(1), ""],
        ],
        r1: Math.min(1, eps / 5),
        r2: Math.min(1, noiseScale / 10),
        curve: (x) => 1 / (0.1 + x * 4.9) / 10,
        axes: ["Epsilon ε", "Noise Scale"],
        state: `ε=${eps.toFixed(1)} -> ±${noiseScale.toFixed(2)} noise`,
        title: "Plausible Deniability Guarantees",
        body: "Large populations N shrink relative error even under strict small-ε privacy budgets.",
        sum: `eps=${eps.toFixed(1)},err=${relErrPct.toFixed(2)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-homomorphic-noise-budget",
    title: "Homomorphic Ciphertext Noise Growth",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Privacy Computation",
    equation: "e_mult ≈ e_1 · e_2  ·  Bootstrapping Resets Noise",
    summary:
      "Compute directly on encrypted integers and watch multiplicative circuit depth consume noise budget before decryption fails.",
    keyTakeaway:
      "Additions grow ciphertext noise slowly, whereas multiplications square noise until expensive bootstrapping refreshes it.",
    scene: "logic_circuit",
    c1: ["Mult Depth", 1, 12, 1, "layers", 4],
    c2: ["Noise Budget Bits", 32, 256, 16, "bits", 128],
    calc: (depth, budget) => {
      const usedBits = depth * 18;
      const valid = usedBits < budget;
      return {
        m: [
          ["Noise Consumed", `${usedBits}`, "bits"],
          ["Budget Limit", `${budget}`, "bits"],
          ["Decrypt Status", valid ? "Exact Output" : "Corrupted (Needs Bootstrap)", ""],
          ["Remaining Margin", `${Math.max(0, budget - usedBits)}`, "bits"],
        ],
        r1: Math.min(1, usedBits / budget),
        r2: depth / 12,
        curve: (x) => Math.min(1, ((1 + x * 11) * 18) / budget),
        axes: ["Mult Depth", "Noise Used"],
        state: `Depth ${depth}: ${usedBits}/${budget} noise bits`,
        title: "Computing Over Ciphertext",
        body: "Leveled FHE sizes modulus parameters upfront to finish inference cleanly without bootstrapping.",
        sum: `used=${usedBits}/${budget}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-tor-onion-routing-hops",
    title: "Onion Routing Multi-Hop Anonymity vs. Latency",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Anonymous Networks",
    equation: "T_circuit ≈ Σ RTT_hop + Layered_Crypto",
    summary:
      "Layer encryption across Guard, Middle, and Exit relays so no single router knows both source IP and destination.",
    keyTakeaway:
      "Three hops separate entry identity from exit destination cleanly—adding more hops raises latency with diminishing privacy.",
    scene: "network_graph",
    c1: ["Relay Hops", 1, 6, 1, "relays", 3],
    c2: ["Per-Hop RTT", 15, 120, 5, "ms", 45],
    calc: (hops, hopRtt) => {
      const totalRtt = hops * hopRtt + hops * 4;
      const singleKnowsBoth = hops <= 1;
      return {
        m: [
          ["Circuit RTT", `${totalRtt}`, "ms"],
          ["Source+Dest Isolated", singleKnowsBoth ? "NO (Exposed)" : "YES", ""],
          ["Encryption Layers", `${hops}`, "AES layers"],
          ["Recommended", hops === 3 ? "Optimal (3-Hop)" : hops < 3 ? "Weak" : "High Lag", ""],
        ],
        r1: Math.min(1, totalRtt / 700),
        r2: hops / 6,
        curve: (x) => ((1 + x * 5) * hopRtt) / 700,
        axes: ["Hops", "Total RTT"],
        state: `${hops} relays -> ${totalRtt} ms RTT`,
        title: "Layered Decryption Per Relay",
        body: "Each relay peels only one encryption layer to uncover the next hop without ever seeing the full route.",
        sum: `hops=${hops},rtt=${totalRtt}ms`,
      };
    },
  }),

  // ── COMPILERS, THEORY & AI / MACHINE LEARNING (20) ───────────────────────────
  buildScaleSpec({
    id: "cs-regex-nfa-dfa-powerset",
    title: "Regex Engine: NFA Backtracking vs. DFA Linear Scan",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Formal Languages",
    equation: "DFA Match = O(n)  ·  Backtracking NFA ≤ O(2^n)",
    summary:
      "Contrast linear Thompson/DFA regular-expression matching against catastrophic exponential backtracking (ReDoS).",
    keyTakeaway:
      "DFA and Thompson NFA engines scan every input string in strict O(n) time immune to ReDoS stalls.",
    scene: "algorithm_array",
    c1: ["Input Length (n)", 5, 36, 1, "chars", 20],
    c2: ["Ambiguous Quantifiers", 1, 4, 1, "nested", 2],
    mode: ["Thompson / DFA", "Backtracking NFA"],
    calc: (n, nest, _, m) => {
      const dfaSteps = n * 2;
      const btSteps = nest > 1 ? Math.pow(2, Math.min(28, n)) : n * 3;
      const steps = m === "a" ? dfaSteps : btSteps;
      return {
        m: [
          ["Match Steps", steps >= 1e6 ? steps.toExponential(1) : steps.toLocaleString(), "ops"],
          ["Time Guarantee", m === "a" ? "Strict O(n)" : "ReDoS Risk", ""],
          ["State Space", m === "a" ? "Subset States" : "Stack Backtrack", ""],
          ["Input Length", `${n}`, "chars"],
        ],
        r1: Math.min(1, Math.log10(steps + 1) / 8),
        r2: nest / 4,
        curve: (x) => (m === "a" ? x : Math.pow(x, 4)),
        axes: ["Input Length", "Match Ops"],
        state: `${m === "a" ? "DFA" : "Backtrack"}: ${steps >= 1e6 ? steps.toExponential(1) : steps} steps`,
        title: "Eliminating Catastrophic Backtracking",
        body: "Engines like RE2 and Rust regex simulate all active NFA states in lockstep so nested (a+)+ patterns never hang.",
        sum: `steps=${steps}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ll1-recursive-descent-ast",
    title: "Context-Free Grammar & LL(1) Parse Tree Depth",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Compiler Front-End",
    equation: "Lookahead k = 1  ·  Parse Time = O(Tokens)",
    summary:
      "Trace expression token streams into unambiguous Abstract Syntax Trees (AST) enforcing operator precedence.",
    keyTakeaway:
      "Left-factoring and eliminating left-recursion allow crisp linear O(n) predictive parsing without backtracking.",
    scene: "algorithm_array",
    c1: ["Expression Tokens", 5, 200, 5, "tokens", 45],
    c2: ["Nesting Depth", 1, 16, 1, "parens", 4],
    calc: (toks, depth) => {
      const astNodes = Math.round(toks * 0.72);
      return {
        m: [
          ["AST Nodes Built", `${astNodes}`, "nodes"],
          ["Parse Steps", `${toks}`, "O(n)"],
          ["Stack Frames", `${depth}`, "depth"],
          ["Lookahead", "LL(1) 1 token", ""],
        ],
        r1: toks / 200,
        r2: depth / 16,
        curve: (x) => x,
        axes: ["Tokens", "Parse Work"],
        state: `${toks} tokens -> ${astNodes} AST nodes`,
        title: "Deterministic Predictive Parsing",
        body: "Encoding precedence tiers (Expr -> Term -> Factor) embeds PEMDAS directly into the grammar.",
        sum: `toks=${toks},ast=${astNodes}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-turing-machine-tape-steps",
    title: "Turing Machine Tape Transitions & Busy Beaver",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Computability Theory",
    equation: "δ: Q × Γ → Q × Γ × {L, R}",
    summary:
      "Explore how tiny N-state Turing machines explode in halting step count (Busy Beaver function BB(n)).",
    keyTakeaway:
      "Even 5-state Turing machines run over 47 million steps before halting—illustrating why BB(n) outgrows every computable function.",
    scene: "memory_cpu",
    c1: ["Machine States (n)", 1, 5, 1, "states", 4],
    c2: ["Tape Window", 8, 64, 4, "cells", 24],
    calc: (n, cells) => {
      const bb = [1, 6, 21, 107, 47176870][n - 1] ?? 107;
      return {
        m: [
          ["Busy Beaver BB(n)", bb.toLocaleString(), "steps"],
          ["States (|Q|)", `${n}`, "states"],
          ["Tape Alphabet", "2 {0, 1}", "syms"],
          ["Tape Cells Shown", `${cells}`, "cells"],
        ],
        r1: Math.min(1, Math.log10(bb + 1) / 8),
        r2: n / 5,
        curve: (x) => Math.pow(x, 5),
        axes: ["States n", "Step Explosion"],
        state: `${n}-state BB(${n}) = ${bb.toLocaleString()} steps`,
        title: "Universal Computation Limits",
        body: "A finite transition table with unbounded tape achieves universal Turing equivalence.",
        sum: `n=${n},BB=${bb}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-halting-undecidability-diag",
    title: "Cantor Diagonalization & Halting Undecidability",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Theory of Computation",
    equation: "H(P, P) = Halt ⇒ Loop  ·  Loop ⇒ Halt (⊥)",
    summary:
      "Walk through the self-referential diagonalization matrix proving no general analyzer can decide halting for all programs.",
    keyTakeaway:
      "Static analyzers must conservatively approximate runtime properties (Rice’s Theorem) because exact halting is undecidable.",
    scene: "logic_circuit",
    c1: ["Diagonal Index i", 1, 16, 1, "prog", 6],
    c2: ["Timeout Cutoff", 10, 1000, 10, "steps", 200],
    calc: (idx, cutoff) => {
      return {
        m: [
          ["Self-Flip Cell", `D(${idx},${idx})`, "inverted"],
          ["Decider Result", "Contradiction ⊥", ""],
          ["Bounded Step Check", `Decidable ≤ ${cutoff}`, "steps"],
          ["Rice Theorem", "Non-Trivial Undecidable", ""],
        ],
        r1: idx / 16,
        r2: cutoff / 1000,
        curve: (x) => x,
        axes: ["Program Index", "Diagonal"],
        state: `Cell (${idx},${idx}) flipped -> contradiction`,
        title: "Limits of Static Verification",
        body: "Bounding execution steps makes bounded halting decidable, but unbounded general halting remains impossible.",
        sum: `idx=${idx},cut=${cutoff}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-lambda-calculus-beta-reduce",
    title: "Lambda Calculus β-Reduction & Evaluation Strategy",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Programming Languages",
    equation: "(λx. M) N  →_β  M[x := N]",
    summary:
      "Compare Eager (Call-by-Value) versus Lazy (Call-by-Need) expression reductions across nested abstractions.",
    keyTakeaway:
      "Call-by-need memoizes thunks so unused arguments evaluate zero times and shared arguments evaluate at most once.",
    scene: "algorithm_array",
    c1: ["Nesting Depth", 1, 10, 1, "λs", 4],
    c2: ["Shared Args", 1, 6, 1, "refs", 3],
    mode: ["Lazy (Call-by-Need)", "Eager (Call-by-Value)"],
    calc: (depth, refs, _, m) => {
      const steps = m === "a" ? depth + 1 : depth * refs;
      return {
        m: [
          ["β-Reduction Steps", `${steps}`, "evals"],
          ["Unused Arg Work", m === "a" ? "0 (Skipped)" : "Evaluated", ""],
          ["Memoization", m === "a" ? "Thunk Cached" : "Strict Value", ""],
          ["Church Equivalence", "Turing Complete", ""],
        ],
        r1: Math.min(1, steps / 40),
        r2: depth / 10,
        curve: (x) => (m === "a" ? x * 0.4 : x),
        axes: ["Nesting", "Reductions"],
        state: `${m === "a" ? "Lazy" : "Eager"}: ${steps} reductions`,
        title: "Pure Functional Substitution",
        body: "Every modern closure, map/filter pipeline, and functional language builds directly on Church’s lambda calculus.",
        sum: `steps=${steps}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-ssa-register-graph-color",
    title: "SSA Form & Graph-Coloring Register Allocation",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Compiler Back-End",
    equation: "Chromatic χ(G) ≤ K_regs ⇒ Zero RAM Spills",
    summary:
      "Assign live program variables to physical CPU registers using interference graph coloring and inspect stack spill thresholds.",
    keyTakeaway:
      "Whenever overlapping live variables exceed available CPU registers K, the compiler spills excess variables to stack RAM.",
    scene: "network_graph",
    c1: ["Live Variables", 4, 32, 1, "vars", 14],
    c2: ["CPU Registers (K)", 4, 32, 2, "regs", 16],
    calc: (vars, k) => {
      const maxClique = Math.max(2, Math.round(vars * 0.65));
      const spills = Math.max(0, maxClique - k);
      return {
        m: [
          ["Active Interference", `${maxClique}`, "clique"],
          ["CPU Registers (K)", `${k}`, "regs"],
          ["Stack Spills", `${spills}`, "vars"],
          ["Status", spills === 0 ? "All In-Register" : "Stack Spill Cost", ""],
        ],
        r1: Math.min(1, maxClique / k),
        r2: spills / 16,
        curve: (x) => Math.max(0, (maxClique - (4 + x * 28)) / 20),
        axes: ["Registers K", "Spills"],
        state: `${maxClique} live vs ${k} regs -> ${spills} spills`,
        title: "Chaitin–Briggs Graph Coloring",
        body: "RISC architectures with 32 general registers avoid stack spills far better than 8-register legacy ISAs.",
        sum: `live=${maxClique},spills=${spills}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-jit-warmup-tier-compile",
    title: "Interpreter vs. Tiered JIT Compilation Throughput",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Language VMs",
    equation: "T_total = T_compile + N_calls × T_native",
    summary:
      "Observe the break-even call count where JIT machine-code compilation overtakes zero-warmup bytecode interpretation.",
    keyTakeaway:
      "Hotspot/V8 VMs start interpreting immediately, then JIT-compile only hot functions past ~1,000 invocations.",
    scene: "memory_cpu",
    c1: ["Loop Calls (×100)", 1, 100, 1, "×100", 25],
    c2: ["JIT Compile Cost", 1, 20, 1, "ms", 5],
    calc: (calls100, jitMs) => {
      const calls = calls100 * 100;
      const interpMs = calls * 0.004;
      const jitTotalMs = jitMs + calls * 0.00025;
      return {
        m: [
          ["JIT Total Time", jitTotalMs.toFixed(1), "ms"],
          ["Interpreter Time", interpMs.toFixed(1), "ms"],
          ["Break-Even Calls", `${Math.round(jitMs / 0.00375)}`, "calls"],
          ["Winner", jitTotalMs < interpMs ? "JIT Compiled" : "Interpreter", ""],
        ],
        r1: Math.min(1, jitTotalMs / 40),
        r2: Math.min(1, interpMs / 40),
        curve: (x) => Math.min(1, (jitMs + x * 10000 * 0.00025) / 40),
        axes: ["Calls", "JIT Time"],
        state: `${calls} calls: JIT ${jitTotalMs.toFixed(1)}ms vs Int ${interpMs.toFixed(1)}ms`,
        title: "Profile-Guided Tiering",
        body: "Tiered execution skips costly optimization on cold startup paths while turning hot loops into native machine speed.",
        sum: `jit=${jitTotalMs.toFixed(1)},int=${interpMs.toFixed(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-gradient-descent-learning-rate",
    title: "Gradient Descent Learning Rate & Convergence",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Machine Learning",
    equation: "θ_{t+1} = θ_t − η ∇L(θ_t)",
    summary:
      "Tune learning rate η to navigate between sluggish under-stepping, smooth minimum convergence, and explosive divergence.",
    keyTakeaway:
      "Learning rates exceeding 2 / L_smooth cause gradient steps to overshoot the valley walls and diverge exponentially.",
    scene: "cartesian_plot",
    c1: ["Learning Rate (η)", 0.02, 1.15, 0.02, "η", 0.25],
    c2: ["Gradient Steps", 5, 40, 1, "epochs", 15],
    calc: (eta, steps) => {
      // Loss f(x) = x^2 -> grad = 2x -> factor = |1 - 2*eta|
      const factor = Math.abs(1 - 2 * eta);
      const residual = Math.pow(factor, steps);
      const regime =
        eta >= 1.0
          ? "Diverging!"
          : eta > 0.5
            ? "Oscillating"
            : eta < 0.08
              ? "Slow Crawl"
              : "Optimal Decay";
      return {
        m: [
          ["Residual Loss", residual > 10 ? residual.toExponential(1) : residual.toFixed(4), ""],
          ["Step Factor", factor.toFixed(2), "|1−2η|"],
          ["Behavior", regime, ""],
          ["Steps", `${steps}`, "epochs"],
        ],
        r1: Math.min(1, eta / 1.15),
        r2: Math.min(1, residual),
        curve: (x) => Math.min(1, Math.pow(factor, x * steps)),
        axes: ["Epoch", "Loss"],
        state: `η=${eta.toFixed(2)} -> ${regime}`,
        title: "Stepping Down the Loss Surface",
        body: "Cosine annealing and Adam adapt step sizes dynamically across steep and flat curvature directions.",
        sum: `eta=${eta.toFixed(2)},loss=${residual.toFixed(3)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-bias-variance-overfitting",
    title: "ML Bias–Variance Trade-Off & Overfitting",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Statistical Learning",
    equation: "Error = Bias² + Variance + σ²_noise",
    summary:
      "Sweep polynomial model capacity from rigid underfitting to noisy overfitting to spot the generalization sweet spot.",
    keyTakeaway:
      "Validation error hits a U-shaped minimum where rising variance balances falling bias.",
    scene: "stats_prob",
    c1: ["Model Degree (d)", 1, 15, 1, "deg", 4],
    c2: ["Training Samples", 20, 500, 20, "pts", 120],
    calc: (d, n) => {
      const bias2 = 0.85 * Math.exp(-d * 0.45);
      const variance = (d * 1.4) / Math.sqrt(n);
      const totalErr = bias2 + variance + 0.06;
      return {
        m: [
          ["Validation Error", totalErr.toFixed(3), "MSE"],
          ["Bias²", bias2.toFixed(3), ""],
          ["Variance", variance.toFixed(3), ""],
          [
            "Fit Regime",
            d <= 2 ? "Underfitting" : variance > bias2 * 2 ? "Overfitting" : "Balanced",
            "",
          ],
        ],
        r1: d / 15,
        r2: Math.min(1, totalErr / 1.5),
        curve: (x) =>
          Math.min(1, 0.85 * Math.exp(-(1 + x * 14) * 0.45) + ((1 + x * 14) * 1.4) / Math.sqrt(n)),
        axes: ["Complexity d", "Val Error"],
        state: `Deg ${d} -> Bias² ${bias2.toFixed(2)} + Var ${variance.toFixed(2)}`,
        title: "Generalization U-Curve",
        body: "Adding more training data or L2 regularization suppresses high-degree variance spikes.",
        sum: `d=${d},err=${totalErr.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-logistic-sigmoid-crossentropy",
    title: "Logistic Sigmoid Probability & Cross-Entropy Loss",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Classification ML",
    equation: "σ(z) = 1 / (1 + e^(−z))  ·  L = −y log p − (1−y) log(1−p)",
    summary:
      "Inspect sigmoid probability saturation and binary cross-entropy penalty when true labels disagree with confident logits.",
    keyTakeaway:
      "Log-loss penalizes confident wrong predictions heavily, driving sharp linear decision boundaries cleanly.",
    scene: "cartesian_plot",
    c1: ["Raw Logit (z)", -6, 6, 0.25, "z", 1.5],
    c2: ["True Class y", 0, 1, 1, "label", 1],
    calc: (z, y) => {
      const p = 1 / (1 + Math.exp(-z));
      const loss = -(y * Math.log(Math.max(1e-6, p)) + (1 - y) * Math.log(Math.max(1e-6, 1 - p)));
      return {
        m: [
          ["Predicted P(y=1)", `${(p * 100).toFixed(1)}%`, ""],
          ["Cross-Entropy", loss.toFixed(3), "nats"],
          ["Prediction", p >= 0.5 ? "Class 1" : "Class 0", ""],
          ["Correct?", (p >= 0.5 ? 1 : 0) === y ? "YES" : "NO", ""],
        ],
        r1: p,
        r2: Math.min(1, loss / 6),
        curve: (x) => 1 / (1 + Math.exp(-(-6 + x * 12))),
        axes: ["Logit z", "σ(z)"],
        state: `z=${z.toFixed(1)} -> p=${p.toFixed(2)}, loss=${loss.toFixed(2)}`,
        title: "Log-Odds Calibration",
        body: "At z=0, predicted probability sits at 0.50; confident wrong predictions drive loss steeply upward.",
        sum: `z=${z},p=${p.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-svm-margin-kernel-gamma",
    title: "Support Vector Machine Margin & RBF Kernel Width",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Kernel Methods",
    equation: "K(x, x′) = exp(−γ ‖x − x′‖²)",
    summary:
      "Tune regularization C and RBF kernel sharpness γ to trade wide smooth margins against tight island decision boundaries.",
    keyTakeaway:
      "Excessively large γ turns each training point into a narrow island, memorising noise rather than separating classes.",
    scene: "cartesian_plot",
    c1: ["RBF Gamma (γ)", 0.1, 10, 0.2, "γ", 1.2],
    c2: ["Penalty C", 0.1, 20, 0.5, "C", 2.0],
    calc: (gamma, c) => {
      const margin = 1 / Math.sqrt(gamma * c);
      const svPct = Math.min(92, Math.round(12 + gamma * 6.5));
      return {
        m: [
          ["Margin Width", margin.toFixed(2), "units"],
          ["Support Vectors", `${svPct}%`, "data"],
          ["Boundary", gamma > 5 ? "Overfit Islands" : "Smooth Margin", ""],
          ["Soft Penalty C", c.toFixed(1), ""],
        ],
        r1: Math.min(1, margin),
        r2: svPct / 100,
        curve: (x) => Math.exp(-gamma * x * x * 2),
        axes: ["Distance", "RBF K(r)"],
        state: `γ=${gamma.toFixed(1)} -> Margin ${margin.toFixed(2)}`,
        title: "Maximum-Margin Hyperplanes",
        body: "Only points touching or violating the margin (support vectors) determine the final classifier.",
        sum: `gamma=${gamma.toFixed(1)},m=${margin.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-kmeans-cluster-inertia",
    title: "K-Means Clustering Inertia & Elbow Selection",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Unsupervised ML",
    equation: "Inertia J = Σ_j Σ_{x ∈ C_j} ‖x − μ_j‖²",
    summary:
      "Vary cluster count K to spot the Elbow Point where inertia drops flatten into diminishing returns.",
    keyTakeaway:
      "K-means++ smart centroid seeding avoids trapped local minima and speeds Lloyd iteration convergence.",
    scene: "stats_prob",
    c1: ["Clusters (K)", 1, 12, 1, "clusters", 4],
    c2: ["Data Spread (σ)", 0.5, 4.0, 0.25, "σ", 1.5],
    calc: (k, sig) => {
      const inertia = (sig * sig * 400) / Math.pow(k, 0.85);
      return {
        m: [
          ["Total Inertia J", inertia.toFixed(1), "SSE"],
          ["Clusters (K)", `${k}`, ""],
          [
            "Advice",
            k === 4 || k === 5 ? "Near Elbow" : k < 3 ? "Under-Segmented" : "Over-Split",
            "",
          ],
          ["Complexity", "O(n·K·d·iters)", ""],
        ],
        r1: k / 12,
        r2: Math.min(1, inertia / 1200),
        curve: (x) => 1 / Math.pow(1 + x * 11, 0.85),
        axes: ["Clusters K", "Inertia"],
        state: `K=${k} -> Inertia ${inertia.toFixed(1)}`,
        title: "Centroid Assignment Convergence",
        body: "Inertia strictly decreases as K grows toward N, so elbow curvature or silhouette scores pick true structure.",
        sum: `K=${k},J=${inertia.toFixed(0)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-pca-variance-dimensionality",
    title: "PCA Dimensionality Reduction & Variance Retained",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Linear ML",
    equation: "Z = X · W_k  ·  Ratio = Σ_{i=1}^k λ_i / Σ λ_j",
    summary:
      "Project correlated high-dimensional features onto top k orthogonal principal eigenvectors while retaining signal variance.",
    keyTakeaway:
      "Standardizing features (zero mean, unit variance) before SVD ensures large-unit columns do not dominate PCA.",
    scene: "stats_prob",
    c1: ["Components Kept (k)", 1, 20, 1, "PCs", 4],
    c2: ["Feature Correlation", 10, 95, 5, "%", 75],
    calc: (k, corr) => {
      const decay = 0.15 + (corr / 100) * 0.55;
      const retained = Math.min(99.9, (1 - Math.exp(-k * decay)) * 100);
      return {
        m: [
          ["Variance Retained", `${retained.toFixed(1)}%`, ""],
          ["Compression (20→k)", `${(20 / k).toFixed(1)}×`, ""],
          ["Components Kept", `${k} / 20`, "axes"],
          ["Orthogonal", "λ_i Sorted", ""],
        ],
        r1: retained / 100,
        r2: k / 20,
        curve: (x) => 1 - Math.exp(-(1 + x * 19) * decay),
        axes: ["Components k", "Cumul Var"],
        state: `${k} PCs retain ${retained.toFixed(1)}% variance`,
        title: "Eigen-Spectrum Compression",
        body: "Strongly correlated sensor/pixel datasets pack 95% of information into just a handful of top components.",
        sum: `k=${k},var=${retained.toFixed(1)}%`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-perceptron-backprop-vanishing",
    title: "Deep Backpropagation & Vanishing Gradients",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Deep Learning",
    equation: "‖∇_1‖ ≈ ‖∇_L‖ · (g′)^L",
    summary:
      "Contrast Sigmoid (max slope 0.25) versus ReLU/Residual skip paths across deep network layer stacks.",
    keyTakeaway:
      "Multiplying 0.25 slopes across 12 sigmoid layers shrinks early gradients by 4^12 ≈ 16 million×; ReLU & ResNets cure it.",
    scene: "memory_cpu",
    c1: ["Network Depth (L)", 2, 24, 1, "layers", 10],
    c2: ["Weight Scale", 0.6, 1.4, 0.05, "σ_w", 1.0],
    mode: ["ReLU + Residual", "Sigmoid Chain"],
    calc: (L, w, _, m) => {
      const gradRatio = m === "a" ? Math.min(2, Math.pow(w, L * 0.25)) : Math.pow(0.25 * w, L);
      return {
        m: [
          [
            "Layer-1 Grad Scale",
            gradRatio < 0.001 ? gradRatio.toExponential(1) : gradRatio.toFixed(3),
            "",
          ],
          ["Depth (L)", `${L}`, "layers"],
          [
            "Gradient Flow",
            gradRatio < 1e-3 ? "VANISHED!" : gradRatio > 1.8 ? "Exploding" : "Healthy",
            "",
          ],
          ["Activation", m === "a" ? "ReLU (slope 1)" : "Sigmoid (≤0.25)", ""],
        ],
        r1: Math.min(1, Math.max(0.04, gradRatio)),
        r2: L / 24,
        curve: (x) => (m === "a" ? 0.85 : Math.pow(0.25 * w, 1 + x * 15)),
        axes: ["Layer Depth", "Grad Norm"],
        state: `L=${L}: grad = ${gradRatio < 0.001 ? gradRatio.toExponential(1) : gradRatio.toFixed(2)}`,
        title: "Chain-Rule Signal Attenuation",
        body: "Skip connections (x + F(x)) create an identity gradient highway straight back to early layers.",
        sum: `L=${L},grad=${gradRatio.toExponential(1)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-cnn-receptive-field-stride",
    title: "CNN Convolution Output Size, Stride & Padding",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Computer Vision",
    equation: "O = ⌊(W − K + 2P) / S⌋ + 1",
    summary:
      "Compute spatial feature-map resolution, receptive field reach, and FLOPs across kernel size, stride, and padding.",
    keyTakeaway:
      "Stacking two 3×3 convolutions achieves a 5×5 receptive field with 28% fewer parameters than one 5×5 kernel.",
    scene: "algorithm_array",
    c1: ["Input Width (W)", 16, 224, 16, "px", 64],
    c2: ["Kernel / Stride", 1, 4, 1, "S", 2],
    c3: ["Kernel Size (K)", 3, 7, 2, "px", 3],
    calc: (w, s, k) => {
      const pad = Math.floor(k / 2);
      const out = Math.floor((w - k + 2 * pad) / s) + 1;
      const params = k * k * 64;
      return {
        m: [
          ["Output Map", `${out}×${out}`, "px"],
          ["Same-Pad (P)", `${pad}`, "px"],
          ["Params / 64ch", `${params}`, "weights"],
          ["Downsample", `${s}×`, "stride"],
        ],
        r1: out / 224,
        r2: k / 7,
        curve: (x) => (Math.floor((w - k + 2 * pad) / (1 + x * 3)) + 1) / w,
        axes: ["Stride S", "Output W"],
        state: `${w}px, K=${k}, S=${s} -> ${out}×${out}`,
        title: "Spatial Hierarchy & Parameter Sharing",
        body: "Small 3×3 kernels stacked across depth capture wide context efficiently with shared translational filters.",
        sum: `out=${out}x${out}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-transformer-self-attention",
    title: "Transformer Self-Attention & Quadratic Context Cost",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Foundation Models",
    equation: "Attn(Q,K,V) = softmax(QK^T / √d_k) V  ·  O(N² d)",
    summary:
      "Explore why attention memory scales quadratically with context token length N and why scaling by √d_k stabilizes softmax.",
    keyTakeaway:
      "Doubling prompt context length quadruples raw N×N attention matrices—driving FlashAttention & sliding-window innovations.",
    scene: "memory_cpu",
    c1: ["Context Tokens (N)", 512, 32768, 512, "tokens", 4096],
    c2: ["Attention Heads", 4, 64, 4, "heads", 32],
    calc: (n, heads) => {
      const attnGb = (heads * n * n * 2) / (1024 * 1024 * 1024);
      const flopsT = (4 * n * n * 128 * heads) / 1e12;
      return {
        m: [
          ["Naive Attn Matrix", `${attnGb.toFixed(2)}`, "GB"],
          ["FlashAttn Tile RAM", "< 0.02", "GB (SRAM)"],
          ["Prefill Compute", flopsT.toFixed(2), "TFLOPs"],
          ["Heads / d_k", `${heads} × 128`, ""],
        ],
        r1: Math.min(1, n / 32768),
        r2: Math.min(1, attnGb / 8),
        curve: (x) => Math.pow(x, 2),
        axes: ["Context N", "O(N²) Cost"],
        state: `N=${n}: ${attnGb.toFixed(2)} GB naive vs tiled SRAM`,
        title: "Quadratic Matrix vs. IO-Aware Tiling",
        body: "FlashAttention streams QKV tiles inside GPU SRAM to compute exact attention without materializing the N² matrix in HBM.",
        sum: `N=${n},GB=${attnGb.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-kv-cache-llm-quantization",
    title: "Offline LLM Quantization & KV-Cache VRAM Budget",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Edge AI Systems",
    equation: "VRAM = Weights_Bytes + 2 · L · H · d · N_ctx · B_kv",
    summary:
      "Size weights (FP16 vs. INT8 vs. 4-bit) and context window length to fit lightweight offline AI models into local RAM/VRAM.",
    keyTakeaway:
      "4-bit weight quantization shrinks a 3B–7B model ~4× into laptop/edge RAM with minimal perplexity loss.",
    scene: "memory_cpu",
    c1: ["Model Params (B)", 1, 14, 1, "B", 3],
    c2: ["Quantization", 4, 16, 4, "bit", 4],
    c3: ["Context Length", 512, 16384, 512, "tokens", 4096],
    calc: (paramsB, qBits, ctx) => {
      const bitWidth = qBits <= 4 ? 4 : qBits <= 8 ? 8 : 16;
      const weightsGb = (paramsB * 1e9 * (bitWidth / 8)) / 1024 ** 3;
      const kvGb = (2 * 28 * 8 * 128 * ctx * 2) / 1024 ** 3;
      const totalGb = weightsGb + kvGb;
      return {
        m: [
          ["Weights Memory", `${weightsGb.toFixed(2)}`, "GB"],
          ["KV Cache VRAM", `${kvGb.toFixed(2)}`, "GB"],
          ["Total Footprint", `${totalGb.toFixed(2)}`, "GB"],
          ["Precision", `${bitWidth}-bit`, ""],
        ],
        r1: Math.min(1, totalGb / 24),
        r2: bitWidth / 16,
        curve: (x) => (paramsB * (x * 16)) / 8 / 28,
        axes: ["Bit Width", "RAM GB"],
        state: `${paramsB}B @ ${bitWidth}-bit = ${totalGb.toFixed(2)} GB total`,
        title: "Deploying Local Lightweight Models",
        body: "4-bit quantization plus Grouped-Query Attention (GQA) lets capable AI mentors run completely offline on consumer devices.",
        sum: `${paramsB}B,${bitWidth}b=${totalGb.toFixed(1)}GB`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-q-learning-epsilon-greedy",
    title: "Reinforcement Learning Q-Table & ε-Greedy Policy",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Reinforcement Learning",
    equation: "Q(s,a) ← Q + α [r + γ max Q(s′,a′) − Q]",
    summary:
      "Balance exploration rate ε and discount factor γ so agents discover optimal long-term rewards instead of myopic shortcuts.",
    keyTakeaway:
      "High discount γ values future long-horizon payoffs; decaying ε shifts smoothly from exploration to exploitation.",
    scene: "network_graph",
    c1: ["Discount Factor (γ)", 0.1, 0.99, 0.05, "γ", 0.9],
    c2: ["Explore Rate (ε)", 0.0, 0.8, 0.05, "ε", 0.15],
    calc: (gamma, eps) => {
      const horizon = Math.round(1 / (1 - gamma));
      const exploitPct = Math.round((1 - eps) * 100);
      return {
        m: [
          ["Effective Horizon", `${horizon}`, "steps"],
          ["Exploit Share", `${exploitPct}%`, "greedy"],
          ["Explore Share", `${Math.round(eps * 100)}%`, "random"],
          ["Policy Bias", gamma > 0.8 ? "Long-Term Plan" : "Short-Sighted", ""],
        ],
        r1: gamma,
        r2: 1 - eps,
        curve: (x) => Math.pow(gamma, x * 20),
        axes: ["Future Steps", "Reward Weight"],
        state: `γ=${gamma.toFixed(2)} (${horizon} steps) · ${exploitPct}% exploit`,
        title: "Bellman Value Propagation",
        body: "Each temporal-difference update pulls expected state-action values closer to observed discounted returns.",
        sum: `gamma=${gamma.toFixed(2)},eps=${eps.toFixed(2)}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-monte-carlo-tree-search",
    title: "Monte Carlo Tree Search (MCTS) UCB1 Balance",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Game AI Search",
    equation: "UCB1 = (W_i / n_i) + c √(ln N / n_i)",
    summary:
      "Tune exploration constant c to balance exploiting high-win-rate game moves against sampling unvisited branches.",
    keyTakeaway:
      "UCB1 focuses simulation compute on promising move lines while guaranteeing every branch is eventually revisited.",
    scene: "network_graph",
    c1: ["Exploration c", 0.2, 3.0, 0.1, "c", 1.4],
    c2: ["Rollout Budget", 100, 5000, 100, "sims", 1200],
    calc: (c, budget) => {
      const bonus = c * Math.sqrt(Math.log(budget) / 20);
      return {
        m: [
          ["Explore Bonus", `+${bonus.toFixed(2)}`, "UCB"],
          ["Rollouts / Move", budget.toLocaleString(), "sims"],
          ["UCT Focus", c < 0.8 ? "Narrow Deep" : c > 2 ? "Wide Shallow" : "Balanced √2", ""],
          ["Branching Resilience", "Anytime Algo", ""],
        ],
        r1: Math.min(1, c / 3),
        r2: Math.min(1, budget / 5000),
        curve: (x) => c * Math.sqrt(Math.log(budget) / (1 + x * 100)),
        axes: ["Node Visits n_i", "UCB Bonus"],
        state: `c=${c.toFixed(1)} · ${budget} rollouts`,
        title: "Upper Confidence Bounds on Trees",
        body: "Combined with neural value priors, MCTS masters vast search spaces like Go without brute-force evaluation.",
        sum: `c=${c.toFixed(1)},sims=${budget}`,
      };
    },
  }),
  buildScaleSpec({
    id: "cs-quantum-qubit-grover-search",
    title: "Quantum Superposition & Grover's √N Search",
    discipline: "Computer Science",
    level: "University / Open",
    subfield: "Quantum Computing",
    equation: "State Space = 2^q  ·  Grover Queries ≈ (π/4) √N",
    summary:
      "Compare classical O(N) unstructured lookup against quadratic O(√N) amplitude amplification on q entangled qubits.",
    keyTakeaway:
      "30 qubits span over a billion basis amplitudes in parallel, reducing a 1-billion-item search to ~25,000 Grover steps.",
    scene: "wave_optics",
    c1: ["Qubits (q)", 4, 30, 1, "qubits", 16],
    c2: ["Gate Error (‰)", 0.1, 10, 0.2, "‰", 1.0],
    calc: (q, err) => {
      const n = Math.pow(2, q);
      const grover = Math.round((Math.PI / 4) * Math.sqrt(n));
      const fidelity = Math.max(0, Math.exp(-(grover * err) / 2000) * 100);
      return {
        m: [
          ["Hilbert States (2^q)", n >= 1e6 ? n.toExponential(2) : n.toLocaleString(), ""],
          ["Grover Steps", grover.toLocaleString(), "√N"],
          [
            "Classical Avg",
            n / 2 >= 1e6 ? (n / 2).toExponential(2) : (n / 2).toLocaleString(),
            "N/2",
          ],
          ["Est. Fidelity", `${fidelity.toFixed(1)}%`, ""],
        ],
        r1: q / 30,
        r2: fidelity / 100,
        curve: (x) => Math.sqrt(Math.pow(2, 4 + x * 20)) / 4096,
        axes: ["Qubits q", "√N Queries"],
        state: `${q} qubits -> ${grover.toLocaleString()} Grover steps`,
        title: "Amplitude Amplification vs. Decoherence",
        body: "Quantum gates rotate state vectors coherently, but noise errors limit practical circuit depth without error correction.",
        sum: `q=${q},steps=${grover}`,
      };
    },
  }),
];
