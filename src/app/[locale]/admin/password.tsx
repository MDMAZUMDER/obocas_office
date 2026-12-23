import { useId, useState, type InputHTMLAttributes } from "react";
import { useCopy } from "../shop";

export default function PasswordField({label,...props}: InputHTMLAttributes<HTMLInputElement> & {label:string}) {
  const [visible,toggle]=useState(false);
  const id=useId(), w=useCopy();
  const action=visible?w("Hide","লুকান","إخفاء"):w("Show","দেখুন","إظهار");
  return <div className="staff-secret">
    <label htmlFor={id}>{label}</label>
    <div>
      <input {...props} id={id} type={visible?"text":"password"} required spellCheck={false} autoCapitalize="none" autoCorrect="off"/>
      <button className="eye-toggle" type="button" aria-controls={id} aria-label={action+" · "+label}
        onMouseDown={e=>e.preventDefault()} onClick={()=>toggle(!visible)}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12Q6 4.8 12 4.8T22 12Q18 19.2 12 19.2T2 12Z"/>
          <circle cx="12" cy="12" r="3.2"/>
          {visible&&<path d="M3 3L21 21"/>}
        </svg>
      </button>
    </div>
  </div>;
}
