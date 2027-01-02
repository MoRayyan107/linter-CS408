import {useState} from "react";
import DiagnosticPanel from "./DiagnosticPanel.jsx";

// status = {badge: color of the status badge, text: text to display in the status badge}
function getStatus(result, error) {
    if (error?.status === 422) return {badge: 'bg-parse/15 text-parse ring-1 ring-parse/30', text: 'Parsing Error'};
    else if (error) return {badge: 'bg-error/15 text-error ring-1 ring-error/30', text: 'Request failed'};
    else if (Array.isArray(result) && result.length > 0) {
        const count = result.length;
        return {badge: 'bg-error/15 text-error ring-1 ring-error/30', text: `${count} ${count > 1 ? 'violations' : 'violation'} found`};
    }
    else if (Array.isArray(result)) return {badge: 'bg-ok/15 text-ok ring-1 ring-ok/30', text: 'No violations found'};
}

export default function ResultPanel({
    result, error, latencyMs, showViolation
}) {
    const [tab, setTab] = useState('diagnostics'); // 'diagnostics' or 'violations' (raw JSON output)
    const status = getStatus(result, error);

    const tabClassName = (tabName) => {
        const sharedClasses = "h-full px-3 rounded-t-md text-xs font-medium border-b-2 hover:bg-white/5 transition-colors cursor-pointer";
        const diagnosticClassAddOn = "text-zinc-100 border-blue-500";
        const jsonClassAddOn = "text-zinc-500 border-transparent hover:text-zinc-300";
        return `${sharedClasses} ${tab === tabName ? diagnosticClassAddOn : jsonClassAddOn}`;
    }

    return (
        <>
            {/* Tab bar with result and error tabs */}
            <div className={"h-10 px-3 border-b bg-surface border-hairline flex items-center justify-between shrink-0"}>

                {/* Latency and other information */}
                <div className={"px-3 py-2 border-b bg-surface border-hairline flex items-center justify-between shrink-0 gap-2"}>
                    {status && (
                        <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${status.badge} text-zinc-100`}>
                            {status.text}
                          </span>
                    )}

                    {latencyMs && (
                        <span className="text-xs font-mono text-zinc-400">
                            {`Latency: ${latencyMs} ms • AST`}
                          </span>
                    )}
                </div>

                <div className="flex h-full gap-2">
                    <button type="button"
                            onClick={() => setTab('diagnostics')}
                            className = {tabClassName('diagnostics')}
                    >
                        Diagnostics
                    </button>

                    <button type="button"
                            onClick={() => setTab('json')}
                            className = {tabClassName('json')}
                    >
                        Raw JSON
                    </button>
                </div>
            </div>


            {/* Output area where the result of the analysis is displayed */}
            <div className="flex-1 min-h-0 overflow-y-auto space-y-3 p-4">
                {
                    tab === 'json' ? (
                        <pre className="text-xs font-mono text-zinc-300 whitespace-pre">
                            {JSON.stringify(result ?? error, null, 2)}
                          </pre> ) : (
                        <DiagnosticPanel result={result} error={error} onSelect={showViolation}/>
                    )
                }
            </div>
        </>
    );
}