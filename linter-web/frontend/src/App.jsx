import React, {useRef, useState} from 'react';
import { Group, Panel, Separator } from 'react-resizable-panels'
import './index.css';

import * as Const from "./service/constants.js";
import {analyzeCode} from "./service/linterApi.js";
import EditorPanel from "./components/EditorPanel.jsx";
import Header from './components/Header.jsx';
import ResultPanel from "./components/ResultPanel.jsx";
import RulesPanel from "./components/RulesPanel.jsx";

export default function App() {

  const [selectedRules, setSelectedRules] = useState(Const.RULES.map(r => r.id)); // All rules are selected by default
  const [selectedSample, setSelectedSample] = useState('');
  const [code, setCode] = useState(Const.DEFAULT_CODE);
  const [latencyMs, setLatencyMs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const editorRef = useRef(null);  // Holds the instance of editor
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
    const sampleCode = Const.SAMPLE_CODES[sampleKey] ?? Const.DEFAULT_CODE;
    if (sampleCode) {
      setCode(sampleCode);
      setSelectedSample(sampleKey);
      setResult(null);
      setError(null);
      setLatencyMs(null);
    }
  }

  function handleAnalyze() {
    if (selectedRules.length === 0 || loading) return;

    return analyzeCode({
      loading, selectedRules, code,
      onLoadingChange: setLoading,
      onErrorChange: setError,
      onSuccessResult: setResult,
      onLatencyChange: setLatencyMs
    });
  }

  return (
      <div className="h-screen w-screen overflow-hidden flex flex-col">
        <Header
          selectedSample={selectedSample}
          onSampleChange={handleSampleChange}
          onOpenRules={() => dialogRef.current.showModal()}
          onAnalyze={handleAnalyze}
          loading={loading}
          canAnalyze={selectedRules.length > 0}
        />

        {/* Main section where user adds teh code to inspect and has a result on right hand side (Basically like Leetcode) */}
        <main className="flex-1 flex min-h-0">
          <Group orientation='horizontal' className="flex-1">
            <Panel defaultSize="58" minSize="25" className="bg-canvas flex flex-col min-h-0 min-w-0">
              <EditorPanel
                code={code}
                onCodeChange={setCode}
                onResetCode={() => handleSampleChange('')}
                editorRef={editorRef}
                result={result}
                onAnalyze={handleAnalyze}
              />
            </Panel>

            <Separator className="w-1 bg-hairline cursor-col-resize transition-colors data-[separator=hover]:bg-blue-500/60 data-[separator=active]:bg-blue-500/60 data-[separator=focus]:bg-blue-500/60"/>

            {/* Right panel that shows the result of the analysis */}
            <Panel defaultSize="42" minSize="25" className="bg-panel flex flex-col min-h-0">
              <ResultPanel
                result={result}
                error={error}
                showViolation={goToViolation}
                latencyMs={latencyMs}
              />
            </Panel>
          </Group>
        </main>

        <RulesPanel
            dialogRef={dialogRef}
            selectedRules={selectedRules}
            onRuleToggle={toggleRule}
        />
        {/* Main container ends here */}
      </div>
  )
}