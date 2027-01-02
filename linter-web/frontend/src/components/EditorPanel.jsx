import * as Const from "../service/constants.js";
import {useEffect, useRef, useState} from "react";
import {Editor} from "@monaco-editor/react";


export default function EditorPanel({
    code, onCodeChange, onResetCode, editorRef, result, onAnalyze
}) {
    const [cursorPos, setCursorPos] = useState({line: 1, column: 1});
    const monacoRef = useRef(null);
    const analyserRef = useRef(onAnalyze);

    useEffect(() => {
        analyserRef.current = onAnalyze;
    });

    useEffect(() => {
        const currMonaco = monacoRef.current;
        const currEditor = editorRef.current;
        if (!currMonaco || !currEditor) return;

        const model = currEditor.getModel();
        if (!model) return;

        const list = Array.isArray(result) ? result : [];
        const decorateSquiggles = list.map((v) => ({
            startLineNumber: v.line,
            startColumn: v.column ?? 1,
            endLineNumber: v.line,
            endColumn: model.getLineMaxColumn(v.column),
            message: `${v.message}  (${v.ruleId})`,
            severity:
                (v.severity === 'ERROR') ?
                    currMonaco.MarkerSeverity.Error :
                    currMonaco.MarkerSeverity.Warning
        }));

        currMonaco.editor.setModelMarkers(model, 'linter', decorateSquiggles);
    }, [result, editorRef]);

    return (
        <>
            {/* Tab bar with file name and a reset code btn */}
            <div className="h-9 px-3 border-b bg-surface border-hairline flex items-center justify-between shrink-0">
                <span className="text-xs font-medium text-zinc-400 font-mono">Main.java</span>

                {/* holds the line and col plus the reset button */}
                <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-400 font-mono tabular-nums">Ln: {cursorPos.line} Col: {cursorPos.column}</span>
                    <button
                        type="button"
                        className="rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-white/5 transition-colors cursor-pointer"
                        onClick={() => onResetCode(Const.DEFAULT_CODE)}
                    >
                        Reset Code
                    </button>
                </div>
                {/* ends the line and col plus the reset button */}
            </div>
            {/* Tab bar ends here */}

            {/* Editor component from monaco editor */}
            <div className="flex-1 min-h-0 min-w-0">
                <Editor
                    height="100%"
                    defaultLanguage="java"
                    value={code}
                    onChange={(value) => onCodeChange(value ?? '')}
                    theme="linter-dark"
                    options={{
                        fontFamily: 'JetBrains Mono, monospace',
                        fontSize: 13,
                        minimap: {enabled: true},
                        scrollBeyondLastLine: false,
                        automaticLayout: true
                    }}
                    beforeMount={(monaco) => monaco.editor.defineTheme('linter-dark', {
                        base: 'vs-dark', inherit: true, rules: [],
                        colors: {
                            'editor.background': '#090C10'
                        },
                    })}
                    onMount={(editor, monaco) => {
                        editorRef.current = editor;
                        monacoRef.current = monaco;
                        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => analyserRef.current());
                        editor.onDidChangeCursorPosition((e) => {
                            setCursorPos({line: e.position.lineNumber, column: e.position.column});
                        });
                    }}
                />
            </div>
            {/* Editor component ends here */}
        </>
    );
}