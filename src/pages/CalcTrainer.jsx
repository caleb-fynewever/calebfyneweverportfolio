import React, { useState } from 'react';
import { 
  CheckCircle, 
  X, 
  Calculator, 
  Lightbulb, 
  RotateCcw,
  BookOpen,
  ChevronRight,
  Sigma,
  TrendingUp,
  Box,
  Eye
} from 'lucide-react';

// --- SELF-CONTAINED CSS ---
const styles = `
  .calc-trainer-wrapper {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    background-color: #f8fafc;
    min-height: 100vh;
    color: #334155;
    line-height: 1.6;
  }
  
  /* MATH FORMATTING STYLES */
  .math-render { font-family: 'Times New Roman', Times, serif; font-style: italic; white-space: nowrap; display: inline-block; }
  .math-render sup { font-size: 0.7em; vertical-align: super; font-style: normal; margin-left: 1px; }
  .math-render sub { font-size: 0.7em; vertical-align: sub; font-style: normal; margin-left: 1px; }
  
  /* Fractions */
  .frac { display: inline-block; text-align: center; vertical-align: middle; margin: 0 4px; font-style: normal; }
  .frac > span { display: block; padding: 0.1em; }
  .frac span.bottom { border-top: 1px solid black; }
  .frac span.symbol { display: none; } 

  /* Integral Bounds */
  .integral-box { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin-right: 4px; font-style: normal; }
  .int-bound-top { font-size: 0.7em; margin-bottom: -6px; margin-left: 6px; }
  .int-bound-bot { font-size: 0.7em; margin-top: -6px; margin-left: 6px; }
  .int-symbol { font-size: 1.5em; font-weight: normal; font-style: normal; }

  /* General UI */
  .trainer-nav {
    background: white; border-bottom: 1px solid #e2e8f0; padding: 1rem 1.5rem;
    position: sticky; top: 0; z-index: 10; display: flex; justify-content: space-between; align-items: center;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }

  .logo-area { display: flex; align-items: center; gap: 0.5rem; font-weight: 800; font-size: 1.25rem; color: #2563eb; }
  .score-badge { background: #eff6ff; color: #1d4ed8; padding: 0.25rem 1rem; border-radius: 99px; font-weight: 600; font-size: 0.875rem; }

  .trainer-container { max-width: 1000px; margin: 0 auto; padding: 3rem 1.5rem; }
  
  .header-section { margin-bottom: 3rem; text-align: center; }
  .header-section h1 { font-size: 2.5rem; font-weight: 900; color: #0f172a; margin: 0 0 0.5rem 0; letter-spacing: -0.05em; }
  .header-section p { font-size: 1.125rem; color: #64748b; }

  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; }
  
  .card {
    background: white; border: 1px solid #e2e8f0; border-radius: 1.5rem; padding: 2rem;
    cursor: pointer; transition: all 0.2s ease; position: relative; overflow: hidden;
  }
  .card:hover { transform: translateY(-4px); box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1); border-color: #3b82f6; }
  
  .icon-box {
    width: 3rem; height: 3rem; background: #eff6ff; color: #2563eb;
    border-radius: 1rem; display: flex; align-items: center; justify-content: center; margin-bottom: 1.5rem;
  }
  
  .card h3 { font-size: 1.25rem; font-weight: 700; margin: 0 0 0.5rem 0; color: #1e293b; }
  .card p { font-size: 0.875rem; color: #64748b; margin: 0 0 1.5rem 0; }
  .card-action { display: flex; align-items: center; gap: 0.25rem; font-size: 0.875rem; font-weight: 700; color: #2563eb; }

  .modal-overlay {
    position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center; z-index: 50; padding: 1rem;
  }
  
  .modal-card {
    background: white; width: 100%; max-width: 700px; border-radius: 2rem;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); display: flex; flex-direction: column;
    max-height: 90vh; animation: zoomIn 0.2s ease-out;
  }

  @keyframes zoomIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }

  .modal-header { padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center; }
  .session-tag { display: flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: #94a3b8; letter-spacing: 0.05em; }
  .close-btn { background: none; border: none; cursor: pointer; color: #94a3b8; padding: 0.5rem; border-radius: 50%; transition: 0.2s; }
  .close-btn:hover { background: #f1f5f9; color: #0f172a; }

  .modal-body { padding: 0 2rem 2rem 2rem; overflow-y: auto; }
  
  .problem-box {
    background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 1.5rem; padding: 2rem;
    margin-bottom: 2rem; font-size: 1.5rem; color: #1e293b; text-align: center;
    display: flex; align-items: center; justify-content: center; min-height: 120px;
  }

  .reveal-section { display: flex; flex-direction: column; gap: 1rem; align-items: center; margin-bottom: 2rem; }
  
  .btn {
    border: none; border-radius: 1rem; padding: 1rem 2rem; font-weight: 700; cursor: pointer;
    transition: 0.2s; display: flex; align-items: center; justify-content: center; gap: 0.5rem; font-size: 1rem; width: 100%;
  }
  .btn-primary { background: #2563eb; color: white; box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.2); }
  .btn-primary:hover { background: #1d4ed8; transform: translateY(-1px); }
  .btn-secondary { background: #f1f5f9; color: #475569; }
  .btn-secondary:hover { background: #e2e8f0; }
  
  .btn-hint { background: #fff7ed; color: #c2410c; border: 1px solid #ffedd5; }
  .btn-hint:hover { background: #ffedd5; }

  .hint-box { 
    background: #fff7ed; color: #9a3412; padding: 1rem; border-radius: 1rem; border: 1px solid #fed7aa; 
    margin-bottom: 1.5rem; font-size: 0.95rem; display: flex; gap: 0.75rem; align-items: flex-start;
    animation: slideDown 0.3s ease;
  }

  /* Self Assessment Styles */
  .assessment-area { 
    background: #f8fafc; border-radius: 1.5rem; padding: 1.5rem; text-align: center; 
    border: 1px solid #e2e8f0; animation: slideDown 0.3s ease; margin-top: 2rem;
  }
  .assessment-title { font-size: 0.875rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 1rem; }
  .assessment-actions { display: flex; gap: 1rem; }
  .btn-correct { background: #ecfdf5; color: #047857; flex: 1; padding: 0.75rem; border-radius: 0.75rem; border: 1px solid #d1fae5; cursor: pointer; font-weight: 700; transition: 0.2s; }
  .btn-correct:hover { background: #d1fae5; }
  .btn-wrong { background: #fff1f2; color: #be123c; flex: 1; padding: 0.75rem; border-radius: 0.75rem; border: 1px solid #fecdd3; cursor: pointer; font-weight: 700; transition: 0.2s; }
  .btn-wrong:hover { background: #fecdd3; }

  @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }

  .steps-area { margin-top: 1rem; padding-top: 1rem; }
  .steps-title { font-size: 0.875rem; font-weight: 700; color: #0f172a; display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; }
  .step-row { display: flex; gap: 1rem; margin-bottom: 1rem; padding: 1rem; background: #f8fafc; border-radius: 1rem; }
  .step-num { 
    background: #dbeafe; color: #1e40af; width: 1.5rem; height: 1.5rem; border-radius: 50%;
    display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 800; flex-shrink: 0;
  }
  .step-text { font-size: 0.95rem; color: #334155; }

  .final-res { background: #1e293b; color: white; padding: 1.5rem; border-radius: 1rem; margin-top: 1.5rem; }
  .final-label { font-size: 0.65rem; font-weight: 800; text-transform: uppercase; opacity: 0.7; display: block; margin-bottom: 0.25rem; }
  .final-math { font-size: 1.25rem; }

  .modal-footer { padding: 1.5rem; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; }
  .next-link { background: none; border: none; color: #2563eb; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 0.5rem; }
  .next-link:hover { text-decoration: underline; }
`;

