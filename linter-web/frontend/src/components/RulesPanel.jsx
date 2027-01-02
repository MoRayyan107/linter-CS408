import * as Const from "../service/constants.js";

export default function RulesPanel({
    dialogRef, selectedRules, onRuleToggle
}) {
    return (
        <>
        {/* Dialogue for selecting the rules to apply */}
        <dialog ref={dialogRef} className="m-auto w-full max-w-md rounded-xl bg-surface border border-hairline text-zinc-100 backdrop:bg-black/60 p-0 shadow-2xl shadow-black/50">
            <div>
                <div className="px-5 py-4 border-b border-hairline">
                    <h2 className="text-sm font-semibold tracking-tight">Active rules</h2>
                    <p className="mt-1 text-xs text-zinc-500">Select the rules you want to apply to your code.</p>
                </div>

                {/* Main thing for the dialoge*/}
                <div className="p-3 space-y-2">
                    {Const.RULES.map((r) => (
                        <label key={r.id} className="flex items-center gap-3 rounded-lg border border-hairline px-3 py-2.5 cursor-pointer hover:bg-surface-hover transition-colors">
                            <input type='checkbox'
                                   checked={selectedRules.includes(r.id)}
                                   onChange={() => onRuleToggle(r.id)}
                                   className="size-4 accent-blue-500 cursor-pointer"
                            />
                            <span className="text-sm text-zinc-200">{r.label}</span>
                        </label>
                    ))}
                </div>

                {/* footer for the dialog */}
                <div className="flex items-center justify-between px-5 py-3 border-t border-hairline">
                  <span className="text-sm text-sinc-500 tabular-nums">
                    {selectedRules.length} of {Const.RULES.length} rules selected
                  </span>

                    <button type="button"
                            className="px-3 py-1 rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-white/5 transition-colors cursor-pointer"
                            onClick={() => dialogRef.current.close()}
                    >
                        Done
                    </button>
                </div>
            </div>
        </dialog>
        </>
    );
}