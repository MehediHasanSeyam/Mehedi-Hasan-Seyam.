import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';

// ১. ব্যাকগ্রাউন্ডে ইন্টারঅ্যাক্টিভ নক্ষত্র, কানেকশন লাইন ও ক্লিক-রিপল ইফেক্ট
function ParticleNetwork({ isLight }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: null, y: null, radius: 135 };
    const ripples = [];

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };
    const handleClick = (e) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: 170,
        alpha: 0.55,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('click', handleClick);

    const isMobile = window.innerWidth < 640;
    const particleCount = isMobile ? 20 : Math.min(52, Math.floor(window.innerWidth / 25));
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      size: Math.random() * 1.8 + 1,
    }));

    const dotColor = isLight ? 'rgba(109, 40, 217, 0.4)' : 'rgba(192, 132, 252, 0.52)';
    const lineRgb = isLight ? '109, 40, 217' : '168, 85, 247';
    const mouseLineRgb = isLight ? '8, 145, 178' : '34, 211, 238';

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let r = ripples.length - 1; r >= 0; r--) {
        const rip = ripples[r];
        rip.radius += 5.5;
        rip.alpha *= 0.94;

        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${mouseLineRgb}, ${rip.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const dx = p.x - rip.x;
          const dy = p.y - rip.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (Math.abs(dist - rip.radius) < 22 && dist > 0) {
            p.x += (dx / dist) * 1.8;
            p.y += (dy / dist) * 1.8;
          }
        }

        if (rip.radius >= rip.maxRadius || rip.alpha < 0.02) {
          ripples.splice(r, 1);
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${lineRgb}, ${0.13 * (1 - dist / 110)})`;
            ctx.lineWidth = 0.75;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        if (mouse.x !== null && mouse.y !== null) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${mouseLineRgb}, ${0.32 * (1 - dist / mouse.radius)})`;
            ctx.lineWidth = 1;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('click', handleClick);
    };
  }, [isLight]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1 }}
    />
  );
}

// ২. অ্যানিমেটেড কাউন্ট-আপ স্ট্যাটস কার্ড
function AnimatedStatBox({ target, decimals = 0, padZero = false, suffix = '', label }) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.25 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let startTime = null;
    const duration = 1400;
    let frameId;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(eased * target);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [started, target]);

  const formatted =
    decimals > 0
      ? count.toFixed(decimals)
      : padZero
      ? String(Math.round(count)).padStart(2, '0')
      : String(Math.round(count));

  return (
    <div ref={ref} className="stat-box">
      <span className="stat-num">
        {formatted}
        {suffix}
      </span>
      <span className="stat-lbl">{label}</span>
    </div>
  );
}

// ৩. ইন্টারঅ্যাক্টিভ কোড উইন্ডো (ক্লিকেবল ল্যাঙ্গুয়েজ ট্যাব + Run টার্মিনাল আউটপুট)
function AnimatedDevCodeWindow() {
  const snippets = [
    {
      lang: 'Python',
      file: 'developer.py',
      badgeColor: '#38bdf8',
      output: '>>> Mehedi Hasan Seyam | IUB CSE | Ready for Software Engineering roles!',
      code: `developer = {
    "name": "Mehedi Hasan Seyam",
    "university": "IUB (Dept. of CSE)",
    "focus": ["Frontend", "Python", "React.js"],
    "available_for_hire": True
}`,
    },
    {
      lang: 'JavaScript',
      file: 'developer.js',
      badgeColor: '#eab308',
      output: '✔ { name: "Mehedi Hasan Seyam", status: "Available for Hire" }',
      code: `const developer = {
  name: "Mehedi Hasan Seyam",
  university: "IUB (Dept. of CSE)",
  focus: ["Frontend", "Python", "React.js"],
  availableForHire: true
};`,
    },
    {
      lang: 'HTML',
      file: 'developer.html',
      badgeColor: '#f97316',
      output: '🌐 Rendered: <h1>Mehedi Hasan Seyam</h1> — Responsive DOM Ready!',
      code: `<div class="developer">
  <h1>Mehedi Hasan Seyam</h1>
  <p>IUB (Dept. of CSE)</p>
  <span>Frontend | Python | React.js</span>
  <meta name="hire" content="true" />
</div>`,
    },
  ];

  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [runStatus, setRunStatus] = useState('idle');

  useEffect(() => {
    const fullCode = snippets[index].code;
    if (!autoPlay) {
      setTyped(fullCode);
      return;
    }

    let timeout;
    if (!deleting && typed.length < fullCode.length) {
      timeout = setTimeout(() => {
        setTyped(fullCode.slice(0, typed.length + 1));
      }, 24);
    } else if (!deleting && typed.length === fullCode.length) {
      timeout = setTimeout(() => {
        setDeleting(true);
      }, 2200);
    } else if (deleting && typed.length > 0) {
      timeout = setTimeout(() => {
        setTyped(fullCode.slice(0, typed.length - 1));
      }, 10);
    } else if (deleting && typed.length === 0) {
      setDeleting(false);
      setRunStatus('idle');
      setIndex((prev) => (prev + 1) % snippets.length);
    }

    return () => clearTimeout(timeout);
  }, [typed, deleting, index, autoPlay]);

  const handleSelectTab = (idx) => {
    setAutoPlay(false);
    setDeleting(false);
    setIndex(idx);
    setTyped(snippets[idx].code);
    setRunStatus('idle');
  };

  const handleRunCode = () => {
    setAutoPlay(false);
    setTyped(snippets[index].code);
    setRunStatus('running');
    setTimeout(() => {
      setRunStatus('done');
    }, 350);
  };

  const current = snippets[index];

  const renderHighlightedCode = (text) => {
    const tokens = text.split(
      /(".*?"|\b(?:const|True|true|developer|name|university|focus|availableForHire|available_for_hire)\b|<\/?[a-zA-Z0-9-]+|\/?>|\b(?:class|content)=)/g
    );
    return tokens.map((part, i) => {
      if (!part) return null;
      if (part.startsWith('"') && part.endsWith('"')) {
        return <span key={i} className="c-str">{part}</span>;
      }
      if (/^(const|True|true)$/.test(part)) {
        return <span key={i} className="c-kw">{part}</span>;
      }
      if (/^(developer|<\/?[a-zA-Z0-9-]+|\/?>)$/.test(part)) {
        return <span key={i} className="c-var">{part}</span>;
      }
      if (/^(name|university|focus|availableForHire|available_for_hire|class=|content=)$/.test(part)) {
        return <span key={i} className="c-key">{part}</span>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="code-window" style={{ minHeight: '225px', display: 'flex', flexDirection: 'column' }}>
      <div className="code-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="win-dots">
            <span className="win-dot" style={{ background: '#ef4444' }} />
            <span className="win-dot" style={{ background: '#f59e0b' }} />
            <span className="win-dot" style={{ background: '#10b981' }} />
          </div>
          <span className="code-filename">{current.file}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
          {snippets.map((snip, idx) => (
            <button
              key={snip.lang}
              type="button"
              onClick={() => handleSelectTab(idx)}
              className={`code-tab-btn ${index === idx ? 'active' : ''}`}
              style={{
                borderColor: index === idx ? snip.badgeColor : 'transparent',
                color: index === idx ? snip.badgeColor : 'var(--text-muted)',
              }}
            >
              {snip.lang}
            </button>
          ))}
          <button type="button" onClick={handleRunCode} className="code-run-btn" title="Run Snippet">
            ▶ Run
          </button>
        </div>
      </div>

      <div className="code-body" style={{ whiteSpace: 'pre-wrap', flex: 1 }}>
        {renderHighlightedCode(typed)}
        <span className="cursor-blink">|</span>
      </div>

      {runStatus !== 'idle' && (
        <div className="code-terminal">
          {runStatus === 'running' ? (
            <span style={{ color: '#38bdf8' }}>Running {current.file}...</span>
          ) : (
            <span style={{ color: '#10b981' }}>{current.output}</span>
          )}
        </div>
      )}
    </div>
  );
}

// ৪. ইন্টারঅ্যাক্টিভ CLI টার্মিনাল মোডাল (Mobile & Desktop Friendly)
function InteractiveTerminalModal({ onClose, onDownloadResume, onToggleTheme, isLight, projects }) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    {
      type: 'sys',
      text: 'Welcome to SeyamOS v2.6 (IUB CSE Shell). Type "help" or tap a command chip above.',
    },
  ]);
  const [cmdHistory, setCmdHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const executeCommand = (rawCmd) => {
    const trimmed = rawCmd.trim();
    const cmd = trimmed.toLowerCase();

    if (!trimmed) return;

    setCmdHistory((prev) => [trimmed, ...prev]);
    setHistIdx(-1);

    const newEntries = [{ type: 'cmd', text: trimmed }];

    switch (cmd) {
      case 'help':
        newEntries.push({
          type: 'out',
          text: [
            'Available Commands:',
            '  whoami    - Developer profile & bio',
            '  skills    - Technical & soft skills',
            '  projects  - Portfolio projects & live links',
            '  education - Academic qualifications',
            '  contact   - Phone, email & social links',
            '  cv        - Download PDF Resume',
            '  theme     - Switch Dark / Light mode',
            '  clear     - Clear terminal screen',
            '  exit      - Close terminal',
          ].join('\n'),
        });
        break;

      case 'whoami':
        newEntries.push({
          type: 'out',
          text: [
            'Name       : Mehedi Hasan Seyam',
            'Role       : B.Sc. in CSE Student & Aspiring Software Engineer',
            'University : Independent University, Bangladesh (IUB)',
            'Focus      : Frontend Web Dev, Python, JavaScript, React.js',
            'Status     : Available for internships & entry-level roles',
          ].join('\n'),
        });
        break;

      case 'skills':
        newEntries.push({
          type: 'out',
          text: [
            '• Programming  : Python (Beginner), JavaScript (Learning)',
            '• Web Dev      : HTML5, CSS3, Tailwind CSS (Intermediate), React.js',
            '• Productivity : MS Word, MS PowerPoint, MS Excel',
            '• Soft Skills  : Problem-Solving, Analytical Thinking, Teamwork',
            '• Languages    : Bengali (Native), English (Proficient)',
          ].join('\n'),
        });
        break;

      case 'projects':
        newEntries.push({
          type: 'out',
          text: projects
            .map((p) => `[${p.num}] ${p.title}\n    Tech: ${p.tech.join(', ')}\n    Live: ${p.link}`)
            .join('\n\n'),
        });
        break;

      case 'education':
        newEntries.push({
          type: 'out',
          text: [
            '1. B.Sc. in CSE — Independent University, Bangladesh (IUB)',
            '   2025 - Present | CGPA: 3.12 / 4.00',
            '2. H.S.C (Science) — Principal Kazi Faruky College',
            '   2024 | GPA: 4.62 / 5.00',
            '3. S.S.C (Science) — Principal Kazi Faruky School',
            '   2022 | GPA: 4.89 / 5.00',
          ].join('\n'),
        });
        break;

      case 'contact':
        newEntries.push({
          type: 'out',
          text: [
            'Phone    : +880 1759333003',
            'Email    : mhs2700823@gmail.com',
            'WhatsApp : wa.me/8801759333003',
            'LinkedIn : linkedin.com/in/mehedi-hasan-seyam-b8017a40a',
          ].join('\n'),
        });
        break;

      case 'cv':
      case 'resume':
        newEntries.push({
          type: 'sys',
          text: '✔ Opening printable PDF Resume window...',
        });
        setTimeout(() => onDownloadResume(), 300);
        break;

      case 'theme':
        onToggleTheme();
        newEntries.push({
          type: 'sys',
          text: `✔ Theme switched to ${isLight ? 'Dark' : 'Light'} Mode.`,
        });
        break;

      case 'clear':
        setHistory([]);
        setInput('');
        return;

      case 'exit':
      case 'quit':
        onClose();
        return;

      default:
        newEntries.push({
          type: 'err',
          text: `Command not found: "${trimmed}". Type "help" for valid commands.`,
        });
    }

    setHistory((prev) => [...prev, ...newEntries]);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length > 0) {
        const nextIdx = Math.min(histIdx + 1, cmdHistory.length - 1);
        setHistIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) {
        const nextIdx = histIdx - 1;
        setHistIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      } else {
        setHistIdx(-1);
        setInput('');
      }
    }
  };

  const quickCommands = ['help', 'whoami', 'skills', 'projects', 'education', 'contact', 'cv', 'clear'];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="term-modal" onClick={(e) => e.stopPropagation()}>
        <div className="term-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="win-dots">
              <span
                className="win-dot"
                style={{ background: '#ef4444', cursor: 'pointer' }}
                onClick={onClose}
                title="Close"
              />
              <span className="win-dot" style={{ background: '#f59e0b' }} />
              <span className="win-dot" style={{ background: '#10b981' }} />
            </div>
            <span className="term-title">seyam@iub-cse: ~</span>
          </div>
          <button type="button" onClick={onClose} className="term-close-btn">
            ✕ Close
          </button>
        </div>

        <div className="term-quick-bar">
          {quickCommands.map((qc) => (
            <button
              key={qc}
              type="button"
              className="term-chip"
              onClick={() => {
                executeCommand(qc);
                inputRef.current?.focus();
              }}
            >
              {qc}
            </button>
          ))}
        </div>

        <div className="term-body" onClick={() => inputRef.current?.focus()}>
          {history.map((item, idx) => (
            <div key={idx} className={`term-line term-${item.type}`}>
              {item.type === 'cmd' ? (
                <div>
                  <span className="term-prompt">$</span> {item.text}
                </div>
              ) : (
                <pre className="term-pre">{item.text}</pre>
              )}
            </div>
          ))}

          <div className="term-input-row">
            <span className="term-prompt">$</span>
            <input
              ref={inputRef}
              type="text"
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="type command..."
              className="term-input"
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="none"
            />
          </div>
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
}

