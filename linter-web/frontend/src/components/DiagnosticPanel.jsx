import {SEVERITY_COLORS} from "../service/constants";

export default function DiagnosticPanel({
    result, error, onSelect
}) {
    if (error?.status === 422) {
        return (
            <div className="p-4 rounded-lg border border-violet-500/30 bg-violet-500/10 text-xs space-y-2">
                <p className="font-semibold text-violet-300">Couldn't build the AST</p>
                {// display the error detail if available, otherwise display the error message
                    <p className="text-zinc-300">{error.detail}</p>
                }
                {// display the parse errors if available
                    Array.isArray(error.parseErrors) && error.parseErrors.length > 0 && (
                        <ul className="list-disc pl-4 space-y-1 font-mono text-violet-200/90">
                            {error.parseErrors.map((err, index) => (
                                <li key={index}>{typeof err === 'string' ? err : JSON.stringify(err)}</li>
                            ))}
                        </ul>
                    )}
            </div>
        );
    }
    if (error) {
        return (
            <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/10 text-xs text-red-300">
                <p className="font-semibold">Request failed</p>
                <p className="text-zinc-300">{error.detail ?? error.message}</p>
            </div>
        );
    }
    if (!Array.isArray(result)) {
        return (
            <div className="h-full flex items-center justify-center text-center py-12">
                <p className="text-zinc-400 font-mono">Press the "Analyze" button or use Ctrl+Enter to analyze the code.</p>
            </div>
        );
    }
    if (Array.isArray(result) && result.length === 0) {
        return (
            <div className="p-4 rounded-lg border border-green-500/30 bg-green-500/10 text-xs text-green-300">
                <p className="font-semibold">No violations found</p>
                <p className="text-zinc-300">The code passed all the linting rules.</p>
            </div>
        );
    }

    return (
        result.map((v) => (
            <button onClick={() => onSelect(v)}
                    type='button'
                    className={`w-full text-left block text-xs border-l-4 pl-2 py-1 rounded-r hover:bg-white/5 focus:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 transition-colors cursor-pointer ${SEVERITY_COLORS[v.severity]}`}
                    key={`${v.ruleId}-${v.line}-${v.column}`}
            >
                <div>
                    <span className="font-semibold">{v.severity}</span> - {v.message} <span className="text-zinc-400 font-mono">({v.ruleId})</span>
                    <br/>
                    <span className="text-xs text-zinc-400">{v.suggestion}</span>
                    <br/>
                    <span className="text-zinc-400 font-mono text-[10px]">Line: {v.line}, Column: {v.column}</span>
                </div>
            </button>
        ))
    );
}