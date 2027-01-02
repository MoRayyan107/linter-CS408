import React, {useEffect, useRef, useState} from 'react';
import { Group, Panel, Separator } from 'react-resizable-panels'
import './index.css';

import * as Const from "./service/constants.js";
import {analyzeCode} from "./service/linterApi.js";
import EditorPanel from "./components/EditorPanel.jsx";
import Header from './components/Header.jsx';

function DiagnosticPanel({result, error, violations, onSelect}) {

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
  if (Array.isArray(result) && result.length === 0) {
    return (
        <div className="p-4 rounded-lg border border-green-500/30 bg-green-500/10 text-xs text-green-300">
          <p className="font-semibold">No violations found</p>
          <p className="text-zinc-300">The code passed all the linting rules.</p>
        </div>
    );
  }
  if (violations.length > 0) {
    return (
        violations.map((v) => (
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

  return (
      <div className="h-full flex items-center justify-center text-center py-12">
        <p className="text-zinc-400 font-mono">Press the "Analyze" button or use Ctrl+Enter to analyze the code.</p>
      </div>
  );
}

export default function App() {

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [code, setCode] = useState(Const.DEFAULT_CODE);
  const [tab, setTab] = useState('diagnostics'); // 'diagnostics' or 'violations' (raw JSON output)
  const editorRef = useRef(null);  // Holds the instance of editor
  const [selectedSample, setSelectedSample] = useState('');
  const [selectedRules, setSelectedRules] = useState(Const.RULES.map(r => r.id)); // All rules are selected by default
  const dialogRef = useRef(null); // Holds the reference to the dialog element

  function goToViolation(violation) {
    const editor = editorRef.current;
    if (!editor) return;

    editor.revealLine(violation.line);
    editor.setPosition({ lineNumber: violation.line, column: violation.column });
    editor.focus();
  }

  function toggleRule(ruleId) {
    setSelectedRules((prev) =>
        prev.includes(ruleId) ? prev.filter(id => id !== ruleId) : [...prev, ruleId]
    );
  }

  function handleSampleChange(sampleKey) {
    const sampleCode = Const.SAMPLE_CODES[sampleKey];
    if (sampleCode) {
      setCode(sampleCode);
      setSelectedSample(sampleKey);
      setResult(null);
      setError(null);
      setLatencyMs(null);
    }
  }

  function handleAnalyze() {
    if (loading) return;

    return analyzeCode({
      loading, selectedRules, code,
      onLoadingChange: setLoading,
      onErrorChange: setError,
      onSuccessResult: setResult,
      onLatencyChange: setLatencyMs
    });
  }

  // status = {badge: color of the status badge, text: text to display in the status badge}
  let status = null;
  const violations = Array.isArray(result) ? result : [];
  if (error?.status === 422)
    status = {badge: 'bg-parse/15 text-parse ring-1 ring-parse/30', text: 'Parsing Error'};
  else if (error)
   status = {badge: 'bg-error/15 text-error ring-1 ring-error/30', text: 'Request failed'};
  else if (Array.isArray(result) && result.length > 0) {
    const count = result.length;
    status = {badge: 'bg-error/15 text-error ring-1 ring-error/30', text: `${count} ${count > 1 ? 'violations' : 'violation'} found`};
  }
  else if (Array.isArray(result))
    status = {badge: 'bg-ok/15 text-ok ring-1 ring-ok/30', text: 'No violations found'};


  return (
      <div className="h-screen w-screen overflow-hidden flex flex-col">
        <Header
          selectedSample={selectedSample}
          onSampleChange={handleSampleChange}
          onOpenRules={() => dialogRef.current.showModal()}
          onAnalyze={handleAnalyze}
          loading={loading}
          canAnalyze={selectedRules.length === 0}
        />

        {/* Main section where user adds teh code to inspect and has a result on right hand side (Basically like Leetcode) */}
        <main className="flex-1 flex min-h-0">

          <Group orientation='horizontal' className="flex-1">
            <Panel defaultSize="58" minSize="25" className="bg-canvas flex flex-col min-h-0 min-w-0">
              <EditorPanel
                code={code}
                onCodeChange={setCode}
                onResetCode={setCode}
                editorRef={editorRef}
                result={result}
                onAnalyze={handleAnalyze}
              />
            </Panel>

            <Separator
                className="w-1 bg-hairline cursor-col-resize transition-colors data-[separator=hover]:bg-blue-500/60 data-[separator=active]:bg-blue-500/60 data-[separator=focus]:bg-blue-500/60"/>

            {/* Right panel that shows the result of the analysis */}
            <Panel defaultSize="42" minSize="25" className="bg-panel flex flex-col min-h-0">
              {/* Tab bar with result and error tabs */}
              <div className={"h-10 px-3 border-b bg-surface border-hairline flex items-center justify-between shrink-0"}>

                {/* Latency and other information */}
                <div className={"px-3 py-2 border-b bg-surface border-hairline flex items-center justify-between shrink-0 gap-2"}>
                  {status !== null && (
                      <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${status.badge} text-zinc-100`}>
                    {status.text}
                  </span>
                  )}

                  {latencyMs !== null && (
                      <span className="text-xs font-mono text-zinc-400">
                    {`Latency: ${latencyMs} ms • AST`}
                  </span>
                  )}
                </div>

                <div className="flex h-full gap-2">
                  <button type="button"
                          className = {`h-full px-3 rounded-t-md text-xs font-medium border-b-2 hover:bg-white/5 transition-colors cursor-pointer 
                            ${tab === 'diagnostics' ? 'text-zinc-100 border-blue-500' : 'text-zinc-500 border-transparent hover:text-zinc-300'}`}
                          onClick={() => setTab('diagnostics')}
                  >
                    Diagnostics
                  </button>

                  <button type="button"
                          className = {`h-full px-3 rounded-t-md text-xs font-medium border-b-2 hover:bg-white/5 transition-colors cursor-pointer 
                              ${tab === 'json' ? 'text-zinc-100 border-blue-500' : 'text-zinc-500 border-transparent hover:text-zinc-300'}`}
                          onClick={() => setTab('json')}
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
                    <DiagnosticPanel result={result} error={error} violations={violations} onSelect={goToViolation}/>
                  )
                }
              </div>
            </Panel>

          </Group>
        </main>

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
                           onChange={() => toggleRule(r.id)}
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

      {/* Main container ends here */}
      </div>
  )
}