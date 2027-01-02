export async function analyzeCode({
    loading, selectedRules, code, onLoadingChange, onErrorChange, onSuccessResult, onLatencyChange,
})
{
    if (loading || selectedRules.length === 0) return;

    onLoadingChange(true);
    onErrorChange(null);
    onSuccessResult(null);
    const startTime = performance.now();

    try{
        const response = await fetch('/api/code-submission/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                language: 'java',
                sourceCode: code,
                selectedRules: selectedRules
            }),
        });

        const data = await response.json();

        if (!response.ok) onErrorChange({status: response.status, ...data});
        else onSuccessResult(data);

    }
    catch(error){
        onErrorChange({status: 'Network Error', message: error.message});
    }
    finally {
        onLoadingChange(false);
        onLatencyChange(Math.round(performance.now() - startTime));
    }
}