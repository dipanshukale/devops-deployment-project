import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";

const prompts = [
  {
    title: "What brings you here?",
    note: "A little context helps us make your experience more useful.",
    choices: ["Grow wealth over time", "Understand my options", "Build better habits"]
  },
  {
    title: "What’s your time horizon?",
    note: "There’s no right answer. This is just a reflection prompt.",
    choices: ["Under 3 years", "3–7 years", "7+ years"]
  },
  {
    title: "How do you feel about ups and downs?",
    note: "Markets move. Knowing your comfort level can help you stay grounded.",
    choices: ["I prefer steadier journeys", "Some ups and downs are okay", "I’m comfortable with more volatility"]
  }
];

interface GoalModalProps {
  onClose: () => void;
  onComplete: (summary: string) => void;
}

export default function GoalModal({ onClose, onComplete }: GoalModalProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const prompt = prompts[step];
  const selected = answers[step];

  function choose(choice: string) {
    setAnswers((current) => current.map((item, index) => index === step ? choice : item).concat(
      current.length <= step ? [choice] : []
    ));
  }

  function finish() {
    onComplete(answers.join(" · "));
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="modal-card goal-modal" role="dialog" aria-modal="true" aria-labelledby="goal-title">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Close setup"><X size={19} /></button>
        <div className="step-track" aria-label={`Step ${step + 1} of ${prompts.length}`}>
          {prompts.map((item, index) => <span className={index <= step ? "step-dot active" : "step-dot"} key={item.title} />)}
        </div>
        <span className="eyebrow">YOUR INVESTING COMPASS · STEP {step + 1} OF 3</span>
        <h2 id="goal-title">{prompt.title}</h2>
        <p className="muted">{prompt.note}</p>
        <div className="choice-list">
          {prompt.choices.map((choice) => (
            <button className={selected === choice ? "choice-button selected" : "choice-button"} key={choice} onClick={() => choose(choice)}>
              <span>{choice}</span>{selected === choice && <Check size={18} />}
            </button>
          ))}
        </div>
        <div className="modal-actions">
          {step > 0 ? <button className="button button-quiet" onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> Back</button> : <span />}
          {step < prompts.length - 1
            ? <button className="button button-primary" disabled={!selected} onClick={() => setStep(step + 1)}>Next <ArrowRight size={16} /></button>
            : <button className="button button-primary" disabled={!selected} onClick={finish}>Save my compass <Check size={16} /></button>}
        </div>
        <p className="privacy-note">Just for reflection. This isn’t financial advice or a recommendation.</p>
      </section>
    </div>
  );
}
