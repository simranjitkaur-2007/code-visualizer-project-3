import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import Editor from '@monaco-editor/react';
import mermaid from 'mermaid';
import { FiRefreshCw, FiCode, FiBook, FiEdit3, FiPlay, FiInfo } from 'react-icons/fi';
import { parseCodeToFlowchart, executeCode } from '../services/api';
import { codeTemplates } from '../data/codeTemplates';
import { getAlgorithmById, getAllAlgorithms } from '../data/algorithms';
import Chatbot from '../Components/Chatbot';
import './Visualizer.css';

const LANGUAGES = [
  { id: 'python', name: 'Python', extension: 'py' },
  { id: 'java', name: 'Java', extension: 'java' },
  { id: 'cpp', name: 'C++', extension: 'cpp' },
  { id: 'c', name: 'C', extension: 'c' }
];

const MODES = {
  ALGORITHM: 'algorithm',
  CUSTOM: 'custom'
};

export default function Visualizer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const algoId = searchParams.get('algo');
  
  // Mode: 'algorithm' for predefined algorithms, 'custom' for user code
  const [mode, setMode] = useState(algoId ? MODES.ALGORITHM : MODES.CUSTOM);
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [code, setCode] = useState(codeTemplates.python);
  const [mermaidCode, setMermaidCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [mermaidKey, setMermaidKey] = useState(0);
  const [algorithm, setAlgorithm] = useState(null);
  const [codeModified, setCodeModified] = useState(false);
  const [originalMermaidCode, setOriginalMermaidCode] = useState('');
  const [codeOutput, setCodeOutput] = useState(null);
  const [algorithmExplanation, setAlgorithmExplanation] = useState(null);
  const [executionSteps, setExecutionSteps] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [showOutput, setShowOutput] = useState(true); // Always show output section
  
  const mermaidRef = useRef(null);
  const editorRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // Initialize Mermaid
  useEffect(() => {
    mermaid.initialize({ 
      startOnLoad: true,
      theme: 'dark',
      themeVariables: {
        primaryColor: '#3b82f6',
        primaryTextColor: '#fff',
        primaryBorderColor: '#60a5fa',
        lineColor: '#93c5fd',
        secondaryColor: '#1e3a8a',
        tertiaryColor: '#1e40af'
      }
    });
  }, []);

  // Helper function to execute code (used by both manual and auto-execution)
  const handleExecuteCodeForAlgorithm = useCallback(async (codeToExecute) => {
    if (!codeToExecute || !codeToExecute.trim()) {
      setCodeOutput({ success: false, error: 'No code to execute' });
      return;
    }

    setIsExecuting(true);
    setCodeOutput(null);
    setAlgorithmExplanation(null);
    setExecutionSteps(null);

    try {
      const result = await executeCode(codeToExecute, 'python');
      setCodeOutput(result);
      if (result.explanation) {
        setAlgorithmExplanation(result.explanation);
      }
      if (result.executionSteps) {
        setExecutionSteps(result.executionSteps);
      }
    } catch (err) {
      console.error('Error executing code:', err);
      // Provide more user-friendly error messages
      let errorMessage = err.message || 'Failed to execute code';
      if (errorMessage.includes('fetch') || errorMessage.includes('connect') || errorMessage.includes('Failed to fetch')) {
        errorMessage = 'Backend server is not running. Please start the backend server on port 3001.';
      }
      setCodeOutput({
        success: false,
        error: errorMessage,
        output: '',
        note: 'Please ensure the backend server is running: `cd backend && node server.js`'
      });
    } finally {
      setIsExecuting(false);
    }
  }, []);

  // Load algorithm when algoId changes or mode is algorithm
  useEffect(() => {
    if (mode === MODES.ALGORITHM) {
      if (algoId) {
        const algo = getAlgorithmById(algoId);
        if (algo) {
          setAlgorithm(algo);
          setCode(algo.pythonCode || '');
          setMermaidCode(algo.mermaidFlowchart || '');
          setOriginalMermaidCode(algo.mermaidFlowchart || '');
          setSelectedLanguage('python');
          setCodeModified(false);
          setError(null);
          setMermaidKey(prev => prev + 1);
          // Auto-execute code when algorithm loads
          setShowOutput(true);
          // Execute code after a short delay to ensure state is updated
          const executeTimer = setTimeout(() => {
            if (algo.pythonCode && algo.pythonCode.trim()) {
              handleExecuteCodeForAlgorithm(algo.pythonCode);
            }
          }, 500);
          return () => clearTimeout(executeTimer);
        } else {
          // Algorithm not found, switch to custom mode
          setMode(MODES.CUSTOM);
          setAlgorithm(null);
        }
      } else {
        // No algoId but in algorithm mode, load first algorithm
        const allAlgos = getAllAlgorithms();
        if (allAlgos.length > 0) {
          const firstAlgo = allAlgos[0];
          setAlgorithm(firstAlgo);
          setCode(firstAlgo.pythonCode || '');
          setMermaidCode(firstAlgo.mermaidFlowchart || '');
          setOriginalMermaidCode(firstAlgo.mermaidFlowchart || '');
          setSelectedLanguage('python');
          setCodeModified(false);
          setSearchParams({ algo: firstAlgo.id });
          setMermaidKey(prev => prev + 1);
          // Auto-execute code when algorithm loads
          setShowOutput(true);
          const executeTimer = setTimeout(() => {
            if (firstAlgo.pythonCode && firstAlgo.pythonCode.trim()) {
              handleExecuteCodeForAlgorithm(firstAlgo.pythonCode);
            }
          }, 500);
          return () => clearTimeout(executeTimer);
        }
      }
    }
  }, [algoId, mode, setSearchParams, handleExecuteCodeForAlgorithm]);

  // Generate flowchart from code
  const generateFlowchart = useCallback(async (codeToParse, language, forceMode = null) => {
    const currentMode = forceMode || mode;
    // Only auto-generate for custom mode, but allow manual generation in algorithm mode
    if (currentMode !== MODES.CUSTOM && !forceMode) return;
    
    if (!codeToParse || !codeToParse.trim()) {
      setMermaidCode('');
      setError(null);
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await parseCodeToFlowchart(codeToParse, language);
      if (response && response.success && response.mermaid) {
        setMermaidCode(response.mermaid);
        setMermaidKey(prev => prev + 1);
        setError(null);
      } else if (response && response.error) {
        throw new Error(response.error || response.message || 'Failed to generate flowchart');
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      console.error('Error generating flowchart:', err);
      const errorMessage = err.message || 
        (err.response?.data?.error) || 
        (err.response?.data?.message) ||
        'Failed to generate flowchart. Please check your code syntax and ensure the backend server is running.';
      setError(errorMessage);
      setMermaidCode('');
    } finally {
      setIsGenerating(false);
    }
  }, [mode]);

  // Debounced code change handler (only for custom mode)
  useEffect(() => {
    if (mode !== MODES.CUSTOM) return;
    
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      generateFlowchart(code, selectedLanguage);
    }, 1000); // 1 second debounce

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [code, selectedLanguage, generateFlowchart, mode]);

  // Handle mode change
  const handleModeChange = (newMode) => {
    setMode(newMode);
    setError(null);
    if (newMode === MODES.CUSTOM) {
      setAlgorithm(null);
      setCode(codeTemplates[selectedLanguage] || '');
      setSearchParams({});
    } else {
      // Switch to algorithm mode
      const allAlgos = getAllAlgorithms();
      if (allAlgos.length > 0) {
        const firstAlgo = allAlgos[0];
        setAlgorithm(firstAlgo);
        setCode(firstAlgo.pythonCode || '');
        setMermaidCode(firstAlgo.mermaidFlowchart || '');
        setSelectedLanguage('python');
        setSearchParams({ algo: firstAlgo.id });
        setMermaidKey(prev => prev + 1);
      }
    }
  };

  // Handle language change (only for custom mode)
  const handleLanguageChange = (languageId) => {
    if (mode === MODES.CUSTOM) {
      setSelectedLanguage(languageId);
      setCode(codeTemplates[languageId] || '');
      setError(null);
    }
  };

  // Handle code change
  const handleCodeChange = (value) => {
    const newCode = value || '';
    setCode(newCode);
    // In algorithm mode, mark as modified if code differs from original
    if (mode === MODES.ALGORITHM && algorithm) {
      const isModified = newCode !== (algorithm.pythonCode || '');
      setCodeModified(isModified);
      // If code is reverted to original, restore original flowchart
      if (!isModified) {
        setMermaidCode(originalMermaidCode);
        setMermaidKey(prev => prev + 1);
      }
    }
  };

  // Manual refresh
  const handleRefresh = () => {
    if (mode === MODES.CUSTOM) {
      generateFlowchart(code, selectedLanguage);
    } else if (mode === MODES.ALGORITHM) {
      // Generate flowchart from modified code in algorithm mode
      generateFlowchart(code, 'python', MODES.ALGORITHM);
    }
  };

  // Execute code and get output
  const handleExecuteCode = async () => {
    if (!code || !code.trim()) {
      setCodeOutput({ success: false, error: 'No code to execute' });
      setShowOutput(true);
      return;
    }

    setIsExecuting(true);
    setShowOutput(true);
    setCodeOutput(null);
    setAlgorithmExplanation(null);
    setExecutionSteps(null);

    try {
      // In algorithm mode, always use Python (algorithms are in Python)
      // In custom mode, use the selected language
      const languageToUse = isAlgorithmMode ? 'python' : selectedLanguage;
      const result = await executeCode(code, languageToUse);
      setCodeOutput(result);
      if (result.explanation) {
        setAlgorithmExplanation(result.explanation);
      }
      if (result.executionSteps) {
        setExecutionSteps(result.executionSteps);
      }
    } catch (err) {
      console.error('Error executing code:', err);
      // Provide more user-friendly error messages
      let errorMessage = err.message || 'Failed to execute code';
      if (errorMessage.includes('fetch') || errorMessage.includes('connect') || errorMessage.includes('Failed to fetch')) {
        errorMessage = 'Backend server is not running. Please start the backend server on port 3001.';
      }
      setCodeOutput({
        success: false,
        error: errorMessage,
        output: '',
        note: 'Please ensure the backend server is running: `cd backend && node server.js`'
      });
    } finally {
      setIsExecuting(false);
    }
  };

  // Render Mermaid diagram
  useEffect(() => {
    if (mermaidCode && mermaidRef.current) {
      const renderMermaid = async () => {
        try {
          mermaidRef.current.innerHTML = '';
          const id = `mermaid-${mermaidKey}`;
          const { svg } = await mermaid.render(id, mermaidCode);
          mermaidRef.current.innerHTML = svg;
          
          const svgElement = mermaidRef.current.querySelector('svg');
          if (svgElement) {
            svgElement.style.width = '100%';
            svgElement.style.height = 'auto';
            svgElement.style.maxHeight = '100%';
          }
        } catch (error) {
          console.error('Mermaid rendering error:', error);
          setError('Failed to render flowchart diagram');
        }
      };
      renderMermaid();
    } else if (!mermaidCode && mermaidRef.current) {
      mermaidRef.current.innerHTML = '';
    }
  }, [mermaidCode, mermaidKey]);

  // Get Monaco editor language
  const getMonacoLanguage = (lang) => {
    const langMap = {
      'python': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c'
    };
    return langMap[lang] || 'python';
  };

  const isCustomMode = mode === MODES.CUSTOM;
  const isAlgorithmMode = mode === MODES.ALGORITHM;

  return (
    <>
    <div className="visualizer-container">
      {/* Control Panel */}
      <div className="visualizer-controls">
        <div className="controls-left">
          <h2 className="visualizer-title">
            {isAlgorithmMode && algorithm ? algorithm.name : 'Code Visualizer'}
          </h2>
          <span className="algorithm-category">
            {isAlgorithmMode && algorithm 
              ? algorithm.category 
              : isCustomMode 
                ? 'Custom Code' 
                : 'Multi-Language Support'}
          </span>
        </div>
        
        <div className="controls-center">
          {/* Mode Toggle */}
          <div className="mode-selector">
            <button
              className={`mode-btn ${isAlgorithmMode ? 'active' : ''}`}
              onClick={() => handleModeChange(MODES.ALGORITHM)}
              title="Algorithm Library"
            >
              <FiBook />
              Algorithm Library
            </button>
            <button
              className={`mode-btn ${isCustomMode ? 'active' : ''}`}
              onClick={() => handleModeChange(MODES.CUSTOM)}
              title="Custom Code"
            >
              <FiEdit3 />
              Custom Code
            </button>
          </div>

          {/* Language Selection Buttons (only in custom mode) */}
          {isCustomMode && (
            <div className="language-selector">
              {LANGUAGES.map(lang => (
                <button
                  key={lang.id}
                  className={`language-btn ${selectedLanguage === lang.id ? 'active' : ''}`}
                  onClick={() => handleLanguageChange(lang.id)}
                  title={lang.name}
                >
                  {lang.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="controls-right">
          <button 
            className="control-btn" 
            onClick={handleExecuteCode}
            disabled={isExecuting || !code || !code.trim()}
            title="Run Code & Show Output"
          >
            <FiPlay className={isExecuting ? 'spinning' : ''} />
            {isExecuting ? 'Running...' : 'Run Code'}
          </button>
          {(isCustomMode || (isAlgorithmMode && codeModified)) && (
            <button 
              className="control-btn" 
              onClick={handleRefresh}
              disabled={isGenerating}
              title="Generate Flowchart"
            >
              <FiRefreshCw className={isGenerating ? 'spinning' : ''} />
              {isGenerating ? 'Generating...' : codeModified ? 'Generate Flowchart' : 'Refresh'}
            </button>
          )}
          {isAlgorithmMode && algorithm && (
            <div className="algorithm-info">
              <span className="complexity-badge">
                Time: {algorithm.complexity?.time || 'N/A'}
              </span>
              <span className="complexity-badge">
                Space: {algorithm.complexity?.space || 'N/A'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Split Screen Layout - Code Left, Flowchart Right */}
      <PanelGroup direction="horizontal" className="split-panel-group">
        {/* Left Panel - Code Editor */}
        <Panel defaultSize={50} minSize={30} className="code-panel">
          <div className="code-container">
            <div className="editor-header">
              <div className="editor-header-left">
                <FiCode />
                <span>
                  {isAlgorithmMode && algorithm 
                    ? `${algorithm.name} (Programming Code)`
                    : `Code Editor (${LANGUAGES.find(l => l.id === selectedLanguage)?.name})`}
                </span>
              </div>
              {error && (
                <div className="error-badge">
                  {error}
                </div>
              )}
            </div>
            <div className="editor-wrapper">
              <Editor
                height="100%"
                language={isAlgorithmMode ? 'python' : getMonacoLanguage(selectedLanguage)}
                value={code}
                theme="vs-dark"
                onChange={handleCodeChange}
                options={{
                  readOnly: false, // Allow editing in both modes
                  minimap: { enabled: true },
                  fontSize: 14,
                  lineNumbers: 'on',
                  folding: true,
                  scrollBeyondLastLine: false,
                  renderLineHighlight: 'all',
                  highlightActiveIndentGuide: true,
                  wordWrap: 'on',
                  automaticLayout: true,
                  tabSize: 4,
                  insertSpaces: true,
                }}
                onMount={(editor) => {
                  editorRef.current = editor;
                }}
              />
            </div>
            {isAlgorithmMode && algorithm && (
              <>
                {algorithm.description && (
                  <div className="algorithm-description">
                    <p>{algorithm.description}</p>
                  </div>
                )}
                {codeModified && (
                  <div className="code-modified-notice">
                    <p>⚠️ Code has been modified. Click "Generate Flowchart" to see the updated flowchart.</p>
                  </div>
                )}
              </>
            )}

            {/* Output and Algorithm Explanation Section - Always visible */}
            <div className="output-section">
              <div className="output-header">
                <h4>
                  <FiPlay style={{ marginRight: '0.5rem' }} />
                  Code Output
                </h4>
                <button 
                  className="output-clear-btn"
                  onClick={() => setShowOutput(!showOutput)}
                  title={showOutput ? "Collapse output" : "Expand output"}
                >
                  {showOutput ? 'Hide' : 'Show'}
                </button>
              </div>
              {showOutput && (
                <div className="output-content">
                  {isExecuting ? (
                    <div className="output-placeholder">
                      <FiRefreshCw className="spinning" style={{ fontSize: '1.5rem', marginBottom: '1rem' }} />
                      <p>Executing code...</p>
                    </div>
                  ) : codeOutput ? (
                    <>
                      {codeOutput.error ? (
                        <div className="output-line output-error">
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div>
                              <span className="output-label">Error:</span>
                              <span className="output-message" style={{ color: '#fca5a5' }}>
                                {codeOutput.error}
                              </span>
                            </div>
                            {codeOutput.note && (
                              <div style={{ 
                                marginTop: '0.5rem', 
                                padding: '0.75rem', 
                                background: 'rgba(59, 130, 246, 0.1)', 
                                border: '1px solid rgba(59, 130, 246, 0.3)',
                                borderRadius: '0.25rem',
                                fontSize: '0.875rem', 
                                color: '#93c5fd',
                                fontFamily: 'monospace'
                              }}>
                                <strong>Solution:</strong> {codeOutput.note}
                              </div>
                            )}
                            {codeOutput.error.includes('backend') || codeOutput.error.includes('server') || codeOutput.error.includes('connect') ? (
                              <div style={{ 
                                marginTop: '0.5rem', 
                                padding: '0.75rem', 
                                background: 'rgba(59, 130, 246, 0.1)', 
                                border: '1px solid rgba(59, 130, 246, 0.3)',
                                borderRadius: '0.25rem',
                                fontSize: '0.875rem', 
                                color: '#93c5fd'
                              }}>
                                <strong>Quick Fix:</strong> Run this command in a terminal:
                                <pre style={{ 
                                  marginTop: '0.5rem', 
                                  padding: '0.5rem', 
                                  background: 'rgba(0, 0, 0, 0.3)', 
                                  borderRadius: '0.25rem',
                                  overflowX: 'auto',
                                  color: '#86efac'
                                }}>
                                  cd backend && node server.js
                                </pre>
                                Or use: <code style={{ color: '#86efac' }}>npm run start:backend</code>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      ) : null}
                      {codeOutput.output ? (
                        <div className="output-line output-result">
                          <div>
                            <strong>Output:</strong>
                            <pre style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
                              {codeOutput.output}
                            </pre>
                          </div>
                        </div>
                      ) : (
                        !codeOutput.error && (
                          <div className="output-placeholder">
                            <p>Code executed successfully. (No output)</p>
                          </div>
                        )
                      )}
                      {codeOutput.note && !codeOutput.error && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#93c5fd', fontStyle: 'italic' }}>
                          {codeOutput.note}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="output-placeholder">
                      <p>Click "Run Code" to execute and see output</p>
                      {isAlgorithmMode && algorithm && (
                        <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', opacity: 0.7 }}>
                          Code will execute automatically when algorithm loads
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Execution Steps Section */}
            {executionSteps && executionSteps.length > 0 && (
              <div className="code-explanation" style={{ marginTop: showOutput ? '1rem' : '0' }}>
                <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FiInfo />
                  Execution Steps
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto' }}>
                  {executionSteps.map((step, index) => (
                    <div key={index} style={{ 
                      padding: '1rem', 
                      background: 'var(--bg-secondary)', 
                      borderRadius: '0.5rem',
                      borderLeft: '3px solid #3b82f6',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
                    >
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '0.5rem'
                      }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ 
                            display: 'flex', 
                            gap: '1rem', 
                            alignItems: 'center',
                            marginBottom: '0.5rem'
                          }}>
                            <span style={{ 
                              fontWeight: '700', 
                              color: '#3b82f6',
                              fontSize: '0.875rem'
                            }}>
                              Step {step.step}
                            </span>
                            <span style={{ 
                              fontWeight: '600',
                              fontSize: '0.875rem',
                              color: 'var(--text-primary)'
                            }}>
                              {step.action}
                            </span>
                          </div>
                          <p style={{ 
                            margin: 0, 
                            lineHeight: '1.6',
                            color: 'var(--text-secondary)',
                            fontSize: '0.875rem'
                          }}>
                            {step.message}
                          </p>
                        </div>
                      </div>
                      {step.array && (
                        <div style={{ 
                          marginTop: '0.75rem',
                          padding: '0.75rem',
                          background: 'rgba(59, 130, 246, 0.1)',
                          borderRadius: '0.5rem',
                          border: '1px solid rgba(59, 130, 246, 0.3)'
                        }}>
                          <div style={{ 
                            fontSize: '0.75rem', 
                            color: '#93c5fd',
                            marginBottom: '0.25rem',
                            fontWeight: '600'
                          }}>
                            Array State:
                          </div>
                          <code style={{ 
                            fontSize: '0.875rem',
                            color: '#86efac',
                            fontFamily: 'Courier New, monospace'
                          }}>
                            [{step.array.join(', ')}]
                          </code>
                        </div>
                      )}
                      {step.output && (
                        <div style={{ 
                          marginTop: '0.75rem',
                          padding: '0.75rem',
                          background: 'rgba(34, 197, 94, 0.1)',
                          borderRadius: '0.5rem',
                          border: '1px solid rgba(34, 197, 94, 0.3)'
                        }}>
                          <div style={{ 
                            fontSize: '0.75rem', 
                            color: '#86efac',
                            marginBottom: '0.25rem',
                            fontWeight: '600'
                          }}>
                            Output:
                          </div>
                          <code style={{ 
                            fontSize: '0.875rem',
                            color: '#86efac',
                            fontFamily: 'Courier New, monospace'
                          }}>
                            {step.output}
                          </code>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Algorithm Explanation Section */}
            {algorithmExplanation && algorithmExplanation.length > 0 && (
              <div className="code-explanation" style={{ marginTop: (executionSteps && executionSteps.length > 0) ? '1rem' : '0' }}>
                <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FiInfo />
                  Algorithm Explanation
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {algorithmExplanation.map((step, index) => (
                    <div key={index} style={{ 
                      padding: '0.75rem', 
                      background: 'var(--bg-secondary)', 
                      borderRadius: '0.5rem',
                      borderLeft: '3px solid #3b82f6'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        gap: '1rem', 
                        marginBottom: '0.5rem',
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary)'
                      }}>
                        <span style={{ fontWeight: '600' }}>Line {step.line}</span>
                        <code style={{ 
                          background: 'rgba(0,0,0,0.2)', 
                          padding: '0.25rem 0.5rem', 
                          borderRadius: '0.25rem',
                          fontSize: '0.75rem'
                        }}>
                          {step.code}
                        </code>
                      </div>
                      <p style={{ margin: 0, lineHeight: '1.6' }}>{step.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Panel>

        <PanelResizeHandle className="resize-handle" />

        {/* Right Panel - Flowchart */}
        <Panel defaultSize={50} minSize={30} className="flowchart-panel">
          <div className="flowchart-wrapper">
            <div className="flowchart-header">
              <h3>Flowchart</h3>
              {isGenerating && (
                <div className="generating-indicator">
                  <FiRefreshCw className="spinning" />
                  Generating...
                </div>
              )}
            </div>
            <div 
              ref={mermaidRef} 
              className="mermaid-container"
              key={mermaidKey}
            />
            {!mermaidCode && !isGenerating && !error && isCustomMode && (
              <div className="flowchart-placeholder">
                <FiCode size={48} />
                <p>Start typing code to generate a flowchart</p>
                <p className="placeholder-hint">The flowchart will update automatically as you type</p>
              </div>
            )}
            {error && !mermaidCode && isCustomMode && (
              <div className="flowchart-error">
                <p>⚠️ {error}</p>
                <p className="error-hint">Please check your code syntax and try again</p>
              </div>
            )}
          </div>
        </Panel>
      </PanelGroup>
      <Chatbot currentCode={code} currentAlgorithm={algorithm} />
    </div>
  );
}
