import { useState, useEffect, useRef } from "react";

const EMOJIS = ["💀", "😭", "🔥", "💅", "😮‍💨", "🫠", "😐", "☠️", "🤡", "😤"];
const TAGS = ["not okay", "design crime", "mid", "actually insane", "why", "the audacity", "say less", "oof"];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function NoiseOverlay() {
  return (
    <div style={{
      position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E")`,
      opacity: 0.5,
    }} />
  );
}

function MarqueeBar() {
  const text = "DESIGN ROAST MACHINE • ur website called • it wants therapy • no thoughts head empty • bestie what is this • ";
  return (
    <div style={{
      background: "#ffe500", color: "#000", overflow: "hidden",
      borderBottom: "2px solid #000", padding: "8px 0",
      fontFamily: "'Courier New', monospace", fontWeight: 700,
      fontSize: 13, letterSpacing: "0.05em", whiteSpace: "nowrap",
    }}>
      <div style={{
        display: "inline-block",
        animation: "marquee 18s linear infinite",
      }}>
        {text.repeat(6)}
      </div>
    </div>
  );
}

function RoastCard({ joke, index, tag, emoji }) {
  const [copied, setCopied] = useState(false);
  const colors = ["#ffe500", "#ff3cac", "#00f5d4", "#ff6b35", "#a8ff3e"];
  const accent = colors[index % colors.length];

  const handleCopy = () => {
    navigator.clipboard.writeText(`${emoji} ${joke}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div style={{
      background: "#0d0d0d",
      border: `2px solid ${accent}`,
      padding: "24px 24px 20px",
      position: "relative",
      animation: `popIn 0.4s cubic-bezier(0.34,1.56,0.64,1) ${index * 0.1}s both`,
      boxShadow: `4px 4px 0px ${accent}`,
    }}>
      {/* tag pill */}
      <div style={{
        display: "inline-block",
        background: accent, color: "#000",
        fontFamily: "'Courier New', monospace",
        fontWeight: 700, fontSize: 10,
        letterSpacing: "0.15em", textTransform: "uppercase",
        padding: "3px 10px", marginBottom: 14,
      }}>
        #{tag}
      </div>

      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <span style={{ fontSize: 28, lineHeight: 1, flexShrink: 0 }}>{emoji}</span>
        <p style={{
          fontFamily: "'Courier New', monospace",
          fontSize: 16, lineHeight: 1.65,
          color: "#f0f0f0", margin: 0, flex: 1,
          fontWeight: 400,
        }}>
          {joke}
        </p>
      </div>

      <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={handleCopy}
          style={{
            background: "transparent",
            border: `1px solid ${copied ? "#a8ff3e" : "#333"}`,
            color: copied ? "#a8ff3e" : "#555",
            fontFamily: "'Courier New', monospace",
            fontSize: 11, letterSpacing: "0.1em",
            padding: "5px 12px", cursor: "pointer",
            transition: "all 0.15s",
          }}
        >
          {copied ? "✓ copied" : "copy"}
        </button>
      </div>
    </div>
  );
}

function ScoreBar({ label, score, color }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontFamily: "'Courier New', monospace", fontSize: 12, color: "#aaa", letterSpacing: "0.1em" }}>{label}</span>
        <span style={{ fontFamily: "'Courier New', monospace", fontSize: 12, color, fontWeight: 700 }}>{score}/10</span>
      </div>
      <div style={{ height: 6, background: "#1a1a1a", position: "relative" }}>
        <div style={{
          height: "100%", background: color, width: `${score * 10}%`,
          transition: "width 1s cubic-bezier(0.34,1.56,0.64,1)",
        }} />
      </div>
    </div>
  );
}

export default function RoastMachine() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState("idle"); // idle | fetching | roasting | done
  const inputRef = useRef(null);

  const phaseMessages = [
    "scanning the crime scene...",
    "oh no. oh no no no.",
    "writing the intervention letter...",
    "adding salt to taste...",
    "almost done being horrified...",
  ];
  const [phaseMsg, setPhaseMsg] = useState(0);

  useEffect(() => {
    let interval;
    if (loading) {
      interval = setInterval(() => {
        setPhaseMsg(p => (p + 1) % phaseMessages.length);
      }, 1400);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleRoast = async () => {
    let cleanUrl = url.trim();
    if (!cleanUrl) return;
    if (!cleanUrl.startsWith("http")) cleanUrl = "https://" + cleanUrl;

    setLoading(true);
    setError("");
    setResult(null);
    setPhaseMsg(0);

    const systemPrompt = `You are a brutally funny Gen Z design critic. You roast websites and product designs with dry, specific, punchy humour. Think: extremely online, terminally aware of design trends, zero patience for corporate nonsense or lazy UI decisions.

Your roasts are:
- SHORT and punchy (1-3 sentences max per joke)
- Extremely specific to what's described — never generic
- Written like a funny tweet, not a design review
- Devastating but in a "we're laughing WITH you" way (mostly)
- Use lowercase casually, no need for perfect grammar
- Reference real design/web culture when relevant (Bootstrap vibes, Figma template energy, etc.)

You also give a vibes-based scorecard out of 10 for: Visual Design, UX, Branding, Copywriting, Overall Cringe.

Respond ONLY with valid JSON. No markdown, no preamble. Exact format:
{
  "siteName": "name of the site",
  "verdict": "one devastating sentence summary (max 15 words)",
  "roasts": ["joke1", "joke2", "joke3", "joke4", "joke5"],
  "scores": {
    "visualDesign": 4,
    "ux": 6,
    "branding": 3,
    "copywriting": 5,
    "overallCringe": 8
  },
  "finalVerdict": "short savage closing line, like ending a roast set"
}`;

    const userPrompt = `Here is the full scraped content of the website at ${cleanUrl}. Roast it.

Please analyze: the overall design language, copy/messaging, UX choices, branding, navigation, any standout bad decisions, and anything that's unintentionally hilarious.

SCRAPED CONTENT:
{{CONTENT}}

Now roast it like you've never roasted anything before.`;

    try {
      // Step 1: fetch the website via Claude's web_search / fetch capability
      // We'll ask Claude to fetch AND roast in one call using the web search tool
      const fetchAndRoastPrompt = `Go to this URL and read its content: ${cleanUrl}

Then roast the website's design, branding, UX, and copy.

${systemPrompt}

Return ONLY the JSON. The URL to analyze: ${cleanUrl}`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
          ...(import.meta.env.VITE_ANTHROPIC_API_KEY && {
            "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          }),
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1200,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          system: systemPrompt,
          messages: [{
            role: "user",
            content: `Fetch and analyze this website, then roast it: ${cleanUrl}

Search for "${cleanUrl}" and read whatever you find about this site — its homepage content, design choices, copy, navigation, branding. Then write the roast JSON.`
          }]
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || `API error ${response.status}`);

      const rawText = data.content
        .filter(b => b.type === "text")
        .map(b => b.text)
        .join("");

      const clean = rawText.replace(/```json|```/g, "").trim();
      let parsed;
      try {
        const match = clean.match(/\{[\s\S]*\}/);
        parsed = JSON.parse(match ? match[0] : clean);
      } catch {
        throw new Error("the AI is also speechless. try again.");
      }

      setResult(parsed);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleRoast();
  };

  return (
    <div style={{
      background: "#080808",
      minHeight: "100vh",
      color: "#f0f0f0",
      position: "relative",
    }}>
      <NoiseOverlay />
      <MarqueeBar />

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* HERO */}
        <div style={{
          padding: "52px 28px 40px",
          maxWidth: 720, margin: "0 auto",
          textAlign: "center",
        }}>
          <div style={{
            fontFamily: "'Courier New', monospace",
            fontSize: 11, letterSpacing: "0.3em",
            textTransform: "uppercase", color: "#ffe500",
            marginBottom: 16,
          }}>
            ✦ free roasts ✦ no waiting room ✦ brutally honest ✦
          </div>

          <h1 style={{
            fontFamily: "'Courier New', monospace",
            fontWeight: 900,
            fontSize: "clamp(48px, 10vw, 88px)",
            lineHeight: 0.95,
            letterSpacing: "-0.02em",
            margin: "0 0 8px",
            textTransform: "uppercase",
          }}>
            <span style={{ color: "#ffe500" }}>ur site</span><br />
            <span style={{ color: "#fff", WebkitTextStroke: "1px #ffe500" }}>is cooked</span><br />
            <span style={{ color: "#ff3cac" }}>💀</span>
          </h1>

          <p style={{
            fontFamily: "'Courier New', monospace",
            fontSize: 14, color: "#888",
            marginTop: 20, lineHeight: 1.6,
            letterSpacing: "0.03em",
          }}>
            paste a url. we do the rest. no cap.
          </p>
        </div>

        {/* INPUT */}
        <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 28px 52px" }}>
          <div style={{
            display: "flex", gap: 0,
            border: "2px solid #ffe500",
            boxShadow: "6px 6px 0 #ffe500",
            background: "#0d0d0d",
          }}>
            <input
              ref={inputRef}
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="paste url here bestie..."
              style={{
                flex: 1, background: "transparent", border: "none",
                color: "#f0f0f0", fontFamily: "'Courier New', monospace",
                fontSize: 16, padding: "18px 20px", outline: "none",
                letterSpacing: "0.02em",
              }}
            />
            <button
              onClick={handleRoast}
              disabled={loading || !url.trim()}
              style={{
                background: loading ? "#1a1a1a" : "#ffe500",
                border: "none", borderLeft: "2px solid #ffe500",
                color: "#000", fontFamily: "'Courier New', monospace",
                fontWeight: 900, fontSize: 14,
                letterSpacing: "0.1em", textTransform: "uppercase",
                padding: "18px 28px", cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.15s", whiteSpace: "nowrap",
                opacity: loading ? 0.5 : 1,
              }}
            >
              {loading ? "..." : "roast it →"}
            </button>
          </div>

          {/* LOADING STATE */}
          {loading && (
            <div style={{
              marginTop: 32, textAlign: "center",
              fontFamily: "'Courier New', monospace",
              fontSize: 14, color: "#ff3cac",
              letterSpacing: "0.1em",
              animation: "fadeIn 0.3s ease",
            }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>👁️</div>
              {phaseMessages[phaseMsg]}
            </div>
          )}

          {/* ERROR */}
          {error && (
            <div style={{
              marginTop: 20,
              background: "rgba(255,60,172,0.1)",
              border: "1px solid #ff3cac",
              padding: "14px 18px",
              fontFamily: "'Courier New', monospace",
              fontSize: 13, color: "#ff3cac",
            }}>
              😬 {error}
            </div>
          )}

          {/* RESULTS */}
          {result && (
            <div style={{ marginTop: 48, animation: "fadeIn 0.5s ease" }}>

              {/* SITE NAME + VERDICT */}
              <div style={{
                borderBottom: "2px solid #1a1a1a",
                paddingBottom: 28, marginBottom: 32,
              }}>
                <div style={{
                  fontFamily: "'Courier New', monospace",
                  fontSize: 11, color: "#888",
                  letterSpacing: "0.2em", textTransform: "uppercase",
                  marginBottom: 8,
                }}>
                  patient:
                </div>
                <div style={{
                  fontFamily: "'Courier New', monospace",
                  fontSize: 28, fontWeight: 900,
                  color: "#ffe500", textTransform: "uppercase",
                  letterSpacing: "-0.01em", marginBottom: 12,
                }}>
                  {result.siteName}
                </div>
                <div style={{
                  fontFamily: "'Courier New', monospace",
                  fontSize: 18, color: "#ff3cac",
                  fontStyle: "italic", lineHeight: 1.4,
                }}>
                  "{result.verdict}"
                </div>
              </div>

              {/* SCORECARDS */}
              {result.scores && (
                <div style={{
                  background: "#0d0d0d",
                  border: "2px solid #1a1a1a",
                  padding: "24px",
                  marginBottom: 32,
                }}>
                  <div style={{
                    fontFamily: "'Courier New', monospace",
                    fontSize: 11, color: "#888",
                    letterSpacing: "0.2em", textTransform: "uppercase",
                    marginBottom: 20,
                  }}>
                    the diagnosis
                  </div>
                  <ScoreBar label="visual design" score={result.scores.visualDesign} color="#00f5d4" />
                  <ScoreBar label="ux" score={result.scores.ux} color="#a8ff3e" />
                  <ScoreBar label="branding" score={result.scores.branding} color="#ff6b35" />
                  <ScoreBar label="copywriting" score={result.scores.copywriting} color="#ff3cac" />
                  <ScoreBar label="overall cringe" score={result.scores.overallCringe} color="#ffe500" />
                </div>
              )}

              {/* ROAST CARDS */}
              <div style={{
                fontFamily: "'Courier New', monospace",
                fontSize: 11, color: "#888",
                letterSpacing: "0.2em", textTransform: "uppercase",
                marginBottom: 16,
              }}>
                the roast 🔥
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 32 }}>
                {result.roasts?.map((joke, i) => (
                  <RoastCard
                    key={i}
                    joke={joke}
                    index={i}
                    tag={randomFrom(TAGS)}
                    emoji={EMOJIS[i % EMOJIS.length]}
                  />
                ))}
              </div>

              {/* FINAL VERDICT */}
              {result.finalVerdict && (
                <div style={{
                  background: "#ffe500",
                  padding: "20px 24px",
                  marginTop: 8,
                }}>
                  <div style={{
                    fontFamily: "'Courier New', monospace",
                    fontSize: 11, color: "#000",
                    letterSpacing: "0.2em", textTransform: "uppercase",
                    marginBottom: 8, fontWeight: 700, opacity: 0.5,
                  }}>
                    closing statement
                  </div>
                  <p style={{
                    fontFamily: "'Courier New', monospace",
                    fontSize: 17, color: "#000",
                    margin: 0, fontWeight: 700,
                    lineHeight: 1.5,
                  }}>
                    {result.finalVerdict} 💀
                  </p>
                </div>
              )}

              {/* ROAST AGAIN */}
              <div style={{ marginTop: 32, textAlign: "center" }}>
                <button
                  onClick={() => { setResult(null); setUrl(""); setTimeout(() => inputRef.current?.focus(), 100); }}
                  style={{
                    background: "transparent",
                    border: "1px solid #444",
                    color: "#888",
                    fontFamily: "'Courier New', monospace",
                    fontSize: 12, letterSpacing: "0.15em",
                    padding: "10px 24px", cursor: "pointer",
                    textTransform: "uppercase",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={e => { e.target.style.borderColor = "#ff3cac"; e.target.style.color = "#ff3cac"; }}
                  onMouseLeave={e => { e.target.style.borderColor = "#444"; e.target.style.color = "#888"; }}
                >
                  roast another one →
                </button>
              </div>
            </div>
          )}

          {/* IDLE STATE */}
          {!result && !loading && (
            <div style={{
              marginTop: 48, textAlign: "center",
              fontFamily: "'Courier New', monospace",
              fontSize: 12, color: "#666",
              letterSpacing: "0.1em", lineHeight: 2,
            }}>
              works on any website • no sign up • completely free<br />
              we've seen worse. probably.
            </div>
          )}
        </div>
      </div>

      {/* FOOTER */}
      <div style={{
        borderTop: "1px solid #141414",
        padding: "28px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
        position: "relative", zIndex: 1,
      }}>
        <span style={{
          fontFamily: "'Courier New', monospace",
          fontSize: 12, color: "#666",
          letterSpacing: "0.1em",
        }}>
          cooked up by
        </span>
        <a
          href="https://x.com/binit_yml"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontFamily: "'Courier New', monospace",
            fontSize: 12, fontWeight: 700,
            color: "#ffe500",
            textDecoration: "none",
            letterSpacing: "0.1em",
            borderBottom: "1px solid transparent",
            transition: "border-color 0.15s",
            padding: "1px 0",
          }}
          onMouseEnter={e => e.currentTarget.style.borderBottomColor = "#ffe500"}
          onMouseLeave={e => e.currentTarget.style.borderBottomColor = "transparent"}
        >
          @binit_yml
        </a>
        <span style={{
          fontFamily: "'Courier New', monospace",
          fontSize: 12, color: "#666",
          letterSpacing: "0.1em",
        }}>
          💀
        </span>
      </div>

      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes popIn {
          from { opacity: 0; transform: scale(0.92) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        input::placeholder { color: #444; }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #080808; }
        ::-webkit-scrollbar-thumb { background: #ffe500; }
      `}</style>
    </div>
  );
}
