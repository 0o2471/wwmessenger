import { useEffect, useMemo, useState, type FormEvent } from "react";
import { login, register } from "../../services/auth.service";
import "./AuthPage.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CURSOR_RADIUS = 140;
const CURSOR_FADE_DISTANCE = 80;
const RANDOM_STAR_COUNT = 2000;
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function useScrambleText(target: string) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    let frame = 0;
    const totalFrames = Math.max(target.length, 2);
    let rafId = 0;

    const tick = () => {
      frame++;
      const progress = frame / totalFrames;
      const lockedCount = Math.floor(progress * target.length);

      const next = target
        .split("")
        .map((ch, idx) => {
          if (idx < lockedCount || ch === " ") return ch;
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        })
        .map((ch, idx) => (idx < lockedCount || ch === " " ? ch : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]))
        .join("");

      setDisplay(next);

      if (frame < totalFrames) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(tick);
  

    return () => cancelAnimationFrame(rafId);
  }, [target]);

  return display;
}

interface Star {
  x: number;
  y: number;
  r: number;
}

// Normalized (0..1) Northern Hemisphere constellations with magnitude-based radii
export const CONSTELLATIONS: Array<{
  stars: Array<[number, number, number]>; // [nx, ny, radius]
  edges: Array<[number, number]>;
}> = [
  // Ursa Major (Big Dipper)
  {
    stars: [
      [0.14, 0.22, 2.4],
      [0.19, 0.20, 2.2],
      [0.24, 0.22, 2.2],
      [0.29, 0.25, 1.9],
      [0.31, 0.32, 2.3],
      [0.38, 0.30, 2.4],
      [0.37, 0.23, 2.5],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  // Ursa Minor (Little Dipper) & Polaris
  {
    stars: [
      [0.48, 0.08, 2.8], // Polaris
      [0.45, 0.13, 1.7],
      [0.44, 0.19, 1.6],
      [0.46, 0.24, 1.8],
      [0.51, 0.25, 2.3],
      [0.52, 0.30, 2.1],
      [0.47, 0.29, 1.7],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  // Cassiopeia
  {
    stars: [
      [0.62, 0.12, 2.3],
      [0.66, 0.17, 2.4],
      [0.70, 0.13, 2.2],
      [0.74, 0.19, 2.3],
      [0.79, 0.14, 2.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  // Cygnus (Northern Cross)
  {
    stars: [
      [0.84, 0.28, 2.7], // Deneb
      [0.81, 0.36, 2.2],
      [0.78, 0.45, 2.1],
      [0.74, 0.33, 2.0],
      [0.88, 0.40, 2.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
  },
  // Lyra (Vega)
  {
    stars: [
      [0.68, 0.32, 3.0], // Vega
      [0.65, 0.37, 1.7],
      [0.70, 0.38, 1.7],
      [0.64, 0.42, 1.8],
      [0.69, 0.43, 1.8],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
    ],
  },
  // Orion
  {
    stars: [
      [0.10, 0.56, 2.9], // Betelgeuse
      [0.18, 0.58, 2.5], // Bellatrix
      [0.13, 0.65, 2.3], // Alnitak
      [0.15, 0.66, 2.4], // Alnilam
      [0.17, 0.67, 2.3], // Mintaka
      [0.11, 0.76, 2.2], // Saiph
      [0.20, 0.74, 3.0], // Rigel
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [5, 6],
    ],
  },
  // Leo
  {
    stars: [
      [0.28, 0.72, 2.7], // Regulus
      [0.29, 0.65, 2.1],
      [0.33, 0.60, 2.3],
      [0.37, 0.62, 1.9],
      [0.42, 0.70, 2.1],
      [0.47, 0.68, 2.4], // Denebola
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 4],
      [4, 5],
      [2, 4],
    ],
  },
  // Pegasus (Great Square)
  {
    stars: [
      [0.76, 0.62, 2.3],
      [0.86, 0.60, 2.3],
      [0.88, 0.72, 2.3],
      [0.77, 0.74, 2.2],
      [0.71, 0.80, 2.0],
      [0.92, 0.54, 2.1],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [1, 5],
    ],
  },
  // Draco
  {
    stars: [
      [0.39, 0.10, 2.1],
      [0.42, 0.14, 1.9],
      [0.37, 0.17, 1.8],
      [0.34, 0.12, 2.0],
      [0.31, 0.09, 2.2],
      [0.25, 0.11, 1.9],
      [0.20, 0.14, 2.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  // Taurus (Aldebaran & Hyades)
  {
    stars: [
      [0.08, 0.38, 2.8], // Aldebaran
      [0.11, 0.41, 1.9],
      [0.14, 0.43, 1.8],
      [0.12, 0.46, 1.9],
      [0.09, 0.48, 2.0],
      [0.04, 0.34, 2.1],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [0, 5],
    ],
  },
  // Aquila (Altair)
  {
    stars: [
      [0.88, 0.84, 2.9], // Altair
      [0.85, 0.82, 2.0],
      [0.91, 0.86, 1.9],
      [0.84, 0.90, 2.0],
      [0.93, 0.92, 1.8],
    ],
    edges: [
      [1, 0],
      [0, 2],
      [0, 3],
      [3, 4],
    ],
  },
  // Perseus
  {
    stars: [
      [0.54, 0.44, 2.5], // Mirfak
      [0.51, 0.49, 2.2], // Algol
      [0.57, 0.49, 1.9],
      [0.59, 0.54, 1.8],
      [0.52, 0.56, 1.9],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [2, 3],
      [1, 4],
    ],
  },
  // Andromeda (outside top-right)
  {
    stars: [
      [1.08, 0.14, 2.5],
      [1.14, 0.18, 2.3],
      [1.21, 0.21, 2.4],
      [1.28, 0.25, 2.2],
      [1.18, 0.12, 1.9],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 4],
    ],
  },
  // Auriga (Capella, outside top-left)
  {
    stars: [
      [-0.18, 0.18, 3.0], // Capella
      [-0.10, 0.22, 2.2],
      [-0.08, 0.30, 2.0],
      [-0.16, 0.34, 2.1],
      [-0.23, 0.26, 2.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
    ],
  },
  // Gemini (Castor & Pollux, outside left)
  {
    stars: [
      [-0.24, 0.56, 2.6], // Castor
      [-0.20, 0.60, 2.8], // Pollux
      [-0.27, 0.67, 2.1],
      [-0.22, 0.71, 2.2],
      [-0.31, 0.76, 2.0],
      [-0.25, 0.80, 2.1],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [2, 4],
      [1, 3],
      [3, 5],
    ],
  },
  // Bootes (Arcturus, outside bottom-left)
  {
    stars: [
      [-0.12, 1.12, 3.0], // Arcturus
      [-0.18, 1.06, 2.1],
      [-0.15, 0.98, 2.0],
      [-0.08, 1.00, 2.1],
      [-0.06, 1.08, 1.9],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
    ],
  },
  // Cepheus (outside top)
  {
    stars: [
      [0.46, -0.18, 2.3],
      [0.54, -0.15, 2.2],
      [0.56, -0.06, 2.1],
      [0.45, -0.05, 2.2],
      [0.40, -0.12, 2.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
    ],
  },
  // Corona Borealis (outside bottom-right)
  {
    stars: [
      [1.08, 1.06, 2.4], // Alphecca
      [1.04, 1.09, 1.9],
      [1.13, 1.05, 1.9],
      [1.17, 1.08, 1.8],
      [1.19, 1.13, 1.8],
    ],
    edges: [
      [1, 0],
      [0, 2],
      [2, 3],
      [3, 4],
    ],
  },
];
// Star field data omitted for brevity – you can re‑add the CONSTELLATIONS constant here if needed.
// Constellations data can be re‑added here if needed.

type AuthPageProps = {
  onAuthenticated: (authToken: string) => void;
};

export default function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [isHoveringBox, setIsHoveringBox] = useState(false);
  const skyAngle = 0;

  const [isSignUp, setIsSignUp] = useState(false);
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [isForgotClosing, setIsForgotClosing] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotTouched, setForgotTouched] = useState(false);
  const [isResetSentOpen, setIsResetSentOpen] = useState(false);
  const [isResetSentClosing, setIsResetSentClosing] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const isSignUpEmailValid = EMAIL_REGEX.test(signUpEmail.trim());
  const isLoginEmailValid = EMAIL_REGEX.test(loginEmail.trim());
  const showEmailError =
    emailTouched && !(isSignUp ? isSignUpEmailValid : isLoginEmailValid);

  // Sky rotation animation is temporarily disabled.
  // useEffect(() => {
  //   const start = performance.now();
  //   let frameId = 0;
  //   const tick = (now: number) => {
  //     setSkyAngle(-(((now - start) % SKY_ROTATE_MS) / SKY_ROTATE_MS) * Math.PI * 2);
  //     frameId = requestAnimationFrame(tick);
  //   };
  //   frameId = requestAnimationFrame(tick);
  //   return () => cancelAnimationFrame(frameId);
  // }, []);
  



  
  const constellationBg = useMemo(() => {
    const width = typeof window !== "undefined" ? window.innerWidth : 1920;
    const height = typeof window !== "undefined" ? window.innerHeight : 1080;

    const points: Star[] = [];
    const maxR = Math.max(width, height) * 0.56;
    const cx = width / 2;
    const cy = height / 2;

    for (let i = 0; i < RANDOM_STAR_COUNT; i++) {
      const arm = i % 8;
      const t = Math.pow(Math.random(), 0.75);
      const radius = t * maxR;
      const spiralAngle = t * Math.PI * 2.4 + (arm * Math.PI) / 4;
      const scatter = (Math.random() - 0.5) * (0.28 + t * 0.35);
      const angle = spiralAngle + scatter;
      points.push({
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius,
        r: 0.35 + (1 - t * 0.5) * Math.random() * 0.75,
      });
    }
    return { width, height, points };
  }, []);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSignUp) return;
    setEmailTouched(true);
    if (!isLoginEmailValid) return;

    setIsSubmitting(true);
    setPasswordError("");
    try {
      const data = await login({
        username: loginEmail.trim(),
        password: loginPassword,
      });
      onAuthenticated(data.auth_token);
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSignUpMode = () => {
    setIsSignUp((prev) => !prev);
    setSignUpEmail("");
    setSignUpPassword("");
    setEmailTouched(false);
    setPasswordError("");
    // When switching from sign‑up back to sign‑in, clear login fields
    if (isSignUp) {
      setLoginEmail("");
      setLoginPassword("");
    }
  };

  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSignUp) return;
    setEmailTouched(true);

    if (!isSignUpEmailValid) return;
    if (signUpPassword.length < 8 || signUpPassword.length > 32) {
      setPasswordError("Password must be between 8 and 32 characters");
  
      return;
    }

    setPasswordError("");

    // Send sign‑up request to backend
    setIsSubmitting(true);
    try {
      const data = await register({
        username: signUpEmail.trim(),
        password: signUpPassword,
      });
      // Save auth token (you may store it wherever your app expects)
      localStorage.setItem("auth_token", data.auth_token);
      // Optionally transition to logged‑in UI – here we just reset fields
      setIsSignUp(false);
      setSignUpEmail("");
      setSignUpPassword("");
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isForgotEmailValid = EMAIL_REGEX.test(forgotEmail.trim());
  const showForgotError = forgotTouched && !isForgotEmailValid;
  const openForgotModal = () => {
    setForgotEmail("");
    setForgotTouched(false);
    setIsForgotClosing(false);
    setIsForgotOpen(true);
  };

  const closeForgotModal = () => {
    setIsForgotClosing(true);
    setTimeout(() => {
      setIsForgotOpen(false);
      setIsForgotClosing(false);
    }, 200);
  };

  const closeResetSentModal = () => {
    setIsResetSentClosing(true);
    setTimeout(() => {
      setIsResetSentOpen(false);
      setIsResetSentClosing(false);
    }, 200);
  };

  const handleForgotSubmit = (e: FormEvent) => {
    e.preventDefault();
    setForgotTouched(true);
    if (!isForgotEmailValid) return;
    setSentEmail(forgotEmail.trim());
    closeForgotModal();
    setTimeout(() => {
      setIsResetSentClosing(false);
      setIsResetSentOpen(true);
    }, 200);
  };

  const loginPlaceholder = useScrambleText(
    isSignUp ? "Your email address" : "Email address"
  );
  const passwordPlaceholder = useScrambleText(
    isSignUp ? "Your password (8-32 char)" : "Password"
  );



  return (
    <div
      className="auth-page"
      onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setCursor(null)}
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${constellationBg.width} ${constellationBg.height}`}
        preserveAspectRatio="none"
        style={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      >
        <defs>
          <radialGradient id="star-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="40%" stopColor="#91b7ff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#958eff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g
          transform={`rotate(${(skyAngle * 180) / Math.PI} ${
            constellationBg.width / 2
          } ${constellationBg.height / 2})`}
        >
          <g>
          {constellationBg.points.map((p, idx) => (
            <circle
              key={`g-${idx}`}
              cx={p.x}
              cy={p.y}
              r={p.r * 2.5 * 3.5}
              fill="url(#star-glow)"
            />
          ))}
        </g>
        <g fill="#92d0ff" opacity={0.75}>
          {constellationBg.points.map((p, idx) => (
            <circle key={`d-${idx}`} cx={p.x} cy={p.y} r={p.r * 2.5} />
          ))}
        </g>
        </g>
        {cursor && (
          <g
            style={{
              opacity: isHoveringBox ? 0 : 1,
              transition: "opacity 0.35s ease",
            }}
          >
            <defs>
              <radialGradient id="cursor-glow" cx="50%" cy="50%" r="20%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
                <stop offset="45%" stopColor="#91b7ff" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#958eff" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle
              className="auth-cursor-glow"
              cx={cursor.x}
              cy={cursor.y}
              r={CURSOR_RADIUS}
              fill="url(#cursor-glow)"
            />
            <g stroke="#62bbff" strokeWidth={2.5}>
              {constellationBg.points
                .map((p, idx) => {
                  const cx = constellationBg.width / 2;
                  const cy = constellationBg.height / 2;
                  const cos = Math.cos(skyAngle);
                  const sin = Math.sin(skyAngle);
                  const dx0 = p.x - cx;
                  const dy0 = p.y - cy;
                  const rx = cx + dx0 * cos - dy0 * sin;
                  const ry = cy + dx0 * sin + dy0 * cos;
                  const dist = Math.hypot(rx - cursor.x, ry - cursor.y);
                  return { idx, rx, ry, dist };
                })
                .filter((item) => item.dist <= CURSOR_RADIUS + CURSOR_FADE_DISTANCE)
                .sort((a, b) => a.dist - b.dist)
                .slice(0, 5)
                .map(({ idx, rx, ry, dist }) => {
                  const opacity = Math.max(0, 1 - dist / CURSOR_RADIUS) * 0.7;
                  return (
                    <line
                      key={`c-${idx}`}
                      x1={cursor.x}
                      y1={cursor.y}
                      x2={rx}
                      y2={ry}
                      opacity={opacity}
                      style={{ transition: "opacity 350ms ease-out" }}
                    />
                  );
                })}
            </g>
          </g>
        )}
      </svg>
      <div
        className="auth-box"
        onMouseEnter={() => setIsHoveringBox(true)}
        onMouseLeave={() => setIsHoveringBox(false)}
      >
        <div className="auth-brand">
          <span className="auth-logo">W</span>
          <span className="auth-brand-text">messenger</span>
        </div>

        <form
          className="auth-main"
          onSubmit={isSignUp ? handleSignUpSubmit : handleLoginSubmit}
          noValidate
        >
          <span
            className={`auth-modal-alt-label${isSignUp ? " is-visible" : ""}`}
          >
            You can also sign up using:
          </span>

          <div className="auth-socials">
            <button type="button" className="auth-social-btn" aria-label="Twitter">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </button>

            <button type="button" className="auth-social-btn" aria-label="E-mail">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </button>

            <button type="button" className="auth-social-btn" aria-label="Facebook">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.87.24-1.46 1.5-1.46h1.6V4.95c-.28-.04-1.23-.12-2.34-.12-2.32 0-3.9 1.42-3.9 4.02V11H7.7v3h2.66v8h3.14z" />
              </svg>
            </button>
          </div>

          <div className="auth-fields">
            <input
              className={`auth-input${showEmailError ? " auth-input-error" : ""}`}
              type="email"
              placeholder={loginPlaceholder}
              aria-label="Your email address"
              aria-invalid={showEmailError}
              value={isSignUp ? signUpEmail : loginEmail}
              onChange={
                isSignUp
                  ? (e) => {
                      setSignUpEmail(e.target.value);
                      if (!emailTouched) setEmailTouched(true);
                    }
                  : (e) => {
                      setLoginEmail(e.target.value);
                      if (!emailTouched) setEmailTouched(true);
                    }
              }
              onBlur={() => setEmailTouched(true)}
            />
            {showEmailError && (
              <p className="auth-error-text">Not a valid email address</p>
            )}

            <input
              className={`auth-input${passwordError ? " auth-input-error" : ""}`}
              type="password"
              placeholder={passwordPlaceholder}
              aria-label={isSignUp ? "Your password (8-32 characters)" : "Password"}
              minLength={isSignUp ? 8 : undefined}
              maxLength={isSignUp ? 32 : undefined}
              value={isSignUp ? signUpPassword : loginPassword}
              onChange={
                isSignUp
                  ? (e) => {
                      setSignUpPassword(e.target.value);
                      if (passwordError) setPasswordError("");
                    }
                  : (e) => {
                      setLoginPassword(e.target.value);
                      if (passwordError) setPasswordError("");
                    }
              }
            />
            {passwordError && (
              <p className="auth-error-text">{passwordError}</p>
            )}
          </div>

          <div className="auth-signup-submit-wrap is-visible">
            <button
              type="submit"
              className="auth-submit-btn"
              style={{ width: "100%" }}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? isSignUp
                  ? "Creating account..."
                  : "Logging in..."
                : isSignUp
                  ? "Create account"
                  : "Log in"}
            </button>
          </div>
        </form>

        <div className="auth-footer">
          <button type="button" className="auth-footer-btn" onClick={toggleSignUpMode}>
            {isSignUp ? "sign in" : "sign up"}
          </button>
          <button type="button" className="auth-footer-btn" onClick={openForgotModal}>
            forgot password
          </button>
        </div>
      </div>

      {isForgotOpen && (
        <div
          className={`auth-modal-backdrop${isForgotClosing ? " is-closing" : ""}`}
          onClick={closeForgotModal}
        >
          <div
            className="auth-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Reset password"
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={() => setIsHoveringBox(true)}
            onMouseLeave={() => setIsHoveringBox(false)}
          >
            <div className="auth-modal-header" style={{ justifyContent: "flex-end" }}>
              <button
                type="button"
                className="auth-modal-close"
                aria-label="Close forgot password"
                onClick={closeForgotModal}
              >
                ×
              </button>
            </div>

            <form className="auth-modal-form" onSubmit={handleForgotSubmit} noValidate>
              <input
                className={`auth-input${showForgotError ? " auth-input-error" : ""}`}
                type="email"
                placeholder="Your email address"
                aria-label="Your email address"
                aria-invalid={showForgotError}
                value={forgotEmail}
                onChange={(e) => {
                  setForgotEmail(e.target.value);
                  if (!forgotTouched) setForgotTouched(true);
                }}
                onBlur={() => setForgotTouched(true)}
              />
              {showForgotError && (
                <p className="auth-error-text">Not a valid email address</p>
              )}

              <button type="submit" className="auth-submit-btn">
                Reset password
              </button>
            </form>
          </div>
        </div>
      )}

      {isResetSentOpen && (
        <div
          className={`auth-modal-backdrop${isResetSentClosing ? " is-closing" : ""}`}
          onClick={closeResetSentModal}
        >
          <div
            className="auth-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-sent-title"
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={() => setIsHoveringBox(true)}
            onMouseLeave={() => setIsHoveringBox(false)}
          >
            <div className="auth-modal-header">
              <button
                type="button"
                className="auth-modal-close"
                aria-label="Close confirmation"
                onClick={closeResetSentModal}
              >
                ×
              </button>
            </div>

            <p style={{ margin: 0, fontSize: "14px", color: "#4b5563", lineHeight: 1.5 }}>
              An email has been sent to <strong>{sentEmail}</strong>. If an account is
              registered with the given address, it will receive instructions on
              resetting the password.
            </p>

            <button
              type="button"
              className="auth-submit-btn"
              onClick={closeResetSentModal}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