// --- MATH TEXT PARSER COMPONENT ---
const MathText = ({ text }) => {
  if (!text) return null;

  // Render regex logic
  const renderPart = (str) => {
    // 1. Handle Fractions: \frac{a}{b}
    if (str.includes('\\frac')) {
      const parts = str.split(/(\\frac\{.+?\}\{.+?\})/g);
      return parts.map((part, i) => {
        if (part.startsWith('\\frac')) {
          const match = /\\frac\{(.+?)\}\{(.+?)\}/.exec(part);
          return (
            <span key={i} className="frac">
              <span className="top">{renderPart(match[1])}</span>
              <span className="bottom">{renderPart(match[2])}</span>
            </span>
          );
        }
        return renderPart(part);
      });
    }
    
    // 2. Handle Integrals with bounds: ∫[a,b]
    if (str.includes('∫[')) {
      const parts = str.split(/(∫\[.+?\])/g);
      return parts.map((part, i) => {
        if (part.startsWith('∫[')) {
          const match = /∫\[(.+?),\s*(.+?)\]/.exec(part);
          return (
            <span key={i} className="integral-box">
              <span className="int-bound-top">{renderPart(match[2])}</span>
              <span className="int-symbol">∫</span>
              <span className="int-bound-bot">{renderPart(match[1])}</span>
            </span>
          );
        }
        return renderPart(part);
      });
    }

    // 3. Handle Superscripts: ^2 or ^{...}
    const elements = [];
    let currentText = "";
    
    for (let i = 0; i < str.length; i++) {
      if (str[i] === '^') {
        if (currentText) elements.push(currentText);
        currentText = "";
        
        let supContent = "";
        if (str[i+1] === '{') {
          let j = i + 2;
          let depth = 1;
          while (j < str.length && depth > 0) {
            if (str[j] === '{') depth++;
            if (str[j] === '}') depth--;
            if (depth > 0) supContent += str[j];
            j++;
          }
          i = j - 1;
        } else {
          // Grab next "word" or single char
          let j = i + 1;
          while (j < str.length && /[a-zA-Z0-9.]/.test(str[j])) {
            supContent += str[j];
            j++;
          }
          i = j - 1;
        }
        elements.push(<sup key={i}>{supContent}</sup>);
      } else if (str[i] === '_') {
        // Simple subscript handling
        if (currentText) elements.push(currentText);
        currentText = "";
        elements.push(<sub key={i}>{str[i+1]}</sub>);
        i++;
      } else {
        currentText += str[i];
      }
    }
    if (currentText) elements.push(currentText);
    return elements;
  };

  return <span className="math-render">{renderPart(text)}</span>;
};


