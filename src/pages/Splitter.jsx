import { useRef, useState } from "react";

const TIPS = [5, 10, 15, 25, 50];

// Shared class strings. Below 761px the max-[761px]: classes apply.
const input =
  "h-12 w-full min-w-0 cursor-pointer rounded-[5px] border-2 bg-field text-right text-[24px] text-deep outline-0";
const inputOk = "border-transparent hover:border-accent focus:border-accent";
const row = "mb-1.5 flex justify-between gap-2 text-muted";
const icon = "pointer-events-none absolute top-1/2 left-[17px] -translate-y-1/2 text-faint";
const button =
  "h-12 cursor-pointer rounded-[5px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-error";

// Keep digits and one decimal point, capped in length
function clean(value, intDigits, decimals) {
  const [int, ...rest] = value.replace(/[^\d.]/g, "").split(".");
  const fraction = rest.length ? "." + rest.join("").slice(0, decimals) : "";
  return int.slice(0, intDigits) + fraction;
}

// Round up to the next cent so the shares always cover the bill
const roundUp = (cents) => Math.ceil(cents - 1e-7) / 100;
const money = (amount) => "$" + amount.toFixed(2);

export default function Splitter() {
  const [bill, setBill] = useState("");
  const [preset, setPreset] = useState(null);
  const [custom, setCustom] = useState("");
  const [people, setPeople] = useState("");
  const billRef = useRef(null);

  const cents = Math.round((parseFloat(bill) || 0) * 100);
  const tip = custom !== "" ? parseFloat(custom) || 0 : preset;
  const count = parseInt(people, 10);
  const isZero = people !== "" && !(count > 0);
  const isMissing = people === "" && cents > 0 && tip !== null;
  const peopleError = isZero ? "Can't be zero" : isMissing ? "Enter people" : "";

  const ready = count > 0 && cents > 0;
  const rate = tip || 0;
  const tipEach = money(ready ? roundUp((cents * rate) / (100 * count)) : 0);
  const totalEach = money(ready ? roundUp((cents * (100 + rate)) / (100 * count)) : 0);

  const dirty = Boolean(bill || custom || people || preset !== null);

  function selectTip(value) {
    setPreset(value);
    setCustom("");
  }

  function reset() {
    setBill("");
    setPreset(null);
    setCustom("");
    setPeople("");
    billRef.current.focus();
  }

  return (
    <div className="bg-page font-space text-[16px] leading-normal font-bold text-deep scheme-light">
      <main className="flex min-h-screen flex-col items-center justify-center gap-[88px] py-12 pr-[max(16px,env(safe-area-inset-right,0px))] pl-[max(16px,env(safe-area-inset-left,0px))] max-[761px]:justify-start max-[761px]:gap-10 max-[761px]:pt-10 max-[761px]:pr-0 max-[761px]:pb-0 max-[761px]:pl-0">
        <h1
          aria-label="Splitter"
          className="w-max pl-[.2em] text-[24px] leading-normal tracking-[.42em] whitespace-nowrap text-[#3d6666]"
        >
          <span aria-hidden="true">
            SPLI
            <br />
            TTER
          </span>
        </h1>

        <div className="grid w-full max-w-[920px] grid-cols-[minmax(0,1fr)_minmax(0,413px)] gap-12 rounded-[25px] bg-white p-8 shadow-[0_32px_43px_rgba(79,166,175,.2)] max-[761px]:max-w-[480px] max-[761px]:grid-cols-1 max-[761px]:gap-8 max-[761px]:rounded-b-none max-[761px]:pr-[max(24px,env(safe-area-inset-right,0px))] max-[761px]:pl-[max(24px,env(safe-area-inset-left,0px))]">
          <form
            noValidate
            autoComplete="off"
            onSubmit={(e) => e.preventDefault()}
            className="flex min-w-0 flex-col gap-10 pt-3 pb-4 pl-4 max-[761px]:gap-8 max-[761px]:px-2 max-[761px]:py-0"
          >
            <div>
              <div className={row}>
                <label htmlFor="bill">Bill</label>
              </div>
              <div className="relative">
                <span aria-hidden="true" className={icon}>$</span>
                <input
                  id="bill"
                  className={`${input} ${inputOk} pr-[15px] pl-11 placeholder:text-faint`}
                  ref={billRef}
                  inputMode="decimal"
                  placeholder="0"
                  value={bill}
                  onChange={(e) => setBill(clean(e.target.value.replace(/,/g, ""), 7, 2))}
                />
              </div>
            </div>

            <fieldset className="min-w-0">
              <legend className="mb-3.5 text-muted">Select Tip %</legend>
              <div className="grid grid-cols-3 gap-x-3.5 gap-y-4 max-[761px]:grid-cols-2 max-[761px]:gap-4">
                {TIPS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={custom === "" && preset === value}
                    className={`${button} text-[24px] hover:bg-mint hover:text-deep ${
                      custom === "" && preset === value ? "bg-accent text-deep" : "bg-deep text-white"
                    }`}
                    onClick={() => selectTip(value)}
                  >
                    {value}%
                  </button>
                ))}
                <input
                  id="custom"
                  className={`${input} ${inputOk} px-3 placeholder:text-muted`}
                  inputMode="decimal"
                  placeholder="Custom"
                  aria-label="Custom tip percentage"
                  value={custom}
                  onChange={(e) => {
                    setCustom(clean(e.target.value.replace(/,/g, "."), 3, 1));
                    setPreset(null);
                  }}
                />
              </div>
            </fieldset>

            <div>
              <div className={row}>
                <label htmlFor="people">Number of People</label>
                <span className="text-error" id="peopleErr" role="alert">{peopleError}</span>
              </div>
              <div className="relative">
                <svg width="13" height="16" viewBox="0 0 13 16" aria-hidden="true" className={`${icon} fill-faint`}>
                  <circle cx="6.5" cy="4" r="4" />
                  <path d="M0 13c0-3 2-5 4-5q2.5 2 5 0c2 0 4 2 4 5q0 3-3 3H3q-3 0-3-3z" />
                </svg>
                <input
                  id="people"
                  className={`${input} ${isZero ? "border-error" : inputOk} pr-[15px] pl-11 placeholder:text-faint`}
                  inputMode="numeric"
                  placeholder="0"
                  aria-invalid={isZero}
                  value={people}
                  onChange={(e) => setPeople(e.target.value.replace(/\D/g, "").slice(0, 4))}
                />
              </div>
            </div>
          </form>

          <section
            aria-live="polite"
            className="flex min-w-0 flex-col gap-[42px] rounded-[15px] bg-deep px-10 pt-12 pb-10 max-[761px]:gap-5 max-[761px]:px-6 max-[761px]:pt-9 max-[761px]:pb-6"
          >
            <Result label="Tip Amount" id="tipOut" value={tipEach} />
            <Result label="Total" id="totalOut" value={totalEach} />
            <button
              type="button"
              id="reset"
              disabled={!dirty}
              onClick={reset}
              className={`${button} mt-auto flex-none bg-accent text-[20px] text-deep enabled:hover:bg-mint disabled:cursor-default disabled:bg-off disabled:text-[#065a5e] max-[761px]:mt-3`}
            >
              RESET
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}

function Result({ label, id, value }) {
  return (
    <div className="flex items-center justify-between gap-3 text-white">
      <div>
        {label}
        <small className="block text-[13px] text-[#7f9c9f]">/ person</small>
      </div>
      <output
        id={id}
        className={`min-w-0 text-right leading-[1.2] tracking-[-1px] wrap-anywhere text-accent ${
          value.length > 8 ? "text-[30px] max-[761px]:text-[22px]" : "text-[48px] max-[761px]:text-[32px]"
        }`}
      >
        {value}
      </output>
    </div>
  );
}