// স্ক্রল করলে কার্ডগুলো নিচ থেকে ভেসে ওঠার কম্পোনেন্ট
function RevealBox({ children, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.06 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0px) scale(1)' : 'translateY(24px) scale(0.98)',
        transition: `all 0.65s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// প্রো-লেভেল স্পটলাইট + থ্রি-ডি টিল্ট প্রজেক্ট কার্ড
function SpotlightProjectCard({ children, isLight }) {
  const [transformStyle, setTransformStyle] = useState(
    'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)'
  );
  const [spot, setSpot] = useState({ x: 0, y: 0, opacity: 0 });

  const handleMove = (e) => {
    if (window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -4;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 4;
    setTransformStyle(
      `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`
    );
    setSpot({ x, y, opacity: 1 });
  };

  const handleLeave = () => {
    setTransformStyle('perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)');
    setSpot((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      className="glass-card spotlight-card"
      style={{
        transform: transformStyle,
        transition: spot.opacity ? 'transform 0.1s ease-out' : 'transform 0.4s ease-out',
      }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          pointerEvents: 'none',
          opacity: spot.opacity,
          transition: 'opacity 0.3s ease',
          background: `radial-gradient(380px circle at ${spot.x}px ${spot.y}px, ${
            isLight ? 'rgba(126, 34, 206, 0.08)' : 'rgba(168, 85, 247, 0.14)'
          }, transparent 70%)`,
        }}
      />
      <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
    </div>
  );
}

// ম্যাগনেটিক হোভার বাটন
function MagneticLink({ href, onClick, className, children }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e) => {
    if (window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
    setOffset({ x, y });
  };

  const handleLeave = () => setOffset({ x: 0, y: 0 });

  const sharedProps = {
    className,
    onMouseMove: handleMove,
    onMouseLeave: handleLeave,
    style: {
      transform: `translate(${offset.x}px, ${offset.y}px)`,
      transition: offset.x === 0 ? 'transform 0.35s ease-out' : 'transform 0.08s ease-out',
    },
  };

  if (onClick) {
    return (
      <button type="button" onClick={onClick} {...sharedProps}>
        {children}
      </button>
    );
  }

  return (
    <a href={href} {...sharedProps}>
      {children}
    </a>
  );
}

// WhatsApp অফিসিয়াল SVG লোগো
function WhatsAppIcon({ color = '#25d366', size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={{ flexShrink: 0 }}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67ZM8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9.73 10.89C9.84 10.78 10 10.6 10.1 10.45C10.23 10.31 10.27 10.2 10.35 10.04C10.43 9.87 10.39 9.73 10.33 9.61C10.27 9.5 9.77 8.26 9.56 7.77C9.36 7.29 9.16 7.35 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z" />
    </svg>
  );
}

// অরিজিনাল ব্র্যান্ড ও স্কিল SVG লোগো
function SkillLogo({ type }) {
  switch (type) {
    case 'python':
      return (
        <div className="skill-icon-box">
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path fill="#3776AB" d="M11.9 2C7.4 2 7.7 3.9 7.7 3.9v2h4.3v.6H6S3 6.2 3 10.6c0 4.4 2.6 4.2 2.6 4.2h1.6v-2.1s-.1-2.6 2.5-2.6h4.2s2.4.1 2.4-2.3V4.3S16.7 2 11.9 2zm-2.3 1.4c.4 0 .8.3.8.8s-.3.8-.8.8-.8-.3-.8-.8.4-.8.8-.8z"/>
            <path fill="#FFD43B" d="M12.1 22c4.5 0 4.2-1.9 4.2-1.9v-2H12v-.6h6s3 .3 3-4.1c0-4.4-2.6-4.2-2.6-4.2h-1.6v2.1s.1 2.6-2.5 2.6h-4.2s-2.4-.1-2.4 2.3v3.5S7.3 22 12.1 22zm2.3-1.4c-.4 0-.8-.3-.8-.8s.3-.8.8-.8.8.3.8.8-.4.8-.8.8z"/>
          </svg>
        </div>
      );
    case 'js':
      return (
        <div className="skill-icon-box">
          <svg width="22" height="22" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="3" fill="#F7DF1E"/>
            <text x="13.5" y="17.5" textAnchor="middle" fill="#000" fontSize="10.5" fontWeight="900" fontFamily="Arial">JS</text>
          </svg>
        </div>
      );
    case 'html':
      return (
        <div className="skill-icon-box">
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path fill="#E34F26" d="M4 3l1.5 16.5L12 21.5l6.5-2L20 3H4zm12.8 5.2H9.3l.2 2.3h7.1l-.6 6.2-4 1.1-4-1.1-.3-3.1h2.1l.2 1.6 2 .5 2-.5.2-2.4H7.5l-.6-6.3h10.1l-.2 2.1z"/>
          </svg>
        </div>
      );
    case 'css':
      return (
        <div className="skill-icon-box">
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path fill="#1572B6" d="M4 3l1.5 16.5L12 21.5l6.5-2L20 3H4zm12.6 5.2l-.5 5.4.1.1-.4 3.4-3.8 1.1-3.8-1.1-.3-2.9h2.1l.1 1.4 1.9.5 1.9-.5.2-2.2H8.4l-.2-2h6.1l.2-2H7.9l-.2-2h9.1l-.2.8z"/>
          </svg>
        </div>
      );
    case 'tailwind':
      return (
        <div className="skill-icon-box">
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path fill="#06B6D4" d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.5 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.5 12 7 12z"/>
          </svg>
        </div>
      );
    case 'react':
      return (
        <div className="skill-icon-box">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="2.2" fill="#61DAFB"/>
            <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.4"/>
            <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" stroke="#61DAFB" strokeWidth="1.4"/>
            <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" stroke="#61DAFB" strokeWidth="1.4"/>
          </svg>
        </div>
      );
    case 'word':
      return (
        <div className="skill-icon-box">
          <svg width="22" height="22" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="3" fill="#2B579A"/>
            <text x="12" y="16.5" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold" fontFamily="Arial">W</text>
          </svg>
        </div>
      );
    case 'excel':
      return (
        <div className="skill-icon-box">
          <svg width="22" height="22" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="3" fill="#217346"/>
            <text x="12" y="16.5" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold" fontFamily="Arial">X</text>
          </svg>
        </div>
      );
    case 'ppt':
      return (
        <div className="skill-icon-box">
          <svg width="22" height="22" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="3" fill="#D24726"/>
            <text x="12" y="16.5" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold" fontFamily="Arial">P</text>
          </svg>
        </div>
      );
    case 'problem':
      return (
        <div className="skill-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>
          </svg>
        </div>
      );
    case 'analytical':
      return (
        <div className="skill-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
          </svg>
        </div>
      );
    case 'comm':
      return (
        <div className="skill-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
      );
    case 'team':
      return (
        <div className="skill-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
      );
    case 'time':
      return (
        <div className="skill-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
      );
    case 'adapt':
      return (
        <div className="skill-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
          </svg>
        </div>
      );
    case 'learn':
      return (
        <div className="skill-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
          </svg>
        </div>
      );
    case 'bn':
      return (
        <div className="skill-icon-box">
          <span style={{ fontSize: '15px', fontWeight: 800, color: '#10b981' }}>অ</span>
        </div>
      );
    case 'en':
      return (
        <div className="skill-icon-box">
          <span style={{ fontSize: '13px', fontWeight: 800, color: '#38bdf8' }}>EN</span>
        </div>
      );
    default:
      return null;
  }
}

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('seyam-theme') || 'dark');
  const isLight = theme === 'light';

  const toggleTheme = () => {
    const next = isLight ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('seyam-theme', next);
  };

  const [menuOpen, setMenuOpen] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 300, y: 200 });
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [skillTab, setSkillTab] = useState('prog');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [termOpen, setTermOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // কন্টাক্ট ফর্ম (Direct Email + WhatsApp) স্টেট
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderMsg, setSenderMsg] = useState('');
  const [emailStatus, setEmailStatus] = useState('idle'); // idle | sending | success | error

  const [timelineProgress, setTimelineProgress] = useState(0);
  const [showCvPrompt, setShowCvPrompt] = useState(false);
  const timelineRef = useRef(null);

  // লাইভ টাইপরাইটার অ্যানিমেশন
  const roles = [
    'CSE Student @ IUB',
    'Aspiring Software Engineer',
    'Frontend Web Developer',
    'Problem Solver & Tech Enthusiast',
  ];
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentRole = roles[roleIndex];
    const speed = isDeleting ? 40 : 85;
    const timer = setTimeout(() => {
      if (!isDeleting && displayedText.length < currentRole.length) {
        setDisplayedText(currentRole.slice(0, displayedText.length + 1));
      } else if (isDeleting && displayedText.length > 0) {
        setDisplayedText(currentRole.slice(0, displayedText.length - 1));
      } else if (!isDeleting && displayedText.length === currentRole.length) {
        setTimeout(() => setIsDeleting(true), 1400);
      } else if (isDeleting && displayedText.length === 0) {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % roles.length);
      }
    }, speed);
    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, roleIndex]);

  // স্মুথ নেভিগেশন স্ক্রল ফাংশন
  const smoothScrollTo = (e, targetId) => {
    if (e) e.preventDefault();
    setMenuOpen(false);
    if (targetId === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const element = document.getElementById(targetId);
    if (element) {
      const navOffset = 72;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: elementPosition - navOffset,
        behavior: 'smooth',
      });
    }
  };

  // মাউস ট্র্যাকিং, স্ক্রল প্রোগ্রেস, অ্যাক্টিভ সেকশন ও শর্টকাট
  useEffect(() => {
    const sectionIds = [
      'hero',
      'section-objective',
      'section-experience',
      'section-education',
      'section-skills',
      'section-projects',
      'section-contact',
    ];

    const onMouseMove = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    const onScroll = () => {
      const total = document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrollProgress(height > 0 ? (total / height) * 100 : 0);
      setShowBackToTop(window.scrollY > 280);

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.getBoundingClientRect().top <= 180) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }

      if (timelineRef.current) {
        const rect = timelineRef.current.getBoundingClientRect();
        const triggerPoint = window.innerHeight * 0.78;
        const pct = ((triggerPoint - rect.top) / rect.height) * 100;
        setTimelineProgress(Math.max(0, Math.min(100, pct)));
      }
    };
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTermOpen(false);
        setCmdOpen((p) => !p);
      } else if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault();
        setCmdOpen(false);
        setTermOpen((p) => !p);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setTermOpen(false);
        setLightboxImg(null);
      }
    };

    onScroll();
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // QR Code স্ক্যান করে ?cv=1 লিংকে ঢুকলে Pop-up ব্লক এড়াতে প্রম্পট ব্যানার দেখানো হবে
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('cv') === '1') {
      setShowCvPrompt(true);
    }
  }, []);

  // নতুন: স্ক্রলিং টেক স্ট্যাক মার্কির আইটেমসমূহ
  const marqueeItems = [
    { name: 'HTML5', color: '#E34F26' },
    { name: 'CSS3', color: '#1572B6' },
    { name: 'Tailwind CSS', color: '#06B6D4' },
    { name: 'JavaScript', color: '#eab308' },
    { name: 'React.js', color: '#61DAFB' },
    { name: 'Python', color: '#38bdf8' },
    { name: 'Git & GitHub', color: '#a855f7' },
    { name: 'Responsive Design', color: '#10b981' },
    { name: 'VS Code', color: '#3b82f6' },
  ];

  const projects = [
    {
      num: '01',
      title: 'Mehedi Hasan Seyam Profile Portfolio',
      subtitle: 'Personal Web Development Project',
      link: 'https://mehedihasanseyam.github.io/Mehedi-Hasan-Seyam/',
      description:
        'A clean, modern personal portfolio website showcasing academic credentials, core technical skills, and software development projects with an intuitive user interface.',
      tech: ['HTML5', 'CSS3', 'Tailwind CSS', 'JavaScript'],
    },
    {
      num: '02',
      title: 'Cash Memo - My Shop',
      subtitle: 'Web Utility & Billing App',
      link: 'https://mehedihasanseyam.github.io/Cash-Memo---My-Shop/',
      description:
        'A digital cash memo invoice generation tool built for retail shops to simplify itemized pricing, total billing calculations, and printable invoice layout creation.',
      tech: ['HTML5', 'CSS3', 'JavaScript'],
    },
    {
      num: '03',
      title: 'Faculty Academic Profile Website',
      subtitle: 'Web Development Project',
      link: 'https://muhammadmustafizurrahman.netlify.app',
      description:
        'Designed and developed a modern academic portfolio website for Muhammad Mustafizur Rahman, Adjunct Faculty at IUB (SLASS). Features an engaging user interface, integrated contact system, and a lightbox image gallery.',
      tech: ['HTML5', 'CSS3', 'Tailwind CSS', 'JavaScript'],
    },
    {
      num: '04',
      title: "Men's Zone Fashion",
      subtitle: 'E-Commerce Frontend Project',
      link: 'https://mehedihasanseyam.github.io/MENS-ZONE-FASHION/',
      description:
        "An e-commerce clothing storefront layout built to feature modern men's fashion apparel with interactive product displays and responsive layout design.",
      tech: ['HTML5', 'CSS3', 'Responsive Design'],
    },
    {
      num: '05',
      title: 'Jonaki Service Website',
      subtitle: 'Web Development Project',
      link: 'https://jonakiservice.vercel.app/',
      description:
        'I designed and built this simple service website for "Jonaki Service" using HTML and CSS to practice frontend layouts and basic web design concepts.',
      tech: ['HTML5', 'CSS3', 'Responsive Design'],
    },
  ];

  // ৫টি আপডেট করা স্কিল ও ল্যাঙ্গুয়েজ ক্যাটাগরি
  const skillCategories = [
    {
      id: 'prog',
      label: '1. Programming',
      items: [
        { icon: 'python', name: 'Python', level: 'Beginner' },
        { icon: 'js', name: 'JavaScript', level: 'Beginner (Learning)' },
      ],
    },
    {
      id: 'web',
      label: '2. Web Dev',
      items: [
        { icon: 'html', name: 'HTML5', level: 'Intermediate' },
        { icon: 'css', name: 'CSS3', level: 'Intermediate' },
        { icon: 'tailwind', name: 'Tailwind CSS', level: 'Intermediate' },
        { icon: 'react', name: 'React.js', level: 'Beginner (Learning)' },
      ],
    },
    {
      id: 'tools',
      label: '3. Office Tools',
      items: [
        { icon: 'word', name: 'Microsoft Word', level: 'Intermediate' },
        { icon: 'excel', name: 'Microsoft Excel', level: 'Beginner' },
        { icon: 'ppt', name: 'Microsoft PowerPoint', level: 'Intermediate' },
      ],
    },
    {
      id: 'soft',
      label: '4. Soft Skills',
      items: [
        { icon: 'problem', name: 'Problem-Solving Skills', level: 'Core Competency' },
        { icon: 'analytical', name: 'Analytical Thinking', level: 'Core Competency' },
        { icon: 'comm', name: 'Communication Skills', level: 'Core Competency' },
        { icon: 'team', name: 'Teamwork & Collaboration', level: 'Core Competency' },
        { icon: 'time', name: 'Time Management', level: 'Core Competency' },
        { icon: 'adapt', name: 'Adaptability', level: 'Core Competency' },
        { icon: 'learn', name: 'Continuous Learning', level: 'Core Competency' },
      ],
    },
    {
      id: 'lang',
      label: '5. Languages',
      items: [
        { icon: 'bn', name: 'Bengali', level: 'Native' },
        { icon: 'en', name: 'English', level: 'Proficient' },
      ],
    },
  ];

  // প্রফেশনাল ২-কলাম PDF রেজুমে (Profile Photo + Live Scannable QR Code সহ)
  const handleDownloadResume = () => {
    setShowCvPrompt(false);
    const resumeWindow = window.open('', '_blank', 'width=940,height=1150');
    if (!resumeWindow) {
      alert('Please allow pop-ups in your browser to generate and download the PDF Resume.');
      return;
    }

    const livePortfolioUrl = 'https://mehedihasanseyam.github.io/Mehedi-Hasan-Seyam/';
    const cvQrUrl = `${livePortfolioUrl}?cv=1`;
    const profileImgUrl = `${window.location.origin}${process.env.PUBLIC_URL}/profile.jpeg`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=110x110&margin=4&data=${encodeURIComponent(cvQrUrl)}`;

    const resumeHTML = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>CV - Mehedi Hasan Seyam</title>
        <style>
          @page { size: A4; margin: 0; }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
            color: #1e293b;
            background: #ffffff;
            line-height: 1.45;
            font-size: 10.5px;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .page {
            width: 210mm;
            min-height: 297mm;
            margin: 0 auto;
            background: #ffffff;
            display: flex;
            flex-direction: column;
          }
          .banner {
            background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #0f172a 100%);
            color: #ffffff;
            padding: 20px 26px;
            border-bottom: 4px solid #6366f1;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 16px;
          }
          .banner-profile {
            display: flex;
            align-items: center;
            gap: 14px;
            flex: 1.25;
          }
          .cv-photo {
            width: 74px;
            height: 74px;
            border-radius: 50%;
            object-fit: cover;
            object-position: top center;
            border: 2.5px solid #818cf8;
            box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.25);
            background: #1e293b;
            flex-shrink: 0;
          }
          .name {
            font-size: 22px;
            font-weight: 800;
            letter-spacing: 0.8px;
            color: #ffffff;
            line-height: 1.15;
          }
          .role-badge {
            display: inline-block;
            margin-top: 5px;
            padding: 3px 10px;
            border-radius: 999px;
            background: rgba(99, 102, 241, 0.25);
            border: 1px solid rgba(129, 140, 248, 0.45);
            color: #c7d2fe;
            font-size: 10px;
            font-weight: 600;
            letter-spacing: 0.3px;
          }
          .banner-contact-qr {
            display: flex;
            align-items: center;
            gap: 14px;
          }
          .banner-right {
            text-align: right;
            font-size: 9.5px;
            color: #cbd5e1;
            line-height: 1.65;
          }
          .banner-right a {
            color: #38bdf8;
            text-decoration: none;
            font-weight: 500;
          }
          .banner-right strong { color: #ffffff; }
          .qr-box {
            background: #ffffff;
            padding: 4px;
            border-radius: 8px;
            text-align: center;
            flex-shrink: 0;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
          }
          .qr-box img {
            width: 58px;
            height: 58px;
            display: block;
            border-radius: 4px;
          }
          .qr-label {
            font-size: 7px;
            font-weight: 800;
            color: #0f172a;
            letter-spacing: 0.4px;
            margin-top: 2px;
            text-transform: uppercase;
          }
          .main-grid {
            display: flex;
            flex: 1;
            padding: 18px 26px 20px;
            gap: 20px;
          }
          .col-left {
            flex: 1.55;
            display: flex;
            flex-direction: column;
            gap: 14px;
          }
          .col-right {
            flex: 1;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            padding: 14px 15px;
            display: flex;
            flex-direction: column;
            gap: 14px;
          }
          .sec-title {
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #0f172a;
            display: flex;
            align-items: center;
            gap: 7px;
            padding-bottom: 4px;
            margin-bottom: 8px;
            border-bottom: 1.5px solid #e2e8f0;
          }
          .sec-dot {
            width: 7px;
            height: 7px;
            border-radius: 2px;
            background: linear-gradient(135deg, #6366f1, #06b6d4);
            flex-shrink: 0;
          }
          .obj-text {
            color: #334155;
            font-size: 10px;
            line-height: 1.55;
            text-align: justify;
          }
          .proj-card {
            border-left: 2.5px solid #6366f1;
            padding-left: 10px;
            margin-bottom: 9px;
          }
          .proj-card:last-child { margin-bottom: 0; }
          .proj-head {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            gap: 8px;
          }
          .proj-title {
            font-size: 10.8px;
            font-weight: 700;
            color: #0f172a;
          }
          .proj-sub {
            font-size: 9px;
            color: #4f46e5;
            font-weight: 600;
          }
          .proj-link {
            font-size: 8.8px;
            color: #0284c7;
            text-decoration: none;
            word-break: break-all;
            display: block;
            margin: 1px 0 3px;
          }
          .proj-desc {
            font-size: 9.8px;
            color: #475569;
            line-height: 1.45;
          }
          .tech-tags {
            display: flex;
            flex-wrap: wrap;
            gap: 4px;
            margin-top: 4px;
          }
          .tech-tag {
            font-size: 8.2px;
            font-weight: 600;
            padding: 1.5px 6px;
            border-radius: 4px;
            background: #eef2ff;
            color: #4338ca;
            border: 1px solid #c7d2fe;
          }
          .edu-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 7px;
            padding: 8px 10px;
            margin-bottom: 7px;
          }
          .edu-card:last-child { margin-bottom: 0; }
          .edu-deg {
            font-size: 10.2px;
            font-weight: 700;
            color: #0f172a;
          }
          .edu-inst {
            font-size: 9.5px;
            color: #334155;
            margin-top: 2px;
          }
          .edu-meta {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 4px;
            font-size: 8.8px;
            color: #64748b;
            font-weight: 600;
          }
          .gpa-pill {
            background: #ecfeff;
            color: #0e7490;
            border: 1px solid #a5f3fc;
            padding: 1px 6px;
            border-radius: 999px;
            font-weight: 700;
          }
          .skill-group { margin-bottom: 7px; }
          .skill-group:last-child { margin-bottom: 0; }
          .skill-group-title {
            font-size: 9px;
            font-weight: 700;
            color: #475569;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 4px;
          }
          .pill-wrap {
            display: flex;
            flex-wrap: wrap;
            gap: 4px;
          }
          .skill-pill {
            font-size: 9px;
            font-weight: 600;
            padding: 2px 6.5px;
            border-radius: 5px;
            background: #ffffff;
            border: 1px solid #cbd5e1;
            color: #1e293b;
          }
          .skill-pill span {
            color: #64748b;
            font-weight: 500;
            font-size: 8px;
          }
          .lang-row {
            display: flex;
            justify-content: space-between;
            background: #ffffff;
            border: 1px solid #e2e8f0;
            padding: 4.5px 8px;
            border-radius: 6px;
            margin-bottom: 5px;
            font-size: 9.8px;
          }
          .lang-row:last-child { margin-bottom: 0; }
          .cv-footer {
            margin-top: auto;
            padding: 8px 26px 12px;
            border-top: 1px solid #e2e8f0;
            display: flex;
            justify-content: space-between;
            font-size: 8.5px;
            color: #64748b;
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="banner">
            <div class="banner-profile">
              <img
                src="${profileImgUrl}"
                alt="Mehedi Hasan Seyam"
                class="cv-photo"
                onerror="this.style.display='none'"
              />
              <div>
                <div class="name">MEHEDI HASAN SEYAM</div>
                <div class="role-badge">B.Sc. in CSE Student • Aspiring Software Engineer</div>
              </div>
            </div>

            <div class="banner-contact-qr">
              <div class="banner-right">
                <div>Phone: <strong>+880 1759333003</strong></div>
                <div>Email: <a href="mailto:mhs2700823@gmail.com">mhs2700823@gmail.com</a></div>
                <div>LinkedIn: <a href="https://www.linkedin.com/in/mehedi-hasan-seyam-b8017a40a">linkedin.com/in/mehedi-hasan-seyam-b8017a40a</a></div>
                <div>Portfolio: <a href="${livePortfolioUrl}">mehedihasanseyam.github.io</a></div>
              </div>
              <div class="qr-box">
                <img src="${qrCodeUrl}" alt="CV QR Code" />
                <div class="qr-label">Scan Live CV</div>
              </div>
            </div>
          </div>

          <div class="main-grid">
            <div class="col-left">
              <div>
                <div class="sec-title"><span class="sec-dot"></span>Career Objective</div>
                <p class="obj-text">
                  A motivated and dedicated Computer Science and Engineering student seeking an opportunity to apply my academic knowledge, technical skills, and problem-solving abilities in a professional environment. Eager to contribute to the success of an organization while continuously learning, developing new skills, and growing both personally and professionally.
                </p>
              </div>

              <div>
                <div class="sec-title"><span class="sec-dot"></span>Projects & Practical Work</div>
                ${projects
                  .map(
                    (p) => `
                  <div class="proj-card">
                    <div class="proj-head">
                      <span class="proj-title">${p.title}</span>
                      <span class="proj-sub">${p.subtitle}</span>
                    </div>
                    <a class="proj-link" href="${p.link}">${p.link}</a>
                    <p class="proj-desc">${p.description}</p>
                    <div class="tech-tags">
                      ${p.tech.map((t) => `<span class="tech-tag">${t}</span>`).join('')}
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>

              <div>
                <div class="sec-title"><span class="sec-dot"></span>Experience</div>
                <p class="obj-text">
                  Currently seeking entry-level opportunities; gained practical knowledge and hands-on experience through academic projects, coursework, and self-directed web development projects.
                </p>
              </div>
            </div>

            <div class="col-right">
              <div>
                <div class="sec-title"><span class="sec-dot"></span>Academic Qualifications</div>

                <div class="edu-card">
                  <div class="edu-deg">B.Sc. in Computer Science & Engineering</div>
                  <div class="edu-inst">Independent University, Bangladesh (IUB)</div>
                  <div class="edu-meta">
                    <span>2025 – Present</span>
                    <span class="gpa-pill">CGPA: 3.12 / 4.00</span>
                  </div>
                </div>

                <div class="edu-card">
                  <div class="edu-deg">Higher Secondary Certificate (H.S.C)</div>
                  <div class="edu-inst">Principal Kazi Faruky College • Science</div>
                  <div class="edu-meta">
                    <span>Cumilla Board • 2024</span>
                    <span class="gpa-pill">GPA: 4.62 / 5.00</span>
                  </div>
                </div>

                <div class="edu-card">
                  <div class="edu-deg">Secondary School Certificate (S.S.C)</div>
                  <div class="edu-inst">Principal Kazi Faruky School • Science</div>
                  <div class="edu-meta">
                    <span>Cumilla Board • 2022</span>
                    <span class="gpa-pill">GPA: 4.89 / 5.00</span>
                  </div>
                </div>
              </div>

              <div>
                <div class="sec-title"><span class="sec-dot"></span>Technical & Office Skills</div>

                <div class="skill-group">
                  <div class="skill-group-title">Programming</div>
                  <div class="pill-wrap">
                    <span class="skill-pill">Python <span>(Beginner)</span></span>
                    <span class="skill-pill">JavaScript <span>(Learning)</span></span>
                  </div>
                </div>

                <div class="skill-group">
                  <div class="skill-group-title">Web Development</div>
                  <div class="pill-wrap">
                    <span class="skill-pill">HTML5 <span>(Intermediate)</span></span>
                    <span class="skill-pill">CSS3 <span>(Intermediate)</span></span>
                    <span class="skill-pill">Tailwind CSS <span>(Intermediate)</span></span>
                    <span class="skill-pill">React.js <span>(Learning)</span></span>
                  </div>
                </div>

                <div class="skill-group">
                  <div class="skill-group-title">Productivity Tools</div>
                  <div class="pill-wrap">
                    <span class="skill-pill">MS Word <span>(Intermediate)</span></span>
                    <span class="skill-pill">MS PowerPoint <span>(Intermediate)</span></span>
                    <span class="skill-pill">MS Excel <span>(Beginner)</span></span>
                  </div>
                </div>
              </div>

              <div>
                <div class="sec-title"><span class="sec-dot"></span>Soft Skills</div>
                <div class="pill-wrap">
                  <span class="skill-pill">Problem-Solving</span>
                  <span class="skill-pill">Analytical Thinking</span>
                  <span class="skill-pill">Communication</span>
                  <span class="skill-pill">Teamwork</span>
                  <span class="skill-pill">Time Management</span>
                  <span class="skill-pill">Adaptability</span>
                  <span class="skill-pill">Continuous Learning</span>
                </div>
              </div>

              <div>
                <div class="sec-title"><span class="sec-dot"></span>Languages</div>
                <div class="lang-row">
                  <strong>Bengali</strong>
                  <span style="color:#0e7490; font-weight:700;">Native</span>
                </div>
                <div class="lang-row">
                  <strong>English</strong>
                  <span style="color:#4338ca; font-weight:700;">Proficient</span>
                </div>
              </div>
            </div>
          </div>

          <div class="cv-footer">
            <span>Curriculum Vitae — Mehedi Hasan Seyam</span>
            <span>Interactive Portfolio: mehedihasanseyam.github.io/Mehedi-Hasan-Seyam</span>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 600);
          };
        </script>
      </body>
      </html>
    `;

    resumeWindow.document.open();
    resumeWindow.document.write(resumeHTML);
    resumeWindow.document.close();
  };

  const filterCategories = ['All', 'JavaScript', 'Tailwind CSS', 'Responsive Design'];
  const filteredProjects =
    selectedFilter === 'All' ? projects : projects.filter((p) => p.tech.includes(selectedFilter));

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('mhs2700823@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  // সরাসরি Web3Forms দিয়ে ইমেইল পাঠানোর ফাংশন
  const handleDirectEmail = async (e) => {
    e.preventDefault();
    if (!senderMsg.trim()) return;
    setEmailStatus('sending');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: 'YOUR_WEB3FORMS_ACCESS_KEY', // এখানে আপনার Web3Forms Access Key বসান
          subject: `New Portfolio Message from ${senderName || 'Visitor'}`,
          from_name: senderName || 'Portfolio Visitor',
          email: senderEmail || 'no-reply@portfolio.com',
          message: senderMsg,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setEmailStatus('success');
        setSenderName('');
        setSenderEmail('');
        setSenderMsg('');
        setTimeout(() => setEmailStatus('idle'), 5000);
      } else {
        setEmailStatus('error');
        setTimeout(() => setEmailStatus('idle'), 5000);
      }
    } catch {
      setEmailStatus('error');
      setTimeout(() => setEmailStatus('idle'), 5000);
    }
  };

  const handleQuickWhatsApp = () => {
    const text = `Hello Seyam! I'm ${senderName || 'a visitor'}. ${senderMsg || 'I visited your portfolio and would like to connect.'}`;
    window.open(`https://wa.me/8801759333003?text=${encodeURIComponent(text)}`, '_blank');
  };

  const commandActions = [
    { label: 'Open Interactive Terminal (>_)', action: () => setTermOpen(true) },
    { label: 'Download Professional PDF Resume', action: handleDownloadResume },
    { label: `Switch to ${isLight ? 'Dark' : 'Light'} Mode`, action: toggleTheme },
    { label: '01. Career Objective', action: () => smoothScrollTo(null, 'section-objective') },
    { label: '02. Experience', action: () => smoothScrollTo(null, 'section-experience') },
    { label: '03. Academic Timeline', action: () => smoothScrollTo(null, 'section-education') },
    { label: '04. Skills & Languages', action: () => smoothScrollTo(null, 'section-skills') },
    { label: '05. Projects & Work', action: () => smoothScrollTo(null, 'section-projects') },
    { label: '06. Contact & Connect', action: () => smoothScrollTo(null, 'section-contact') },
    { label: 'Copy Email (mhs2700823@gmail.com)', action: handleCopyEmail },
    { label: 'Message on WhatsApp', action: () => window.open('https://wa.me/8801759333003', '_blank') },
  ].filter((c) => c.label.toLowerCase().includes(cmdQuery.toLowerCase()));

  const navDots = [
    { id: 'hero', label: 'Top' },
    { id: 'section-objective', label: '01. Objective' },
    { id: 'section-experience', label: '02. Experience' },
    { id: 'section-education', label: '03. Academic' },
    { id: 'section-skills', label: '04. Skills' },
    { id: 'section-projects', label: '05. Projects' },
    { id: 'section-contact', label: '06. Contact' },
  ];

  const activeSkillGroup = skillCategories.find((cat) => cat.id === skillTab) || skillCategories[0];

  return (
    <div className={`portfolio-root ${isLight ? 'light-mode' : 'dark-mode'}`}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body {
          font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
          overflow-x: hidden;
          -webkit-tap-highlight-color: transparent;
        }

        .dark-mode {
          --bg-main: #040710;
          --text-main: #f8fafc;
          --text-body: #cbd5e1;
          --text-muted: #94a3b8;
          --nav-bg: rgba(4, 7, 16, 0.85);
          --card-bg: rgba(15, 23, 42, 0.48);
          --card-border: rgba(255, 255, 255, 0.09);
          --card-shadow: 0 16px 36px rgba(0, 0, 0, 0.48);
          --pill-bg: rgba(168, 85, 247, 0.14);
          --pill-text: #d8b4fe;
          --input-bg: rgba(8, 12, 26, 0.9);
          --grid-line: rgba(168, 85, 247, 0.05);
          --hero-grad: linear-gradient(90deg, #ffffff, #d8b4fe, #67e8f9, #ffffff);
          --accent-grad: linear-gradient(90deg, #c084fc, #22d3ee);
          --chip-bg: rgba(11, 16, 33, 0.94);
          --cmd-bg: #0b1021;
          --code-bg: rgba(8, 12, 26, 0.82);
        }

        .light-mode {
          --bg-main: #f8fafc;
          --text-main: #0f172a;
          --text-body: #334155;
          --text-muted: #64748b;
          --nav-bg: rgba(248, 250, 252, 0.88);
          --card-bg: rgba(255, 255, 255, 0.9);
          --card-border: rgba(148, 163, 184, 0.28);
          --card-shadow: 0 12px 30px rgba(15, 23, 42, 0.07);
          --pill-bg: rgba(126, 34, 206, 0.09);
          --pill-text: #6b21a8;
          --input-bg: #ffffff;
          --grid-line: rgba(126, 34, 206, 0.05);
          --hero-grad: linear-gradient(90deg, #0f172a, #7e22ce, #0891b2, #0f172a);
          --accent-grad: linear-gradient(90deg, #7e22ce, #0891b2);
          --chip-bg: rgba(255, 255, 255, 0.96);
          --cmd-bg: #ffffff;
          --code-bg: rgba(255, 255, 255, 0.94);
        }

        .portfolio-root {
          min-height: 100vh;
          padding-bottom: 64px;
          position: relative;
          background-color: var(--bg-main);
          color: var(--text-main);
          transition: background-color 0.35s ease, color 0.35s ease;
        }
        .cv-banner {
          position: relative;
          z-index: 60;
          background: linear-gradient(90deg, #4f46e5, #0891b2);
          color: #ffffff;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          font-size: 13px;
          font-weight: 600;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
        }
        .cv-banner-btn {
          background: #ffffff;
          color: #0f172a;
          border: none;
          padding: 7px 14px;
          border-radius: 8px;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }
        .cv-banner-close {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.5);
          color: #ffffff;
          padding: 5px 10px;
          border-radius: 8px;
          font-size: 12px;
          cursor: pointer;
        }
        .bg-grid {
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(to right, var(--grid-line) 1px, transparent 1px),
            linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px);
          background-size: 46px 46px;
          pointer-events: none;
          z-index: 0;
        }
        .orb {
          position: fixed;
          border-radius: 50%;
          filter: blur(120px);
          pointer-events: none;
          z-index: 0;
          animation: orbPulse 8s ease-in-out infinite alternate;
        }
        .orb-1 { top: -80px; left: -80px; width: 380px; height: 380px; background: rgba(147, 51, 234, 0.2); }
        .orb-2 { top: 38%; right: -100px; width: 380px; height: 380px; background: rgba(6, 182, 212, 0.16); animation-delay: 2s; }
        .orb-3 { bottom: 5%; left: 22%; width: 350px; height: 350px; background: rgba(217, 70, 239, 0.12); animation-delay: 4s; }

        @keyframes orbPulse {
          0% { transform: scale(1) translate(0, 0); opacity: 0.65; }
          100% { transform: scale(1.2) translate(25px, -20px); opacity: 1; }
        }
        @keyframes floatAvatar {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes floatBadge {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        @keyframes gradientText {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes pingDot {
          0% { transform: scale(1); opacity: 1; }
          75%, 100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes blinkCursor {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes glowSpin {
          0% { filter: hue-rotate(0deg) blur(15px); }
          100% { filter: hue-rotate(360deg) blur(15px); }
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes heroStagger {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes dotPulseRing {
          0% { box-shadow: 0 0 0 0 rgba(147, 51, 234, 0.55); }
          70% { box-shadow: 0 0 0 8px rgba(147, 51, 234, 0); }
          100% { box-shadow: 0 0 0 0 rgba(147, 51, 234, 0); }
        }
        @keyframes marqueeScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        .hero-stagger-1 { animation: heroStagger 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.05s both; }
        .hero-stagger-2 { animation: heroStagger 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.16s both; }
        .hero-stagger-3 { animation: heroStagger 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.27s both; }
        .hero-stagger-4 { animation: heroStagger 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.38s both; }
        .hero-stagger-avatar { animation: heroStagger 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.22s both; }

        .scroll-bar-track {
          position: fixed;
          top: 0; left: 0; width: 100%; height: 3px;
          z-index: 100;
        }
        .scroll-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #9333ea, #ec4899, #06b6d4);
          box-shadow: 0 0 12px rgba(147, 51, 234, 0.8);
          transition: width 0.12s ease-out;
        }

        .side-dots {
          position: fixed;
          right: 22px;
          top: 50%;
          transform: translateY(-50%);
          z-index: 45;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        @media (max-width: 1080px) {
          .side-dots { display: none; }
        }
        .side-dot-link {
          width: 10px;
          height: 10px;
          border-radius: 999px;
          background: var(--card-border);
          border: 1px solid rgba(147, 51, 234, 0.45);
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
          position: relative;
          display: block;
        }
        .side-dot-link:hover {
          background: #9333ea;
          transform: scale(1.2);
        }
        .side-dot-link.active {
          height: 28px;
          background: linear-gradient(180deg, #9333ea, #06b6d4);
          border-color: transparent;
          box-shadow: 0 0 12px rgba(147, 51, 234, 0.75);
        }
        .side-dot-tooltip {
          position: absolute;
          right: 20px;
          top: 50%;
          transform: translateY(-50%) translateX(6px);
          background: var(--chip-bg);
          color: var(--text-main);
          border: 1px solid var(--card-border);
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          box-shadow: var(--card-shadow);
          transition: all 0.2s ease;
        }
        .side-dot-link:hover .side-dot-tooltip {
          opacity: 1;
          transform: translateY(-50%) translateX(0);
        }

        .navbar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: var(--nav-bg);
          backdrop-filter: blur(18px);
          border-bottom: 1px solid var(--card-border);
          transition: background 0.35s ease;
        }
        .nav-inner {
          max-width: 920px;
          margin: 0 auto;
          padding: 13px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }
        .brand {
          font-size: 19px;
          font-weight: 800;
          letter-spacing: 1.4px;
          color: var(--text-main);
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .brand-dot {
          width: 9px; height: 9px;
          border-radius: 50%;
          background: linear-gradient(135deg, #9333ea, #06b6d4);
          box-shadow: 0 0 12px #9333ea;
        }
        .nav-actions { display: flex; align-items: center; gap: 8px; }
        .btn-term {
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(16, 185, 129, 0.4);
          color: #10b981;
          padding: 7px 12px;
          border-radius: 10px;
          font-family: 'Consolas', monospace;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.25s;
        }
        .btn-term:hover {
          background: #10b981;
          color: #ffffff;
          box-shadow: 0 4px 16px rgba(16, 185, 129, 0.35);
          transform: translateY(-1px);
        }
        .btn-jump {
          background: var(--card-bg);
          border: 1px solid var(--card-border);
          color: var(--text-body);
          padding: 7px 12px;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.25s;
        }
        .btn-jump:hover { background: rgba(168, 85, 247, 0.18); border-color: #9333ea; color: var(--text-main); }
        .kbd-badge {
          background: var(--bg-main);
          border: 1px solid var(--card-border);
          padding: 2px 6px;
          border-radius: 5px;
          font-size: 10px;
          color: #9333ea;
        }
        .btn-theme {
          background: var(--card-bg);
          border: 1px solid var(--card-border);
          color: var(--text-main);
          padding: 7px 12px;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 5px;
          transition: all 0.25s;
        }
        .btn-theme:hover {
          border-color: #9333ea;
          background: rgba(168, 85, 247, 0.18);
          transform: translateY(-1px);
        }
        .btn-menu {
          background: var(--card-bg);
          border: 1px solid var(--card-border);
          color: var(--text-main);
          padding: 7px 11px;
          border-radius: 10px;
          cursor: pointer;
          font-size: 16px;
          line-height: 1;
          transition: all 0.25s;
        }
        .btn-menu:hover { background: rgba(168, 85, 247, 0.2); border-color: #9333ea; }

        .dropdown-nav {
          max-width: 920px;
          margin: 0 auto;
          padding: 12px 20px 16px;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 8px;
          border-top: 1px solid var(--card-border);
          animation: fadeSlideIn 0.25s ease;
        }
        .dropdown-link {
          text-decoration: none;
          color: var(--text-body);
          font-size: 12.5px;
          font-weight: 500;
          padding: 10px 12px;
          border-radius: 10px;
          background: var(--card-bg);
          border: 1px solid var(--card-border);
          transition: all 0.25s;
        }
        .dropdown-link:hover {
          border-color: #9333ea;
          background: rgba(168, 85, 247, 0.16);
          color: var(--text-main);
          transform: translateX(4px);
        }

        .term-modal {
          width: 100%;
          max-width: 680px;
          background: #070b14;
          border: 1px solid rgba(16, 185, 129, 0.45);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75);
          font-family: 'Consolas', 'Courier New', monospace;
          animation: fadeSlideIn 0.22s ease;
        }
        .term-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 14px;
          background: #0f172a;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .term-title {
          color: #94a3b8;
          font-size: 12px;
          font-weight: 600;
        }
        .term-close-btn {
          background: rgba(239, 68, 68, 0.14);
          border: 1px solid rgba(239, 68, 68, 0.35);
          color: #f87171;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }
        .term-close-btn:hover { background: #ef4444; color: #fff; }
        .term-quick-bar {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
          padding: 8px 12px;
          background: rgba(15, 23, 42, 0.7);
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }
        .term-chip {
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: #34d399;
          padding: 4px 10px;
          border-radius: 6px;
          font-family: 'Consolas', monospace;
          font-size: 11px;
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.2s;
        }
        .term-chip:hover { background: #10b981; color: #040710; font-weight: 700; }
        .term-body {
          padding: 14px;
          height: 320px;
          overflow-y: auto;
          font-size: 12.5px;
          line-height: 1.65;
          color: #e2e8f0;
          cursor: text;
        }
        .term-line { margin-bottom: 10px; }
        .term-prompt { color: #10b981; font-weight: 700; margin-right: 8px; }
        .term-pre {
          font-family: inherit;
          white-space: pre-wrap;
          word-break: break-word;
          margin: 0;
        }
        .term-sys .term-pre { color: #38bdf8; }
        .term-out .term-pre { color: #cbd5e1; }
        .term-err .term-pre { color: #f87171; }
        .term-input-row {
          display: flex;
          align-items: center;
          margin-top: 6px;
        }
        .term-input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: #f8fafc;
          font-family: inherit;
          font-size: 13px;
        }

        .container {
          position: relative;
          z-index: 10;
          max-width: 920px;
          margin: 0 auto;
          padding: 40px 20px 0;
        }

        .hero {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 36px;
          flex-wrap: wrap-reverse;
          margin-bottom: 36px;
        }
        .hero-text { flex: 1; min-width: 280px; }
        .typewriter-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          border-radius: 999px;
          background: var(--pill-bg);
          border: 1px solid rgba(168, 85, 247, 0.35);
          font-family: monospace;
          font-size: 12.5px;
          font-weight: 600;
          color: var(--pill-text);
          margin-bottom: 14px;
          max-width: 100%;
        }
        .ping-wrapper { position: relative; width: 8px; height: 8px; flex-shrink: 0; }
        .ping-ring {
          position: absolute; inset: 0; border-radius: 50%;
          background: #34d399; animation: pingDot 1.5s infinite;
        }
        .ping-core { position: relative; width: 8px; height: 8px; border-radius: 50%; background: #10b981; }
        .cursor-blink { color: #0891b2; animation: blinkCursor 0.8s infinite; font-weight: bold; }

        .hero-title {
          font-size: clamp(28px, 5vw, 46px);
          font-weight: 800;
          line-height: 1.15;
          margin-bottom: 10px;
          background: var(--hero-grad);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradientText 5s linear infinite;
        }

        /* নতুন: লোকেশন ও অ্যাভেইলেবিলিটি ব্যাজ */
        .location-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 12px;
          border-radius: 8px;
          background: var(--card-bg);
          border: 1px solid var(--card-border);
          font-size: 12px;
          font-weight: 600;
          color: var(--text-body);
          margin-bottom: 14px;
        }
        .loc-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #10b981;
          box-shadow: 0 0 8px #10b981;
          flex-shrink: 0;
        }

        .hero-desc {
          font-size: 14px;
          line-height: 1.75;
          color: var(--text-body);
          margin-bottom: 22px;
        }
        .hero-btns { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
        .btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          text-align: center;
          text-decoration: none;
          padding: 12px 20px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 600;
          color: #fff;
          background: linear-gradient(135deg, #9333ea, #0891b2);
          box-shadow: 0 8px 25px rgba(147, 51, 234, 0.3);
          border: none;
          cursor: pointer;
        }
        .btn-resume {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          text-align: center;
          text-decoration: none;
          padding: 12px 20px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 600;
          color: var(--text-main);
          background: var(--pill-bg);
          border: 1px solid rgba(147, 51, 234, 0.45);
          cursor: pointer;
          font-family: inherit;
        }
        .btn-resume:hover {
          background: rgba(147, 51, 234, 0.25);
          border-color: #9333ea;
        }
        .btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          text-align: center;
          text-decoration: none;
          padding: 12px 20px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 600;
          color: var(--text-main);
          background: var(--card-bg);
          border: 1px solid var(--card-border);
          cursor: pointer;
        }
        .btn-secondary:hover {
          border-color: #0891b2;
        }

        /* নতুন: হিরো কুইক সোশ্যাল আইকন রো */
        .hero-social-strip {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 16px;
          flex-wrap: wrap;
        }
        .hero-social-label {
          font-size: 11.5px;
          font-weight: 600;
          color: var(--text-muted);
          margin-right: 2px;
        }
        .hero-icon-link {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--card-bg);
          border: 1px solid var(--card-border);
          transition: all 0.25s ease;
          text-decoration: none;
        }
        .hero-icon-link:hover {
          transform: translateY(-3px) scale(1.06);
          border-color: #9333ea;
          box-shadow: 0 6px 16px rgba(147, 51, 234, 0.25);
        }

        .avatar-wrapper {
          position: relative;
          animation: floatAvatar 4.5s ease-in-out infinite;
          cursor: pointer;
          margin: 0 auto;
        }
        .avatar-glow {
          position: absolute;
          inset: -6px;
          border-radius: 22px;
          background: linear-gradient(135deg, #9333ea, #ec4899, #06b6d4);
          opacity: 0.6;
          animation: glowSpin 6s linear infinite;
        }
        .avatar-box {
          position: relative;
          width: 220px;
          height: 285px;
          border-radius: 18px;
          background: var(--chip-bg);
          border: 1px solid var(--card-border);
          padding: 6px;
          overflow: hidden;
          transition: transform 0.35s;
        }
        .avatar-wrapper:hover .avatar-box { transform: scale(1.03); }
        .avatar-box img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          border-radius: 12px;
        }
        .floating-chip {
          position: absolute;
          padding: 6px 11px;
          border-radius: 11px;
          background: var(--chip-bg);
          backdrop-filter: blur(12px);
          border: 1px solid var(--card-border);
          font-size: 11px;
          font-weight: 700;
          box-shadow: var(--card-shadow);
          animation: floatBadge 3.5s ease-in-out infinite;
          z-index: 5;
          white-space: nowrap;
        }
        .chip-top { top: -10px; right: -12px; border-color: rgba(147, 51, 234, 0.45); color: #9333ea; }
        .chip-bottom { bottom: -10px; left: -12px; border-color: rgba(8, 145, 178, 0.45); color: #0891b2; animation-delay: 1.5s; }

        .dev-showcase {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }
        .code-window {
          background: var(--code-bg);
          backdrop-filter: blur(14px);
          border: 1px solid var(--card-border);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: var(--card-shadow);
          font-family: 'Consolas', 'Courier New', monospace;
          font-size: 12.5px;
        }
        .code-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
          padding: 9px 12px;
          background: rgba(148, 163, 184, 0.08);
          border-bottom: 1px solid var(--card-border);
        }
        .code-filename {
          font-size: 11px;
          color: var(--text-muted);
        }
        .code-tab-btn {
          background: transparent;
          border: 1px solid transparent;
          border-radius: 6px;
          padding: 2px 7px;
          font-size: 10.5px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .code-tab-btn.active {
          background: rgba(148, 163, 184, 0.12);
        }
        .code-run-btn {
          background: rgba(16, 185, 129, 0.16);
          border: 1px solid rgba(16, 185, 129, 0.45);
          color: #10b981;
          border-radius: 6px;
          padding: 2px 8px;
          font-size: 10.5px;
          font-weight: 700;
          cursor: pointer;
          margin-left: 2px;
          transition: all 0.2s ease;
        }
        .code-run-btn:hover {
          background: #10b981;
          color: #ffffff;
        }
        .code-terminal {
          padding: 9px 14px;
          background: rgba(2, 6, 23, 0.65);
          border-top: 1px solid var(--card-border);
          font-size: 11px;
          animation: fadeSlideIn 0.25s ease;
        }
        .light-mode .code-terminal {
          background: rgba(241, 245, 249, 0.95);
        }
        .win-dots { display: flex; gap: 6px; }
        .win-dot { width: 10px; height: 10px; border-radius: 50%; }
        .code-body { padding: 14px 16px; line-height: 1.65; color: var(--text-body); overflow-x: auto; }
        .c-kw { color: #c084fc; font-weight: 600; }
        .c-var { color: #38bdf8; }
        .c-str { color: #10b981; }
        .c-key { color: #f472b6; }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }
        .stat-box {
          background: var(--card-bg);
          backdrop-filter: blur(14px);
          border: 1px solid var(--card-border);
          border-radius: 14px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          box-shadow: var(--card-shadow);
          transition: transform 0.25s, border-color 0.25s;
        }
        .stat-box:hover { transform: translateY(-3px); border-color: rgba(147, 51, 234, 0.45); }
        .stat-num {
          font-size: 22px;
          font-weight: 800;
          background: var(--accent-grad);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .stat-lbl { font-size: 11.5px; color: var(--text-muted); font-weight: 600; margin-top: 2px; }

        /* নতুন: অ্যানিমেটেড স্ক্রলিং টেক স্ট্যাক মার্কি */
        .marquee-wrapper {
          overflow: hidden;
          position: relative;
          margin-bottom: 36px;
          padding: 12px 0;
          border-top: 1px solid var(--card-border);
          border-bottom: 1px solid var(--card-border);
          background: var(--card-bg);
          backdrop-filter: blur(10px);
          border-radius: 12px;
        }
        .marquee-track {
          display: flex;
          width: max-content;
          animation: marqueeScroll 24s linear infinite;
        }
        .marquee-wrapper:hover .marquee-track {
          animation-play-state: paused;
        }
        .marquee-item {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 0 22px;
          font-size: 12.5px;
          font-weight: 700;
          color: var(--text-body);
          white-space: nowrap;
        }
        .marquee-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .sec-block {
          border-top: 1px solid var(--card-border);
          padding-top: 34px;
          margin-bottom: 40px;
        }
        .sec-label {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          background: var(--accent-grad);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 16px;
        }
        .glass-card {
          position: relative;
          overflow: hidden;
          background: var(--card-bg);
          backdrop-filter: blur(14px);
          border: 1px solid var(--card-border);
          border-radius: 16px;
          padding: 20px;
          box-shadow: var(--card-shadow);
          transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease, background 0.35s ease;
        }
        .glass-card:hover {
          border-color: rgba(147, 51, 234, 0.5);
          transform: translateY(-4px);
        }
        .card-text { font-size: 14px; line-height: 1.75; color: var(--text-body); }

        .timeline-wrap {
          position: relative;
          padding-left: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .timeline-track-line {
          position: absolute;
          left: 6px;
          top: 12px;
          bottom: 12px;
          width: 2px;
          background: rgba(148, 163, 184, 0.2);
          border-radius: 2px;
        }
        .timeline-fill-line {
          position: absolute;
          left: 6px;
          top: 12px;
          width: 2px;
          max-height: calc(100% - 24px);
          background: linear-gradient(180deg, #9333ea, #06b6d4, #10b981);
          box-shadow: 0 0 10px rgba(147, 51, 234, 0.65);
          border-radius: 2px;
          transition: height 0.15s ease-out;
        }
        .timeline-item { position: relative; }
        .timeline-dot {
          position: absolute;
          left: -23px;
          top: 22px;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: var(--bg-main);
          border: 2.5px solid #9333ea;
          animation: dotPulseRing 2.6s infinite;
          z-index: 2;
        }
        .edu-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
        .edu-title { font-size: 16px; font-weight: 700; color: var(--text-main); line-height: 1.35; }
        .badge-gpa {
          font-size: 11.5px;
          font-weight: 600;
          padding: 4px 11px;
          border-radius: 999px;
          background: var(--pill-bg);
          border: 1px solid rgba(147, 51, 234, 0.35);
          color: var(--pill-text);
        }
        .edu-line { font-size: 13px; color: var(--text-body); margin-top: 4px; line-height: 1.55; }
        .edu-muted { color: var(--text-muted); font-weight: 500; }

        .tab-bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 18px; }
        .tab-btn {
          padding: 8px 14px;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid var(--card-border);
          background: var(--card-bg);
          color: var(--text-muted);
          white-space: nowrap;
          transition: all 0.25s;
        }
        .tab-btn.active, .tab-btn:hover {
          background: rgba(147, 51, 234, 0.18);
          border-color: #9333ea;
          color: var(--text-main);
        }
        .skill-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 12px;
          animation: fadeSlideIn 0.4s ease;
        }
        .skill-card {
          padding: 16px 18px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }
        .skill-icon-box {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(148, 163, 184, 0.1);
          border: 1px solid var(--card-border);
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.3s ease, box-shadow 0.3s ease;
        }
        .skill-card:hover .skill-icon-box {
          transform: scale(1.14) rotate(-5deg);
          border-color: rgba(147, 51, 234, 0.55);
          box-shadow: 0 0 14px rgba(147, 51, 234, 0.3);
        }
        .skill-card:hover {
          box-shadow: 0 12px 28px rgba(147, 51, 234, 0.18);
        }
        .skill-name { font-size: 14px; font-weight: 700; color: var(--text-main); }
        .skill-level-pill {
          font-size: 11px;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 999px;
          background: var(--pill-bg);
          border: 1px solid rgba(147, 51, 234, 0.32);
          color: var(--pill-text);
          white-space: nowrap;
        }

        .proj-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
        .filter-group { display: flex; gap: 6px; flex-wrap: wrap; }
        .filter-btn {
          padding: 6px 13px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          border: 1px solid var(--card-border);
          background: var(--card-bg);
          color: var(--text-muted);
          white-space: nowrap;
          transition: all 0.25s;
        }
        .filter-btn.active, .filter-btn:hover {
          background: linear-gradient(135deg, #9333ea, #0891b2);
          color: #fff;
          border-color: transparent;
        }
        .proj-stack { display: flex; flex-direction: column; gap: 16px; }
        .proj-chrome {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 10px;
          margin-bottom: 12px;
          border-bottom: 1px solid var(--card-border);
        }
        .proj-num {
          font-family: monospace;
          font-size: 11px;
          font-weight: 700;
          color: var(--text-muted);
        }
        .proj-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
        .proj-sub { font-size: 12px; color: #0891b2; font-weight: 600; margin-top: 2px; }
        .btn-demo {
          text-decoration: none;
          font-size: 12px;
          font-weight: 600;
          color: var(--text-main);
          padding: 7px 14px;
          border-radius: 10px;
          background: var(--pill-bg);
          border: 1px solid rgba(147, 51, 234, 0.4);
          transition: all 0.25s;
          white-space: nowrap;
        }
        .btn-demo:hover { background: linear-gradient(135deg, #9333ea, #0891b2); color: #fff; }
        .tech-row { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--card-border); }
        .tech-pill {
          font-size: 11px;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 6px;
          background: rgba(8, 145, 178, 0.12);
          border: 1px solid rgba(8, 145, 178, 0.3);
          color: #0891b2;
        }

        .contact-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; padding-bottom: 16px; border-bottom: 1px solid var(--card-border); margin-bottom: 16px; }
        .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin: 10px 0 12px; }
        .input-box {
          width: 100%;
          padding: 11px 14px;
          border-radius: 10px;
          background: var(--input-bg);
          border: 1px solid var(--card-border);
          color: var(--text-main);
          font-size: 14px;
          outline: none;
          font-family: inherit;
        }
        .input-box:focus { border-color: #9333ea; }
        .textarea-box {
          width: 100%;
          min-height: 92px;
          resize: vertical;
          margin-bottom: 12px;
        }
        .form-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
        }
        .btn-email-submit {
          padding: 11px 20px;
          border-radius: 10px;
          border: none;
          background: linear-gradient(135deg, #9333ea, #0891b2);
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
        }
        .btn-email-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(147, 51, 234, 0.35);
        }
        .btn-email-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .btn-wa {
          padding: 11px 18px;
          border-radius: 10px;
          border: none;
          background: linear-gradient(135deg, #059669, #0d9488);
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .btn-wa:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(5, 150, 105, 0.35); }
        .form-status-msg {
          margin-top: 10px;
          padding: 9px 12px;
          border-radius: 8px;
          font-size: 12.5px;
          font-weight: 600;
        }
        .status-success {
          background: rgba(16, 185, 129, 0.14);
          border: 1px solid rgba(16, 185, 129, 0.4);
          color: #10b981;
        }
        .status-error {
          background: rgba(239, 68, 68, 0.14);
          border: 1px solid rgba(239, 68, 68, 0.4);
          color: #f87171;
        }
        .social-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--card-border); }
        .social-btn {
          text-decoration: none;
          font-size: 12.5px;
          font-weight: 600;
          color: var(--text-body);
          padding: 10px 14px;
          border-radius: 11px;
          background: var(--card-bg);
          border: 1px solid var(--card-border);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.25s ease;
        }
        .social-btn svg {
          width: 16px;
          height: 16px;
          flex-shrink: 0;
          transition: transform 0.25s ease;
        }
        .social-btn:hover {
          transform: translateY(-3px);
          color: var(--text-main);
        }
        .social-btn:hover svg { transform: scale(1.15); }
        .social-mail:hover { border-color: #ea4335; background: rgba(234, 67, 53, 0.14); }
        .social-wa:hover { border-color: #25d366; background: rgba(37, 211, 102, 0.14); }
        .social-li:hover { border-color: #0a66c2; background: rgba(10, 102, 194, 0.15); }
        .social-fb:hover { border-color: #1877f2; background: rgba(24, 119, 242, 0.15); }
        .social-ig:hover { border-color: #e4405f; background: rgba(228, 64, 95, 0.14); }

        .modal-backdrop {
          position: fixed; inset: 0; background: rgba(0, 0, 0, 0.78);
          backdrop-filter: blur(8px); z-index: 200;
          display: flex; align-items: center; justify-content: center; padding: 14px;
        }
        .cmd-box {
          width: 100%; max-width: 440px;
          background: var(--cmd-bg); border: 1px solid rgba(147, 51, 234, 0.45);
          border-radius: 16px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.4);
        }
        .cmd-item {
          width: 100%; text-align: left; background: transparent; border: none;
          color: var(--text-main); padding: 12px 14px; border-radius: 10px; font-size: 13px;
          cursor: pointer; display: flex; justify-content: space-between;
        }
        .cmd-item:hover { background: rgba(147, 51, 234, 0.18); }

        .back-top-wrap {
          position: fixed;
          bottom: 22px;
          right: 22px;
          z-index: 90;
          width: 46px;
          height: 46px;
          border-radius: 50%;
          border: none;
          background: var(--chip-bg);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 25px rgba(147, 51, 234, 0.35);
          animation: fadeSlideIn 0.3s ease;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .back-top-wrap:hover {
          transform: translateY(-4px) scale(1.06);
          box-shadow: 0 12px 30px rgba(6, 182, 212, 0.45);
        }

        @media (max-width: 640px) {
          .nav-inner { padding: 11px 14px; }
          .brand { font-size: 16.5px; letter-spacing: 1px; }
          .nav-actions { gap: 6px; }
          .btn-jump { display: none; }
          .btn-term { padding: 7px 10px; font-size: 12px; }
          .btn-term .term-btn-txt { display: none; }
          .btn-theme { padding: 7px 10px; font-size: 13px; }
          .btn-theme .theme-btn-txt { display: none; }
          .btn-menu { padding: 7px 10px; font-size: 15px; }

          .dropdown-nav {
            padding: 12px 14px 16px;
            grid-template-columns: repeat(2, 1fr);
            gap: 8px;
          }
          .dropdown-link { padding: 11px 12px; font-size: 12px; }

          .term-modal { max-height: 85vh; display: flex; flex-direction: column; }
          .term-quick-bar {
            flex-wrap: nowrap;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            padding: 8px 10px;
          }
          .term-quick-bar::-webkit-scrollbar { display: none; }
          .term-body { height: 260px; font-size: 12px; padding: 12px; }
          .term-input { font-size: 16px; }

          .container { padding: 24px 15px 0; }

          .hero {
            flex-direction: column-reverse;
            text-align: center;
            gap: 22px;
            margin-bottom: 26px;
          }
          .hero-text { min-width: 100%; }
          .typewriter-pill {
            font-size: 11.5px;
            padding: 5px 12px;
            margin: 0 auto 12px;
          }
          .hero-title {
            font-size: 26px;
            margin-bottom: 10px;
          }
          .location-badge {
            margin: 0 auto 12px;
            font-size: 11px;
          }
          .hero-desc {
            font-size: 13.5px;
            line-height: 1.68;
            margin-bottom: 18px;
          }
          .hero-btns {
            flex-direction: column;
            width: 100%;
            gap: 9px;
          }
          .btn-primary, .btn-resume, .btn-secondary {
            width: 100%;
            padding: 12px 16px;
            font-size: 13.5px;
          }
          .hero-social-strip {
            justify-content: center;
            margin-top: 14px;
          }

          .avatar-box {
            width: 175px;
            height: 228px;
          }
          .floating-chip {
            font-size: 10px;
            padding: 4px 8px;
          }
          .chip-top { top: -8px; right: -6px; }
          .chip-bottom { bottom: -8px; left: -6px; }

          .dev-showcase {
            grid-template-columns: 1fr;
            gap: 12px;
            margin-bottom: 18px;
          }
          .code-window { font-size: 11px; min-height: auto; }
          .code-filename { display: none; }
          .code-body { padding: 12px; }
          .stats-grid { gap: 10px; }
          .stat-box { padding: 13px 12px; }
          .stat-num { font-size: 19px; }
          .stat-lbl { font-size: 11px; }
          .marquee-wrapper { margin-bottom: 26px; }

          .sec-block {
            padding-top: 26px;
            margin-bottom: 30px;
          }
          .glass-card {
            padding: 16px;
            border-radius: 14px;
          }
          .card-text { font-size: 13.5px; line-height: 1.68; }

          .timeline-wrap { padding-left: 18px; gap: 14px; }
          .timeline-track-line, .timeline-fill-line { left: 4px; }
          .timeline-dot { left: -19px; top: 20px; width: 10px; height: 10px; }
          .edu-title { font-size: 15px; }
          .edu-line { font-size: 12.5px; }

          .tab-bar, .filter-group {
            flex-wrap: nowrap;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            padding-bottom: 4px;
          }
          .tab-bar::-webkit-scrollbar, .filter-group::-webkit-scrollbar { display: none; }
          .tab-btn {
            flex: 0 0 auto;
            padding: 8px 13px;
            font-size: 12px;
          }
          .skill-grid { grid-template-columns: 1fr; gap: 10px; }
          .skill-card { padding: 14px; }
          .skill-name { font-size: 13.5px; }
          .skill-level-pill { font-size: 10.5px; padding: 4px 9px; }

          .proj-header { flex-direction: column; align-items: flex-start; gap: 10px; }
          .filter-group { width: 100%; }
          .filter-btn { font-size: 11.5px; padding: 6px 12px; }
          .proj-top { flex-direction: column; gap: 10px; }
          .btn-demo { width: 100%; text-align: center; padding: 10px 14px; }

          .contact-top { flex-direction: column; align-items: flex-start; }
          .contact-top .btn-jump { display: flex; width: 100%; justify-content: center; }
          .form-grid { grid-template-columns: 1fr; }
          .input-box { font-size: 16px; }
          .form-actions { flex-direction: column; }
          .btn-email-submit, .btn-wa { width: 100%; padding: 12px; }

          .social-row {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 8px;
          }
          .social-btn {
            width: 100%;
            padding: 10px;
            font-size: 12px;
          }
          .social-btn:last-child {
            grid-column: span 2;
          }

          .back-top-wrap {
            bottom: 16px;
            right: 16px;
            width: 42px;
            height: 42px;
          }
        }
      `}</style>

      {/* QR Code স্ক্যান করে (?cv=1) ঢুকলে এই ব্যানারটি দেখাবে */}
      {showCvPrompt && (
        <div className="cv-banner">
          <span>Your CV is ready to view & download!</span>
          <button type="button" className="cv-banner-btn" onClick={handleDownloadResume}>
            Open & Print CV
          </button>
          <button type="button" className="cv-banner-close" onClick={() => setShowCvPrompt(false)}>
            Dismiss
          </button>
        </div>
      )}

      {/* টপ স্ক্রল প্রোগ্রেস বার */}
      <div className="scroll-bar-track">
        <div className="scroll-bar-fill" style={{ width: `${scrollProgress}%` }} />
      </div>

      {/* ডেস্কটপ ফ্লোটিং সেকশন ডট নেভিগেশন */}
      <aside className="side-dots" aria-label="Section Navigator">
        {navDots.map((dot) => (
          <a
            key={dot.id}
            href={`#${dot.id}`}
            onClick={(e) => smoothScrollTo(e, dot.id)}
            aria-label={dot.label}
            className={`side-dot-link ${activeSection === dot.id ? 'active' : ''}`}
          >
            <span className="side-dot-tooltip">{dot.label}</span>
          </a>
        ))}
      </aside>

      <ParticleNetwork isLight={isLight} />
      <div className="bg-grid" />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 2,
          background: `radial-gradient(500px circle at ${mousePos.x}px ${mousePos.y}px, ${
            isLight ? 'rgba(147, 51, 234, 0.08)' : 'rgba(168, 85, 247, 0.15)'
          }, transparent 70%)`,
        }}
      />

      <header className="navbar">
        <div className="nav-inner">
          <a href="#hero" onClick={(e) => smoothScrollTo(e, 'hero')} className="brand">
            <span className="brand-dot" />
            SEYAM<span style={{ color: '#0891b2' }}>.</span>
          </a>

          <div className="nav-actions">
            <button
              className="btn-term"
              onClick={() => setTermOpen(true)}
              title="Open Interactive Terminal (Ctrl + `)"
              aria-label="Interactive Terminal"
            >
              <span>&gt;_</span>
              <span className="term-btn-txt">Terminal</span>
            </button>

            <button
              className="btn-theme"
              onClick={toggleTheme}
              title={`Switch to ${isLight ? 'Dark' : 'Light'} Mode`}
              aria-label="Toggle Theme"
            >
              <span>{isLight ? '🌙' : '☀️'}</span>
              <span className="theme-btn-txt">{isLight ? 'Dark' : 'Light'}</span>
            </button>

            <button className="btn-jump" onClick={() => setCmdOpen(true)}>
              <span>Quick Jump</span>
              <span className="kbd-badge">Ctrl K</span>
            </button>

            <button className="btn-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="dropdown-nav">
            {[
              { id: 'section-objective', label: '01. Objective' },
              { id: 'section-experience', label: '02. Experience' },
              { id: 'section-education', label: '03. Academic' },
              { id: 'section-skills', label: '04. Skills' },
              { id: 'section-projects', label: '05. Projects' },
              { id: 'section-contact', label: '06. Contact' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="dropdown-link"
                onClick={(e) => smoothScrollTo(e, item.id)}
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="container">
        <section id="hero" className="hero">
          <div className="hero-text">
            <div className="typewriter-pill hero-stagger-1">
              <div className="ping-wrapper">
                <div className="ping-ring" />
                <div className="ping-core" />
              </div>
              <span>{displayedText}</span>
              <span className="cursor-blink">|</span>
            </div>

            <h1 className="hero-title hero-stagger-2">MEHEDI HASAN SEYAM</h1>

            {/* ২. লোকেশন ও অ্যাভেইলেবিলিটি ব্যাজ */}
            <div className="location-badge hero-stagger-2">
              <span className="loc-dot" />
              <span>📍 Bangladesh • Open to Internships &amp; Projects</span>
            </div>

            <p className="hero-desc hero-stagger-3">
              I am Mehedi Hasan Seyam — a Computer Science and Engineering student passionate about programming, web development, and building practical projects. I am an aspiring Software Engineer, continuously learning and developing my technical skills.
            </p>

            <div className="hero-btns hero-stagger-4">
              <MagneticLink
                href="#section-projects"
                onClick={(e) => smoothScrollTo(e, 'section-projects')}
                className="btn-primary"
              >
                <span>Explore My Work</span>
              </MagneticLink>

              <MagneticLink onClick={handleDownloadResume} className="btn-resume">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>Download Resume</span>
              </MagneticLink>

              <MagneticLink
                href="#section-contact"
                onClick={(e) => smoothScrollTo(e, 'section-contact')}
                className="btn-secondary"
              >
                <span>Send Message</span>
              </MagneticLink>
            </div>

            {/* ৩. হিরো কুইক সোশ্যাল আইকন রো */}
            <div className="hero-social-strip hero-stagger-4">
              <span className="hero-social-label">Connect:</span>

              <a
                href="https://www.linkedin.com/in/mehedi-hasan-seyam-b8017a40a"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-icon-link"
                title="LinkedIn"
                aria-label="LinkedIn"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="#0a66c2">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>

              <a
                href="mailto:mhs2700823@gmail.com"
                className="hero-icon-link"
                title="Email"
                aria-label="Email"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ea4335" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </a>

              <a
                href="https://wa.me/8801759333003"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-icon-link"
                title="WhatsApp"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon color="#25d366" size={17} />
              </a>

              <a
                href="https://www.facebook.com/share/1C8ETBtcdm/"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-icon-link"
                title="Facebook"
                aria-label="Facebook"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="#1877f2">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                </svg>
              </a>

              <a
                href="https://www.instagram.com/seyam0010"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-icon-link"
                title="Instagram"
                aria-label="Instagram"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#e4405f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>

          <div
            className="avatar-wrapper hero-stagger-avatar"
            onClick={() => setLightboxImg(`${process.env.PUBLIC_URL}/profile.jpeg`)}
          >
            <div className="floating-chip chip-top">B.Sc. in CSE @ IUB</div>
            <div className="floating-chip chip-bottom">5+ Web Projects</div>
            <div className="avatar-glow" />
            <div className="avatar-box">
              <img
                src={`${process.env.PUBLIC_URL}/profile.jpeg`}
                alt="Mehedi Hasan Seyam"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/300x400/0b1021/c084fc?text=Mehedi+Hasan+Seyam';
                }}
              />
            </div>
          </div>
        </section>

        <RevealBox>
          <div className="dev-showcase">
            <AnimatedDevCodeWindow />

            <div className="stats-grid">
              <AnimatedStatBox target={5} padZero={true} suffix="+" label="Live Web Projects" />
              <AnimatedStatBox target={3.12} decimals={2} label="B.Sc. CSE CGPA" />
              <AnimatedStatBox target={9} padZero={true} suffix="+" label="Core Tech & Tools" />
              <AnimatedStatBox target={100} suffix="%" label="Responsive Design" />
            </div>
          </div>
        </RevealBox>

        {/* ১. অ্যানিমেটেড স্ক্রলিং টেক স্ট্যাক মার্কি (section-objective এর আগে) */}
        <div className="marquee-wrapper" aria-label="Tech Stack Ticker">
          <div className="marquee-track">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <span key={idx} className="marquee-item">
                <span className="marquee-dot" style={{ background: item.color }} />
                {item.name}
              </span>
            ))}
          </div>
        </div>

        <section id="section-objective" className="sec-block">
          <RevealBox>
            <div className="sec-label">01. Career Objective</div>
            <div className="glass-card">
              <p className="card-text">
                A motivated and dedicated Computer Science and Engineering student seeking an opportunity to apply my academic knowledge, technical skills, and problem-solving abilities in a professional environment. I am eager to contribute to the success of an organization while continuously learning, developing new skills, and growing both personally and professionally.
              </p>
            </div>
          </RevealBox>
        </section>

        <section id="section-experience" className="sec-block">
          <RevealBox>
            <div className="sec-label">02. Experience</div>
            <div className="glass-card">
              <p className="card-text">
                Currently, I do not have any formal professional work experience. However, I have gained practical knowledge and hands-on experience through academic projects, coursework, and self-learning. I am eager to apply my skills and continuously develop my professional abilities in a real-world work environment.
              </p>
            </div>
          </RevealBox>
        </section>

        <section id="section-education" className="sec-block">
          <RevealBox>
            <div className="sec-label">03. Academic Qualifications</div>
          </RevealBox>
          <div className="timeline-wrap" ref={timelineRef}>
            <div className="timeline-track-line" />
            <div className="timeline-fill-line" style={{ height: `${timelineProgress}%` }} />

            <RevealBox delay={60}>
              <div className="timeline-item">
                <div className="timeline-dot" />
                <div className="glass-card">
                  <div className="edu-head">
                    <h3 className="edu-title">Bachelor of Science (B.Sc.) in CSE</h3>
                    <span className="badge-gpa">CGPA: 3.12 (Out of 4.00)</span>
                  </div>
                  <p className="edu-line"><span className="edu-muted">University:</span> Independent University, Bangladesh (IUB)</p>
                  <p className="edu-line"><span className="edu-muted">Institute:</span> School of Engineering, Technology and Sciences (SETS)</p>
                  <p className="edu-line"><span className="edu-muted">Subject:</span> Computer Science and Engineering (CSE)</p>
                  <p className="edu-line"><span className="edu-muted">Year:</span> 2025 - Present</p>
                </div>
              </div>
            </RevealBox>

            <RevealBox delay={120}>
              <div className="timeline-item">
                <div className="timeline-dot" style={{ borderColor: '#0891b2' }} />
                <div className="glass-card">
                  <div className="edu-head">
                    <h3 className="edu-title">Higher Secondary Certificate (H.S.C)</h3>
                    <span className="badge-gpa">GPA: 4.62 (Out of 5.00)</span>
                  </div>
                  <p className="edu-line"><span className="edu-muted">Board:</span> Cumilla Board</p>
                  <p className="edu-line"><span className="edu-muted">Institute:</span> Principal Kazi Faruky College</p>
                  <p className="edu-line"><span className="edu-muted">Group:</span> Science • <span className="edu-muted">Year:</span> 2024</p>
                </div>
              </div>
            </RevealBox>

            <RevealBox delay={180}>
              <div className="timeline-item">
                <div className="timeline-dot" style={{ borderColor: '#10b981' }} />
                <div className="glass-card">
                  <div className="edu-head">
                    <h3 className="edu-title">Secondary School Certificate (S.S.C)</h3>
                    <span className="badge-gpa">GPA: 4.89 (Out of 5.00)</span>
                  </div>
                  <p className="edu-line"><span className="edu-muted">Board:</span> Cumilla Board</p>
                  <p className="edu-line"><span className="edu-muted">Institute:</span> Principal Kazi Faruky School</p>
                  <p className="edu-line"><span className="edu-muted">Group:</span> Science • <span className="edu-muted">Year:</span> 2022</p>
                </div>
              </div>
            </RevealBox>
          </div>
        </section>

        <section id="section-skills" className="sec-block">
          <RevealBox>
            <div className="sec-label">04. Skills & Languages</div>
            <div className="tab-bar">
              {skillCategories.map((cat) => (
                <button
                  key={cat.id}
                  className={`tab-btn ${skillTab === cat.id ? 'active' : ''}`}
                  onClick={() => setSkillTab(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </RevealBox>

          <div key={activeSkillGroup.id} className="skill-grid">
            {activeSkillGroup.items.map((s) => (
              <div key={s.name} className="glass-card skill-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                  <SkillLogo type={s.icon} />
                  <div className="skill-name">{s.name}</div>
                </div>
                <span className="skill-level-pill">{s.level}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="section-projects" className="sec-block">
          <RevealBox>
            <div className="proj-header">
              <div className="sec-label" style={{ marginBottom: 0 }}>05. Projects & Practical Work</div>
              <div className="filter-group">
                {filterCategories.map((cat) => (
                  <button
                    key={cat}
                    className={`filter-btn ${selectedFilter === cat ? 'active' : ''}`}
                    onClick={() => setSelectedFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </RevealBox>

          <div className="proj-stack">
            {filteredProjects.map((proj, idx) => (
              <RevealBox key={proj.title} delay={idx * 70}>
                <SpotlightProjectCard isLight={isLight}>
                  <div className="proj-chrome">
                    <div className="win-dots">
                      <span className="win-dot" style={{ background: 'rgba(239, 68, 68, 0.7)' }} />
                      <span className="win-dot" style={{ background: 'rgba(245, 158, 11, 0.7)' }} />
                      <span className="win-dot" style={{ background: 'rgba(16, 185, 129, 0.7)' }} />
                    </div>
                    <span className="proj-num">PROJECT // {proj.num}</span>
                  </div>

                  <div className="proj-top">
                    <div>
                      <h3 className="edu-title">{proj.title}</h3>
                      <p className="proj-sub">{proj.subtitle}</p>
                    </div>
                    <a href={proj.link} target="_blank" rel="noopener noreferrer" className="btn-demo">
                      Live Demo ↗
                    </a>
                  </div>
                  <p className="card-text" style={{ fontSize: '13px' }}>{proj.description}</p>
                  <div className="tech-row">
                    {proj.tech.map((t) => (
                      <span key={t} className="tech-pill">{t}</span>
                    ))}
                  </div>
                </SpotlightProjectCard>
              </RevealBox>
            ))}
          </div>
        </section>

        <section id="section-contact" className="sec-block">
          <RevealBox>
            <div className="sec-label">06. Contact & Connect</div>
            <div className="glass-card">
              <div className="contact-top">
                <div>
                  <p className="edu-line"><span className="edu-muted">Phone:</span> <a href="tel:01759333003" style={{ color: '#0891b2', fontWeight: 600, textDecoration: 'none' }}>01759333003</a></p>
                  <p className="edu-line"><span className="edu-muted">Email:</span> <span style={{ color: '#9333ea', fontWeight: 600 }}>mhs2700823@gmail.com</span></p>
                </div>
                <button className="btn-jump" onClick={handleCopyEmail}>
                  {copiedEmail ? '✓ Email Copied!' : 'Copy Email Address'}
                </button>
              </div>

              <form onSubmit={handleDirectEmail}>
                <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-main)' }}>
                  Send a Direct Message (Email or WhatsApp):
                </p>
                <div className="form-grid">
                  <input
                    className="input-box"
                    type="text"
                    placeholder="Your Name"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                  />
                  <input
                    className="input-box"
                    type="email"
                    placeholder="Your Email (for reply)"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                  />
                </div>
                <textarea
                  className="input-box textarea-box"
                  placeholder="Write your message here..."
                  required
                  value={senderMsg}
                  onChange={(e) => setSenderMsg(e.target.value)}
                />

                <div className="form-actions">
                  <button type="submit" className="btn-email-submit" disabled={emailStatus === 'sending'}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="22" y1="2" x2="11" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                    <span>{emailStatus === 'sending' ? 'Sending...' : 'Send Direct Email'}</span>
                  </button>

                  <button type="button" className="btn-wa" onClick={handleQuickWhatsApp}>
                    <WhatsAppIcon color="#ffffff" size={16} />
                    <span>Send via WhatsApp</span>
                  </button>
                </div>

                {emailStatus === 'success' && (
                  <div className="form-status-msg status-success">
                    ✔ Message sent successfully! I will reply to your email soon.
                  </div>
                )}
                {emailStatus === 'error' && (
                  <div className="form-status-msg status-error">
                    ✕ Could not send email right now. Please check your Web3Forms Access Key or use WhatsApp.
                  </div>
                )}
              </form>

              <div className="social-row">
                <a href="mailto:mhs2700823@gmail.com" className="social-btn social-mail">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#ea4335" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <span>Email</span>
                </a>

                <a href="https://wa.me/8801759333003" target="_blank" rel="noopener noreferrer" className="social-btn social-wa">
                  <WhatsAppIcon color="#25d366" size={16} />
                  <span>WhatsApp</span>
                </a>

                <a href="https://www.linkedin.com/in/mehedi-hasan-seyam-b8017a40a" target="_blank" rel="noopener noreferrer" className="social-btn social-li">
                  <svg viewBox="0 0 24 24" fill="#0a66c2">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                  <span>LinkedIn</span>
                </a>

                <a href="https://www.facebook.com/share/1C8ETBtcdm/" target="_blank" rel="noopener noreferrer" className="social-btn social-fb">
                  <svg viewBox="0 0 24 24" fill="#1877f2">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                  </svg>
                  <span>Facebook</span>
                </a>

                <a href="https://www.instagram.com/seyam0010" target="_blank" rel="noopener noreferrer" className="social-btn social-ig">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#e4405f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  <span>Instagram</span>
                </a>
              </div>
            </div>
          </RevealBox>
        </section>
      </main>

      {termOpen && (
        <InteractiveTerminalModal
          onClose={() => setTermOpen(false)}
          onDownloadResume={handleDownloadResume}
          onToggleTheme={toggleTheme}
          isLight={isLight}
          projects={projects}
        />
      )}

      {cmdOpen && (
        <div className="modal-backdrop" onClick={() => setCmdOpen(false)}>
          <div className="cmd-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--card-border)', display: 'flex', gap: '8px' }}>
              <span style={{ color: '#9333ea', fontFamily: 'monospace' }}>&gt;_</span>
              <input
                type="text"
                autoFocus
                placeholder="Type section name or action..."
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-main)', fontSize: '16px', outline: 'none' }}
              />
            </div>
            <div style={{ padding: '8px', maxHeight: '240px', overflowY: 'auto' }}>
              {commandActions.map((c, i) => (
                <button
                  key={i}
                  className="cmd-item"
                  onClick={() => {
                    c.action();
                    setCmdOpen(false);
                    setCmdQuery('');
                  }}
                >
                  <span>{c.label}</span>
                  <span style={{ color: '#9333ea' }}>↵</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {lightboxImg && (
        <div className="modal-backdrop" onClick={() => setLightboxImg(null)}>
          <img
            src={lightboxImg}
            alt="Profile Enlarged"
            style={{ maxWidth: '92%', maxHeight: '82vh', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.2)' }}
          />
        </div>
      )}

      {showBackToTop && (
        <button
          className="back-top-wrap"
          onClick={(e) => smoothScrollTo(e, 'hero')}
          title="Back to Top"
          aria-label="Back to Top"
        >
          <svg width="100%" height="100%" viewBox="0 0 46 46" style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
            <circle cx="23" cy="23" r="20" fill="none" stroke="rgba(148, 163, 184, 0.25)" strokeWidth="2.5" />
            <circle
              cx="23"
              cy="23"
              r="20"
              fill="none"
              stroke="url(#backTopGrad)"
              strokeWidth="2.5"
              strokeDasharray="125.6"
              strokeDashoffset={125.6 - (125.6 * scrollProgress) / 100}
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="backTopGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9333ea" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </svg>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'relative', zIndex: 2, color: 'var(--text-main)' }}>
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>
      )}

      <footer style={{ position: 'relative', zIndex: 10, textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', marginTop: '32px', padding: '0 16px' }}>
        © {new Date().getFullYear()} Mehedi Hasan Seyam • Portfolio
      </footer>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);