// --- PROBLEM GENERATOR ---
const generateProblem = (topicId) => {
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  
  switch (topicId) {
    case 1: { // INTEGRATION
      const type = rand(1, 3);
      if (type === 1) { // U-Sub Definite
         const a = rand(2, 4);
         return {
           q: `Evaluate ∫[0, 1] ${2*a}x(${a}x^2 + 1)^3 dx`,
           steps: [
             `u-substitution: let u = ${a}x^2 + 1`,
             `du = ${2*a}x dx`,
             `Change bounds: x=0 → u=1, x=1 → u=${a+1}`,
             `Integral becomes: ∫[1, ${a+1}] u^3 du`,
             `Antiderivative: \\frac{u^4}{4} from 1 to ${a+1}`,
             `Calculate: \\frac{(${a+1})^4 - 1}{4}`
           ],
           ans: `${(Math.pow(a+1, 4) - 1)/4}`,
           displayAns: `\\frac{${Math.pow(a+1, 4) - 1}}{4}`
         };
      } else if (type === 2) { // Integration by Parts
        const k = rand(2, 5);
        return {
          q: `Evaluate ∫ x cos(${k}x) dx`,
          steps: [
            `LIATE: u = x, dv = cos(${k}x)dx`,
            `du = dx, v = \\frac{1}{${k}}sin(${k}x)`,
            `Formula: uv - ∫v du`,
            `Result: \\frac{x}{${k}}sin(${k}x) - ∫\\frac{1}{${k}}sin(${k}x)dx`,
            `Integrate last part: -(\\frac{1}{${k}})(\\frac{-cos(${k}x)}{${k}})`
          ],
          ans: `x/${k}sin(${k}x)+1/${k*k}cos(${k}x)+C`,
          displayAns: `\\frac{x}{${k}}sin(${k}x) + \\frac{1}{${k*k}}cos(${k}x) + C`
        };
      } else { // Power Rule
         const n = rand(2, 5);
         return {
           q: `Evaluate ∫ (x^${n} + x^{-2}) dx`,
           steps: [
             `Split integral: ∫ x^${n} dx + ∫ x^{-2} dx`,
             `Power rule: \\frac{x^{${n+1}}}{${n+1}}`,
             `Power rule negative: \\frac{x^{-1}}{-1} = -\\frac{1}{x}`
           ],
           ans: `x^${n+1}/${n+1}-1/x+C`,
           displayAns: `\\frac{x^{${n+1}}}{${n+1}} - \\frac{1}{x} + C`
         };
      }
    }
    case 2: { // DERIVATIVES
      const type = rand(1, 3);
      if (type === 1) { // Chain Rule with Ln
        const a = rand(2, 9);
        return {
          q: `Find f'(x) if f(x) = ln(${a}x^3 + 5)`,
          steps: [
            `Chain Rule: \\frac{d}{dx}[ln(u)] = \\frac{u'}{u}`,
            `u = ${a}x^3 + 5`,
            `u' = ${3*a}x^2`,
            `Result: \\frac{${3*a}x^2}{${a}x^3 + 5}`
          ],
          ans: `${3*a}x^2/(${a}x^3+5)`,
          displayAns: `\\frac{${3*a}x^2}{${a}x^3 + 5}`
        };
      } else if (type === 2) { // Product Rule
         return {
           q: `Find f'(x) if f(x) = x^2 sin(x)`,
           steps: [
             `Product Rule: f'g + fg'`,
             `f=x^2, f'=2x`,
             `g=sin(x), g'=cos(x)`,
             `Combine: 2x sin(x) + x^2 cos(x)`
           ],
           ans: `2xsin(x)+x^2cos(x)`,
           displayAns: `2x sin(x) + x^2 cos(x)`
         };
      } else { // Implicit
         const r2 = rand(4, 25);
         return {
           q: `Find \\frac{dy}{dx} for x^2 + y^2 = ${r2}`,
           steps: [
             `Differentiate wrt x: 2x + 2y(\\frac{dy}{dx}) = 0`,
             `Subtract 2x: 2y(\\frac{dy}{dx}) = -2x`,
             `Divide by 2y: \\frac{dy}{dx} = \\frac{-2x}{2y}`
           ],
           ans: `-x/y`,
           displayAns: `-\\frac{x}{y}`
         };
      }
    }
    case 3: { // SERIES (EXPANDED)
      const type = rand(1, 5);
      if (type === 1) { // Geometric
        const a = rand(2, 5);
        const r_den = rand(2, 4);
        return {
          q: `Find sum: ${a} + \\frac{${a}}{${r_den}} + \\frac{${a}}{${r_den*r_den}} + ...`,
          steps: [
            `Identify a = ${a}, r = \\frac{1}{${r_den}}`,
            `Formula: S = \\frac{a}{1 - r}`,
            `S = \\frac{${a}}{1 - 1/${r_den}}`,
            `S = \\frac{${a}}{${r_den-1}/${r_den}}`
          ],
          ans: `${(a*r_den)/(r_den-1)}`,
          displayAns: `\\frac{${a*r_den}}{${r_den-1}}`
        };
      } else if (type === 2) { // Taylor Exp
         const c = rand(2, 3);
         return {
           q: `Find 2nd degree Taylor Poly for e^{${c}x} at x=0`,
           steps: [
             `f(0) = 1`,
             `f'(x)=${c}e^{${c}x} → f'(0)=${c}`,
             `f''(x)=${c*c}e^{${c}x} → f''(0)=${c*c}`,
             `Poly: 1 + ${c}x + \\frac{${c*c}}{2}x^2`
           ],
           ans: `1+${c}x+${c*c}/2x^2`,
           displayAns: `1 + ${c}x + \\frac{${c*c}}{2}x^2`
         };
      } else if (type === 3) { // Ratio Test (NEW)
         const k = rand(2, 5);
         return {
             q: `Find radius of convergence for Σ \\frac{(x-2)^n}{${k}^n n}`,
             steps: [
                 `Ratio Test: lim |\\frac{a_{n+1}}{a_n}|`,
                 `|\\frac{(x-2)^{n+1}}{${k}^{n+1}(n+1)} \\cdot \\frac{${k}^n n}{(x-2)^n}|`,
                 `Simplifies to: \\frac{|x-2|}{${k}}`,
                 `Set < 1: |x-2| < ${k}`,
                 `Radius R = ${k}`
             ],
             ans: `${k}`,
             displayAns: `R = ${k}`
         };
      } else if (type === 4) { // p-series (NEW)
         const p = rand(0, 5);
         const isConv = p > 1;
         return {
             q: `Does Σ \\frac{1}{n^${p}} converge?`,
             steps: [
                 `Identify as p-series with p=${p}`,
                 `Check condition: p > 1?`,
                 (isConv) ? `${p} > 1 is true` : `${p} > 1 is false`
             ],
             ans: (isConv) ? `Converges` : `Diverges`,
             displayAns: (isConv) ? `Converges (p=${p} > 1)` : `Diverges (p=${p} <= 1)`
         };
      } else { // Alternating Error (NEW)
         const n = rand(2, 4);
         return {
             q: `Find max error of S_${n} for alternating series with a_n = \\frac{1}{n}`,
             steps: [
                 `Alt Series Error bound: |Error| ≤ |a_{n+1}|`,
                 `We used n=${n}, so check n=${n+1}`,
                 `Error ≤ \\frac{1}{${n+1}}`
             ],
             ans: `1/${n+1}`,
             displayAns: `\\frac{1}{${n+1}}`
         };
      }
    }
    case 4: { // APPLICATIONS (EXPANDED)
       const type = rand(1, 4);
       if (type === 1) { // Average Value
         const h = rand(2, 5);
         return {
           q: `Find average value of f(x) = ${h}x - 2 on [0, 4]`,
           steps: [
             `Formula: \\frac{1}{b-a} ∫[a,b] f(x) dx`,
             `\\frac{1}{4} ∫[0,4] (${h}x - 2) dx`,
             `Antiderivative: \\frac{${h}x^2}{2} - 2x`,
             `Evaluate at 4: ${h}(8) - 8`,
             `Multiply by 1/4`
           ],
           ans: `${2*h - 2}`,
           displayAns: `${2*h - 2}`
         };
       } else if (type === 2) { // Motion (NEW)
          const v = rand(2, 6);
          return {
              q: `Particle velocity v(t)=${v}t. Find displacement on [0, 3]`,
              steps: [
                  `Displacement = ∫[0,3] v(t) dt`,
                  `∫ ${v}t dt = \\frac{${v}t^2}{2}`,
                  `Evaluate [0,3]: \\frac{${v}(9)}{2} - 0`
              ],
              ans: `${v*4.5}`,
              displayAns: `${v*4.5}`
          };
       } else if (type === 3) { // Volume Disk (NEW)
          const r = rand(2, 4);
          return {
              q: `Find volume: y=${r}x, y=0, x=1 rotated about x-axis`,
              steps: [
                  `Disk Method: V = π∫ R(x)^2 dx`,
                  `R(x) = ${r}x`,
                  `Integrand: (${r}x)^2 = ${r*r}x^2`,
                  `Integrate: π[${r*r}x^3/3] from 0 to 1`
              ],
              ans: `${r*r}pi/3`,
              displayAns: `\\frac{${r*r}π}{3}`
          };
       } else { // Arc Length Setup (NEW)
          const m = rand(2, 5);
          return {
              q: `Set up arc length integral for y=${m}x^2 on [0,1]`,
              steps: [
                  `L = ∫\\sqrt{1 + (y')^2} dx`,
                  `y' = ${2*m}x`,
                  `(y')^2 = ${4*m*m}x^2`,
                  `Result: ∫[0,1] \\sqrt{1 + ${4*m*m}x^2} dx`
              ],
              ans: `integral`,
              displayAns: `∫_0^1 \\sqrt{1 + ${4*m*m}x^2} dx`
          };
       }
    }
    default: return null;
  }
};

