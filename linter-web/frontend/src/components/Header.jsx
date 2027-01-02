export default function Header({
    selectedSample, onSampleChange, onOpenRules, onAnalyze, loading, canAnalyze,
}) {
    return (
        <header className="h-14 px-5 shrink-0 flex items-center justify-between bg-surface border-b border-hairline">
            {/* Left side of the header */}
            <div className="flex items-center gap-2.5">
                <span className="font-mono text-sm text-zinc-300">{'</>'}</span>
                <h1 className="font-semibold text-sm tracking-tight text-zinc-100">Java AST Linter Web</h1>
                <span
                    className="text-xs font-mono px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-500">v1.0.0</span>
            </div>

            {/* Right side of the header */}
            <div className="flex items-center gap-2.5">
                <button
                    type="button"
                    onClick={onOpenRules}
                    className="h-8 px-3 rounded-md text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-white/5 transition-colors cursor-pointer"
                >
                    Active Rules
                </button>

                <select
                    aria-label="Load Sample"
                    value={selectedSample}
                    onChange={(e) => onSampleChange(e.target.value)}
                    className="h-8 px-2.5 rounded-md text-xs font-medium bg-white/5 border border-white/10 text-zinc-300 hover:border-white/20 focus:outline-none transition-colors cursor-pointer"
                >
                    <option value="" disabled className="bg-surface text-zinc-400">
                        Load Sample
                    </option>
                    <option value="empty-catch" className="bg-surface text-zinc-200">
                        Empty catch
                    </option>
                    <option value="tx-self" className="bg-surface text-zinc-200">
                        Transactional self-invocation
                    </option>
                </select>

                {/* Analyze btn also detect keypresses */}
                <button
                    type="button"
                    disabled={!canAnalyze || loading}
                    onClick={onAnalyze}
                    className="h-8 px-3.5 rounded-md text-xs font-semibold bg-zinc-100 text-zinc-950 hover:bg-white flex cursor-pointer disabled:cursor-not-allowed items-center gap-2 transition-colors disabled:opacity-60 disabled:bg-gray-600"
                >
                    <span>{loading ? 'Analyzing...' : 'Analyze'}</span>
                    <kbd className="font-mono text-[10px] font-medium px-1.5 py-0.5 rounded bg-zinc-950/10 text-zinc-700">
                        Ctrl ↵
                    </kbd>
                </button>
            </div>
        </header>
    );
}