const TOPICS = [
  { id: 1, unit: 'Unit 1', title: 'Integration', icon: <Sigma />, desc: 'Parts, U-Sub, & Improper' },
  { id: 2, unit: 'Unit 2', title: 'Differentiation', icon: <TrendingUp />, desc: 'Chain Rule, Implicit, & Log' },
  { id: 3, unit: 'Unit 3', title: 'Infinite Series', icon: <Lightbulb />, desc: 'Taylor, Geometric, Ratio & Error' },
  { id: 4, unit: 'Unit 4', title: 'Applications', icon: <Box />, desc: 'Volume, Arc Length, Motion & Avg' }
];

export default function CalcTrainer() {
  const [activeProblem, setActiveProblem] = useState(null);
  const [revealState, setRevealState] = useState('hidden'); // hidden, hint, full
  const [score, setScore] = useState(0);

  const startNewProblem = (topicId) => {
    const prob = generateProblem(topicId);
    setActiveProblem({ ...prob, topicId });
    setRevealState('hidden');
  };

  const handleScore = (isCorrect) => {
    if (isCorrect) setScore(s => s + 1);
    startNewProblem(activeProblem.topicId);
  };

  return (
    <div className="calc-trainer-wrapper">
      <style>{styles}</style>

      {/* Nav */}
      <nav className="trainer-nav">
        <div className="logo-area">
          <Calculator size={24} />
          <span>Semester 1 Calculus BC Study Tool</span>
        </div>
        <div className="score-badge">
          Solved: {score}
        </div>
      </nav>

      {/* Main Content */}
      <main className="trainer-container">
        <div className="header-section">
          <h1>Calculus BC</h1>
          <p>Unlimited dynamic practice problems with logic-based generation.</p>
        </div>

        <div className="grid">
          {TOPICS.map((topic) => (
            <div key={topic.id} className="card" onClick={() => startNewProblem(topic.id)}>
              <div className="icon-box">{topic.icon}</div>
              <h3>{topic.title}</h3>
              <p>{topic.desc}</p>
              <div className="card-action">START DRILL <ChevronRight size={16} /></div>
            </div>
          ))}
        </div>
      </main>

      {/* Problem Modal */}
      {activeProblem && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <div className="session-tag"><RotateCcw size={14} /><span>Active Drill</span></div>
              <button onClick={() => setActiveProblem(null)} className="close-btn"><X size={24} /></button>
            </div>

            <div className="modal-body">
              <div className="problem-box">
                <MathText text={activeProblem.q} />
              </div>

              {/* Interaction Area */}
              <div className="reveal-section">
                {revealState === 'hidden' && (
                  <>
                    <button className="btn btn-hint" onClick={() => setRevealState('hint')}>
                      <Lightbulb size={18} /> Need a Hint?
                    </button>
                    <button className="btn btn-primary" onClick={() => setRevealState('full')}>
                      <Eye size={18} /> Reveal Solution
                    </button>
                  </>
                )}
                
                {revealState === 'hint' && (
                  <>
                    <div className="hint-box">
                      <Lightbulb size={18} />
                      <div>
                        <strong>Hint:</strong> <MathText text={activeProblem.steps[0]} />
                      </div>
                    </div>
                    <button className="btn btn-primary" onClick={() => setRevealState('full')}>
                      <Eye size={18} /> Reveal Full Solution
                    </button>
                  </>
                )}
              </div>

              {/* Solution Area */}
              {revealState === 'full' && (
                <div className="solution-content">
                  <div className="steps-area">
                    <div className="steps-title"><BookOpen size={16} /> SOLUTION BREAKDOWN</div>
                    <div className="steps-list">
                      {activeProblem.steps.map((step, idx) => (
                        <div key={idx} className="step-row">
                          <div className="step-num">{idx + 1}</div>
                          <div className="step-text"><MathText text={step} /></div>
                        </div>
                      ))}
                    </div>
                    <div className="final-res">
                      <span className="final-label">Exact Answer</span>
                      <div className="final-math"><MathText text={activeProblem.displayAns} /></div>
                    </div>
                  </div>

                  {/* Self Assessment */}
                  <div className="assessment-area">
                    <div className="assessment-title">How did you do?</div>
                    <div className="assessment-actions">
                      <button className="btn-correct" onClick={() => handleScore(true)}>
                        <CheckCircle size={18} style={{marginRight: '8px', verticalAlign: 'middle'}}/>
                        I got it right
                      </button>
                      <button className="btn-wrong" onClick={() => handleScore(false)}>
                        <X size={18} style={{marginRight: '8px', verticalAlign: 'middle'}}/>
                        I missed it
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button onClick={() => startNewProblem(activeProblem.topicId)} className="next-link"><RotateCcw size={16} /> Skip / Next Problem</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}